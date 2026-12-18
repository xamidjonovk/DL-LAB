import sys

from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5178/lab"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    q = b.new_page(viewport={"width": 390, "height": 900})
    errors = []
    q.on("pageerror", lambda e: errors.append(str(e)))
    for unit in range(1, 9):
        q.goto(base + f"#A{unit}-2")
        q.wait_for_selector(".vx-live-grid strong", timeout=25000)
        opts = q.locator("[data-live]")
        for j in range(opts.count()):
            opts.nth(j).click()
            q.wait_for_selector(".vx-live-grid strong", timeout=25000)
            assert not q.inner_text(".vx-live-status")
        for j in range(4):
            q.locator("[data-step]").nth(j).click()
            assert q.inner_text(".vx-detail p")
            assert q.evaluate("document.documentElement.scrollWidth <= innerWidth")
        q.click("#theme")
        assert q.inner_text(".vx-detail p")
        print(unit, "OK", flush=True)
    assert not errors, errors
    b.close()
