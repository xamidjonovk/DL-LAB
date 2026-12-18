"""Check navigation, theme persistence, model examples and narrow-screen fit."""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5178/lab"
shots = Path(".render/classroom")
shots.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, channel="chrome")
    p = browser.new_page(viewport={"width": 1440, "height": 930})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto(base)
    p.wait_for_selector("#walk")
    p.evaluate("document.fonts.ready")
    assert p.locator("#tabs a").all_inner_texts() == ["Nazariya", "Amaliy"]
    assert p.locator("#parts a").all_inner_texts() == [
        "Tushuncha",
        "Animatsiya",
        "Taqqoslash",
    ]

    def shot(name):
        p.screenshot(path=str(shots / (name + ".png")), animations="disabled")

    shot("day")
    p.click(".tryNow")
    p.click("#afterRun")
    p.click("#theme")
    assert p.inner_text("#runIndex") == "1"
    shot("night")
    p.reload()
    assert p.get_attribute("html", "data-theme") == "night"
    p.click("#theme")
    for i, expected in enumerate(["2", "4", "5", "5,5", "5,75"]):
        assert (
            p.locator(".runNumbers strong").all_inner_texts()
            == [expected + " ming so‘m"] * 2
        )
        p.click("#afterRun")
    p.click(".framework summary")
    assert p.locator(".codePair .py").count() == 2
    p.click("#guide")
    p.click("#close")
    assert p.locator("#work .py").count() > 0
    p.goto(base + "#A4-4")
    p.wait_for_url(base + "#A4-2")
    # The lesson URLs are JS routes, not links to in-page element IDs.
    for i in range(1, 9):
        p.locator("#lessons a").nth(i - 1).click()
        for group, route_ids in enumerate(((2, 5, 7), (1, 3, 6))):
            p.locator("#tabs a").nth(group).click()
            for j, part in enumerate(route_ids):
                p.locator("#parts a").nth(j).click()
                p.wait_for_url(base + f"#A{i}-{part}")
                p.wait_for_selector(
                    {
                        1: "#bench",
                        2: "#walk",
                        3: "#stepTitle",
                        5: "#film",
                        6: ".biz",
                        7: ".sample strong",
                    }[part]
                )
                assert (
                    p.locator("#parts a").nth(j).get_attribute("aria-current") == "page"
                )
    print("All 48 routes OK", flush=True)
    for w in (1440, 1191, 1024, 991, 820, 768, 731, 600, 390, 320):
        p.set_viewport_size({"width": w, "height": 900})
        for j in (2, 1, 3, 6, 7, 5):
            i = 1 if j in (2, 3) else 5 if j == 7 else 4
            p.goto(f"{base}#A{i}-{j}")
            p.wait_for_selector(
                {
                    1: "#pick",
                    2: "#walk",
                    3: "#stepTitle",
                    5: "#film",
                    6: "#caseDecision",
                    7: ".sample strong",
                }[j]
            )
            bad = p.evaluate(
                """() => [...document.querySelectorAll('html, #tabs, #parts, .lessonNav, header, #tabs a, #parts a')].filter(el=>el.scrollWidth>el.clientWidth+1 || (el.tagName!=='HTML' && el.scrollHeight>el.clientHeight+1)).map(el=>[el.id||el.tagName,el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight])"""
            )
            if bad:
                errors.append((w, i, j, bad))
            if w in (390, 1024) and j == 2 or w == 1440 and j in (5, 7, 3, 6):
                shot(f"s{w}-{j}")
        print(w, "checked", flush=True)
    print("Errors", errors)
    assert not errors, errors
    browser.close()
