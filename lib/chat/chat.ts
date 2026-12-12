import { sectionLabel } from "@/lib/groups/section";
import { isHttpsLink } from "@/lib/mentorship/time";

export type ChatKind = "section" | "batch";
/** What my_groups says about a member whose section is confirmed. */
export type ChatGroup = { department: string; batch: string; section_letter: string; section_gender: string };

/** The same limit as send_chat_message. */
export const MAX_LENGTH = 1000;

export const parseKind = (value: unknown): ChatKind => (value === "batch" ? "batch" : "section");

export const chatHref = (kind: ChatKind) => (kind === "batch" ? "/chat?group=batch" : "/chat");

/** Who can read a chat, as words inside a sentence. */
export const readers = (kind: ChatKind, g: Omit<ChatGroup, "department">) =>
  kind === "section"
    ? `${sectionLabel(g.section_letter, g.section_gender)} of batch ${g.batch}`
    : `the ${g.section_gender === "F" ? "women" : "men"} of batch ${g.batch}`;

/** Splits a message into plain text and https links. Put together again, the parts are the message. */
export function linkParts(text: string): { text: string; link: boolean }[] {
  const parts: { text: string; link: boolean }[] = [];
  let from = 0;
  for (const match of text.matchAll(/https:\/\/[^\s<>"]+/g)) {
    const link = match[0].replace(/[.,;:!?)\]}'’”]+$/, "");
    if (!isHttpsLink(link)) continue;
    if (match.index > from) parts.push({ text: text.slice(from, match.index), link: false });
    parts.push({ text: link, link: true });
    from = match.index + link.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), link: false });
  return parts;
}

/** The database's own words (raised in send_chat_message) as sentences for members. */
const TEXT = new Map([
  ["too fast", "You have sent 10 messages in a minute. Wait a moment and send it again."],
  ["too many today", "You have sent 200 messages in the last 24 hours. Try again later."],
  ["no confirmed section", "Your section is not confirmed any more. Reload the page."],
  ["let members see who you are first", "Others have to see who writes. Change who can see your profile first."],
  ["not for you", "You cannot write here. Reload the page."],
  ["write 1 to 1,000 characters", "Write 1 to 1,000 characters."],
]);

/** Undefined for anything unexpected. */
export const chatMessage = (message: string | undefined) => (message ? TEXT.get(message) : undefined);
