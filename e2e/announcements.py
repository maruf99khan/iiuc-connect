"""Announcements (D-082): an admin switches a graduate on, the graduate posts, a student reads and reports.

    FORMS_PASSWORD=... python e2e/announcements.py     # against a server on :3000

Runs in the throwaway database of .github/workflows/browser.yml, where e2e/ci_run.sh makes
e2e-mentor the admin. tmp-forms-1 is a graduate, tmp-forms-2 a student.
"""
import os
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
PASSWORD = os.environ["FORMS_PASSWORD"]
GRADUATE = "e2ef4000-0000-4000-8000-000000000001"
TITLE = "E2E Friday gathering"
SHOTS = pathlib.Path(__file__).parent / "shots"
SHOTS.mkdir(exist_ok=True)
AXE = pathlib.Path(__file__).resolve().parents[1] / "node_modules" / "axe-core" / "axe.min.js"
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
failed = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)
    if not ok:
        failed.append(name)


def goto(page, path):
    page.goto(path if path.startswith("http") else BASE + path)
    page.wait_for_load_state("networkidle")
    page.get_by_role("heading", level=1).first.wait_for(timeout=30000)
    page.wait_for_timeout(1200)


def sign_in(page, email, password):
    goto(page, "/sign-in")
    form = page.locator("main form:visible").first
    form.locator('input[type="email"]').fill(email)
    form.locator('input[name="password"]').fill(password)
    form.locator('button[type="submit"]').click()
    page.wait_for_url(re.compile("/dashboard"), timeout=30000)


def audit(page, name):
    page.add_script_tag(content=AXE.read_text(encoding="utf-8"))
    found = page.evaluate("tags => axe.run(document, {runOnly: {type: 'tag', values: tags}}).then(r => r.violations.map(v => v.id))", TAGS)
    check(f"{name}: no accessibility violations", not found, ", ".join(found))
    wide = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check(f"{name}: nothing wider than the phone", wide <= 0, str(wide))
    page.screenshot(path=str(SHOTS / f"announcements-{name}.png"), full_page=True)


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []

    def person(email, password=PASSWORD):
        page = browser.new_context(viewport={"width": 375, "height": 812}, is_mobile=True).new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        sign_in(page, email, password)
        return page

    admin = person("e2e-mentor@example.com", "Mentor-Throwaway-6103!")
    graduate = person("tmp-forms-1@example.com")
    student = person("tmp-forms-2@example.com")

    goto(graduate, "/announcements")
    check("a graduate who is not switched on has no form", graduate.get_by_label("Title").count() == 0)

    goto(admin, f"/members/{GRADUATE}")
    admin.get_by_role("button", name="Let them post announcements").click()
    admin.get_by_text("This graduate may post announcements.").wait_for(timeout=30000)
    check("the admin switches them on", True)

    goto(graduate, "/announcements")
    graduate.get_by_label("Title").fill(TITLE)
    graduate.get_by_label("Announcement", exact=True).fill("A made-up gathering for a browser check.")
    graduate.get_by_role("button", name="Post").click()
    graduate.get_by_role("heading", name=TITLE).wait_for(timeout=30000)
    check("the graduate posts", True)
    audit(graduate, "poster")

    goto(student, "/dashboard")
    student.locator("main").get_by_role("link", name="Announcements").click()
    student.wait_for_url(re.compile("/announcements$"), timeout=30000)
    student.get_by_role("heading", name=TITLE).wait_for(timeout=30000)
    check("a phone reaches Announcements from Home", True)
    check("a student reads it", student.get_by_role("heading", name=TITLE).count() == 1)
    check("a student has no form and no delete", student.get_by_label("Title").count() == 0 and student.get_by_text("Delete it").count() == 0)
    audit(student, "reader")
    student.get_by_role("link", name=re.compile("Report this announcement")).click()
    student.get_by_label("Spam or scam").check()
    student.get_by_role("button", name="Send report").click()
    student.get_by_text("Your report was sent.").wait_for(timeout=30000)
    check("and can report it", True)

    goto(admin, "/admin/reports")
    check("the admin sees the report", TITLE in admin.inner_text("main"))
    goto(admin, "/announcements")
    card = admin.locator("li").filter(has=admin.get_by_role("heading", name=TITLE))
    card.locator("summary").click()
    card.get_by_role("button", name="Delete it").click()
    admin.get_by_text("Deleted.").wait_for(timeout=30000)
    check("the admin deletes it", admin.get_by_role("heading", name=TITLE).count() == 0)

    check("no page errors", not errors, "; ".join(errors)[:300])
    browser.close()

print(f"{len(failed)} failed")
sys.exit(1 if failed else 0)
