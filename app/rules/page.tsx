import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/primitives";
import { InfoPage } from "@/components/shell/info-page";

export const metadata: Metadata = {
  title: "Rules",
  description: "What we ask of everyone on IIUC Connect, and what happens when someone breaks a rule.",
};

const rules = [
  ["Be who you say you are", "Use your real name and your own documents. One person, one account."],
  ["Be respectful", "No insults, threats or harassment. If someone says no, or does not answer, leave it there."],
  ["No spam and no paid schemes", "Never ask for money for a job, an interview, a session or a place in an event. No selling and no investment offers."],
  ["Post only what is real", "Jobs and events must exist. Close or cancel them when they no longer do."],
  ["Keep the section's things inside the section", "Do not pass on an event's place, link or who is coming, or what someone wrote in a chat. The same goes for anything a member tells you in a session."],
] as const;

export default function RulesPage() {
  return (
    <InfoPage motif="underline" title="The rules" intro="Five rules for everyone here. They apply to admins too.">
      <a
        href="#after-heading"
        className="pill mt-6 inline-flex min-h-11 items-center rounded-full border border-border bg-surface/80 px-4 text-sm font-semibold text-foreground no-underline hover:border-brand hover:text-brand"
      >
        How to report a problem
      </a>
      <ol className="mt-8 max-w-3xl">
        {rules.map(([title, body], i) => (
          <Reveal as="li" key={title} from="left" delay={i * 60} className="flex gap-5 border-t border-border py-7">
            <span aria-hidden="true" className="text-2xl font-extrabold text-brand tabular-nums">
              {i + 1}
            </span>
            <div>
              <h2 className="text-xl font-bold text-foreground">{title}</h2>
              <p className="mt-1.5 text-base leading-7 text-muted sm:text-lg sm:leading-8">{body}</p>
            </div>
          </Reveal>
        ))}
      </ol>

      <Reveal as="section" delay={80} aria-labelledby="after-heading" className="mt-16 max-w-3xl rounded-3xl border border-border bg-surface/85 p-6 shadow-card sm:mt-20 sm:p-8">
        <p className="text-sm font-semibold tracking-[0.06em] text-brand">Reporting & enforcement</p>
        <h2 id="after-heading" className="mt-2 scroll-mt-28 text-2xl font-extrabold text-foreground sm:text-3xl">
          When someone breaks a rule
        </h2>
        <ul className="mt-4 flex list-disc flex-col gap-3 pl-5 text-base leading-7 text-muted sm:text-lg sm:leading-8">
          <li>Use the report link on the member, the job, the event or the chat message. Only admins read it, and the person is not told.</li>
          <li>An admin reads it. They may close the job, cancel the event, remove the message or suspend the member.</li>
          <li>A suspended member is told why and whom to ask. An admin can lift it.</li>
          <li>You are told when your report was looked at, but not what was done.</li>
        </ul>
        <p className="mt-6 text-base leading-7 text-muted sm:text-lg sm:leading-8">
          If you are in danger, go to the police or the university first. This is a student project and nobody watches
          it day and night.
        </p>
        <p className="mt-6 text-muted">
          What we keep about a report is on the <Link href="/privacy">privacy page</Link>.
        </p>
      </Reveal>
    </InfoPage>
  );
}
