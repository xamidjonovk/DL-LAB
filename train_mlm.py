import json

import torch

from dataset import MODELS, NAMES
from features import encode, tokens
from nets import MaskedWord
from training import fit, seed

# Train on varying products and hold out product/phrase combinations.
templates = [
    "narxi qancha turadi",
    "narxi juda qimmat ekan",
    "narxi ancha arzon ekan",
    "sifati juda yaxshi ekan",
    "sifati juda yomon ekan",
    "sifati menga yoqdi",
    "qachon yetib keladi",
    "bugun yetib keldi",
    "kecha yetib keldi",
    "menga mos keldi",
    "menga juda yoqdi",
    "menga mos kelmadi",
    "o'lchami kichik ekan",
    "o'lchami katta ekan",
    "o'lchami to'g'ri keldi",
    "qora rangda bormi",
    "oq rangda bormi",
    "qanday ranglari bor",
    "qachon sotuvga chiqadi",
    "hali sotuvda bormi",
    "qayerdan sotib olsam bo'ladi",
    "sotib olish mumkinmi",
    "yetkazib berish bepulmi",
    "yetkazib berish qancha turadi",
    "buyurtma bersam bo'ladimi",
    "bugun buyurtma berdim",
    "qaytarib bersam bo'ladimi",
    "rangi juda chiroyli",
    "rangi tez o'chdi",
    "rangi menga yoqmadi",
    "matosi juda yumshoq",
    "tikilishi juda yaxshi",
    "juda qulay ekan",
    "juda sifatli ekan",
]


def masked_examples():
    for i, phrase in enumerate(templates):
        for j, product in enumerate(["bu", "mahsulot", *NAMES]):
            offset = (i + j) % (2 + len(NAMES))
            split = 1 if offset == 0 else 2 if offset == 1 else 0
            words = tokens(phrase)
            for pos, target in enumerate(words):
                masked = words.copy()
                masked[pos] = "_"
                yield split, tokens(product) + masked, target


if __name__ == "__main__":
    seed()
    subjects = ["bu", "mahsulot", *NAMES]
    vocab = {
        w: i + 3
        for i, w in enumerate(
            sorted({w for s in templates + subjects for w in tokens(s)})
        )
    }
    vocab["_"] = 2
    (MODELS / "lexicon.json").write_text(json.dumps(vocab), encoding="utf8")
    parts = [[], [], []]
    for split, words, target in masked_examples():
        parts[split].append((encode(words, vocab), vocab[target]))
    splits = [(torch.tensor(x), torch.tensor(y)) for x, y in (zip(*p) for p in parts)]
    fit("MLM", MaskedWord(len(vocab) + 2), splits, epochs=20, batch=64, lr=0.004)
