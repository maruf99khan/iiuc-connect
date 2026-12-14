"""The motion language (D-081) in a real browser, at phone and desktop size, with a video of each run.

Runs in the throwaway database of .github/workflows/browser.yml (e2e/ci_run.sh seeds it). Screenshots
and videos go to e2e/shots/motion/. Needs FORMS_EMAIL (default tmp-forms-1) and FORMS_PASSWORD.
"""
import os
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:3000")
EMAIL = os.environ.get("FORMS_EMAIL", "tmp-forms-1@example.com")
PASSWORD = os.environ["FORMS_PASSWORD"]
OUT = pathlib.Path(__file__).resolve().parent / "shots" / "motion"
OUT.mkdir(parents=True, exist_ok=True)
results = []

# Records every scripted animation and every leaving copy, so a move too short to see is still proven.
SPY = """
window.__moves = []; window.__ghosts = 0;
const animate = Element.prototype.animate;
Element.prototype.animate = function (frames, options) {
  window.__moves.push({ tag: this.tagName, frames: JSON.stringify(frames) });
  return animate.call(this, frames, options);
};
new MutationObserver((list) => {
  for (const m of list) for (const n of m.addedNodes) if (n.dataset && 'ghost' in n.dataset) window.__ghosts++;
}).observe(document, { childList: true, subtree: true });
"""


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS" if ok else "FAIL"), "-", name, ("| " + str(detail)) if detail else "", flush=True)


def step(name, fn):
    """One broken step is one failure, not the end of the run."""
    try:
        fn()
    except Exception as error:  # noqa: BLE001
        check(name, False, str(error).splitlines()[0])


def run(browser, size, width, height, touch):
    context = browser.new_context(
        viewport={"width": width, "height": height},
        has_touch=touch,
        is_mobile=touch,
        record_video_dir=str(OUT / size),
        record_video_size={"width": width, "height": height},
    )
    context.add_init_script(SPY)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def shot(name):
        page.screenshot(path=str(OUT / f"{name}-{size}.png"))

    def settle(ms=900):
        page.wait_for_timeout(ms)

    def go(path, heading=None):
        page.goto(f"{BASE}{path}")
        page.get_by_role("heading", level=1, name=heading).first.wait_for(timeout=30000)
        settle()

    def overflow(name):
        over = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f"{size}: no sideways scroll on {name}", over <= 0, over)

    def slider_x(selector):
        return page.evaluate(f"document.querySelector('{selector}').style.getPropertyValue('--pill-x')")

    def scale_of(locator):
        locator.hover()
        page.mouse.down()
        settle(200)
        value = locator.evaluate("el => getComputedStyle(el).scale")
        page.mouse.move(2, 2)
        page.mouse.up()
        return value

    def landing():
        go("/")
        button = page.get_by_role("link", name="Create an account")
        box = button.bounding_box()
        page.mouse.move(box["x"] + box["width"] * 0.9, box["y"] + box["height"] * 0.5)
        settle(500)
        lean = button.evaluate("el => el.style.translate")
        check(f"{size}: 5 the large button leans to the mouse only", bool(lean) != touch, lean or "still")

    def sign_in():
        page.goto(f"{BASE}/sign-in")
        settle(1500)
        form = page.locator("main form:visible").first
        form.locator('input[type="email"]').fill(EMAIL)
        form.locator('input[name="password"]').fill(PASSWORD)
        check(f"{size}: 1 a pressed button gives", scale_of(form.locator('button[type="submit"]')) == "0.95")
        form.locator('button[type="submit"]').click()
        page.wait_for_url(re.compile(r"/dashboard"), timeout=30000)
        page.get_by_role("heading", level=1).wait_for(timeout=15000)
        settle(1500)

    def home():
        shot("home")
        overflow("Home")
        counts = page.locator(".glow-card .tabular-nums")
        counts.first.scroll_into_view_if_needed()
        settle(1500)
        shown = counts.first.locator("[aria-hidden]").inner_text()
        real = counts.first.locator(".sr-only").inner_text()
        check(f"{size}: 3 a count ends on the real number", shown == real, f"{shown} of {real}")

    def glass():
        go("/jobs", "Jobs")
        bar = "() => { const s = getComputedStyle(document.querySelector('header .glass-nav')); return [s.backgroundColor, document.querySelector('header .glass-nav').getBoundingClientRect().width] }"
        color, wide = page.evaluate(bar)
        check(f"{size}: the bar is invisible at the top", color.endswith(", 0)"), color)
        shot("bar-top")
        page.mouse.wheel(0, 600) if not touch else page.evaluate("window.scrollTo(0, 600)")
        settle(2000)
        color, narrow = page.evaluate(bar)
        check(f"{size}: scrolled, it is a narrower glass bar", color.endswith("0.74)") and narrow < wide, f"{color} {wide} to {narrow}")
        shot("bar-scrolled")
        overflow("the scrolled bar")

    def tabs():
        nav = "nav[aria-label=Main]:has(.slider-line)" if width < 768 else "header nav[aria-label=Main]"
        page.evaluate("window.scrollTo(0, 0)")
        before = slider_x(nav)
        if width < 768:
            page.locator(nav).get_by_role("link", name="Jobs").click()
        else:
            page.get_by_role("button", name="Explore").click()
            page.locator("#explore-menu").get_by_role("link", name="Jobs").click()
        page.wait_for_url(re.compile(r"/jobs"))
        settle(1200)
        check(f"{size}: 2 the tab highlight moved", slider_x(nav) not in ("", before), f"{before} to {slider_x(nav)}")

    def pills():
        go("/events", "Events")
        before = slider_x("nav.pills")
        page.evaluate("window.__slider = document.querySelector('nav.pills > .slider')")
        page.locator("nav.pills").get_by_role("link").nth(1).click()
        settle(1500)
        same = page.evaluate("window.__slider === document.querySelector('nav.pills > .slider')")
        check(f"{size}: 2 the filter highlight is one element that travels", same and slider_x("nav.pills") != before,
              f"{before} to {slider_x('nav.pills')}")
        shot("events")
        overflow("Events")

    def grow():
        go("/jobs", "Jobs")
        shot("jobs")
        overflow("Jobs")
        page.evaluate("window.__moves = []")
        page.locator('main li h3 a[href^="/jobs/"]').first.click()
        page.locator("a.back-link").wait_for(timeout=30000)
        settle(150)
        shot("job-growing")
        grown = page.evaluate("window.__moves.some(m => m.frames.includes('clipPath'))")
        check(f"{size}: 4 the job card grows into its page", grown)
        check(f"{size}: 9 a card opens from the right", page.evaluate("document.documentElement.dataset.nav") == "forward")
        settle()
        page.locator("a.back-link").click()
        settle(200)
        check(f"{size}: 9 the back link comes from the left", page.evaluate("document.documentElement.dataset.nav") == "back")

    def paging():
        go("/directory", "Network")
        shot("network")
        overflow("Network")
        following = page.get_by_role("link", name="Next page")
        following.scroll_into_view_if_needed()
        following.click()
        page.wait_for_url(re.compile(r"page=2"))
        settle(1000)
        check(f"{size}: 9 the next page comes from the right", page.evaluate("document.documentElement.dataset.nav") == "forward")
        page.get_by_role("link", name="Previous page").click()
        settle(1000)
        check(f"{size}: 9 the previous page comes from the left", page.evaluate("document.documentElement.dataset.nav") == "back")

    def removal():
        go("/notifications", "Notifications")
        rows = page.locator("main ul li:not([data-ghost])")
        count = rows.count()
        page.evaluate("window.__moves = []; window.__ghosts = 0")
        page.get_by_role("button", name="Delete").first.click()
        page.wait_for_function(f"document.querySelectorAll('main ul li:not([data-ghost])').length < {count}")
        settle(60)
        shot("notification-leaving")
        settle()
        check(f"{size}: 13 a deleted row is shown leaving", page.evaluate("window.__ghosts") == 1,
              page.evaluate("window.__ghosts"))
        check(f"{size}: 10 the rows below travel up",
              page.evaluate("window.__moves.some(m => m.tag === 'LI' && m.frames.includes('translate('))"))
        check(f"{size}: 13 the copy is removed afterwards", page.locator("[data-ghost]").count() == 0)
        check(f"{size}: 7 the success tick is there", page.locator(".tick").count() == 1)
        overflow("Notifications")

    def header():
        bell = page.locator('header a[href="/notifications"]')
        if touch:
            check(f"{size}: 8 no hover label on touch", bell.locator(".tip").evaluate("e => getComputedStyle(e).opacity") == "0")
            return
        bell.hover()
        settle(600)
        check(f"{size}: 8 the label appears on hover", bell.locator(".tip").evaluate("e => getComputedStyle(e).opacity") == "1")
        shot("header-label")

    def window_removed():
        go("/sessions")
        remove = page.get_by_role("button", name="Remove", exact=True)
        remove.first.scroll_into_view_if_needed()
        page.evaluate("window.__ghosts = 0")
        remove.first.click()
        settle(1500)
        check(f"{size}: 13 a removed time window is shown leaving", page.evaluate("window.__ghosts") == 1,
              page.evaluate("window.__ghosts"))
        shot("sessions")
        overflow("Mentoring")

    def large_text():
        go("/jobs", "Jobs")
        page.add_style_tag(content="html { font-size: 32px }")
        page.evaluate("window.dispatchEvent(new Event('resize'))")
        settle()
        off = page.evaluate("""(() => {
          const bar = document.querySelector('nav:has(> .slider-line)');
          const line = bar.querySelector('.slider-line').getBoundingClientRect();
          const tab = bar.querySelector('[aria-current=page]').getBoundingClientRect();
          // One row: the line is on the tab's top edge. Two rows (large text): on its bottom edge.
          const edge = Math.min(Math.abs(line.top - tab.top), Math.abs(line.bottom - tab.bottom));
          return [Math.abs((line.left + line.right) - (tab.left + tab.right)) / 2, edge];
        })()""")
        check(f"{size}: 2 with large text the line is still over its tab", max(off) < 3, off)
        shot("large-text")

    def keyboard():
        go("/events", "Events")
        before = slider_x("nav.pills")
        page.locator("nav.pills").get_by_role("link").nth(2).focus()
        page.keyboard.press("Enter")
        page.wait_for_url(re.compile(r"show="))
        settle(1200)
        check(f"{size}: 2 Enter moves the highlight", slider_x("nav.pills") != before, f"{before} to {slider_x('nav.pills')}")
        page.keyboard.press("Shift+Tab")
        bell = page.locator('header a[href="/notifications"]')
        bell.focus()
        page.keyboard.press("Shift+Tab")
        page.keyboard.press("Tab")
        settle(600)
        check(f"{size}: 8 the label appears for the keyboard", bell.locator(".tip").evaluate("e => getComputedStyle(e).opacity") == "1")

    def joining():
        go("/events", "Events")
        join = page.get_by_role("button", name="Going", exact=True)
        links = page.locator('main li h3 a[href^="/events/"]')
        for n in range(links.count()):
            links.nth(n).click()
            page.locator("a.back-link").wait_for(timeout=30000)
            settle()
            if join.count():
                break
            go("/events", "Events")
        number = page.locator("#going-heading ~ p [aria-hidden]")
        before = int(number.inner_text())
        page.evaluate("window.__count = document.querySelector('#going-heading ~ p [aria-hidden]')")
        join.click()
        page.get_by_role("button", name="I cannot go").wait_for(timeout=30000)
        settle(1500)
        same = page.evaluate("window.__count === document.querySelector('#going-heading ~ p [aria-hidden]')")
        check(f"{size}: 3 the seats count goes from the old number", same and int(number.inner_text()) == before + 1,
              f"{before} to {number.inner_text()}, same element {same}")
        check(f"{size}: 9 an answer to a form has no direction", page.evaluate("document.documentElement.dataset.nav") is None)
        # Leave again, so the other size finds the same event.
        page.get_by_role("button", name="I cannot go").click()
        settle(2000)

    extra = [("large text", large_text)] if touch else [("keyboard", keyboard)]
    extra.append(("joining", joining))
    for name, fn in [("landing", landing), ("sign in", sign_in), ("home", home), ("bar", glass), ("tabs", tabs), ("pills", pills),
                     ("grow", grow), ("paging", paging), ("removal", removal), ("header", header),
                     ("time window", window_removed), *extra]:
        step(f"{size}: {name}", fn)
    check(f"{size}: no page errors", not errors, errors[:3])
    context.close()


with sync_playwright() as p:
    browser = p.chromium.launch()
    run(browser, "phone", 375, 812, True)
    run(browser, "desktop", 1280, 800, False)
    browser.close()

print(f"\n{sum(results)} of {len(results)} passed")
sys.exit(0 if all(results) else 1)
