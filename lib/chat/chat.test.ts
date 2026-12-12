import { describe, expect, it } from "vitest";

import { chatMessage, linkParts, parseKind, readers } from "@/lib/chat/chat";

describe("parseKind", () => {
  it("opens the section unless the batch is asked for", () => {
    expect(parseKind("batch")).toBe("batch");
    for (const other of [undefined, "section", "community", ["batch", "section"]]) expect(parseKind(other)).toBe("section");
  });
});

describe("readers", () => {
  const group = { batch: "55", section_letter: "D", section_gender: "F" };
  it("names who can read, men and women apart", () => {
    expect(readers("section", group)).toBe("Section D (female) of batch 55");
    expect(readers("batch", group)).toBe("the women of batch 55");
    expect(readers("batch", { ...group, section_gender: "M" })).toBe("the men of batch 55");
  });
});

describe("linkParts", () => {
  const links = (text: string) => linkParts(text).filter((p) => p.link).map((p) => p.text);

  it("keeps every character", () => {
    const text = "Notes: https://example.com/a?b=1, and (https://example.com/c).\nThanks";
    expect(linkParts(text).map((p) => p.text).join("")).toBe(text);
  });
  it("finds https links without the punctuation after them", () => {
    expect(links("See https://example.com/a?b=1, and (https://example.com/c).")).toEqual([
      "https://example.com/a?b=1",
      "https://example.com/c",
    ]);
  });
  it("leaves everything else as plain text", () => {
    for (const text of ["http://example.com", "javascript:alert(1)", "https://", "https://user:pass@example.com", "example.com", ""])
      expect(links(text)).toEqual([]);
  });
});

describe("chatMessage", () => {
  it("has words for every refusal of send_chat_message, and none for a surprise", () => {
    for (const known of ["too fast", "too many today", "no confirmed section", "let members see who you are first", "not for you", "write 1 to 1,000 characters"])
      expect(chatMessage(known)).toBeTruthy();
    expect(chatMessage("Failed to fetch")).toBeUndefined();
    expect(chatMessage("toString")).toBeUndefined();
  });
});
