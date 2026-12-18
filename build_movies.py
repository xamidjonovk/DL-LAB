"""Build eight standalone narrated HyperFrames lessons using saved model examples."""

import base64
import io
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image

from app import app, demo_images, mlm
from motion.voice import OUT, lessons

ROOT = Path(__file__).resolve().parent


def raster(src):
    # Recover the exact intensity field displayed by the laboratory.
    with Image.open(io.BytesIO(base64.b64decode(src.split(",")[1]))) as im:
        return np.asarray(im).tolist()


def measured(client, n):
    row = client.get(f"/api/lab/head/{n}").json["rows"][int(n == 7)]
    steps = row["steps"]
    for s in steps:
        for key in ("code", "text", "label", "size"):
            s.pop(key, None)
        if "images" in s:
            s["images"] = [raster(o["src"]) for o in s["images"]]
    if n == 7:
        steps[1]["position"] = (
            mlm.position[0, : len(steps[1]["heat"])].detach().numpy().round(6).tolist()
        )
    image = raster(row["cells"][0]) if n in (1, 2, 3, 4, 8) else []
    if n == 5:
        images, labels = demo_images()
        image = images[np.flatnonzero(labels == 7)[0]].tolist()
    return {"steps": steps, "image": image}


def build(n, scenes, data):
    folder = OUT / f"a{n}"
    info = json.loads((folder / "voice.json").read_text())
    duration = info["duration"]
    marks = [max(0, round(t - 0.1, 3)) for t in info["starts"]] + [duration]
    for j, scene in enumerate(scenes):
        scene.update(
            start=marks[4 * j],
            end=marks[4 * j + 4],
            cues=marks[j * 4 : j * 4 + 4],
            explain=" ".join(scene["phrases"]),
        )
    data.update(unit=n, scenes=scenes, marks=marks, levels=info["levels"])
    for asset in [
        "motion/stage.js",
        "static/vendor/gsap.min.js",
        "static/Manrope-OFL.txt",
        "motion/blueprint/hyperframes.json",
    ]:
        shutil.copyfile(ROOT / asset, folder / Path(asset).name)
    html = (ROOT / "motion" / "stage.html").read_text(encoding="utf-8-sig")
    for key, value in {
        "UNIT": str(n),
        "TIME": str(duration),
        "FONT": base64.b64encode(
            (ROOT / "static" / "manrope.woff2").read_bytes()
        ).decode(),
        "DATA": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
            "<", "\\u003c"
        ),
    }.items():
        html = html.replace("%%" + key + "%%", value)
    (folder / "index.html").write_text(html, encoding="utf-8")


def create():
    chapters = {}
    app.testing = True
    with app.test_client() as client:
        for n, scenes in lessons():
            build(n, scenes, measured(client, n))
            chapters[n] = scenes
    (OUT / "chapters.json").write_text(
        json.dumps(chapters, ensure_ascii=False, indent=2), encoding="utf-8"
    )


if __name__ == "__main__":
    create()
