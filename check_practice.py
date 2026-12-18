"""Run the practical exercises on Flask or the browser-only build in Chrome."""

import csv
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5178/lab"


def exercises(p, unit):
    def slide(key, value):
        p.locator("#" + key).fill(str(value))

    if unit == 1:
        slide("bias", -1.1)
        p.select_option("#fn", "1")
    elif unit == 2:
        p.click("#chartAction")
        slide("ratio", 20)
    elif unit == 3:
        p.select_option("#arch", "0")
        p.click("#many")
        assert "4 / 4" not in p.inner_text("#ep")
        p.select_option("#arch", "1")
        p.click("#many")
        assert "4 / 4" in p.inner_text("#ep")
    elif unit == 4:
        p.locator("#liveChart input").fill("2")
        assert p.input_value("#filter") == "3"
        p.click("#chartAction")
    elif unit == 5:
        slide("last", int(p.input_value("#last")) * 2)
        expect(p.locator("#labExplanation")).to_contain_text("siljish")
        p.click("#original")
    elif unit == 6:
        for i in [1, 2]:
            p.locator("#samples button").nth(i).click()
            expect(p.locator("#labTasks .checked")).to_have_count(i + 1)
    elif unit == 7:
        p.select_option("#head", "3")
        p.select_option("#layer", "1")
    else:
        for n in [0, 100]:
            slide("mix", n)
            expect(p.locator("#snapshot")).to_contain_text(f"· {n}%")
        p.select_option("#product", "9")
    expect(p.locator("#labTasks")).to_contain_text("Bajarildi")


def run_code(p):
    p.click("#labRun")
    expect(p.locator("#labOutput svg")).to_be_visible(timeout=8000)
    assert not p.locator("#labConsole.warn").count()


def test_journal(p, folder):
    p.click("#recordLab")
    p.locator("#logRows input[type=text]").first.fill("Birinchi urinish")
    p.locator("#bias").fill("0.2")
    expect(p.locator("#readings small").last).to_contain_text("+0.5")
    p.click("#recordLab")
    p.locator("#logRows input[type=radio]").last.check()
    expect(p.locator("#readings small").last).to_have_text("Δ 0")
    p.reload()
    p.click('[data-jump="logLab"]')
    expect(p.locator("#logRows tbody tr")).to_have_count(2)
    with p.expect_download() as save:
        p.click("#saveLog")
    path = Path(folder) / "measurements.csv"
    save.value.save_as(path)
    records = list(csv.reader(path.read_text(encoding="utf-8-sig").splitlines()))
    assert records[1][-1] == "Birinchi urinish" and len(records) == 3
    p.locator("#logRows button").last.click()
    expect(p.locator("#logCount")).to_have_text("1")


with sync_playwright() as pl, TemporaryDirectory() as temp:
    browser = pl.chromium.launch(channel="chrome", headless=True)
    p = browser.new_page(reduced_motion="reduce")
    p.set_default_timeout(10000)
    errors = []
    p.on("pageerror", lambda err: errors.append(err.stack))
    p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    for width in (1440, 390, 320):
        p.set_viewport_size({"width": width, "height": 920})
        for i in range(1, 9):
            p.goto(f"{BASE}#A{i}-1")
            p.wait_for_selector("#labRun")
            p.wait_for_selector("#stepTitle")
            p.wait_for_selector("#ruleChart svg")
            if width == 1440:
                run_code(p)
                if i == 1:
                    test_journal(p, temp)
                    p.fill("#labScript", "print(6*7)\nqator=[1, 4, 9]")
                    p.locator("#bias").fill("-0.5")
                    run_code(p)
                    expect(p.locator("#labConsole")).to_have_text("42")
                    p.fill("#labScript", "print(1/0)")
                    p.click("#labRun")
                    expect(p.locator("#labConsole.warn")).to_contain_text(
                        "ZeroDivisionError"
                    )
                    p.click("#labRestore")
                exercises(p, i)
                run_code(p)
                with p.expect_download() as dl:
                    p.click("#labDownload")
                code = Path(temp) / "cell.py"
                dl.value.save_as(code)
                compile(code.read_text(encoding="utf8"), "cell", "exec")
                for name in p.locator("#model option").all_text_contents():
                    p.select_option("#model", name)
                    p.locator("#cursor").fill("1")
                    expect(p.locator("#epoch")).to_have_text("1")
                    assert p.locator("#history .lc-plot").count() == 2
                    p.click("#bestEpoch")
                p.locator("#ruleChart input").fill("0")
                expect(p.locator("#rule")).to_have_value("0")
            if width == 390 and i == 1:
                p.click("#theme")
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), (
                i,
                width,
            )
            assert "undefined" not in p.inner_text("#stage")
            assert not p.locator("#error:visible").count()
            print(width, i, "OK", flush=True)
    assert not errors, errors
    browser.close()
