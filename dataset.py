import concurrent.futures
import gzip
import hashlib
import pathlib

import numpy as np
import requests

ROOT = pathlib.Path(__file__).resolve().parent
DATA, MODELS = ROOT / "data", ROOT / "models"
NAMES = [
    "Futbolka",
    "Shim",
    "Sviter",
    "Ko‘ylak",
    "Palto",
    "Sandal",
    "Erkaklar ko‘ylagi",
    "Krossovka",
    "Sumka",
    "Etik",
]
FILES = {
    "train-images-idx3-ubyte.gz": "8d4fb7e6c68d591d4c3dfef9ec88bf0d",
    "train-labels-idx1-ubyte.gz": "25c81989df183df01b3e8a0aad5dffbe",
    "t10k-images-idx3-ubyte.gz": "bef4ecab320f06d8554ea6380940ec79",
    "t10k-labels-idx1-ubyte.gz": "bb300cfdad3c16e7a12a480ee83cd310",
}


def fetch(name):
    path = DATA / name
    if not path.exists() or hashlib.md5(path.read_bytes()).hexdigest() != FILES[name]:
        res = requests.get(
            "https://storage.googleapis.com/tensorflow/tf-keras-datasets/" + name,
            timeout=100,
        )
        res.raise_for_status()
        if hashlib.md5(res.content).hexdigest() != FILES[name]:
            raise ValueError(name)
        path.write_bytes(res.content)
    buf = gzip.decompress(path.read_bytes())
    if "images" in name:
        return np.frombuffer(buf, np.uint8, offset=16).reshape(-1, 28, 28)
    return np.frombuffer(buf, np.uint8, offset=8)


def fashion():
    DATA.mkdir(exist_ok=True)
    MODELS.mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        x, y, xt, yt = pool.map(fetch, FILES)
    idx = np.random.default_rng(42).permutation(len(y))
    return [(x[i], y[i]) for i in (idx[:54000], idx[54000:])] + [(xt, yt)]


if __name__ == "__main__":
    print([len(y) for x, y in fashion()])
