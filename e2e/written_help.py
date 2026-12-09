"""Written help and Home's waiting list (tasks B3 to B7), against the app on port 3000.

Made-up people from ci_seed_all.sql: Mia Mentor and Pia Poster (graduates), Sid Student,
Sue Student and Vic Searcher. Run it in the throwaway database only (.github/workflows/browser.yml):
the passwords are in this file and it leaves requests behind.
"""
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "shots"
OUT.mkdir(exist_ok=True)
AXE = ROOT.parent / "node_modules" / "axe-core" / "axe.min.js"
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
MIA = ("e2e-mentor@example.com", "Mentor-Throwaway-6103!")
PIA = ("e2e-poster@example.com", "Poster-Throwaway-6103!")
SID = ("e2e-student1@example.com", "Student1-Throwaway-6103!")
SUE = ("e2e-student2@example.com", "Student2-Throwaway-6103!")
VIC = ("e2e-search-viewer@example.com", "Search-Throwaway-7741!")
MIA_PAGE = "/members/e2e61000-0000-4000-8000-000000000001"
PIA_ID = "e2e61000-0000-4000-8000-000000000003"
PIA_PAGE = f"/members/{PIA_ID}"
QUESTION = "Does this CV suit a junior backend job?"
ANSWER = "Cut it to one page and put your two projects first."
env = dict(
    l.strip().split("=", 1)
    for l in open(ROOT.parent / ".env.local", encoding="utf-8")
    if "=" in l and not l.startswith("#")
)
SB_URL, SB_KEY = env["NEXT_PUBLIC_SUPABASE_URL"], env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]
failed = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)
    if not ok:
        failed.append(name)


def api(method, path, token=None, body=None):
    h = {"apikey": SB_KEY, "Content-Type": "application/json"}
    if token:
        h["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(SB_URL + path, method=method, headers=h,
                                 data=json.dumps(body).encode() if body is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            raw = r.read().decode()
            return r.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def token_for(who):
    s, b = api("POST", "/auth/v1/token?grant_type=password", body={"email": who[0], "password": who[1]})
    assert s == 200, (s, b)
    return b["access_token"]


def settle(page, ms=1500):
    page.wait_for_load_state("networkidle")
    page.get_by_role("heading", level=1).first.wait_for(timeout=30000)
    page.wait_for_timeout(ms)


def goto(page, path):
    page.goto(BASE + path)
    settle(page, 2500)


def text(page):
    return page.locator("main:visible").first.inner_text()


def see(page, words, timeout=30000):
    """Waits for words to appear in the page; False if they never do."""
    try:
        page.locator("main:visible").get_by_text(words).first.wait_for(timeout=timeout)
        return True
    except Exception:  # noqa: BLE001
        return False


def audit(page, name):
    """Overflow, 44 px controls and axe on a phone, and no overflow on the narrowest screens."""
    for width in (375, 320, 1280):
        page.set_viewport_size({"width": width, "height": 812})
        page.wait_for_timeout(900)
        over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        check(f"{name} fits at {width} px", over <= 0, f"{over}px over")
        if width == 320:
            continue
        small = page.evaluate(
            """() => [...document.querySelectorAll("main form input, main form select, main form textarea, main form button, main summary")]
              .filter((c) => c.getClientRects().length && c.type !== "hidden")
              .map((c) => (["radio", "checkbox"].includes(c.type) ? c.closest("label") : c) || c)
              .filter((c) => c.getBoundingClientRect().height < 43.5)
              .map((c) => (c.getAttribute("name") || c.textContent.trim()).slice(0, 30))"""
        )
        check(f"{name} controls are at least 44 px tall at {width}", not small, ", ".join(small))
        if not page.evaluate("!!window.axe"):
            page.add_script_tag(path=str(AXE))
        bad = page.evaluate("t => axe.run(document, {runOnly: {type: 'tag', values: t}})", TAGS)["violations"]
        check(f"{name} passes axe at {width}", not bad, "; ".join(f"{v['id']} {v['nodes'][0]['target']}" for v in bad))
        page.screenshot(path=str(OUT / f"help-{name}-{width}.png"), full_page=True)
    page.set_viewport_size({"width": 375, "height": 812})


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []

    def person(who):
        context = browser.new_context(viewport={"width": 375, "height": 812}, is_mobile=True, reduced_motion="reduce")
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"{BASE}/sign-in")
        page.wait_for_timeout(2000)
        form = page.locator("main form:visible").first
        form.locator('input[type="email"]').fill(who[0])
        form.locator('input[name="password"]').fill(who[1])
        form.locator('button[type="submit"]').click()
        page.wait_for_url(re.compile(r"/dashboard"), timeout=30000)
        settle(page)
        return page

    def switch_on(page, number):
        goto(page, "/sessions")
        box = page.get_by_role("checkbox", name="I answer written questions")
        box.check()
        page.get_by_label("Most requests in a month").select_option(number)
        page.get_by_role("button", name="Save written help").click()
        page.wait_for_url(re.compile(r"helpSaved=1"), timeout=30000)
        settle(page)
        # Without reloading: a second press of Save must not bring the old number back.
        shown = page.get_by_label("Most requests in a month").input_value()
        check(f"the form still shows {number} after saving", shown == number and box.is_checked(), shown)

    def ask(page, member_page, question, kind="Look at my CV", link=""):
        goto(page, member_page + "/ask")
        page.get_by_role("radio", name=kind).check()
        page.locator('textarea[name="question1"]').fill(question)
        page.locator('input[name="link"]').fill(link)
        page.get_by_role("button", name="Send the request").click()

    def open_question(page, student):
        goto(page, "/dashboard")
        page.get_by_role("link", name=re.compile(f"A written question from {student}")).click()
        page.wait_for_url(re.compile(r"/sessions/help/[0-9a-f-]{36}"), timeout=30000)
        settle(page, 2000)

    sid, mia = person(SID), person(MIA)

    # 1. It starts off
    goto(sid, MIA_PAGE)
    check("nothing is offered before the graduate switches it on", sid.get_by_role("link", name="Ask for help").count() == 0)
    goto(mia, "/sessions")
    check("the graduate's switch starts off", not mia.get_by_role("checkbox", name="I answer written questions").is_checked())
    check("and the number starts at 4", mia.get_by_label("Most requests in a month").input_value() == "4")
    switch_on(mia, "4")
    check("saving confirms", see(mia, "Written help saved."))

    # 2. A student asks from a phone
    goto(sid, MIA_PAGE)
    sid.get_by_role("link", name="Ask for help").click()
    sid.wait_for_url(re.compile(r"/ask$"), timeout=30000)
    settle(sid, 2000)
    audit(sid, "ask")
    sid.locator('textarea[name="question1"]').fill("short")
    sid.locator('input[name="link"]').fill("http://example.com/cv")
    sid.get_by_role("button", name="Send the request").click()
    check("a short question is refused, in words", see(sid, "Use at least 10 characters."))
    check("a link that is not https is refused", see(sid, "Use one link that starts with https://"))
    check("what was typed stays", sid.locator('textarea[name="question1"]').input_value() == "short")
    sid.get_by_role("radio", name="Practise an interview").check()
    check("the questions follow the kind", sid.get_by_label("What interview are you preparing for?").count() == 1)
    sid.get_by_role("radio", name="Look at my CV").check()
    sid.locator('textarea[name="question1"]').fill(QUESTION)
    sid.locator('input[name="link"]').fill("https://example.com/cv")
    sid.get_by_role("radio", name="I would like to talk").check()
    sid.get_by_role("button", name="Send the request").click()
    sid.wait_for_url(re.compile(r"asked=1"), timeout=30000)
    settle(sid)
    check("sending confirms and lists it as waiting", see(sid, "Request sent.") and "Waiting for an answer" in text(sid))
    goto(sid, MIA_PAGE + "/ask")
    check("a second open request to the same graduate is not offered", see(sid, "You already have an open request to them."))
    s, rows = api("GET", "/rest/v1/help_requests?select=id", token_for(SUE))
    check("API: another student reads nothing", s == 200 and rows == [], f"{s} {rows}")

    # 3. The graduate finds it on Home and answers from a phone
    goto(mia, "/dashboard")
    waiting = mia.locator('section[aria-labelledby="waiting-heading"]').inner_text()
    check("Home lists the question that waits", "A written question from Sid Student" in waiting, waiting[:120].replace("\n", " "))
    mia.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    first = mia.locator('section[aria-labelledby="waiting-heading"] li').first.bounding_box()
    bar = mia.locator('nav[aria-label="Main"]:visible').last.bounding_box()
    check("on a phone the first thing that waits is on the first screen", first["y"] + first["height"] <= bar["y"],
          f"item ends {first['y'] + first['height']:.0f}, bar starts {bar['y']:.0f}")
    mia.screenshot(path=str(OUT / "help-home-first-screen-375.png"))
    audit(mia, "home-waiting")
    open_question(mia, "Sid Student")
    check("the answer screen shows the question and the wish", QUESTION in text(mia) and "Wish: to talk." in text(mia))
    audit(mia, "answer")
    mia.get_by_role("radio", name="Offer a time").check()
    check("with no open times, a time cannot be offered, and it says why",
          mia.get_by_role("button", name="Offer a time").is_disabled() and see(mia, "You have no open times to offer."))
    mia.get_by_role("radio", name="Answer in writing").check()
    mia.get_by_role("button", name="Send the answer").click()
    check("an empty answer is refused", see(mia, "Write at least 10 characters."))
    mia.locator('textarea[name="answer"]').fill(ANSWER)
    mia.get_by_role("button", name="Send the answer").click()
    mia.wait_for_url(re.compile(r"helped=1"), timeout=30000)
    settle(mia)
    check("answering confirms", see(mia, "Your answer was sent."))

    # 4. The student reads it and says whether it helped
    goto(sid, "/dashboard")
    check("Home tells the student it was answered", "Mia Mentor answered your question" in text(sid))
    goto(sid, "/notifications")
    check("a notice says so, naming nobody", see(sid, "A graduate answered your request in writing."))
    goto(sid, "/sessions")
    check("the answer is on Mentoring", ANSWER in text(sid))
    audit(sid, "mentoring-student")
    sid.get_by_role("button", name="Yes", exact=True).click()
    sid.wait_for_url(re.compile(r"thanked=1"), timeout=30000)
    settle(sid)
    check("saying it was useful is kept, and not asked again",
          "You said it was useful." in text(sid) and sid.get_by_role("button", name="Yes", exact=True).count() == 0)
    goto(sid, "/dashboard")
    check("and it leaves Home", "answered your question" not in text(sid))

    # 5. Suggest someone else
    pia = person(PIA)
    switch_on(pia, "20")
    sue = person(SUE)
    ask(sue, MIA_PAGE, "How should I prepare for my first interview?", kind="Practise an interview")
    sue.wait_for_url(re.compile(r"asked=1"), timeout=30000)
    open_question(mia, "Sue Student")
    mia.get_by_role("radio", name="Suggest someone else").check()
    mia.get_by_role("button", name="Send the suggestion").click()
    check("a suggestion needs a name", see(mia, "Choose a graduate."))
    mia.locator('select[name="suggestedId"]').select_option(PIA_ID)
    mia.get_by_role("button", name="Send the suggestion").click()
    mia.wait_for_url(re.compile(r"helped=1"), timeout=30000)
    goto(sue, "/sessions")
    check("the student gets the name and a way to them",
          sue.locator("#help-sent").get_by_role("link", name="Pia Poster").get_attribute("href") == PIA_PAGE)

    # 6. Not now
    ask(sid, PIA_PAGE, "Which university should I apply to first?", kind="Higher study")
    sid.wait_for_url(re.compile(r"asked=1"), timeout=30000)
    open_question(pia, "Sid Student")
    pia.get_by_role("radio", name="Not now").check()
    pia.get_by_role("button", name="Say not now").click()
    pia.wait_for_url(re.compile(r"helped=1"), timeout=30000)
    goto(sid, "/sessions")
    check("not now reads kindly, with a way to others",
          "That says nothing about your question" in text(sid) and sid.get_by_role("link", name="Find another graduate").count() >= 1)

    # 7. Withdraw, and the limits
    ask(sid, MIA_PAGE, "Is a second project worth adding?")
    sid.wait_for_url(re.compile(r"asked=1"), timeout=30000)
    settle(sid)
    sid.locator("#help-sent").get_by_role("button", name="Withdraw").click()
    sid.wait_for_url(re.compile(r"withdrawn=1"), timeout=30000)
    settle(sid)
    check("a request can be withdrawn", see(sid, "Request withdrawn."))
    goto(sid, MIA_PAGE + "/ask")
    check("a third request to the same graduate in a month is not offered, in words", see(sid, "You asked them twice this month."))
    switch_on(pia, "1")
    goto(sue, PIA_PAGE)
    check("a graduate who reached their number reads as full",
          see(sue, "Full this month.") and sue.get_by_role("link", name="Ask for help").count() == 0)
    audit(pia, "mentoring-graduate")

    # 8. Nothing waiting says what to do
    vic = person(VIC)
    check("Home with nothing waiting says what to do",
          "Nothing waits for your answer." in text(vic)
          and vic.locator('section[aria-labelledby="waiting-heading"]').get_by_role("link", name="Find a graduate").count() == 1)

    # 9. Switching off
    goto(mia, "/sessions")
    mia.get_by_role("checkbox", name="I answer written questions").uncheck()
    mia.get_by_role("button", name="Save written help").click()
    mia.wait_for_url(re.compile(r"helpSaved=1"), timeout=30000)
    goto(sue, MIA_PAGE)
    check("switched off, nothing is offered", sue.get_by_role("link", name="Ask for help").count() == 0)

    check("no page errors", not errors, "; ".join(errors[:3]))
    browser.close()

print(f"{len(failed)} failed")
sys.exit(1 if failed else 0)
