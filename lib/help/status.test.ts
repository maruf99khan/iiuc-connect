import { describe, expect, it } from "vitest";

import { askerStatus, canRate, dhakaMonthStart, effectiveStatus, graduateStatus } from "@/lib/help/status";
import { Constants } from "@/types/database.types";

const now = Date.parse("2026-12-10T12:00:00Z");

describe("effectiveStatus", () => {
  it("reads an overdue open request as ended", () => {
    expect(effectiveStatus({ status: "open", expires_at: "2026-12-10T11:59:00Z" }, now)).toBe("expired");
    expect(effectiveStatus({ status: "open", expires_at: "2026-12-11T00:00:00Z" }, now)).toBe("open");
  });

  it("leaves a closed one as it is", () => {
    expect(effectiveStatus({ status: "answered", expires_at: "2026-12-01T00:00:00Z" }, now)).toBe("answered");
  });
});

describe("status words", () => {
  it("has a label for every status on both sides", () => {
    for (const status of Constants.public.Enums.help_status) {
      expect(askerStatus[status].length).toBeGreaterThan(3);
      expect(graduateStatus[status].length).toBeGreaterThan(3);
    }
  });
});

describe("canRate", () => {
  it("asks only after help was given, and only once", () => {
    for (const status of Constants.public.Enums.help_status) {
      expect(canRate(status, null)).toBe(["answered", "time_offered", "suggested"].includes(status));
    }
    expect(canRate("answered", false)).toBe(false);
  });
});

describe("dhakaMonthStart", () => {
  it("turns the month at midnight in Bangladesh", () => {
    expect(dhakaMonthStart(Date.parse("2026-12-31T17:59:00Z"))).toBe("2026-11-30T18:00:00.000Z");
    expect(dhakaMonthStart(Date.parse("2026-12-31T18:00:00Z"))).toBe("2026-12-31T18:00:00.000Z");
  });
});

describe("withdrawn", () => {
  it("is said plainly to both people", () => {
    expect(askerStatus.withdrawn).toBe("Withdrawn");
    expect(graduateStatus.withdrawn).toBe("Withdrawn");
  });
});
