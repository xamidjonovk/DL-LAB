import base64
import csv
import io
import json
from datetime import date, timedelta
from functools import lru_cache

import numpy as np
import torch
from flask import Flask, jsonify, redirect, render_template, request, send_file
from pathlib import Path
from PIL import Image, ImageOps, UnidentifiedImageError

from dataset import DATA, FILES, MODELS, NAMES, fetch
from features import KINDS, SENTIMENT, encode, tokens, windows
from lab_api import classroom
from lab_trace import register_trace
from nets import Demand, Discriminator, Generator, MaskedWord, Opinion, cnn

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
torch.set_num_threads(2)


@app.after_request
def lesson_audio(response):
    # HyperFrames runs in an opaque sandbox. Only the static lesson tracks
    # may be decoded there, including byte-range responses when seeking.
    if (
        request.endpoint == "static"
        and request.path.startswith("/static/films/")
        and request.path.endswith("/teacher.mp3")
    ):
        response.headers["Access-Control-Allow-Origin"] = "*"
    return response


def read(name):
    return json.loads((MODELS / (name + ".json")).read_text(encoding="utf8"))


def load(name, model):
    model.load_state_dict(
        torch.load(MODELS / (name + ".pt"), map_location="cpu", weights_only=True)
    )
    return model.eval()


vocab = read("vocab")
scores = {
    n: read(n)
    for n in ["ANN", "CNN", *KINDS, "seasonal", "NLP", "Transformer", "MLM", "GAN"]
}
predictors = {n: load(n, Demand(n)) for n in KINDS}
default = min(KINDS, key=lambda n: scores[n]["validation"])
language = {
    n: load(n, Opinion(len(vocab) + 2, n == "Transformer"))
    for n in ["NLP", "Transformer"]
}
lexicon = read("lexicon")
lookup = {idx: word for word, idx in lexicon.items()}
mlm = load("MLM", MaskedWord(len(lexicon) + 2))
vision = load("CNN", cnn())
gan = load("GAN", Generator())
with np.load(MODELS / "ANN.npz") as weights:
    w, b, v, c = weights.values()


@app.errorhandler(ValueError)
def invalid(e):
    return jsonify(error=str(e)), 400


@app.errorhandler(413)
def large(e):
    return jsonify(error="Fayl 5 MB dan kichik bo‘lishi kerak."), 413


def number(key, upper, fallback=None):
    raw = request.form.get(key, fallback)
    if raw is None or len(str(raw)) > 8 or not str(raw).isdecimal() or int(raw) > upper:
        raise ValueError(f"0 dan {upper} gacha butun son kiriting.")
    return int(raw)


@app.get("/")
def home():
    return render_template("index.html", names=NAMES, default=default)


@app.get("/static/videos/DL-LAB-A<int:unit>.mp4")
def video(unit):
    if not 1 <= unit <= 8:
        return jsonify(error="Dars topilmadi"), 404
    filename = f"DL-LAB-A{unit}.mp4"
    path = Path(app.static_folder) / "videos" / filename
    if path.exists():
        return send_file(path, as_attachment=True)
    return redirect("https://github.com/xamidjonovk/DL-LAB/releases/download/v1.0/" + filename)


@app.get("/api/metrics")
def metrics():
    return jsonify(scores)


@app.get("/sample.csv")
def example():
    return send_file(DATA / "sales.csv", as_attachment=True)


def parse_sales(raw, item):
    try:
        text = raw.decode("utf-8-sig")
        rows = csv.DictReader(
            io.StringIO(text),
            delimiter=";" if ";" in text.partition("\n")[0] else ",",
            strict=True,
        )
        cols = rows.fieldnames or []
        key = "sales" if "sales" in cols else NAMES[item]
        if "date" not in cols or key not in cols or len(set(cols)) != len(cols):
            raise ValueError
        values = {}
        for row in rows:
            day = date.fromisoformat(row["date"].strip())
            qty = row[key].strip()
            if (
                day in values
                or not qty.isdecimal()
                or len(qty) > 7
                or int(qty) > 1000000
                or None in row
                or day.year > 9998
            ):
                raise ValueError
            values[day] = int(qty)
        dates = sorted(values)
    except (csv.Error, ValueError, KeyError, AttributeError):
        raise ValueError(
            "CSV ustunlari date,sales yoki namuna shaklida bo‘lsin. Sanani YYYY-MM-DD, sotuvni takrorlanmagan kun uchun 0–1 000 000 oralig‘ida yozing."
        )
    if len(dates) < 28 or (dates[-1] - dates[0]).days + 1 != len(dates):
        raise ValueError(
            "Kamida 28 kun ketma-ket bo‘lishi kerak. Savdo bo‘lmagan kunni 0 deb kiriting."
        )
    return dates[-1], np.array([values[d] for d in dates]), key


@app.post("/api/plan")
@torch.inference_mode()
def plan():
    item = number("item", 9)
    stock = number("stock", 10000000)
    kind = request.form.get("model", default)
    if kind not in predictors:
        raise ValueError("Prognoz modelini tanlang.")
    custom = request.files.get("file")
    end, series, key = parse_sales(
        custom.read() if custom else (DATA / "sales.csv").read_bytes(), item
    )
    # Last row is the live forecast. Previous rows backtest up to 8 full weeks.
    origins = list(range(len(series), 27, -7))[:9]
    past = np.stack([series[i - 28 : i] for i in origins])
    x, _, scale = windows(past)
    pred = predictors[kind](torch.tensor(x)).numpy().clip(min=0) * scale
    pred[past.sum(axis=1) == 0] = 0
    forecast = np.rint(pred[0]).astype(int).tolist()
    check = None
    if len(origins) > 1:
        actual = np.stack([series[i : i + 7] for i in origins[1:]])
        check = {
            "days": int(actual.size),
            "model": float(np.abs(pred[1:] - actual).mean()),
            "naive": float(np.abs(past[1:, -7:] - actual).mean()),
        }
    return jsonify(
        history=series[-28:].tolist(),
        forecast=forecast,
        dates=[(end + timedelta(days=i)).isoformat() for i in range(-27, 8)],
        order=max(0, sum(forecast) - stock),
        check=check,
        model=kind,
        column=key,
        demo=custom is None,
        stock=stock,
    )


@app.post("/api/review")
@torch.inference_mode()
def review():
    raw = request.form.get("text", "")
    lines = [s.strip() for s in raw.splitlines() if s.strip()]
    if not 1 <= len(lines) <= 100 or any(len(s) > 500 for s in lines):
        raise ValueError(
            "1–100 qator fikr kiriting. Har birida 500 tagacha belgi bo‘lishi mumkin."
        )
    words = [tokens(s) for s in lines]
    ids = torch.tensor([encode(t, vocab) for t in words])
    probs = {k: model(ids).softmax(1) for k, model in language.items()}
    result = []
    for i, seq in enumerate(words):
        known = [t for t in seq if t in vocab]
        entry = {"text": lines[i], "words": seq, "known": known}
        for name, values in probs.items():
            p, j = values[i].max(0)
            ok = len(known) > 0 and len(known) >= len(seq) * 0.5 and p.item() >= 0.5
            entry[name] = {
                "label": SENTIMENT[int(j)] if ok else "Noaniq",
                "score": float(p) if ok else None,
            }
        result.append(entry)
    return jsonify(result)


def png(x):
    buf = io.BytesIO()
    Image.fromarray(np.uint8(x)).save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def normalize(file):
    try:
        with Image.open(file, formats=["JPEG", "PNG", "WEBP"]) as image:
            if image.width * image.height > 12_000_000:
                raise ValueError("12 megapikseldan kichik rasm tanlang.")
            image = ImageOps.exif_transpose(image).convert("RGBA")
            bg = Image.new("RGBA", image.size, "white")
            bg.alpha_composite(image)
            gray = bg.convert("L")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, SyntaxError):
        raise ValueError("PNG, JPG yoki WEBP formatidagi to‘g‘ri rasm tanlang.")
    a = np.array(gray)
    border = np.median(np.concatenate((a[0], a[-1], a[:, 0], a[:, -1])))
    if border > 127:
        gray = ImageOps.invert(gray)
    gray = ImageOps.autocontrast(gray, cutoff=0.2)
    box = gray.point(lambda p: 255 if p > 35 else 0).getbbox()
    if not box or gray.getextrema()[1] - gray.getextrema()[0] < 15:
        raise ValueError("Rasmda ajralib turgan mahsulot topilmadi.")
    return np.array(
        ImageOps.pad(gray.crop(box), (28, 28), method=Image.Resampling.LANCZOS)
    )


@lru_cache(maxsize=1)
def demo_images():
    return [fetch(name) for name in FILES if name.startswith("t10k")]


@app.post("/api/image")
@torch.inference_mode()
def classify():
    if "file" in request.files:
        image = normalize(request.files["file"])
    else:
        item = number("item", 9)
        x, y = demo_images()
        image = x[np.flatnonzero(y == item)[number("sample", 999, 0)]]
    a = image.astype(np.float32) / 255
    conv = vision(torch.tensor(a)[None, None]).softmax(1)[0]
    dense = torch.tensor(np.maximum(a.flatten() @ w + b, 0) @ v + c).softmax(0)

    def top(p):
        return [
            {"item": int(j), "score": float(p[j])}
            for j in p.argsort(descending=True)[:3]
        ]

    return jsonify(CNN=top(conv), ANN=top(dense), image=png(image))


@app.post("/api/design")
@torch.inference_mode()
def design():
    item = number("item", 9)
    noise = torch.randn(8, 48)
    generated = (gan(noise, torch.full((8,), item)) + 1).view(8, 28, 28) / 2
    prob = vision(generated[:, None]).softmax(1)
    return jsonify(
        [
            {
                "image": png(x.numpy() * 255),
                "score": float(p[item]),
                "item": int(p.argmax()),
            }
            for x, p in zip(generated, prob)
        ]
    )


@app.post("/api/word")
@torch.inference_mode()
def word():
    text = request.form.get("text", "")
    if text.count("_") != 1 or len(text) > 300:
        raise ValueError("Tushirib qoldirilgan bitta so‘z o‘rniga _ yozing.")
    left, right = map(tokens, text.split("_"))
    if len(left) + len(right) > 31 or not any(t in lexicon for t in left + right):
        raise ValueError("1–31 ta so‘z kiriting. Lug‘atda tanish so‘z bo‘lishi kerak.")
    ids = encode(left + ["_"] + right, lexicon)
    logits = mlm(torch.tensor([ids]))[0]
    logits[:3] = -torch.inf
    probs = logits.softmax(0)
    return jsonify(
        [
            {"word": lookup[j], "score": float(probs[j])}
            for j in logits.topk(3).indices.tolist()
        ]
    )


judge = load("discriminator", Discriminator())
register_trace(
    app,
    vision=vision,
    language=language,
    predictors=predictors,
    mlm=mlm,
    lexicon=lexicon,
    vocab=vocab,
    gan=gan,
    judge=judge,
    png=png,
    demo_images=demo_images,
    arrays=(w, b, v, c),
)

classroom(
    app,
    vision=vision,
    language=language,
    predictors=predictors,
    mlm=mlm,
    lexicon=lexicon,
    vocab=vocab,
    gan=gan,
    judge=judge,
    png=png,
    number=number,
    demo_images=demo_images,
    parse_sales=parse_sales,
)

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5178, debug=False)
