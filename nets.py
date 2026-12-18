import torch
from torch import nn
from torch.nn.functional import one_hot


def cnn():
    return nn.Sequential(
        nn.Conv2d(1, 24, 3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.Conv2d(24, 48, 3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.Conv2d(48, 64, 3, padding=1),
        nn.ReLU(),
        nn.Flatten(),
        nn.Dropout(0.3),
        nn.Linear(64 * 7 * 7, 10),
    )


class Generator(nn.Module):
    def __init__(self):
        super().__init__()
        self.layers = nn.Sequential(
            nn.Linear(58, 192),
            nn.LeakyReLU(0.2),
            nn.Linear(192, 384),
            nn.BatchNorm1d(384),
            nn.LeakyReLU(0.2),
            nn.Linear(384, 784),
            nn.Tanh(),
        )

    def forward(self, noise, label):
        return self.layers(torch.cat([noise, one_hot(label, 10) * 3], 1))


class Discriminator(nn.Module):
    def __init__(self):
        super().__init__()
        self.layers = nn.Sequential(
            nn.Linear(794, 384),
            nn.LeakyReLU(0.2),
            nn.Dropout(0.3),
            nn.Linear(384, 192),
            nn.LeakyReLU(0.2),
            nn.Dropout(0.3),
            nn.Linear(192, 1),
        )

    def forward(self, image, label):
        return self.layers(torch.cat([image, one_hot(label, 10) * 3], 1))


class Demand(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.sequence = getattr(nn, kind)(1, 32, batch_first=True)
        self.head = nn.Linear(32, 7)

    def forward(self, x):
        hidden, _ = self.sequence(x.unsqueeze(-1))
        return self.head(hidden[:, -1]) + x[:, -7:] * 0.5


class Opinion(nn.Module):
    def __init__(self, size, attention):
        super().__init__()
        self.embed = nn.Embedding(size, 32, padding_idx=0)
        self.attention = attention
        if attention:
            self.pos = nn.Parameter(torch.randn(1, 32, 32) * 0.05)
            layer = nn.TransformerEncoderLayer(32, 4, 64, 0.12, batch_first=True)
            self.encoder = nn.TransformerEncoder(layer, 2, enable_nested_tensor=False)
        self.head = nn.Linear(32, 3)

    def forward(self, x):
        mask = x.eq(0)
        v = self.embed(x)
        if self.attention:
            v = self.encoder(v + self.pos, src_key_padding_mask=mask)
        v = v.masked_fill(mask.unsqueeze(-1), 0)
        return self.head(v.sum(1) / (~mask).sum(1, keepdim=True).clamp(min=1))


class MaskedWord(nn.Module):
    """Predict the one hidden token (id 2) using left and right context."""

    def __init__(self, size):
        super().__init__()
        self.emb = nn.Embedding(size, 32, padding_idx=0)
        self.position = nn.Parameter(torch.randn(1, 32, 32) * 0.15)
        block = nn.TransformerEncoderLayer(32, 4, 64, 0.1, batch_first=True)
        self.encoder = nn.TransformerEncoder(block, 2, enable_nested_tensor=False)
        self.output = nn.Linear(32, size)

    def forward(self, x):
        h = self.encoder(self.emb(x) + self.position, src_key_padding_mask=x.eq(0))
        return self.output(h[x.eq(2)])
