"""Render HyperFrames projects with their own synchronized narration."""

import json
import os
import subprocess
import sys
import time
from pathlib import Path

from build_movies import app, build, create, lessons, measured
from motion.voice import CREDIT, OUT, VOICE

os.environ["HF_TELEMETRY_DISABLED"] = "1"
work = Path(".render")
work.mkdir(exist_ok=True)
cli = (
    ["node", os.environ["HYPERFRAMES_CLI"]]
    if os.getenv("HYPERFRAMES_CLI")
    else [("npx.cmd" if os.name == "nt" else "npx"), "-y", "hyperframes@0.10.1"]
)
app.testing = True


def render(n, scenes):
    project = OUT / f"a{n}"
    info = project / "voice.json"
    for _ in range(180):
        if json.loads(info.read_text())["voice"] == VOICE:
            break
        time.sleep(2)
    else:
        raise RuntimeError("Run motion/voice.py first")
    with app.test_client() as client:
        build(n, scenes, measured(client, n))
    times = ",".join(str(round(t + 0.8, 3)) for scene in scenes for t in scene["cues"])
    master = work / f"hq-{n}.mp4"
    with (work / f"render-{n}.log").open("wb") as log:
        for cmd in [
            ["lint", project],
            ["validate", project],
            ["inspect", project, "--at", times],
            [
                "render",
                project,
                "--quality",
                "high",
                "--fps",
                "30",
                "--workers",
                "4",
                "--output",
                master.resolve(),
            ],
        ]:
            print(n, cmd[0], flush=True)
            subprocess.run(
                [*cli, *cmd],
                stdout=log,
                stderr=subprocess.STDOUT,
                check=True,
                timeout=800,
            )
    target = Path("static/videos") / f"DL-LAB-A{n}.mp4"
    target.parent.mkdir(parents=True, exist_ok=True)
    temp = work / target.name
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            master,
            "-i",
            project / "teacher.mp3",
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-threads",
            "8",
            "-crf",
            "21",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "112k",
            "-movflags",
            "+faststart",
            "-metadata",
            "comment=" + CREDIT + " https://huggingface.co/" + VOICE,
            "-metadata",
            f"title=DL-LAB A{n} · " + scenes[0]["heading"],
            temp,
        ],
        check=True,
    )
    temp.replace(target)
    print(n, target, target.stat().st_size, flush=True)


if __name__ == "__main__":
    for n, scenes in lessons():
        if len(sys.argv) == 1 or str(n) in sys.argv[1:]:
            render(n, scenes)
    create()
