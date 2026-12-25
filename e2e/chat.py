"""Group chat (task E4), against the app on port 3000.

Two women and a man of the made-up section Z, batch 999 (tmp-forms-2, -3 and -1; the man is an admin), and
Vic Searcher, who has no section. Run it in the throwaway database: git push origin HEAD:check/chat
On another database run the BEFORE and AFTER blocks of e2e/test_accounts.sql around it.
"""
import os
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "shots"
OUT.mkdir(exist_ok=True)
AXE = ROOT.parent / "node_modules" / "axe-core" / "axe.min.js"
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
PASSWORD = os.environ["FORMS_PASSWORD"]
MAN, ANA, BINA = [(f"tmp-forms-{n}@example.com", PASSWORD) for n in (1, 2, 3)]
VIC = ("e2e-search-viewer@example.com", "Search-Throwaway-7741!")
failed = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail and not ok else ""), flush=True)
    if not ok:
        failed.append(name)


def goto(page, path):
    page.goto(BASE + path)
    page.get_by_role("heading", level=1).first.wait_for(timeout=30000)
    page.wait_for_timeout(2500)


def text(page):
    return page.locator("main:visible").first.inner_text()


def see(page, words, timeout=20000):
    try:
        # Not what is still in the box.
        page.locator("main:visible").get_by_text(words).and_(page.locator(":not(textarea)")).first.wait_for(timeout=timeout)
        return True
    except Exception:  # noqa: BLE001
        return False


def gone(page, words, timeout=20000):
    try:
        page.locator("main:visible").get_by_text(words).first.wait_for(state="detached", timeout=timeout)
        return True
    except Exception:  # noqa: BLE001
        return False


def send(page, words):
    page.get_by_label("Your message").fill(words)
    page.get_by_role("button", name="Send").click()


def bubble(page, words):
    return page.get_by_role("log").get_by_role("listitem").filter(has_text=words)


def audit(page, name):
    for width in (375, 320, 1280):
        page.set_viewport_size({"width": width, "height": 812})
        page.wait_for_timeout(700)
        over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        check(f"{name} fits at {width} px", over <= 0, f"{over}px over")
        page.screenshot(path=str(OUT / f"chat-{name}-{width}.png"), full_page=width != 375)
        if width == 320:
            continue
        small = page.evaluate(
            """() => [...document.querySelectorAll("main button, main textarea, main [role=log] a[href^='/']")]
              .filter((c) => c.getClientRects().length && c.getBoundingClientRect().height < 43.5)
              .map((c) => c.textContent.trim().slice(0, 30))"""
        )
        check(f"{name} controls are at least 44 px tall at {width}", not small, ", ".join(small))
        if not page.evaluate("!!window.axe"):
            page.add_script_tag(path=str(AXE))
        bad = page.evaluate("t => axe.run(document, {runOnly: {type: 'tag', values: t}})", TAGS)["violations"]
        check(f"{name} passes axe at {width}", not bad, "; ".join(f"{v['id']} {v['nodes'][0]['target']}" for v in bad))
    page.set_viewport_size({"width": 375, "height": 812})


with sync_playwright() as p:
    browser = p.chromium.launch()
    faults = []

    def open_as(who):
        page = browser.new_context(viewport={"width": 375, "height": 812}, reduced_motion="reduce").new_page()
        page.on("pageerror", lambda e: faults.append(str(e)))
        page.on("console", lambda m: faults.append(m.text) if m.type == "error" and "ERR_INTERNET_DISCONNECTED" not in m.text else None)
        if who:
            page.goto(BASE + "/sign-in")
            page.wait_for_timeout(2000)
            form = page.locator("main form:visible").first
            form.locator('input[type="email"]').fill(who[0])
            form.locator('input[name="password"]').fill(who[1])
            form.locator('button[type="submit"]').click()
            page.wait_for_url(re.compile("/dashboard"), timeout=60000)
            page.wait_for_timeout(2000)
        return page

    visitor = open_as(None)
    visitor.goto(BASE + "/chat?group=batch")
    visitor.wait_for_url(re.compile("/sign-in"), timeout=30000)
    check("a visitor is sent to sign in, and back to the same chat", "next=%2Fchat%3Fgroup%3Dbatch" in visitor.url, visitor.url)

    vic = open_as(VIC)
    check("Home offers no chat without a section", vic.get_by_role("heading", name="Chat", exact=True).count() == 0)
    goto(vic, "/chat")
    check("without a section the page says why", "Chat opens when your section is confirmed" in text(vic))
    check("and offers no box to write in", vic.get_by_label("Your message").count() == 0)
    audit(vic, "no-section")

    ana, bina, man = open_as(ANA), open_as(BINA), open_as(MAN)
    goto(ana, "/chat")
    check("an empty chat says so", "No messages yet" in text(ana))
    check("it says who can read", "Only Section Z (female) of batch 999 can read this" in text(ana), text(ana)[:200])
    ana.get_by_role("button", name="Send").click()
    check("an empty message is refused in words", see(ana, "Write something first."))
    audit(ana, "empty")

    send(ana, "Salam! The notes are at https://example.com/notes, check page 2.")
    check("a sent message appears", see(ana, "The notes are at"), " | ".join(faults)[:400])
    check("the box is empty again", ana.get_by_label("Your message").input_value() == "")
    link = ana.get_by_role("log").get_by_role("link", name="https://example.com/notes")
    check("an https link can be opened, without the comma", link.get_attribute("href") == "https://example.com/notes")

    goto(bina, "/dashboard")
    check("Home says there are new messages", see(bina, "New messages"))
    bina.screenshot(path=str(OUT / "chat-home-375.png"), full_page=True)
    bina.get_by_role("link", name="Chat", exact=True).last.click()
    bina.wait_for_url(re.compile("/chat"), timeout=30000)
    check("the other woman reads it, with a name", see(bina, "The notes are at") and "Tmp Student" in text(bina))
    send(bina, "Thank you <b>so</b> much!\nSee you at 2.")
    check("the first one gets the answer without reloading", see(ana, "so</b> much!", 15000))

    goto(man, "/chat")
    check("the man sees his own empty section", "Section Z (male)" in text(man) and "No messages yet" in text(man))
    check("and nothing the women wrote", "notes" not in text(man))
    send(man, "Anyone for football?")
    see(man, "Anyone for football?")
    goto(man, "/chat?group=batch")
    check("nor in the men's batch chat", "Older message" not in text(man) and "the men of batch 999" in text(man))
    ana.wait_for_timeout(11000)
    check("the women do not see what the man wrote", "football" not in text(ana) and "football" not in text(bina))

    audit(bina, "messages")
    button = bina.get_by_role("button", name="Send").bounding_box()
    check("Send is above the tab bar on a phone", button["y"] + button["height"] < 812 - 64, str(button))

    goto(bina, "/dashboard")
    check("the batch chat is still new", see(bina, "New messages"))
    goto(ana, "/chat?group=batch")
    log = ana.get_by_role("log")
    box = ana.get_by_role("group", name="Messages", exact=True)
    check("the newest fifty are shown, the last one in view", bubble(ana, re.compile("Older message 60")).is_visible() and log.get_by_role("listitem").count() == 50, str(log.get_by_role("listitem").count()))
    at_bottom = box.evaluate("e => e.scrollHeight - e.scrollTop - e.clientHeight")
    check("it opens at the bottom", at_bottom < 5, str(at_bottom))
    ana.get_by_role("button", name="Show earlier").click()
    ana.wait_for_function("document.querySelectorAll('[role=log] li').length === 60", timeout=20000)
    check("earlier ones come, and the button goes", ana.get_by_role("button", name="Show earlier").count() == 0)
    check("and the text does not jump to the end", box.evaluate("e => e.scrollHeight - e.scrollTop - e.clientHeight") > 500)
    goto(bina, "/chat?group=batch")
    goto(bina, "/dashboard")
    check("after reading both, nothing is new", not see(bina, "New messages", 4000))

    # Deleting one's own.
    goto(ana, "/chat")
    goto(bina, "/chat")
    send(ana, "A mistake, sorry")
    see(bina, "A mistake, sorry", 15000)
    theirs = bubble(bina, "A mistake, sorry")
    theirs.get_by_role("button", name=re.compile("^Message actions")).click()
    check("nobody can delete another's message", theirs.get_by_role("button", name="Delete").count() == 0)
    theirs.get_by_role("button", name="Close message actions").click()
    mine = bubble(ana, "A mistake, sorry")
    mine.get_by_role("button", name=re.compile("^Message actions")).click()
    mine.get_by_role("button", name="Delete").click()
    mine.get_by_role("button", name="Cancel").click()
    check("cancelling keeps it", mine.count() == 1 and see(ana, "A mistake, sorry"))
    mine.get_by_role("button", name=re.compile("^Message actions")).click()
    mine.get_by_role("button", name="Delete").click()
    ana.screenshot(path=str(OUT / "chat-delete-375.png"))
    mine.get_by_role("button", name="Yes, delete").click()
    check("deleting replaces it with a placeholder", gone(ana, "A mistake, sorry") and see(ana, "This message was deleted"))
    check("a deleted message has nothing left to press", bubble(ana, "This message was deleted").get_by_role("button").count() == 0)
    check(
        "and shows the deleted placeholder for others too",
        gone(bina, "A mistake, sorry", 15000) and see(bina, "This message was deleted", 15000),
    )

    # No connection.
    before = len(faults)
    ana.context.set_offline(True)
    send(ana, "Written in a lift")
    check("a message that fails says so", see(ana, "It was not sent."))
    check("and stays in the box", ana.get_by_label("Your message").input_value() == "Written in a lift")
    check("the page says that it cannot load new ones", see(ana, "New messages cannot be loaded right now", 25000))
    ana.screenshot(path=str(OUT / "chat-offline-375.png"))
    ana.context.set_offline(False)
    del faults[before:]  # What failed while there was no connection.
    check("it recovers by itself", gone(ana, "New messages cannot be loaded right now", 25000))
    ana.get_by_role("button", name="Send").click()
    check("and the message can be sent then", see(ana, "Written in a lift"))

    # Reporting and removing.
    theirs = bubble(bina, "The notes are at")
    theirs.get_by_role("button", name=re.compile("^Message actions")).click()
    target = theirs.get_by_role("link", name="Report").get_attribute("href")
    theirs.get_by_role("button", name="Close message actions").click()
    own = bubble(ana, "The notes are at")
    own.get_by_role("button", name=re.compile("^Message actions")).click()
    check("one's own message cannot be reported", own.get_by_role("link", name="Report").count() == 0)
    own.get_by_role("button", name="Close message actions").click()
    man.goto(BASE + target)
    man.wait_for_timeout(3000)
    check("the man cannot open the report form for it", "The notes are at" not in text(man) and man.get_by_role("button", name="Send report").count() == 0)
    goto(bina, target)
    check("the form shows the message and says who reads it", "The notes are at" in text(bina) and "may be a man or a woman" in text(bina))
    audit(bina, "report")
    bina.get_by_label("Offensive content").check()
    bina.get_by_role("button", name="Send report").click()
    check("it is sent", see(bina, "Your report was sent."))
    bina.get_by_role("link", name="Back to the chat").click()
    bina.wait_for_url(re.compile("/chat$"), timeout=30000)
    goto(man, "/admin/reports")
    body = text(man)
    check("the admin reads the message, its sender and its group", all(w in body for w in ("The notes are at", "Tmp Student", "Batch 999, Section Z (female)")), body[:400])
    check("and nothing else of the chat", "so</b> much" not in body)
    check("there is no link to a page that does not exist", man.get_by_role("link", name="Open the message").count() == 0)
    audit(man, "admin")
    man.get_by_label("Why you are removing the message").fill("A made-up reason for this test.")
    man.get_by_role("button", name="Remove the message and close").click()
    man.wait_for_url(re.compile("done=1"), timeout=30000)
    check("the report is closed", "No reports are waiting" in text(man))
    check("the group sees that it was removed", see(bina, "Removed by an admin") and gone(ana, "The notes are at"))
    removed = bubble(ana, "Removed by an admin")
    check("a removed message has nothing left to press", removed.get_by_role("button").count() == 0)

    # Seen by nobody: reads, does not write.
    goto(bina, "/profile?edit=1")
    bina.locator("main:visible").get_by_role("radio", name=re.compile("^Only me")).check()
    bina.get_by_role("button", name=re.compile("^Save")).first.click()
    bina.wait_for_url(re.compile("saved=1"), timeout=30000)
    goto(bina, "/chat")
    check("a hidden member can read", "Written in a lift" in text(bina))
    check("and is told why they cannot write", "You can read, but not write" in text(bina) and bina.get_by_label("Your message").count() == 0)
    audit(bina, "hidden")
    goto(ana, "/chat")
    check("their name is gone from what they wrote", "Tmp Newcomer" not in text(ana) and "A member" in text(ana))

    goto(ana, "/profile")
    check("Profile leads to the chats", ana.get_by_role("link", name="Open your chats").get_attribute("href") == "/chat")
    ana.set_viewport_size({"width": 1280, "height": 812})
    ana.get_by_role("button", name="Explore").click()
    check("Explore lists Chat", ana.locator("#explore-menu").get_by_role("link", name=re.compile("^Chat")).get_attribute("href") == "/chat")
    goto(ana, "/chat")
    ana.get_by_label("Your message").fill("Sent with the Enter key")
    ana.get_by_label("Your message").press("Enter")
    check("Enter sends at a computer", see(ana, "Sent with the Enter key") and ana.get_by_label("Your message").input_value() == "")

    # A shared computer: a woman signs out and a man signs in, in the same tab and without a reload.
    ana.get_by_label("Your message").fill("A draft only for the women")
    ana.evaluate("window.sameDocument = true")
    ana.locator("button:visible", has_text=re.compile("Sign out")).or_(ana.get_by_role("button", name="Sign out")).first.click()
    ana.wait_for_url(BASE + "/", timeout=30000)
    ana.locator("a[href^='/sign-in']:visible").first.click()
    ana.wait_for_url(re.compile("/sign-in"), timeout=30000)
    ana.wait_for_timeout(2000)
    form = ana.locator("main form:visible").first
    form.locator('input[type="email"]').fill(MAN[0])
    form.locator('input[name="password"]').fill(MAN[1])
    form.locator('button[type="submit"]').click()
    ana.wait_for_url(re.compile("/dashboard"), timeout=60000)
    ana.locator("main a[href^='/chat']:visible").first.click()
    ana.wait_for_url(re.compile("/chat"), timeout=30000)
    check("the man gets his own chat", see(ana, "Anyone for football?"))

    def nothing_of_hers(where):
        # Hidden parts of the document count too.
        held, data = ana.evaluate(
            """() => {
              const copy = document.body.cloneNode(true);
              copy.querySelectorAll('script').forEach((s) => s.remove());
              const typed = [...document.querySelectorAll('textarea')].map((t) => t.value);
              return [copy.textContent + ' ' + typed.join(' '), [...document.scripts].map((s) => s.textContent).join(' ')];
            }"""
        )
        # Not in the page's data either, which developer tools on a shared computer would show.
        found = [w for w in ("Written in a lift", "Sent with the Enter key", "A draft only for the women") if w in held + data]
        check(f"nothing of the women's chat is left {where}", not found, ", ".join(found))

    nothing_of_hers("on the man's page")
    check("signing out loaded a new document", not ana.evaluate("!!window.sameDocument"))
    for step in range(1, 7):
        ana.go_back()
        ana.wait_for_timeout(1500)
        nothing_of_hers(f"after pressing Back {step} time(s)")

    # The session ends without the Sign out button, and the next person signs in on the same tab.
    bina.goto(BASE + "/chat?group=batch")
    see(bina, "Older message 60")
    bina.evaluate("window.sameDocument = true")
    before = len(faults)
    bina.context.clear_cookies()
    bina.locator("a[href='/dashboard']:visible").first.click()
    bina.wait_for_url(re.compile("/sign-in"), timeout=30000)
    bina.wait_for_timeout(2000)
    form = bina.locator("main form:visible").first
    form.locator('input[type="email"]').fill(MAN[0])
    form.locator('input[name="password"]').fill(MAN[1])
    form.locator('button[type="submit"]').click()
    bina.wait_for_url(re.compile("/dashboard"), timeout=60000)
    bina.wait_for_timeout(5000)
    del faults[before:]  # The open chat is refused once the session is gone, as it should be.
    check("another member signing in loads a new document", not bina.evaluate("!!window.sameDocument"))
    held = bina.evaluate("document.body.textContent")
    check("nothing of the women's batch chat is left after that", "Older message" not in held)

    check("no errors in the browser console", not faults, " | ".join(faults)[:600])
    browser.close()

print(f"{len(failed)} failed" + (": " + "; ".join(failed) if failed else ""))
sys.exit(1 if failed else 0)
