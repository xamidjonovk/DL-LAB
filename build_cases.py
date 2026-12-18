"""Small repeatable models for the 8 classroom business decisions."""

import json
from pathlib import Path

import numpy as np
import torch
from torch import nn

import app
from features import encode, tokens

torch.set_num_threads(3)
torch.manual_seed(67)
rng = np.random.default_rng(34)
cases = {}


def fit(model, x, y, epochs, loss, lr=0.01):
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for _ in range(epochs):
        opt.zero_grad()
        loss(model(x), y).backward()
        opt.step()
    return model.eval()


def item(cells, scores, **kw):
    return dict(cells=cells, scores=[round(float(x), 5) for x in scores], **kw)


def tensor(x):
    return torch.as_tensor(x, dtype=torch.float32)


# A1. Impression history. Single sigmoid output (logistic regression).
x = tensor(rng.random((4000, 2)))
y = torch.bernoulli(torch.sigmoid(3 * x[:, 0] + 1.6 * x[:, 1] - 5.4))
ad = fit(nn.Linear(2, 1), x, y[:, None], 950, nn.BCEWithLogitsLoss(), 0.055)
cases[1] = []
for i, (a, b) in enumerate([(80, 55), (30, 20), (65, 85), (94, 90), (45, 15)]):
    p = ad(tensor([a / 100, b / 100])).sigmoid().item()
    cases[1].append(item([f"R-{i + 1}", a, b], [p]))

# A2. The training median and range are independent of these five deliveries.
cases[2] = []
train = [12, 16, 20, 24, 28, 32, 36]
for i, raw in enumerate([16, None, 25, 72, 34]):
    minutes = raw if raw is not None else int(np.median(train))
    cases[2].append(
        item(
            [f"K-{i + 1}", raw if raw is not None else "—", minutes],
            [minutes],
            scaled=(minutes - min(train)) / (max(train) - min(train)),
        )
    )

# A3. Matching two user preferences against two catalogue features.
x = tensor(rng.random((3200, 4)))
y = (torch.linalg.vector_norm(x[:, :2] - x[:, 2:], dim=1) < 0.49).float()
rec = fit(
    nn.Sequential(
        nn.Linear(4, 24), nn.ReLU(), nn.Linear(24, 12), nn.ReLU(), nn.Linear(12, 1)
    ),
    x,
    y[:, None],
    38,
    nn.BCEWithLogitsLoss(),
)
cases[3] = []
for name, a, b in [
    ("Til kursi", 98, 16),
    ("Poyga", 8, 95),
    ("So‘z o‘yini", 72, 84),
    ("Hisoblash", 58, 8),
    ("Viktorina", 63, 57),
]:
    p = rec(tensor([0.84, 0.31, a / 100, b / 100])).sigmoid().item()
    cases[3].append(item([name, a, b], [p]))

# A4. UCI handwritten digits. Held-out images, no overlap with training.
d = np.loadtxt("data/digits.csv.gz", delimiter=",")
x = tensor(d[:, :64].reshape(-1, 1, 8, 8) / 16)
y = torch.tensor(d[:, 64], dtype=torch.long)
digits = fit(
    nn.Sequential(
        nn.Conv2d(1, 16, 3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.Flatten(),
        nn.Linear(256, 10),
    ),
    x[:1400],
    y[:1400],
    50,
    nn.CrossEntropyLoss(),
)
p = digits(x[1400:]).softmax(1).detach()
cases[4] = []
for i in [
    0,
    1,
    2,
    int((p.argmax(1) != y[1400:]).nonzero()[0].item()),
    int(p.max(1).values.argmin()),
]:
    j = i + 1400
    cases[4].append(
        item(
            [f"№ {j + 1}", int(y[j]), int(p[i].argmax())],
            [p[i].max()],
            image=app.png(x[j, 0].numpy() * 255),
            bars=p[i].tolist(),
        )
    )

# A5. Chronological train split. Predict the next hour from 24 previous hours.
series = tensor(np.loadtxt("data/power-hourly.csv"))
rows = series.unfold(0, 25, 1)


class Load(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.core = getattr(nn, kind)(1, 12, batch_first=True)
        self.out = nn.Linear(12, 1)

    def forward(self, x):
        return self.out(self.core(x.unsqueeze(-1))[0][:, -1]).flatten()


train = rows[:2376]
models = [
    fit(Load(k), train[:, :-1], train[:, -1], 55, nn.MSELoss(), 0.025)
    for k in ("RNN", "LSTM", "GRU")
]
cases[5] = []
for j in range(2376, 2381):
    row = rows[j]
    pred = [net(row[None, :-1]).item() for net in models]
    cases[5].append(
        item(
            [f"{j + 25}", round(row[-2].item(), 3), round(row[-1].item(), 3)],
            pred,
            bars=row[:-1].tolist(),
        )
    )

# A6. Local Uzbek feedback model.
cases[6] = []
for i, text in enumerate(
    ["hali kelmadi", "ajoyib rahmat", "sifati juda yomon", "mos emas", "yaxshi"]
):
    ids = torch.tensor([encode(tokens(text), app.vocab)])
    p = app.language["NLP"](ids).softmax(1)[0].detach()
    cases[6].append(item([f"M-{i + 1}", text], [p[0]], bars=p.tolist()))

# A7. Word order changes the destination. Small independent encoder.
cities = ["toshkent", "buxoro", "samarqand", "qarshi", "nukus"]
queries = [(a, b) for a in range(5) for b in range(5) if a != b]


class Route(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb = nn.Embedding(5, 16)
        self.pos = nn.Parameter(torch.randn(2, 16))
        self.block = nn.TransformerEncoderLayer(16, 2, 32, batch_first=True)
        self.out = nn.Linear(16, 5)

    def forward(self, x):
        return self.out(self.block(self.emb(x) + self.pos).mean(1))


q = torch.tensor(queries)
route = fit(Route(), q, q[:, 1], 35, nn.CrossEntropyLoss())
cases[7] = []
for a, b in [(0, 1), (1, 0), (2, 3), (3, 4), (4, 2)]:
    p = route(torch.tensor([[a, b]])).softmax(1)[0].detach()
    cases[7].append(
        item(
            [cities[a].title(), cities[b].title(), cities[int(p.argmax())].title()],
            [p.max()],
            bars=p.tolist(),
        )
    )

# A8. Five conditional samples, inspected by the separate CNN.
with torch.inference_mode():
    z = torch.randn(5, 48, generator=torch.Generator().manual_seed(73))
    ids = torch.tensor([8, 7, 9, 3, 2])
    img = (app.gan(z, ids) + 1).view(5, 1, 28, 28) / 2
    p = app.vision(img).softmax(1)
    cases[8] = [
        item(
            [i + 1, app.NAMES[j], app.NAMES[int(p[i].argmax())]],
            [p[i, j]],
            image=app.png(img[i, 0].numpy() * 255),
            bars=p[i].tolist(),
        )
        for i, j in enumerate(ids)
    ]
Path("static/cases.json").write_text(
    json.dumps(cases, ensure_ascii=False), encoding="utf8"
)
for n, rows in cases.items():
    print(n, [r["scores"] for r in rows])
