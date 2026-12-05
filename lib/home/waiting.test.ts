import { describe, expect, it } from "vitest";

import { waitingForYou, type WaitingSources } from "@/lib/home/waiting";

const now = Date.parse("2026-12-10T12:00:00Z");
const none: WaitingSources = { requests: [], questions: [], sessions: [], answered: [], applications: [], events: [] };
const list = (part: Partial<WaitingSources>) => waitingForYou({ ...none, ...part }, now);

describe("waitingForYou", () => {
  it("is empty when nothing waits", () => {
    expect(list({})).toEqual([]);
  });

  it("names a session request and a written question, and links to where they are answered", () => {
    const items = list({
      requests: [{ id: "r1", expires_at: "2026-12-12T12:00:00Z", from: "Sam" }],
      questions: [{ id: "q1", kind: "cv", expires_at: "2026-12-11T12:00:00Z", from: null }],
    });
    expect(items.map((i) => [i.title, i.href])).toEqual([
      ["A written question from a verified member", "/sessions/help/q1"],
      ["Sam asks for a session", "/sessions#incoming-heading"],
    ]);
  });

  it("puts the nearest deadline first and things without one last", () => {
    const items = list({
      applications: [{ job_id: "j1", title: "Intern" }],
      requests: [{ id: "r1", expires_at: "2026-12-13T00:00:00Z", from: "Sam" }],
      events: [{ id: "e1", title: "Meet-up", starts_at: "2026-12-10T18:00:00Z" }],
    });
    expect(items.map((i) => i.key)).toEqual(["event-e1", "request-r1", "job-j1"]);
  });

  it("leaves out what has run out", () => {
    expect(
      list({
        requests: [{ id: "r1", expires_at: "2026-12-10T11:00:00Z", from: "Sam" }],
        questions: [{ id: "q1", kind: "cv", expires_at: "2026-12-10T12:00:00Z", from: "Sam" }],
        events: [
          { id: "late", title: "Far off", starts_at: "2026-12-12T13:00:00Z" },
          { id: "gone", title: "Started", starts_at: "2026-12-10T11:00:00Z" },
        ],
      }),
    ).toEqual([]);
  });

  it("asks how a session went only once it has ended", () => {
    const sessions = [
      { id: "over", starts_at: "2026-12-10T11:00:00Z", duration_minutes: 30, with: "Nila" },
      { id: "running", starts_at: "2026-12-10T11:50:00Z", duration_minutes: 30, with: "Nila" },
    ];
    expect(list({ sessions }).map((i) => [i.key, i.title])).toEqual([["session-over", "Say how your session with Nila went"]]);
  });

  it("counts new applications once for each job", () => {
    const applications = [
      { job_id: "j1", title: "Intern" },
      { job_id: "j1", title: "Intern" },
      { job_id: "j2", title: "Tutor" },
    ];
    expect(list({ applications }).map((i) => [i.title, i.href])).toEqual([
      ["2 new applications for Intern", "/jobs/j1"],
      ["A new application for Tutor", "/jobs/j2"],
    ]);
  });

  it("tells a student their question was answered until they say whether it helped", () => {
    const [item] = list({ answered: [{ id: "q1", status: "suggested", by: "Rafi" }] });
    expect(item).toMatchObject({ title: "Rafi suggested someone for your question", href: "/sessions#help-sent" });
  });
});
