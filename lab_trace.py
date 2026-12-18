"""Execute one example per row and return the exact Python lines and their output."""

import csv
import inspect
import textwrap
from functools import lru_cache
from itertools import islice
from types import SimpleNamespace

import numpy as np
import torch
from flask import jsonify

from dataset import DATA, NAMES, fashion
from features import SENTIMENT, encode, tokens
from train_mlm import masked_examples


def panel(label, text, **visual):
    return {"label": label, "text": text, **visual}


def chart(values):
    return np.asarray(values).round(5).tolist()


def image_panel(png, pixels, name):
    return {"src": png(pixels), "name": name}


def normalized_image(png, x, name):
    a = x.detach().numpy()
    return image_panel(png, a * 255 / max(a.max(), 1e-8), name)


def ranked(p, labels):
    return [[labels[int(i)], float(p[i])] for i in p.argsort(descending=True)[:3]]


def dense(ctx, pixels, label, lesson):
    w, b, v, c = ctx.arrays
    # | Kirish
    x = pixels.astype("float32") / 255
    flat = x.reshape(784)
    yield panel(
        "Kirish",
        f"{NAMES[label]} rasmini 28 × 28 katakdan bir qatorga yoyamiz. Piksel qiymatlari 0 dan 1 gacha.",
        images=[image_panel(ctx.png, pixels, "28 × 28")],
        vector=chart(flat),
        size="784 son",
    )
    # | Vazn va siljish
    z = flat @ w + b
    h = np.maximum(z, 0)
    j = int(h.argmax())
    yield panel(
        "Vazn va siljish",
        f"784 kirish har biri 128 neyron bilan bog‘langan. Manfiy yig‘indilar ReLU dan keyin nol. {int((h > 0).sum())} ta neyron faol.",
        vector=chart(h),
        size="128 neyron",
        math=f"z[{j}] = {float(flat @ w[:, j]):.4f} + ({b[j]:.4f}) = {z[j]:.4f}",
    )
    # | Toifa
    logits = torch.tensor(h @ v + c)
    prob = logits.softmax(0)
    winner = int(prob.argmax())
    yield panel(
        "Toifa",
        f"10 ta xom balldan eng kattasi {NAMES[winner]} toifasiga tegishli. Haqiqiy yorliq — {NAMES[label]}.",
        bars=ranked(prob, NAMES),
        size="10 ta sinf",
        vector=chart(logits),
    )
    if lesson == 3:
        # | Xatoni hisoblash
        loss = -torch.log_softmax(logits, 0)[label]
        gradient = prob.clone()
        gradient[label] -= 1
        yield panel(
            "Xatoni hisoblash",
            "Kross-entropiya to‘g‘ri sinfga berilgan ulushni baholaydi. Pastdagi gradient har bir xom ballga tegishli.",
            math=f"−ln({float(prob[label]):.7f}) ≈ {float(loss):.7f}",
            vector=chart(gradient),
            size="10 ta hosila",
            probability=float(prob[label]),
        )
        # | Yangilash
        rate = 0.001
        new_v = v - rate * np.outer(h, gradient.numpy())
        new_c = c - rate * gradient.numpy()
        after = torch.tensor(h @ new_v + new_c)
        new_loss = -torch.log_softmax(after, 0)[label]
        yield panel(
            "Yangilash",
            "Faqat oxirgi qatlam nusxasida bitta SGD qadami. Saqlangan model o‘zgarmaydi. Bu misoldagi o‘zgarish butun test sifatini bildirmaydi.",
            math=f"Xato  {float(loss):.8f} → {float(new_loss):.8f}",
            bars=ranked(after.softmax(0), NAMES),
            size="η = 0.001",
        )
    else:
        # | CNN bilan qiyos
        tensor = torch.tensor(x)[None, None]
        other = ctx.vision(tensor).softmax(1)[0]
        yield panel(
            "CNN bilan qiyos",
            "TensorFlow’da o‘qitilgan ANN rasmni qatorga yoydi. PyTorch CNN esa 28 × 28 qo‘shnichilikni saqlaydi. Bu yerda CNNning uchta eng yuqori ulushi berilgan.",
            math=f"ANN → {NAMES[winner]}   ·   CNN → {NAMES[int(other.argmax())]}",
            bars=ranked(other, NAMES),
            size="1 × 1 × 28 × 28",
        )


def prepare(ctx, pixels, label):
    # | Xom rasm
    raw = pixels[12:16, 12:16]
    yield panel(
        "Xom rasm",
        "Rasmning markazidagi 4 × 4 bo‘lak. 0 qora, 255 oq rangni bildiradi.",
        images=[image_panel(ctx.png, pixels, "28 × 28")],
        matrix=raw.tolist(),
        size="uint8",
    )
    # | Tekshirish
    valid = pixels.shape == (28, 28) and 0 <= label < 10
    blank = pixels.max() == pixels.min()
    yield panel(
        "Tekshirish",
        f"O‘lcham va yorliq tekshiruvi — {'o‘tdi' if valid else 'xato'}. Bir xil rangli rasm — {'ha' if blank else 'yo‘q'}. Nazorat summasi yuklash vaqtida tekshirilgan.",
        math=f"min = {pixels.min()}  ·  max = {pixels.max()}  ·  sinf = {label}",
        size="1 rasm",
    )
    # | Masshtablash
    x = pixels.astype(np.float32) / 255
    patch = x[12:16, 12:16]
    yield panel(
        "Masshtablash",
        "Yuqoridagi o‘sha 16 piksel endi 0–1 oralig‘ida. Birinchi qatordagi uchinchi katakni qo‘lda tekshiring.",
        matrix=chart(patch),
        math=f"{raw[0, 2]} / 255 = {patch[0, 2]:.5f}",
        size="float32",
    )
    # | Modelga uzatish
    batch = torch.tensor(x)[None, None]
    p = ctx.vision(batch).softmax(1)[0]
    yield panel(
        "Modelga uzatish",
        f"Birinchi 1 — rasmlar soni, ikkinchi 1 — kanal. 28 × 28 — rasm o‘lchami. Test yorlig‘i {NAMES[label]}.",
        bars=ranked(p, NAMES),
        size="1 × 1 × 28 × 28",
    )


def convolution(ctx, pixels, label):
    net = ctx.vision
    # | Piksel oynasi
    x = torch.tensor(pixels).float()[None, None] / 255
    patch = x[0, 0, 14:17, 12:15]
    yield panel(
        "Piksel oynasi",
        "Markaz x = 13, y = 15. Indekslar noldan boshlanadi. 9 ta pikselni birinchi filtrga beramiz.",
        images=[image_panel(ctx.png, pixels, "Kirish")],
        matrix=chart(patch),
        size="3 × 3",
    )
    # | Filtr
    w = net[0].weight[0, 0]
    products = patch * w
    b = net[0].bias[0]
    z = products.sum() + b
    yield panel(
        "Filtr",
        "Yadrodagi har bir vazn oldingi oynadagi mos pikselga ko‘paytiriladi. Ko‘paytmalar yig‘indisiga o‘rganilgan siljish qo‘shiladi.",
        matrix=chart(w),
        second=chart(products),
        math=f"{float(products.sum()):.5f} + ({float(b):.5f}) ≈ {float(z):.5f}",
        size="1-filtr",
    )
    # | ReLU va pooling
    features = net[:2](x)
    pooled = net[2](features)
    window = features[0, 0, 14:16, 12:14]
    yield panel(
        "ReLU va pooling",
        "ReLU manfiy qiymatlarni kesadi. Xaritalar yonida 2 × 2 oynadagi javoblar berilgan. Eng kattasi keyingi xaritaga o‘tadi.",
        images=[
            normalized_image(ctx.png, features[0, 0], "28 × 28"),
            normalized_image(ctx.png, pooled[0, 0], "14 × 14"),
        ],
        matrix=chart(window),
        math=f"max = {float(pooled[0, 0, 7, 6]):.5f}",
        size="24 × 14 × 14",
    )
    # | Yakuniy sinf
    last = net[3:8](pooled)
    logits = net[8:](last)
    p = logits.softmax(1)[0]
    yield panel(
        "Yakuniy sinf",
        f"Yana ikki konvolyutsiya 64 ta 7 × 7 xarita beradi. 3 136 son 10 ballga aylanadi. Pastda eng yuqori uchtasi. Asl yorliq — {NAMES[label]}.",
        bars=ranked(p, NAMES),
        images=[normalized_image(ctx.png, last[0, i], f"Kanal {i}") for i in (0, 1, 2)],
        size="64 × 7 × 7 → 10",
    )


def forecast(ctx, series):
    models = ctx.predictors
    # | Tarix
    history = series[:28]
    actual = series[28:]
    yield panel(
        "Tarix",
        "Birinchi 28 kun modelga kiradi. Keyingi yetti kun javobi faqat tekshiruv uchun saqlanadi.",
        series=[history.tolist()],
        legend=["Krossovka · dona"],
        size="28 kun",
    )
    # | Masshtab
    scale = max(float(history.mean()), 1)
    x = torch.tensor(history).float()[None, :] / scale
    yield panel(
        "Masshtab",
        "Faqat o‘tgan kunlar o‘rtachasi ishlatiladi. 1.0 o‘rtacha kunlik sotuvga teng.",
        math=f"Oxirgi kun  {history[-1]} / {scale:.3f} = {float(x[0, -1]):.3f}",
        vector=chart(x[0]),
        size="1 × 28",
    )
    # | Xotira
    net = models["RNN"]
    states, _ = net.sequence(x.unsqueeze(-1))
    h = states[0, -1]
    yield panel(
        "Xotira",
        "Har qator bir kun, har ustun bitta yashirin birlik. 28-qator prognoz uchun ishlatiladi.",
        heat=chart(states[0]),
        size="28 × 32",
    )
    # | Prognoz
    base = net.head(h) + 0.5 * x[0, -7:]
    pred = base.clamp(min=0) * scale
    yield panel(
        "Prognoz",
        "Chiziqli qatlam chiqishiga o‘tgan haftaning yarmi qo‘shiladi. Masshtab tiklangach, natija donada ifodalanadi.",
        series=[chart(pred), actual.tolist()],
        legend=["RNN", "Haqiqiy"],
        math="RNN → " + " · ".join(f"{v:.1f}" for v in pred),
        size="7 kun",
    )
    # | Taqqoslash
    target = torch.tensor(actual)
    forecasts = [m(x)[0].clamp(min=0) * scale for m in models.values()]
    errors = [(f - target).abs().mean() for f in forecasts]
    yield panel(
        "Taqqoslash",
        "Bir xil hafta, uch model. MAE — kuniga o‘rtacha mutlaq xato. LSTM xotira uchun alohida holat saqlaydi. GRU yangilash va tiklash darvozalaridan foydalanadi. Xatosi eng kichik modelni toping.",
        math="   ·   ".join(f"{k} {float(v):.2f}" for k, v in zip(models, errors)),
        series=[actual.tolist(), *[chart(f) for f in forecasts]],
        legend=["Haqiqiy", *models],
        size="MAE · dona",
    )


def opinion(ctx, text, label):
    model = ctx.language["NLP"]
    vocab = ctx.vocab
    # | Tokenlar
    words = tokens(text)
    ids = torch.tensor([encode(words, vocab)])
    yield panel(
        "Tokenlar",
        "Kichik harflarga o‘tkazamiz. Har bir so‘zga lug‘atdan ID beriladi. ID 1 notanish so‘z, 0 bo‘sh joy.",
        chips=[f"{w} · {int(i)}" for w, i in zip(words, ids[0])],
        size=f"{len(words)} ta token",
    )
    # | Vektorlar
    vectors = model.embed(ids)[0, : len(words)]
    yield panel(
        "Vektorlar",
        "Har bir so‘zga 32 o‘lchovli alohida vektor mos keladi. Har qator bitta token, rang intensivligi qiymat kattaligidir.",
        heat=chart(vectors),
        size=f"{len(words)} × 32",
    )
    # | O‘rtacha
    mean = vectors.mean(dim=0)
    logits = model.head(mean)
    yield panel(
        "O‘rtacha",
        "To‘ldiruvchi nollar hisobga kirmaydi. Har ustunning o‘rtachasi olinib, 32 son uchta xom ballga aylantiriladi.",
        vector=chart(mean),
        math="Logitlar  " + " · ".join(f"{v:.3f}" for v in logits),
        size="32 → 3",
    )
    # | Kayfiyat
    p = logits.softmax(0)
    other = ctx.language["Transformer"](ids).softmax(1)[0]
    yield panel(
        "Kayfiyat",
        f"Asl yorliq — {label}. Bu NLP modelining uchta bali. Ikkinchi model jumladagi o‘rinni ham hisobga oladi.",
        bars=ranked(p, SENTIMENT),
        math=f"NLP → {SENTIMENT[int(p.argmax())]}   ·   Transformer → {SENTIMENT[int(other.argmax())]}",
        size="3 ta sinf",
    )


def masked(ctx, words, target):
    vocab = ctx.lexicon
    net = ctx.mlm
    # | Yashirilgan so‘z
    ids = torch.tensor([encode(words, vocab)])
    pos = words.index("_")
    yield panel(
        "Yashirilgan so‘z",
        "ID 2 o‘rnidagi so‘zni topamiz. Maqsad so‘z kirishda yo‘q.",
        chips=[f"{w} · {int(i)}" for w, i in zip(words, ids[0])],
        size=f"{pos + 1}-token",
    )
    # | O‘rin
    h = net.emb(ids) + net.position
    mask = ids.eq(0)
    yield panel(
        "O‘rin",
        "So‘z bilan uning joylashuvi vektori qo‘shiladi. Bo‘sh 0 joylar diqqat hisobida chetga olinadi.",
        heat=chart(h[0, : len(words)]),
        size="32 o‘lchov",
    )
    # | Diqqat
    attn = net.encoder.layers[0].self_attn
    _, a = attn(h, h, h, key_padding_mask=mask, average_attn_weights=False)
    scores = a[0, 0, pos, : len(words)]
    yield panel(
        "Diqqat",
        "Birinchi qatlamning birinchi boshida yashirin token so‘rovi (Q) har bir kalit (K) bilan solishtiriladi. Softmax vaznlarining yig‘indisi 1. Ular qiymat (V) vektorlarini aralashtiradi.",
        bars=[[w, float(p)] for w, p in zip(words, scores)],
        size="1-bosh",
    )
    # | So‘z tanlash
    hidden = net.encoder(h, src_key_padding_mask=mask)
    logits = net.output(hidden[0, pos])
    logits[:3] = -torch.inf
    p = logits.softmax(0)
    yield panel(
        "So‘z tanlash",
        f"Barcha 4 bosh va 2 qatlam ishlagach, eng yuqori uch taxmin olinadi. Haqiqiy so‘z — “{target}”.",
        bars=ranked(p, {i: w for w, i in vocab.items()}),
        size="Top 3",
    )


def generate(ctx, pixels, label, seed):
    net = ctx.gan
    # | Shart va shovqin
    noise = torch.randn(1, 48, generator=torch.Generator().manual_seed(seed))
    category = torch.tensor([label])
    code = torch.nn.functional.one_hot(category, 10) * 3
    yield panel(
        "Shart va shovqin",
        "Tanlangan rasmdan generatorga faqat toifa uzatiladi. 48 sonni qayta hosil qilish uchun seed bir xil saqlanadi.",
        vector=chart(noise[0]),
        math=f"{NAMES[label]} → {code[0].tolist()}",
        size="48 + 10",
    )
    # | Generator
    inputs = torch.cat([noise, code], 1)
    h = net.layers[:2](inputs)
    fake = net.layers[2:](h)
    yield panel(
        "Generator",
        "58 ta kirish 192, so‘ng 384 yashirin birlikdan o‘tadi. Quyida dastlabki yashirin qatlam va hosil bo‘lgan eskiz.",
        vector=chart(h[0]),
        images=[
            image_panel(
                ctx.png, (fake.reshape(28, 28).numpy() + 1) * 127.5, "Generator"
            )
        ],
        size="784 piksel",
    )
    # | Diskriminator
    real = torch.tensor(pixels).reshape(1, -1).float() / 127.5 - 1
    both = torch.cat([real, fake])
    scores = ctx.judge(both, category.repeat(2)).sigmoid().flatten()
    yield panel(
        "Diskriminator",
        "Ikkala tasvir −1 dan 1 gacha. D har birini mustaqil baholaydi. Ikki ball yig‘indisi 1 bo‘lishi shart emas.",
        bars=[["Asl", float(scores[0])], ["Sun’iy", float(scores[1])]],
        images=[
            image_panel(ctx.png, pixels, "Asl"),
            image_panel(ctx.png, (fake.reshape(28, 28).numpy() + 1) * 127.5, "Sun’iy"),
        ],
        size="D balli",
    )
    # | CNN tekshiruvi
    image = (fake.view(1, 1, 28, 28) + 1) / 2
    p = ctx.vision(image).softmax(1)[0]
    yield panel(
        "CNN tekshiruvi",
        f"So‘ralgan toifa — {NAMES[label]}. CNN tasvirni {NAMES[int(p.argmax())]} deb topdi. Bu alohida tasniflagich, estetik sifatni o‘lchamaydi.",
        bars=ranked(p, NAMES),
        size="10 ta sinf",
    )


def run_trace(fn, *args):
    source = textwrap.dedent(inspect.getsource(fn))
    blocks = source.split("# | ")[1:]
    steps = list(fn(*args))
    snippets = dict(block.split("\n", 1) for block in blocks)
    setup = textwrap.dedent(source.split("# | ")[0].split("\n", 1)[1]).strip()
    for step in steps:
        body = snippets[step["label"]]
        step["code"] = textwrap.dedent(body.split("yield panel(")[0]).strip()
    if setup:
        steps[0]["code"] = setup + "\n" + steps[0]["code"]
    return steps


def register_trace(app, **kwargs):
    ctx = SimpleNamespace(**kwargs)

    @lru_cache(maxsize=8)
    @torch.inference_mode()
    def head(unit):
        rows = []
        extra = None
        if unit in (1, 2, 3, 4, 8):
            train = unit == 3
            x, y = fashion()[0] if train else ctx.demo_images()
            source = "Fashion-MNIST · " + (
                "train[:5] · 54 000" if train else "test[:5] · 10 000"
            )
            cols = ["Tasvir", "Yorliq", "Sinf", "O‘lcham", "Piksel oralig‘i"]
            if unit == 8:
                cols.append("Seed")
            for i in range(5):
                img, label = x[i], int(y[i])
                cells = [
                    ctx.png(img),
                    label,
                    NAMES[label],
                    "28 × 28",
                    f"{img.min()}–{img.max()}",
                ]
                if unit == 8:
                    cells.append(42 + i)
                    steps = run_trace(generate, ctx, img, label, 42 + i)
                elif unit in (1, 3):
                    steps = run_trace(dense, ctx, img, label, unit)
                else:
                    steps = run_trace(
                        prepare if unit == 2 else convolution, ctx, img, label
                    )
                rows.append({"cells": cells, "steps": steps})
        elif unit == 5:
            with (DATA / "sales.csv").open(encoding="utf-8-sig") as f:
                sales = list(csv.DictReader(f))
            extra = {
                "columns": list(sales[0]),
                "rows": [list(r.values()) for r in sales[:5]],
            }
            source = "sales.csv · Krossovka · test oynalari[:5] · sun’iy"
            cols = [
                "Tarix boshi",
                "Tarix oxiri",
                "Oxirgi kun",
                "Sinov boshi",
                "7 kunlik sotuv",
            ]
            for start in range(773, 778):
                window = np.array(
                    [int(r["Krossovka"]) for r in sales[start - 28 : start + 7]]
                )
                cells = [
                    sales[start - 28]["date"],
                    sales[start - 1]["date"],
                    int(window[27]),
                    sales[start]["date"],
                    int(window[28:].sum()),
                ]
                rows.append({"cells": cells, "steps": run_trace(forecast, ctx, window)})
        elif unit == 6:
            source = "reviews.csv · test[:5] · 459 ta sun’iy izoh"
            cols = ["Bo‘lim", "Izoh", "Yorliq", "Token soni"]
            with (DATA / "reviews.csv").open(encoding="utf-8-sig") as f:
                reviews = list(csv.DictReader(f))
                extra = {
                    "columns": list(reviews[0]),
                    "rows": [list(r.values()) for r in reviews[:5]],
                }
                for r in islice((r for r in reviews if r["split"] == "test"), 5):
                    t, l = r["text"], r["sentiment"]
                    rows.append(
                        {
                            "cells": ["test", t, l, len(tokens(t))],
                            "steps": run_trace(opinion, ctx, t, l),
                        }
                    )
        elif unit == 7:
            source = "train_mlm.py · test[:5] · 108 ta sun’iy misol"
            cols = ["Kirish", "Yashirin token", "Javob"]
            for words, target in islice(
                ((w, t) for s, w, t in masked_examples() if s == 2), 5
            ):
                rows.append(
                    {
                        "cells": [" ".join(words), words.index("_") + 1, target],
                        "steps": run_trace(masked, ctx, words, target),
                    }
                )
        return {"source": source, "columns": cols, "rows": rows, "extra": extra}

    @app.get("/api/lab/head/<int:unit>")
    def dataset_preview(unit):
        if unit not in range(1, 9):
            raise ValueError("Mavzu 1–8 oralig‘ida bo‘lsin.")
        return jsonify(head(unit))
