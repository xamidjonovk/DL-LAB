"""Intermediate tensors for Andoza's offline virtual classroom."""

import inspect
from pathlib import Path

import numpy as np
import torch
from flask import jsonify, render_template, request

import nets
from dataset import DATA, NAMES
from features import SENTIMENT, encode, tokens, windows


def excerpt(filename, start, end):
    text = (Path(__file__).parent / filename).read_text(encoding="utf8")
    return text[text.index(start) : text.index(end, text.index(start))].strip()


def classroom(
    app,
    *,
    vision,
    language,
    predictors,
    mlm,
    lexicon,
    vocab,
    gan,
    judge,
    png,
    number,
    demo_images,
    parse_sales,
):
    @app.get("/lab")
    def lab():
        code = [
            ("train_ann.py", excerpt("train_ann.py", "net = tf", "save =")),
            ("dataset.py", inspect.getsource(__import__("dataset").fashion)),
            (
                "training.py",
                excerpt("training.py", "    for epoch", "    net.load_state_dict"),
            ),
            ("nets.py", inspect.getsource(nets.cnn)),
            ("nets.py", inspect.getsource(nets.Demand)),
            (
                "features.py",
                inspect.getsource(tokens) + "\n" + inspect.getsource(encode),
            ),
            ("nets.py", inspect.getsource(nets.MaskedWord)),
            (
                "train_vision.py",
                inspect.cleandoc(
                    "\n"
                    + excerpt(
                        "train_vision.py",
                        "            real, labels",
                        "            totals +=",
                    )
                ),
            ),
        ]
        return render_template("lab.html", names=NAMES, code=code)

    def sample(item):
        x, y = demo_images()
        return x[np.flatnonzero(y == item)[number("sample", 999, 0)]]

    @app.post("/api/lab/pixels")
    @torch.inference_mode()
    def pixels():
        x = sample(number("item", 9))
        layer = vision[0]
        return jsonify(
            pixels=x.tolist(),
            kernel=layer.weight[:, 0].tolist(),
            bias=layer.bias.tolist(),
        )

    @app.post("/api/lab/series")
    @torch.inference_mode()
    def series():
        item = number("item", 9)
        offset = number("offset", 7)
        _end, series, _ = parse_sales((DATA / "sales.csv").read_bytes(), item)
        stop = len(series) - offset * 7
        row = series[stop - 35 : stop].copy()
        before = int(row[27])
        row[27] = number("last", 100, before)
        x, _y, scale = windows(row[None])
        past = torch.tensor(x)
        out = {}
        for family, net in predictors.items():
            h, _ = net.sequence(past.unsqueeze(-1))
            forecast = net(past).numpy()[0].clip(min=0) * scale.item()
            out[family] = {
                "pred": forecast.tolist(),
                "mae": float(np.abs(forecast - row[28:]).mean()),
                "hidden": h[0].tolist(),
            }
        return jsonify(row=row.tolist(), original=before, models=out)

    @app.post("/api/lab/text")
    @torch.inference_mode()
    def text_features():
        words = tokens(request.form.get("text", "")[:500])
        if not words:
            raise ValueError("Lotin yozuvida biror izoh kiriting.")
        ids = torch.tensor([encode(words, vocab)])
        vectors = language["NLP"].embed(ids)[0, : len(words)]
        scores = {
            name: net(ids).softmax(1)[0].tolist() for name, net in language.items()
        }
        return jsonify(
            words=words,
            ids=ids[0, : len(words)].tolist(),
            vectors=vectors.tolist(),
            labels=SENTIMENT,
            scores=scores,
        )

    @app.post("/api/lab/attention")
    @torch.inference_mode()
    def attention():
        line = request.form.get("text", "")
        if line.count("_") != 1 or len(line) > 300:
            raise ValueError("Bitta so‘z o‘rnida _ belgisini ishlating.")
        left, right = map(tokens, line.split("_"))
        words = left + ["_"] + right
        if len(words) > 12 or not any(t in lexicon for t in left + right):
            raise ValueError(
                "Lug‘atda bor so‘zlardan foydalaning. Jami 12 tagacha token kiriting."
            )
        ids = torch.tensor([encode(words, lexicon)])
        mask = ids.eq(0)
        h = mlm.emb(ids) + mlm.position
        maps = []
        n = len(words)
        for layer in mlm.encoder.layers:
            _, weights = layer.self_attn(
                h,
                h,
                h,
                key_padding_mask=mask,
                need_weights=True,
                average_attn_weights=False,
            )
            maps.append(weights[0, :, :n, :n].tolist())
            h = layer(h, src_key_padding_mask=mask)
        logits = mlm(ids)[0]
        logits[:3] = -torch.inf
        p = logits.softmax(0)
        lookup = {val: k for k, val in lexicon.items()}
        return jsonify(
            words=words,
            unknown=[w not in lexicon for w in words],
            maps=maps,
            top=[[lookup[j], float(p[j])] for j in logits.topk(3).indices.tolist()],
        )

    @app.post("/api/lab/latent")
    @torch.inference_mode()
    def latent():
        item = number("item", 9)
        seed = number("seed", 9999)
        t = number("mix", 100) / 100
        z = torch.randn(2, 48, generator=torch.Generator().manual_seed(seed))
        codes = torch.stack((z[0], torch.lerp(z[0], z[1], t), z[1]))
        fake = gan(codes, torch.full((3,), item))
        real = torch.tensor(sample(item)).float().reshape(1, -1) / 127.5 - 1
        batch = torch.cat([fake, real])
        d = judge(batch, torch.full((4,), item)).sigmoid().flatten()
        images = (batch.view(-1, 1, 28, 28) + 1) / 2
        predictions = vision(images).softmax(1)
        return jsonify(
            images=[
                {
                    "src": png(img[0].numpy() * 255),
                    "d": float(score),
                    "label": NAMES[int(p.argmax())],
                    "confidence": float(p[item]),
                }
                for img, score, p in zip(images, d, predictions)
            ],
            code=codes[1].tolist(),
            endpoints=z.tolist(),
        )
