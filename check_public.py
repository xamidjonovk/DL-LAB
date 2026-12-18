"""Compare the browser-only public build against local PyTorch inference."""

import sys

import numpy as np
from playwright.sync_api import sync_playwright

from app import app

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5183/"
cases = [
    ("lab/latent", {"item": 9, "seed": 12, "sample": 12, "mix": 36}),
    ("lab/attention", {"text": "mahsulot narxi _ turadi"}),
    ("lab/text", {"text": "sifati juda yomon"}),
    ("lab/series", {"item": 6, "offset": 3, "last": 50}),
    ("lab/pixels", {"item": 9, "sample": 4}),
    ("image", {"item": 2, "sample": 1}),
    ("review", {"text": "ajoyib rahmat\nyomon"}),
    ("word", {"text": "mahsulot narxi _ turadi"}),
    ("plan", {"stock": 124, "item": 7, "model": "LSTM"}),
]


def compare(a, b):
    if isinstance(a, dict):
        for k, v in a.items():
            if k not in ("image", "src"):
                compare(v, b[k])
    elif isinstance(a, list) and a and not isinstance(a[0], (float, int)):
        assert len(a) == len(b)
        for v, w in zip(a, b):
            compare(v, w)
    elif isinstance(a, (list, int, float)):
        np.testing.assert_allclose(a, b, atol=1e-4)
    else:
        assert a == b, (a, b)


with sync_playwright() as pl, app.test_client() as client:
    browser = pl.chromium.launch(headless=True, channel="chrome")
    p = browser.new_page(viewport={"width": 1400, "height": 950})
    p.set_default_timeout(10000)
    err = []
    p.on("pageerror", lambda e: err.append(str(e)))
    p.goto(base + "#A1-6")
    for path, d in cases:
        local = client.post("/api/" + path, data=d).json
        online = p.evaluate(
            "async ([u,d])=>(await localInference('/api/'+u,{body:new URLSearchParams(d)})).json()",
            [path, d],
        )
        assert "error" not in online, online
        compare(local, online)
        print(path, "OK")
    for w in [1400, 390]:
        p.set_viewport_size({"width": w, "height": 960})
        for i in range(1, 9):
            p.goto(base + f"#A{i}-6")
            p.wait_for_selector("#caseDecision")
            assert p.locator("#examples tr").count() == 5
            if i == 4 and w == 1400:
                p.screenshot(path=".render/business.png", full_page=True)
            p.locator("#examples button").nth(4).click()
            assert "5-namuna" in p.inner_text("#caseTitle")
            p.locator("#rule").fill("0")
            if i == 5:
                p.select_option("#powerModel", "GRU")
            p.click("#caseReset")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                i,
                w,
            )
            assert "undefined" not in p.inner_text(".biz")
            print(i, w, "OK")
    assert not err, err
    browser.close()
