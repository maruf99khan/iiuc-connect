"""The Network page filters (D-055), against the demo data.

    FILTERS_EMAIL=... FILTERS_PASSWORD=... python e2e/filters.py     # against a server on :3000

Needs a verified, onboarded test account and the
demo members from supabase/demo/ (more than 20 of them in Chattogram, so that it pages).
It does not cover JavaScript being off: streamed page bodies are not shown then, on any page.
"""
import os
import re
import sys
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:3000")
EMAIL, PASSWORD = os.environ["FILTERS_EMAIL"], os.environ["FILTERS_PASSWORD"]
failed = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    if not ok:
        failed.append(name)


def params(page):
    return {k: v[0] for k, v in parse_qs(urlparse(page.url).query).items()}


def settle(page):
    page.wait_for_load_state("networkidle")
    page.get_by_role("heading", level=1).first.wait_for(timeout=20000)
    page.wait_for_timeout(1500)


def goto(page, path):
    page.goto(BASE + path)
    settle(page)


def total(page):
    text = page.locator("main p[role=status]:visible").first.inner_text()
    found = re.match(r"(\d+)", text.strip())
    return int(found.group(1)) if found else 0


def cards(page):
    return page.locator("main li:visible:has(a[href^='/members/'])")


def member_links(page):
    return {a.get_attribute("href") for a in cards(page).locator("a[href^='/members/']").all()}


def panel(page):
    return page.locator("main form[aria-label='Filters']:visible").first


def open_panel(page):
    if not panel(page).is_visible():
        page.locator("main button[aria-haspopup=dialog]:visible", has_text="Filters").first.click()
    panel(page).wait_for(state="visible", timeout=10000)
    page.wait_for_timeout(1200)  # the panel grows open


def clipped_controls(controls):
    # The page can fit while an overflow-hidden ancestor crops a control.
    # Vertical scrolling inside the sheet is intentional.
    return controls.evaluate_all("""els => els.flatMap(el => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') return [];
        const label = el.name || el.getAttribute('aria-label') || el.innerText;
        if (r.left < -1 || r.right > document.documentElement.clientWidth + 1) return [label];
        for (let p = el.parentElement; p; p = p.parentElement) {
            if (getComputedStyle(p).overflowX !== 'visible') {
                const left = p.getBoundingClientRect().left + p.clientLeft;
                if (r.left < left - 1 || r.right > left + p.clientWidth + 1) return [label];
            }
            if (p.matches(':modal')) break;
        }
        return [];
    })""")


def sign_in(page):
    page.goto(f"{BASE}/sign-in")
    page.wait_for_timeout(1500)
    form = page.locator("main form:visible").first
    form.locator('input[type="email"]').fill(EMAIL)
    form.locator('input[name="password"]').fill(PASSWORD)
    form.locator('button[type="submit"]').click()
    page.wait_for_url(re.compile(r"/dashboard"), timeout=30000)


with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    sign_in(page)

    goto(page, "/directory")
    everyone = total(page)
    check("with no filters people are listed", everyone > 20, str(everyone))
    open_panel(page)
    labels = " ".join(panel(page).inner_text().split())
    check(
        "the panel offers all six filters",
        all(w in labels for w in ("Department", "Batch", "Graduation year", "Location", "Industry", "Open to mentor")),
    )

    panel(page).locator("select[name=location]").select_option("Chattogram")
    panel(page).get_by_role("button", name="Apply filters").click()
    page.wait_for_url(re.compile(r"location=Chattogram"), timeout=20000)
    settle(page)
    in_town = total(page)
    check("location narrows the list", 20 < in_town < everyone, f"{in_town} of {everyone}")
    check("the address holds only what was chosen", params(page) == {"location": "Chattogram"}, page.url)
    check("a chip shows the filter", page.get_by_role("link", name="Remove filter Location: Chattogram").is_visible())
    first_page = member_links(page)
    check("page 1 is full", len(first_page) == 20, str(len(first_page)))

    page.locator("main a:visible", has_text=re.compile(r"^Next")).first.click()
    page.wait_for_url(re.compile(r"page=2"), timeout=20000)
    settle(page)
    check("page 2 keeps the filter", params(page) == {"location": "Chattogram", "page": "2"}, page.url)
    second_page = member_links(page)
    check(
        "page 2 holds the rest, with nobody repeated",
        len(second_page) == min(20, in_town - 20) and not first_page & second_page,
        str(len(second_page)),
    )

    panel(page).get_by_role("radio", name="Everyone").press("ArrowDown")
    page.wait_for_url(re.compile(r"who=alumni"), timeout=20000)
    settle(page)
    check("the Graduates radio keeps the filter", params(page) == {"location": "Chattogram", "who": "alumni"}, page.url)
    graduate = panel(page).get_by_role("radio", name="Graduates")
    check("keyboard focus stays on Graduates after results update", graduate.is_checked() and graduate.evaluate("el => el === document.activeElement"))
    graduates = total(page)

    box = page.locator("main input[name=q]:not([type=hidden]):visible").first
    box.fill("engineer")
    box.press("Enter")
    page.wait_for_url(re.compile(r"q=engineer"), timeout=20000)
    settle(page)
    check(
        "a new search keeps the filter and the member type",
        params(page) == {"q": "engineer", "location": "Chattogram", "who": "alumni"},
        page.url,
    )
    check("the search stays inside the filtered people", total(page) <= graduates, f"{total(page)} of {graduates}")

    goto(page, "/directory?q=cse&location=Dhaka")
    open_panel(page)
    panel(page).locator("input[name=mentoring]").check()
    page.wait_for_url(re.compile(r"mentoring=1"), timeout=20000)
    settle(page)
    check("open to mentor keeps the words and other filters", params(page).get("q") == "cse" and params(page).get("location") == "Dhaka", page.url)
    texts = cards(page).all_inner_texts()
    check("every card shown is open to mentor", texts and all("open to mentor" in t.lower() for t in texts), str(len(texts)))

    page.get_by_role("link", name="Remove filter Open to mentor").click()
    page.wait_for_function("!location.search.includes('mentoring')", timeout=20000)
    settle(page)
    check("removing a chip drops only that filter", params(page) == {"q": "cse", "location": "Dhaka"}, page.url)

    goto(page, "/directory?q=engineer&who=alumni&location=Chattogram")
    page.locator("main a:visible", has_text="Clear filters").first.click()
    page.wait_for_function("!location.search.includes('location')", timeout=20000)
    settle(page)
    check("Clear filters keeps the words and the member type", params(page) == {"q": "engineer", "who": "alumni"}, page.url)

    goto(page, "/directory")
    open_panel(page)
    panel(page).locator("select[name=batch]").select_option("45")
    panel(page).get_by_role("button", name="Apply filters").click()
    page.wait_for_url(re.compile(r"batch=45"), timeout=20000)
    settle(page)
    texts = cards(page).all_inner_texts()
    check("every card under batch 45 says batch 45", texts and all("batch 45" in t for t in texts), str(len(texts)))

    goto(page, "/directory?location=Nowhere+At+All&year=abc")
    check("a filter nobody matches shows the empty state", "Nobody matches all of these filters" in page.inner_text("main"))
    check("a bad year in the address is ignored", page.get_by_role("link", name=re.compile("Remove filter Graduation")).count() == 0)
    page.locator("main a:visible", has_text="Clear filters").last.click()
    page.wait_for_function("location.search === ''", timeout=20000)
    settle(page)
    check("the empty state clears the filters", total(page) == everyone, str(total(page)))

    page.set_viewport_size({"width": 375, "height": 800})
    goto(page, "/directory?location=Chattogram&mentoring=1&department=" + "x" * 120)
    open_panel(page)
    wide = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check("fits at 375 px with the panel open and a very long value", wide <= 0, f"{wide}px over")
    small = page.evaluate(
        """() => [...document.querySelectorAll("main form[aria-label=Filters] select, main form[aria-label=Filters] button, main ul[aria-label='Chosen filters'] a")]
              .filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).length"""
    )
    check("filter controls are at least 44 px tall", small == 0, str(small))
    zoom = page.add_style_tag(content="html { font-size: 32px !important; }")
    dialog = page.get_by_role("dialog", name="Member filters")
    clipped = clipped_controls(dialog.locator("input, select, button"))
    check("dialog controls fit at 200% text", not clipped, clipped)
    page.keyboard.press("Escape")
    dialog.wait_for(state="hidden")
    trigger = page.locator("main button[aria-haspopup=dialog]:visible", has_text="Filters").first
    check("Escape returns focus to Filters", trigger.evaluate("el => el === document.activeElement"))
    clipped = clipped_controls(page.locator("main input[type=search], main button, main summary"))
    check("directory controls fit at 200% text", not clipped, clipped)
    zoom.evaluate("el => el.remove()")

    goto(page, "/directory?q=engineer&who=alumni&location=Chattogram")
    address, results = page.url, member_links(page)
    link = cards(page).locator("a[href^='/members/']").last
    link.focus()
    destination = link.get_attribute("href")
    scroll = page.evaluate("scrollY")
    link.press("Enter")
    page.wait_for_url(BASE + destination)
    settle(page)
    page.go_back()
    settle(page)
    check("Back restores the filtered list", page.url == address and member_links(page) == results)
    check("Back restores the member link focus", page.evaluate("document.activeElement.getAttribute('href')") == destination)
    check("Back restores the list position", abs(page.evaluate("scrollY") - scroll) <= 1)

    if os.environ.get("FILTERS_SHOTS"):
        goto(page, "/directory?location=Chattogram&mentoring=1")
        open_panel(page)
        page.screenshot(path=os.path.join(os.environ["FILTERS_SHOTS"], "filters_375.png"))
        page.set_viewport_size({"width": 1280, "height": 900})
        goto(page, "/directory?location=Chattogram&mentoring=1")
        open_panel(page)
        page.screenshot(path=os.path.join(os.environ["FILTERS_SHOTS"], "filters_1280.png"))
    check("no browser errors", not errors, " | ".join(errors[:3]))

    browser.close()

print(f"{len(failed)} failed")
sys.exit(1 if failed else 0)
