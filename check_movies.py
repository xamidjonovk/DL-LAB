"""Verify the local HyperFrames player, all scenes, and executable data walkthroughs."""

import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:5178/lab"
with sync_playwright() as pl:
    browser = pl.chromium.launch(headless=True, channel="chrome")
    p = browser.new_page(viewport={"width": 1440, "height": 940})
    p.set_default_timeout(11000)
    errors = []
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.on(
        "request",
        lambda r: (
            errors.append(r.url)
            if r.url.startswith("http")
            and not r.url.startswith("http://127.0.0.1:5178/")
            else None
        ),
    )

    def shot(name):
        p.screenshot(
            path=str(Path(tempfile.gettempdir()) / ("andoza-" + name + ".png"))
        )

    def fits():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), p.url

    def seek(t):
        p.eval_on_selector(
            "#seek", "(e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))}", t
        )

    lessons = p.request.get("http://127.0.0.1:5178/static/films/chapters.json").json()
    for unit in range(1, 9):
        p.goto(f"{base}#A{unit}-5")
        p.wait_for_function("()=>document.querySelector('#film')?.currentTime>6")
        chapters = lessons[str(unit)]
        duration = chapters[-1]["end"]
        assert (
            p.evaluate("film.ready")
            and abs(p.evaluate("film.duration") - duration) < 0.05
        )
        frame = p.frames[-1]
        if unit == 4:
            shot("movie")
        fits()
        p.click("#watch")
        p.wait_for_function(
            "!film.paused && film.currentTime>0.15 && film.currentTime<3"
        )
        frame.wait_for_function(
            "()=>!teacher.paused && !teacher.muted && teacher.volume>0 && teacher.currentTime>.18 && teacher.currentTime<4"
        )
        p.click("#sound")
        frame.wait_for_function("()=>teacher.muted")
        p.click("#sound")
        frame.wait_for_function("()=>!teacher.muted")
        p.click("#caption summary")
        frame.wait_for_function("teacher.paused")
        p.wait_for_function("film.paused")
        p.click("#caption summary")
        p.wait_for_function("film.paused")
        if unit == 1:
            p.check("#single")
            p.select_option("#speed", "2")
            boundary = chapters[0]["end"]
            seek(boundary - 0.94)
            p.click("#watch")
            p.wait_for_function("b=>film.paused && film.currentTime>b-.65", arg=boundary)
            p.click("#watch")
            p.wait_for_function("b=>film.currentTime>b+.25", arg=boundary)
            p.uncheck("#single")
        p.click('[data-part="2"]')
        p.wait_for_function(
            "b=>film.currentTime>b+.54 && !film.paused", arg=chapters[2]["start"]
        )
        frame.wait_for_function("()=>!teacher.paused&&teacher.readyState>=3")
        delta = frame.evaluate(
            f"Math.abs(teacher.currentTime-window.__timelines.a{unit}.time())"
        )
        print("sync", round(delta, 3))
        assert delta < 0.36
        p.get_by_role("button",name="Pauza").last.wait_for()
        p.click("#watch")
        frame.wait_for_function("teacher.paused")
        for j in [2, 3, 1, 0]:
            for k, cue in enumerate(chapters[j]["cues"]):
                seek(cue + 1.25)
                frame.wait_for_function(
                    "beat=>Number(document.querySelector('canvas').dataset.beat)===beat",
                    arg=4 * j + k,
                )
                assert (
                    frame.locator("#speech").inner_text() == chapters[j]["phrases"][k]
                )
                assert frame.evaluate(
                    "speech.offsetHeight<=108 && document.querySelector('header').offsetHeight<76"
                )
                assert frame.evaluate(
                    "Math.abs(teacher.currentTime-" + str(cue + 1.25) + ")<0.2"
                )
            assert p.get_attribute(f'[data-part="{j}"]', "aria-current") == "true"
            assert len(p.inner_text("#caption strong")) > 5
            p.click("#caption summary")
            assert p.locator("#caption details p").is_visible()
            p.click("#caption summary")
        if unit == 8:
            seek(duration - 0.65)
            p.click("#watch")
            p.wait_for_function(
                "end=>film.paused && film.currentTime>end-.16", arg=duration
            )
        p.click(".cinema+.task a")
        p.wait_for_selector("#work .py .token")
        assert p.locator("[data-example]").count() == 5
        fits()
        p.select_option("#sampleRow", "3")
        assert p.inner_text("#stepTitle").startswith("4-")
        for row in [4, 0]:
            p.click(f'[data-example="{row}"] button')
            assert p.inner_text("#stepTitle").startswith(str(row + 1) + "-")
            for i in range(p.locator("#steps button").count()):
                p.locator("#steps button").nth(i).click()
                assert p.inner_text("#work pre.py").strip()
                assert p.locator(".out > *").count() > 1
                assert p.evaluate(
                    "document.querySelector('.out').scrollWidth <= document.querySelector('.out').clientWidth+1"
                ), (unit, i)
        if unit == 4:
            shot("cnn")
        print("A", unit, "OK", flush=True)
    p.goto(f"{base}#A1-1")
    for count in range(1, 6):
        p.select_option("#arity", label=str(count))
        assert p.locator("#weights input:visible").count() == count
        assert "NaN" not in p.inner_text("#calc")
    p.set_viewport_size({"width": 390, "height": 844})
    for unit in range(1, 9):
        p.goto(f"{base}#A{unit}-5")
        p.wait_for_function("()=>document.querySelector('#film')?.currentTime>6")
        fits()
        p.click(".cinema+.task a")
        p.wait_for_selector("#work .py")
        for i in range(p.locator("#steps button").count()):
            p.locator("#steps button").nth(i).click()
            fits()
            assert p.evaluate(
                "document.querySelector('.out').scrollWidth <= document.querySelector('.out').clientWidth+1"
            ), (unit, i)
    browser.close()
    assert not errors, errors
    print("Mobile, offline and console checks OK")
