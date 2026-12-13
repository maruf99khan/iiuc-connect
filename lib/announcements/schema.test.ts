import { describe, expect, it } from "vitest";

import { announcementSchema } from "./schema";

describe("announcementSchema", () => {
  it("trims and accepts a normal one", () => {
    expect(announcementSchema.parse({ title: " Iftar ", body: " On Friday. " })).toEqual({ title: "Iftar", body: "On Friday." });
  });

  it("refuses what the database would refuse", () => {
    for (const bad of [{ title: "ab", body: "x" }, { title: "abc", body: "   " }, { title: "abc", body: "x".repeat(2001) }]) {
      expect(announcementSchema.safeParse(bad).success).toBe(false);
    }
  });
});
