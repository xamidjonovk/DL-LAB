import copy
import json

import torch
from torch import nn

from dataset import MODELS


def seed():
    torch.manual_seed(42)
    torch.set_num_threads(5)
    MODELS.mkdir(exist_ok=True)


def report(name, history, splits, **scores):
    values = dict(history=history, counts=[len(y) for x, y in splits], **scores)
    (MODELS / (name + ".json")).write_text(json.dumps(values), encoding="utf8")
    print(name, scores, flush=True)


def fit(name, net, splits, epochs=10, batch=128, lr=0.002, regression=False):
    optimizer = torch.optim.AdamW(net.parameters(), lr=lr)
    criterion = nn.SmoothL1Loss() if regression else nn.CrossEntropyLoss()

    @torch.no_grad()
    def evaluate(data):
        net.eval()
        x, y = data
        pred = torch.cat([net(b) for b in x.split(256)])
        score = (
            (pred - y).abs().mean()
            if regression
            else (pred.argmax(1) == y).float().mean()
        )
        return criterion(pred, y).item(), score.item()

    x, y = splits[0]
    history, best = [], float("inf")
    for epoch in range(epochs):
        net.train()
        loss_sum = 0
        for idx in torch.randperm(len(y)).split(batch):
            optimizer.zero_grad()
            loss = criterion(net(x[idx]), y[idx])
            loss.backward()
            torch.nn.utils.clip_grad_norm_(net.parameters(), 1.0)
            optimizer.step()
            loss_sum += loss.item() * len(idx)
        val, score = evaluate(splits[1])
        history.append([loss_sum / len(y), val, score])
        print(name, epoch + 1, history[-1], flush=True)
        if val < best:
            best, state = val, copy.deepcopy(net.state_dict())
    net.load_state_dict(state)
    torch.save(state, MODELS / (name + ".pt"))
    report(
        name,
        history,
        splits,
        test=evaluate(splits[2])[1],
        validation=evaluate(splits[1])[1],
    )
    return net
