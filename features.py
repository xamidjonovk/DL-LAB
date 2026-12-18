import re

import numpy as np

SENTIMENT = ["Salbiy", "Betaraf", "Ijobiy"]
KINDS = ["RNN", "LSTM", "GRU"]


def tokens(line):
    clean = re.sub("[’‘ʻʼ`´]", "'", line.lower())
    return re.findall("[a-zа-яёқғҳў]+(?:'[a-z]+)*|[0-9]+", clean)[:32]


def encode(words, vocab):
    ids = [vocab.get(w, 1) for w in words]
    return ids + [0] * (32 - len(ids))


def windows(rows):
    # Scale only by the past, independently at each prediction origin.
    rows = np.asarray(rows, dtype=np.float32)
    scale = rows[:, :28].mean(axis=1, keepdims=True).clip(min=1)
    return rows[:, :28] / scale, rows[:, 28:] / scale, scale
