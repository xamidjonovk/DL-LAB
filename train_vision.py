import torch
from torch import nn

from dataset import MODELS, fashion
from nets import Discriminator, Generator, cnn
from training import fit, report, seed


def train_gan(splits, classifier, epochs=35):
    generator, judge = Generator(), Discriminator()
    opt_g = torch.optim.Adam(generator.parameters(), lr=0.00025, betas=(0.5, 0.999))
    opt_d = torch.optim.Adam(judge.parameters(), lr=0.0002, betas=(0.5, 0.999))
    bce = nn.BCEWithLogitsLoss()
    x, y = splits[0]
    x = x.flatten(1) * 2 - 1
    history = []
    noise = torch.randn(500, 48)
    categories = torch.arange(10).repeat(50)
    classifier.eval()
    for epoch in range(epochs):
        generator.train()
        totals = torch.zeros(2)
        for idx in torch.randperm(len(x)).split(256):
            real, labels = x[idx], y[idx]
            fake = generator(torch.randn(len(idx), 48), labels)
            one = torch.ones(len(idx), 1)
            opt_d.zero_grad()
            d = (
                bce(judge(real, labels), one * 0.9)
                + bce(judge(fake.detach(), labels), one * 0)
            ) / 2
            d.backward()
            opt_d.step()
            opt_g.zero_grad()
            g = bce(judge(fake, labels), one)
            g.backward()
            opt_g.step()
            totals += torch.tensor([g.item(), d.item()]) * len(idx)
        generator.eval()
        with torch.no_grad():
            samples = (generator(noise, categories) + 1) / 2
            pred = classifier(samples.view(-1, 1, 28, 28)).argmax(1)
            match = (pred == categories).float().mean().item()
            diversity = samples.view(50, 10, 784).std(0).mean().item()
        history.append([*(totals / len(x)).tolist(), match])
        print("GAN", epoch + 1, history[-1], flush=True)
        torch.save(generator.state_dict(), MODELS / "GAN.pt")
        report("GAN", history, [splits[0]], match=match, diversity=diversity)
    torch.save(judge.state_dict(), MODELS / "discriminator.pt")


if __name__ == "__main__":
    seed()
    sets = [
        (torch.tensor(x[:, None], dtype=torch.float32) / 255, torch.tensor(y).long())
        for x, y in fashion()
    ]
    model = fit("CNN", cnn(), sets, epochs=8, batch=256, lr=0.0015)
    train_gan(sets, model)
