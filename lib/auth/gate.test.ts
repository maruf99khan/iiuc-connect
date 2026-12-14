import { describe, expect, it } from "vitest";

import { redirectFor } from "./gate";

const at = (path: string, signedIn: boolean, method = "GET") =>
  redirectFor(new URL(path, "http://localhost:3000"), method, signedIn);

describe("redirectFor", () => {
  it.each(["/dashboard", "/events", "/events/new", "/jobs/1", "/chat", "/announcements", "/notifications", "/report/job/1"])(
    "asks a signed-out visitor to sign in for %s",
    (path) => expect(at(path, false)).toBe(`/sign-in?next=${encodeURIComponent(path)}`),
  );

  it("keeps the query in next", () => {
    expect(at("/events?show=going", false)).toBe("/sign-in?next=%2Fevents%3Fshow%3Dgoing");
  });

  it.each(["/", "/about", "/help", "/rules", "/privacy", "/sign-in", "/sign-up", "/reset-password", "/jobsite"])(
    "leaves %s open to a signed-out visitor",
    (path) => expect(at(path, false)).toBeNull(),
  );

  it("sends a signed-in member on from the landing and sign-in pages", () => {
    expect(at("/", true)).toBe("/dashboard");
    expect(at("/sign-in", true)).toBe("/dashboard");
    expect(at("/sign-up", true)).toBe("/dashboard");
    expect(at("/sign-in?next=/jobs", true)).toBe("/jobs");
  });

  it("never follows next off the site or back to the form", () => {
    for (const next of ["/..//evil.com", "/.//evil.com", "/%2e%2e//evil.com"]) {
      expect(at(`/sign-in?next=${encodeURIComponent(next)}`, true)).toBe("/dashboard");
    }
    expect(at("/sign-in?next=//evil.com", true)).toBe("/dashboard");
    expect(at("/sign-in?next=/sign-in", true)).toBe("/dashboard");
  });

  it("leaves a signed-in member on reset-password, and lets a posted form through", () => {
    expect(at("/events", false, "POST")).toBeNull();
    expect(at("/reset-password", true)).toBeNull();
    expect(at("/sign-in", true, "POST")).toBeNull();
  });
});
