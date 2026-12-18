"""Build synchronized Uzbek lessons with Gapiring by Gapi (Kyutai Pocket TTS)."""

import hashlib
import json
import os
import subprocess
import sys
from array import array
from math import sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "static" / "films"
VOICE = "islomov/gapi-uz-gapiring-v2"


def lessons():
    for block in (HERE / "teacher.txt").read_text(encoding="utf-8-sig").split("# ")[1:]:
        unit, *parts = block.split("@ ")
        scenes = []
        for part in parts:
            title, *phrases = part.strip().splitlines()
            name, heading = title.split(" | ")
            assert len(phrases) == 4
            scenes.append({"name": name, "heading": heading, "phrases": phrases})
        assert len(scenes) == 4
        yield int(unit), scenes


def spoken(s):
    return s.replace("‘", "'").replace("’", "'")


def levels(path):
    """20 envelope values per second for the caption meter."""
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-i",
            str(path),
            "-ar",
            "8000",
            "-ac",
            "1",
            "-f",
            "s16le",
            "-",
        ]
    )
    samples = array("h", raw)
    return [
        min(100, round(sqrt(sum(v * v for v in samples[i : i + 400]) / 400) / 38))
        for i in range(0, len(samples), 400)
    ]


REV = "6d66dbee4024c3a04b0ef7c74f035ff06251d758"
RATE = 24000
STYLE = {"voice": "m1", "role": "narrator", "manner": "article"}
CREDIT = "Gapiring by Gapi, an adaptation of Kyutai Pocket TTS (CC BY 4.0)"


def generate(unit, scenes, tts):
    import numpy as np

    folder = OUT / f"a{unit}"
    folder.mkdir(parents=True, exist_ok=True)
    phrases = [spoken(x) for s in scenes for x in s["phrases"]]
    chunks, starts = [], []

    def synth(text, seed):
        key = hashlib.sha256(str((text, REV, STYLE, seed)).encode()).hexdigest()
        cache = HERE.parent / ".render" / "speech" / (key + ".npy")
        cache.parent.mkdir(parents=True, exist_ok=True)
        if cache.exists():
            return np.load(cache)
        result = tts.speak(text, **STYLE, seed=seed)
        np.save(cache, result)
        return result

    def bounds(x):
        e = np.sqrt(np.mean(x[: len(x) // 240 * 240].reshape(-1, 240) ** 2, axis=1))
        a = np.where(e > 0.008)[0]
        return e, max(a[0] - 10, 0), min(a[-1] + 17, len(e))

    def add(x, pause):
        chunks.append(x)
        chunks.append(np.zeros(round(pause * RATE), np.float32))

    for j in range(0, 16, 2):
        a, b = phrases[j : j + 2]
        x = synth(a + " " + b, 0)
        e, left, right = bounds(x)
        # Locate the inter-sentence silence near the expected syllable ratio.
        target = left + (right - left) * len(a) / (len(a) + len(b))
        edges = np.flatnonzero(np.diff(np.r_[False, e < 0.007, False])).reshape(-1, 2)
        gaps = [
            (i, k)
            for i, k in edges
            if k - i >= 24
            and i > left + 110
            and k < right - 110
            and abs((i + k) / 2 - target) < min(125, (right - left) * 0.135)
        ]
        sec = sum(map(len, chunks)) / RATE
        starts.append(sec)
        pause = 0.46 if j % 4 else 0.22
        if gaps:
            i, k = max(
                gaps,
                key=lambda p: min(78, p[1] - p[0]) - abs(sum(p) / 2 - target) * 0.52,
            )
            starts.append(sec + (k - left) / 100)
            add(x[left * 240 : right * 240], pause)
            print(
                unit,
                j,
                round((k - i) / 100, 2),
                round(((k + i) / 2 - target) / 100, 2),
                flush=True,
            )
        else:
            print(unit, j, "separate", flush=True)
            for num, text in enumerate((a, b)):
                y = synth(text, 0)
                _, l, r = bounds(y)
                if num:
                    starts.append(sum(map(len, chunks)) / RATE)
                add(y[l * 240 : r * 240], pause if num else 0.3)
    audio = np.concatenate(chunks)
    path = folder / "teacher.mp3"
    tag = f"{CREDIT} https://huggingface.co/{VOICE}"
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "f32le",
            "-ar",
            str(RATE),
            "-ac",
            "1",
            "-i",
            "-",
            "-af",
            "highpass=f=65,loudnorm=I=-17:TP=-2:LRA=9",
            "-ar",
            str(RATE),
            "-b:a",
            "96k",
            "-metadata",
            "comment=" + tag,
            str(path),
        ],
        input=audio.tobytes(),
        check=True,
    )
    duration = float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "csv=p=0",
                str(path),
            ]
        )
    )
    obj = {
        "voice": VOICE,
        "revision": REV,
        "style": STYLE,
        "credit": CREDIT,
        "key": hashlib.sha256(str((REV, STYLE, phrases)).encode()).hexdigest(),
        "starts": [round(t, 3) for t in starts],
        "duration": duration,
        "levels": levels(path),
    }
    assert len(starts) == 16 and min(np.diff(starts + [duration])) > 1.25
    (folder / "voice.json").write_text(json.dumps(obj, indent=2))
    print("READY", unit, duration, flush=True)


if __name__ == "__main__":
    from gapiring import Gapiring

    tts = Gapiring("large", path=os.getenv("GAPIRING_PATH"), revision=REV, threads=2)
    for n, scenes in lessons():
        if len(sys.argv) == 1 or str(n) in sys.argv[1:]:
            generate(n, scenes, tts)
