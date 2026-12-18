"""Exercise all examples in each supported build and the lesson navigation."""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5178/lab"
shots = Path(".render")
shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, channel="chrome")
    p = browser.new_page()
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.set_default_timeout(16000)
    for width in [1440, 390]:
        p.set_viewport_size({"width": width, "height": 940})
        for i in range(1, 9):
            p.goto(f"{url}#A{i}-2")
            p.locator(".comparison-link").click()
            p.wait_for_selector(".sample strong")
            assert p.url.endswith(f"#A{i}-7")
            assert p.locator("header .tools button").count() == 1
            assert p.locator("#tabs a").count() == 7
            assert p.locator(".applications section a").count() >= 1
            if i in (4, 5, 8):
                p.screenshot(
                    path=str(shots / f"compare-{i}-{width}.png"), full_page=True
                )
            choices = p.locator("[data-variant]")
            for j in range(choices.count()):
                choices.nth(j).click()
                p.wait_for_selector(".sample strong")
                assert p.locator(".sample strong").count() == (3 if i in (5, 8) else 2)
                assert not p.inner_text("#compareStatus")
                assert "undefined" not in p.inner_text("#stage")
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                    i,
                    j,
                    width,
                )
                if i == 4 and j == 0:
                    assert "xato" in p.locator(".sample").first.inner_text()
                if i == 6 and j == 1:
                    assert p.locator(".sample strong").all_inner_texts() == [
                        "Ijobiy",
                        "Salbiy",
                    ]
            for choice in p.locator("[data-pick]").all():
                choice.click()
                assert p.inner_text("#whyChoice")
            p.click("#prev")
            p.wait_for_selector(".formula")
            p.click("#next")
            p.wait_for_selector(".sample strong")
            p.click("#next")
            p.wait_for_selector("#stepTitle")
            print(i, width, "OK", flush=True)
    assert not errors, errors
    browser.close()
