import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:5178/lab"
ready = [
    "#neuron svg",
    "#pick",
    "#xor",
    "#pick",
    "#hidden h3",
    "#tokens button",
    ".att button",
    "#triptych img",
]
with sync_playwright() as pl:
    browser = pl.chromium.launch(headless=True, channel="chrome")
    p = browser.new_page(viewport={"width": 1440, "height": 960})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on(
        "response",
        lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None,
    )
    p.set_default_timeout(15000)

    def snap(name):
        p.screenshot(
            path=str(Path(tempfile.gettempdir()) / ("andoza-" + name + ".png")),
            full_page=True,
        )

    def go(i, t=1):
        p.goto(f"{base}#A{i}-{t}")
        p.wait_for_selector(
            [ready[i - 1], ".formula", "#history .lc-plot"][t - 1]
        )
        p.evaluate("document.fonts.ready")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (i, t)

    try:
        for i in range(1, 9):
            go(i)
            print(i, p.locator("h1").inner_text(), flush=True)
            if i == 3:
                p.click("#many")
                assert "4 / 4" in p.inner_text("#ep")
                p.select_option("#arch", "0")
                p.click("#many")
                assert "4 / 4" not in p.inner_text("#ep")
            snap("lab" + str(i))
            for t in [2, 3]:
                go(i, t)
                if t == 2:
                    p.locator(".blocks button").last.click()
                    assert (
                        p.locator(".blocks button").last.get_attribute("aria-pressed")
                        == "true"
                    )
                if i == 1:
                    snap("tab" + str(t))

        go(1)
        p.click("#advance")
        assert "1." in p.inner_text("#explain")
        p.click("#change")
        assert p.locator("#x0").is_visible()
        assert p.locator("#tabs a").all_inner_texts() == ["Nazariya","Amaliy"]
        p.click("#guide")
        p.click("#modal summary")
        p.evaluate("window.print=()=>{}")
        p.click("#printSheet")
        p.emulate_media(media="print")
        assert p.locator(".handout").is_visible()
        assert p.locator(".handout tr").count() == 4
        p.emulate_media(media="screen")
        p.click("#teach")
        p.keyboard.press("ArrowLeft")
        p.wait_for_selector(".comparison")
        p.keyboard.press("ArrowLeft")
        p.wait_for_selector("#film")
        p.keyboard.press("ArrowLeft")
        p.wait_for_selector(".formula")
        p.keyboard.press("4")
        p.wait_for_url(base + "#A4-2")
        p.click("#tabs a:last-child")
        p.wait_for_selector("#pick")
        snap("present")
        p.click("#teach")
        p.set_viewport_size({"width": 1280, "height": 720})
        go(1)
        snap("wide")
        p.set_viewport_size({"width": 390, "height": 844})
        for i in range(1, 9):
            go(i)
            snap("mobile" + str(i))
            for t in [2, 3]:
                go(i, t)
    finally:
        print("Errors", errors)
        if errors or p.locator("#error:visible").count():
            snap("err")
        browser.close()
    assert not errors
