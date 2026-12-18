"""Build the public, browser-only DL-LAB from the local Flask project."""

import json
import shutil
import sys
from pathlib import Path

import numpy as np
import torch

import app as src
from features import SENTIMENT

pages = "--github-pages" in sys.argv
dest = Path(".render/pages/DL-LAB") if pages else Path("sites/neurolab/dist")
data = dest / "learn"
data.mkdir(parents=True, exist_ok=True)
(dest / "andoza").mkdir(exist_ok=True)
(dest / "lab").mkdir(exist_ok=True)
src.app.testing = True


def save(name, obj):
    (data / f"{name}.json").write_text(
        json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf8"
    )


def model(name, net):
    state = net if isinstance(net, dict) else net.state_dict()
    sizes = {}
    with (data / (name + ".bin")).open("wb") as f:
        for key, arr in state.items():
            a = np.asarray(arr, dtype="<f4")
            sizes[key] = a.size
            a.tofile(f)
    return sizes


def frontend():
    shutil.copytree(
        "static",
        dest / "static",
        dirs_exist_ok=True,
        ignore=shutil.ignore_patterns(
            ".hyperframes", "voice.json", "hyperframes.json", "*.log", "*.mp4"
        ),
    )
    shutil.copyfile("browser_inference.js", dest / "static" / "inference.js")
    shutil.copyfile("data/sales.csv", dest / "sample.csv")
    with src.app.test_client() as client:
        for path, output in [("/lab", "index.html"), ("/", "andoza/index.html")]:
            page = (
                client.get(path)
                .get_data(as_text=True)
                .replace("<head>", '<head><script src="/static/inference.js"></script>')
            )
            page = page.replace('href="/#savdo"', 'href="/andoza/#savdo"').replace(
                'href="/sample.csv"', 'download href="/sample.csv"'
            )
            (dest / output).write_text(page, encoding="utf8")
        shutil.copyfile(dest / "index.html", dest / "lab/index.html")
        for i in range(1, 9):
            save("head" + str(i), client.get("/api/lab/head/" + str(i)).json)
        save("metrics", client.get("/api/metrics").json)
    for name in ("app", "lab", "demos", "walkthrough", "compare"):
        js = dest / "static" / f"{name}.js"
        code = (
            js.read_text(encoding="utf8")
            .replace('fetch("/api/', 'localInference("/api/')
            .replace(
                "/static/videos/",
                "https://github.com/xamidjonovk/DL-LAB/releases/download/v1.0/",
            )
            .replace('href="/#', 'href="/andoza/#')
            .replace('frame.src = "/lab"', 'frame.src = "/"')
        )
        # The hosted player is same-origin and plays only our own compositions.
        code = code.replace(" sandbox-origin ", " ").replace(
            'unit + "/index.html"', 'unit + "/"'
        )
        js.write_text(code, encoding="utf8")


def github_pages():
    """Mount the site at /DL-LAB/ without changing local API identifiers."""
    prefix = "/DL-LAB"
    (dest / ".nojekyll").touch()
    files = [dest / sub / "index.html" for sub in (".", "lab", "andoza")]
    for path in [*files, *(dest / "static").glob("*.js")]:
        text = path.read_text(encoding="utf8")
        for url in ("/static/", "/learn/", "/sample.csv", "/andoza/"):
            text = text.replace('"' + url, '"' + prefix + url)
        text = text.replace('frame.src = "/"', f'frame.src = "{prefix}/"')
        path.write_text(text, encoding="utf8")


def weights():
    sizes = {
        name: model(name, net)
        for name, net in {
            **src.predictors,
            **src.language,
            "MLM": src.mlm,
            "vision": src.vision,
            "gan": src.gan,
            "judge": src.judge,
            "ann": {"w": src.w.T.copy(), "b": src.b, "v": src.v.T.copy(), "c": src.c},
        }.items()
    }
    first = src.vision[0]
    save(
        "layout",
        {
            "sizes": sizes,
            "names": src.NAMES,
            "labels": SENTIMENT,
            "lex": src.lexicon,
            "vocab": src.vocab,
            "kernel": first.weight[:, 0].tolist(),
            "bias": first.bias.tolist(),
        },
    )
    x, y = src.demo_images()
    for i in range(10):
        x[y == i].tofile(data / f"sample{i}.bin")
    noise = torch.Generator()
    # Same random vectors for the 10,000 lesson seeds, fetched in small chunks.
    for i in range(0, 10000, 250):
        with (data / f"z{i // 250}.bin").open("wb") as f:
            for seed in range(i, i + 250):
                torch.randn(2, 48, generator=noise.manual_seed(seed)).numpy().tofile(f)


if __name__ == "__main__":
    frontend()
    if pages:
        github_pages()
    if "--quick" not in sys.argv:
        weights()
