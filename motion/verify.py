"""Local authoring checks. Supply HyperFrames CLI bin/hyperframes.mjs and animation-map.mjs paths."""

import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

os.environ["HF_TELEMETRY_DISABLED"] = "1"
out = Path(tempfile.gettempdir()) / "andoza-motion"
out.mkdir(exist_ok=True)
cli, script = sys.argv[1:3]


def check(n):
    folder = f"static/films/a{n}"
    chapters = json.loads(
        Path("static/films/chapters.json").read_text(encoding="utf-8")
    )[str(n)]
    times = ",".join(
        str(round(t + 1, 3)) for chapter in chapters for t in chapter["cues"]
    )
    for run in [
        [cli, "lint", folder],
        [cli, "validate", folder],
        [cli, "inspect", folder, "--at", times],
        [
            script,
            folder,
            "--out",
            str(out / f"map{n}"),
            "--frames",
            "3",
            "--width",
            "1440",
            "--height",
            "810",
        ],
    ]:
        label = run[1] if run[0] == cli else "map"
        with (out / f"{n}-{label}.log").open("wb") as output:
            result = subprocess.run(
                ["node", *run],
                check=True,
                stdout=output,
                stderr=subprocess.STDOUT,
                timeout=240,
            )
            print(n, label, result.returncode, flush=True)


with ThreadPoolExecutor(max_workers=2) as pool:
    list(pool.map(check, range(1, 9)))
