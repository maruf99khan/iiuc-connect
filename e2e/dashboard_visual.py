"""Read-only authenticated dashboard review with the lasting forms test account.

Run from the repository root with PLAYWRIGHT_BROWSERS_PATH set to an installed
Chromium cache. Reads FORMS_PASSWORD from .env.e2e.local without printing it.
Never saves browser storage or changes application data.
"""

import json
import os
from pathlib import Path
import re
import sys

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "evidence" / "dashboard-browser"
BASE = os.environ.get("BASE_URL", "http://localhost:3000")
EMAIL = "tmp-forms-2@example.com"
SIZES = (("mobile", 375, 812), ("tablet", 768, 1024), ("desktop", 1280, 800))


def test_password() -> str:
    for line in (ROOT / ".env.e2e.local").read_text(encoding="utf-8").splitlines():
        if line.startswith("FORMS_PASSWORD="):
            return line.partition("=")[2].strip().strip("\"'")
    raise RuntimeError("FORMS_PASSWORD is missing from .env.e2e.local")


def main() -> int:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    password = test_password()
    results = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        auth_state = None
        for name, width, height in SIZES:
            context = browser.new_context(
                viewport={"width": width, "height": height},
                device_scale_factor=1,
                is_mobile=name == "mobile",
                has_touch=name == "mobile",
                color_scheme="dark",
                reduced_motion="reduce",
                storage_state=auth_state,
            )
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            if auth_state is None:
                page.goto(f"{BASE}/sign-in", wait_until="domcontentloaded")
                form = page.locator("main form:visible").first
                form.locator('input[type="email"]').fill(EMAIL)
                form.locator('input[name="password"]').fill(password)
                form.locator('button[type="submit"]').click()
                page.wait_for_url(re.compile(r"/dashboard(?:$|\?)"), timeout=30000)
                auth_state = context.storage_state()
            else:
                page.goto(f"{BASE}/dashboard", wait_until="domcontentloaded")
            page.get_by_role("heading", name=re.compile("Welcome back")).wait_for(timeout=20000)

            pulse = page.get_by_role("heading", name="Network pulse").is_visible()
            groups = page.get_by_role("heading", name="Your groups").is_visible()
            jobs_tab = page.get_by_role("tab", name="Jobs")
            events_tab = page.get_by_role("tab", name="Events")
            tabs = jobs_tab.count() == events_tab.count() == 1
            if tabs:
                jobs_tab.click()
                jobs_panel = page.locator("#jobs-panel").is_visible() and not page.locator("#events-panel").is_visible()
                events_tab.click()
                events_panel = page.locator("#events-panel").is_visible() and not page.locator("#jobs-panel").is_visible()
            else:
                jobs_panel = events_panel = False

            page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            page.evaluate("window.scrollTo(0, 0)")
            active_animations = page.evaluate("document.getAnimations().length")
            page.screenshot(path=str(OUTPUT / f"dashboard-{name}.png"), full_page=True, animations="disabled")
            dimensions = page.evaluate("({ viewport: innerWidth, document: document.documentElement.scrollWidth })")
            page.add_script_tag(path=str(ROOT / "node_modules" / "axe-core" / "axe.min.js"))
            axe = page.evaluate("async () => { const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }); return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })); }")
            cdp = context.new_cdp_session(page)
            cdp.send("Performance.enable")
            metric_names = {"DomContentLoaded", "FirstContentfulPaint", "LayoutCount", "TaskDuration", "JSHeapUsedSize"}
            metrics = {m["name"]: m["value"] for m in cdp.send("Performance.getMetrics")["metrics"] if m["name"] in metric_names}
            navigation = page.evaluate("""() => {
                const n = performance.getEntriesByType('navigation')[0];
                return n ? { dom_content_loaded_ms: Math.round(n.domContentLoadedEventEnd),
                    load_ms: Math.round(n.loadEventEnd), transfer_bytes: n.transferSize } : null;
            }""")
            result = {
                "size": name,
                "viewport": dimensions["viewport"],
                "document_width": dimensions["document"],
                "network_pulse_visible": pulse,
                "group_shortcuts_visible": groups,
                "tabs_present": tabs,
                "jobs_panel_switches": jobs_panel,
                "events_panel_switches": events_panel,
                "console_errors": errors,
                "axe_violations": axe,
                "active_animations_before_screenshot": active_animations,
                "navigation_timing": navigation,
                "dev_performance_metrics": metrics,
            }
            results.append(result)
            print(json.dumps(result), flush=True)
            context.close()
        browser.close()

    (OUTPUT / "results.json").write_text(json.dumps(results, indent=2), encoding="utf-8")

    return 0 if all(
        r["network_pulse_visible"] and r["tabs_present"]
        and r["jobs_panel_switches"] and r["events_panel_switches"]
        and r["document_width"] <= r["viewport"] and not r["console_errors"]
        and not r["axe_violations"]
        for r in results
    ) else 1


if __name__ == "__main__":
    sys.exit(main())
