"""Verify all visual lessons, their live outputs and image assets."""

import sys

from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5178/lab"
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    q = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    q.on("pageerror", lambda e: errors.append(str(e)))
    q.on(
        "response",
        lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None,
    )
    for width in (1440, 390):
        q.set_viewport_size({"width": width, "height": 900})
        for unit in range(1, 9):
            q.goto(base + f"#A{unit}-2")
            q.wait_for_selector(".vx-live-grid strong", timeout=30000)
            q.wait_for_function(
                """() => {
                const img = document.querySelector(".vx-scene img");
                return img && img.complete && img.naturalWidth > 0;
            }""",
                timeout=30000,
            )
            if unit == 1:
                q.wait_for_function("""() => Array.from(document.querySelectorAll(".brand-logo img")).length === 2 &&
                    Array.from(document.querySelectorAll(".brand-logo img")).every(x => x.complete && x.naturalWidth > 0)""")
            for step in range(4):
                q.locator("[data-step]").nth(step).click()
                assert q.locator("[data-scene-step].active").count() == 1
                assert q.inner_text(".vx-detail p")
                assert q.evaluate("document.documentElement.scrollWidth <= innerWidth")
            for choice in range(q.locator("[data-live]").count()):
                q.locator("[data-live]").nth(choice).click()
                q.wait_for_selector(".vx-live-grid strong", timeout=30000)
                assert not q.inner_text(".vx-live-status")
            q.click("#theme")
            assert q.inner_text(".vx-detail p")
            q.click("#theme")
            print(unit, width, "OK", flush=True)
    assert not errors, errors
    browser.close()
