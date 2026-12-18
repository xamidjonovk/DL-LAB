import csv
import json
from datetime import date, timedelta

import numpy as np
import torch

from dataset import DATA, MODELS, NAMES
from features import KINDS, SENTIMENT, encode, tokens, windows
from nets import Demand, Opinion
from training import fit, seed

# Each split has its own set of phrases. The product names are shared.
PHRASES = [
    [
        "yomon|juda yomon|menga yoqmadi|umuman yoqmadi|sifati past|sifatsiz|kichik keldi|katta keldi|juda qimmat|yirtilgan|noqulay|nuqsonli ekan|tez buzildi|rangi o'chdi|xafa bo'ldim|tavsiya qilmayman|kech keldi|kutganimdek emas|mos kelmadi|qaytarmoqchiman|yaxshi emas|yoqimli emas|zo'r emas|qulay emas|arzimaydi|o'lchami kichik|sifati yomon|afsuslandim|tor ekan|tikilishi yomon|juda yupqa|sifatli emas|yoqmadi afsus|qimmat ekan",
        "narxi qancha|qachon keladi|bor ekan|bugun keldi|qora rangda|yetib keldi|hali sinamadim|o'rtacha|oddiy|yomon ham yaxshi ham emas|qancha turadi|bormi|buyurtma berdim|necha pul|oqi bormi|o'lchami qanday|qanday ranglari bor|sotuvda bormi|qachon yetkaziladi|kecha oldim|narxini ayting|yetkazib berish bormi|mavjudmi|haqida ma'lumot kerak|o'lchami 42|rangi ko'k",
        "yaxshi|zo'r|juda zo'r|a'lo|ajoyib|sifatli|chiroyli|qulay|arzon|menga yoqdi|juda yoqdi|yaxshi ekan|tavsiya qilaman|xursandman|rahmat|mos keldi|tez keldi|juda chiroyli|sifati yuqori|juda qulay|sifati zo'r|narxiga arziydi|mamnunman|yomon emas|qimmat emas|noqulay emas|gap yo'q|olishga arziydi|yumshoq|a'lo darajada|juda yaxshi|juda sifatli|razmeri mos|o'lchami to'g'ri",
    ],
    [
        "juda sifatsiz|menga mos kelmadi|rangi yoqmadi|juda noqulay|sifati yaxshi emas",
        "qora rangda bormi|bugun yetib keldi|narxi necha pul|qachon sotuvda|o'lchami qancha",
        "juda a'lo|menga juda yoqdi|narxi arzon|ajoyib ekan|juda yumshoq",
    ],
    [
        "sifati juda yomon|umuman mos kelmadi|menga katta keldi|olishga arzimaydi|juda tor ekan|menga qulay emas|rangi umuman yoqmadi|juda kech keldi|umuman yaxshi emas",
        "oq rangda bormi|necha pul turadi|qachon yetib keladi|qora rangda mavjudmi|qanday o'lchami bor|kecha buyurtma berdim|rangi qanday|yetkazib berish qancha|bugun oldim",
        "sifati juda yaxshi|chiroyli va qulay|menga mos keldi|sifatli ekan|juda tez keldi|zo'r tavsiya qilaman|juda chiroyli ekan|sifati yomon emas|yoqdi rahmat",
    ],
]


def language():
    rows, seen = [], set()
    with (DATA / "reviews.csv").open("w", encoding="utf-8-sig", newline="") as out:
        writer = csv.writer(out)
        writer.writerow(["split", "text", "sentiment"])
        for split, groups in zip(["train", "validation", "test"], PHRASES):
            entries = []
            for label, group in enumerate(groups):
                for phrase in group.split("|"):
                    for item in [
                        "",
                        *NAMES,
                        "mahsulot",
                        "bu",
                        "kiyim",
                        "buyum",
                        "bu model",
                        "olgan kiyimim",
                    ]:
                        line = (item + " " + phrase).strip()
                        words = tokens(line)
                        key = tuple(words)
                        if key in seen:
                            continue
                        seen.add(key)
                        writer.writerow([split, line, SENTIMENT[label]])
                        entries.append((words, label))
            rows.append(entries)
    vocab = {w: i + 2 for i, w in enumerate(sorted({w for a, b in rows[0] for w in a}))}
    (MODELS / "vocab.json").write_text(json.dumps(vocab), encoding="utf8")
    sets = [
        (
            torch.tensor([encode(a, vocab) for a, b in part]),
            torch.tensor([b for a, b in part]),
        )
        for part in rows
    ]
    for name in ["NLP", "Transformer"]:
        fit(
            name,
            Opinion(len(vocab) + 2, name == "Transformer"),
            sets,
            epochs=24,
            batch=64,
            lr=0.004,
        )


def series():
    rng = np.random.default_rng(42)
    n = 910
    day = np.arange(n)
    rows = []
    for k, base in enumerate([23, 14, 18, 17, 11, 12, 13, 21, 16, 15]):
        weekly = np.array([0.87, 0.84, 0.95, 1.0, 1.12, 1.41, 1.23])[day % 7]
        cycle = (
            1
            + 0.28 * np.cos(day * 2 * np.pi / 365 + k * 1.3)
            + 0.10 * np.sin(day * 0.068 + k)
        )
        intensity = base * weekly * cycle * (0.82 + 0.3 * day / n)
        rows.append(rng.poisson(intensity))
    sales = np.array(rows)
    with (DATA / "sales.csv").open("w", encoding="utf-8-sig", newline="") as out:
        writer = csv.writer(out)
        writer.writerow(["date", *NAMES])
        for i, row in enumerate(sales.T):
            writer.writerow([date(2024, 1, 1) + timedelta(days=i), *row])
    sets = []
    for start, stop in [(28, 637), (637, 773), (773, n)]:
        # None of the seven target days can cross a split boundary.
        a = np.concatenate([sales[:, i - 28 : i + 7] for i in range(start, stop - 6)])
        x, y, _ = windows(a)
        sets.append((torch.tensor(x), torch.tensor(y)))
    for kind in KINDS:
        fit(kind, Demand(kind), sets, epochs=24, batch=128, lr=0.004, regression=True)
    x, y = sets[-1]
    (MODELS / "seasonal.json").write_text(
        json.dumps({"test": (x[:, -7:] - y).abs().mean().item()})
    )


if __name__ == "__main__":
    seed()
    series()
    language()
