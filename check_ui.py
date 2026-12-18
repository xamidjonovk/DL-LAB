import csv
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome", headless=True)
    p = browser.new_page(viewport={"width": 1366, "height": 950})
    p.set_default_timeout(4000)
    errors = []
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.goto("http://127.0.0.1:5178/")
    p.wait_for_selector("#export:enabled")
    p.evaluate("document.fonts.ready")

    def shot(name):
        p.screenshot(
            path=str(Path(tempfile.gettempdir()) / ("andoza-" + name + ".png")),
            full_page=True,
        )

    shot("home")
    p.fill("#stock", "230")
    p.wait_for_function("document.querySelector('#order').textContent==='0'")
    p.click("#minus")
    p.wait_for_selector("#export:enabled")
    with p.expect_download() as dl:
        p.click("#export")
    with dl.value.path().open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
        assert len(rows) == 35 and rows[27]["stock_at_cutoff"] == "229"
    p.click("#import")
    p.set_input_files("#csvFile", "data/sales.csv")
    p.click("#apply")
    p.wait_for_selector("dialog[open]", state="hidden")
    assert "sales.csv" in p.inner_text("#source")
    p.click("#recognize")
    p.click("#try")
    p.wait_for_selector("#confirm")
    print(p.inner_text("#matches"))
    p.click("#confirm")
    p.click('nav a[href="#fikr"]')
    p.click("#analyze")
    p.wait_for_selector(".review")
    print(p.inner_text("#opinions"))
    p.click('nav a[href="#studio"]')
    p.wait_for_selector("#gallery img")
    shot("gan")
    p.click('nav a[href="#lab"]')
    p.frame_locator("#classroom").locator("#film").wait_for()
    p.frame_locator("#classroom").locator(".return").click()
    p.click('footer a[href="#natijalar"]')
    p.locator("#topics button").nth(4).click()
    p.select_option("#net", "GRU")
    shot("lab")
    p.locator("#topics button").nth(6).click()
    p.click("#mask button")
    p.wait_for_selector("#choices:not(:empty)")
    assert "qancha" in p.inner_text("#choices")
    p.locator("#topics button").nth(4).click()
    p.set_viewport_size({"width": 390, "height": 820})
    for key in ["lab", "savdo", "studio", "fikr"]:
        if key == "savdo":
            p.frame_locator("#classroom").locator("#menu").click()
            p.frame_locator("#classroom").locator(".return").click()
        else:
            p.click('nav a[href="#' + key + '"]')
        p.wait_for_timeout(160)
        print(key, p.evaluate("document.body.scrollWidth"))
        shot("phone" + key)
    p.click('nav a[href="#savdo"]')
    p.wait_for_selector("#summary")
    assert "Salbiy" in p.inner_text("#summary")
    assert p.evaluate("document.body.scrollWidth") == 390
    print(errors)
    assert not errors
    browser.close()
