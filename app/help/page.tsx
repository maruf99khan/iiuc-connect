import Link from "next/link";
import type { Metadata } from "next";

import { Headline, Reveal } from "@/components/motion/primitives";
import { InfoPage } from "@/components/shell/info-page";
import { faqGroups } from "@/components/content/faq-data";
import { FaqList } from "@/components/ui/faq";

export const metadata: Metadata = {
  title: "Help and questions",
  description:
    "Answers about verification, finding people, mentorship sessions, jobs and your privacy on IIUC Connect.",
};

export default function HelpPage() {
  return (
    <InfoPage
      motif="bubble"
      title="Help and questions"
      intro="Short answers, in the order you are likely to need them. Pick a topic, or read straight down."
    >
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/forgot-password"
          className="pill inline-flex min-h-11 items-center rounded-full border border-border bg-surface/80 px-4 text-sm font-semibold text-foreground no-underline hover:border-brand hover:text-brand hover:no-underline"
        >
          Recover your account
        </Link>
        <Link
          href="/rules#after-heading"
          className="pill inline-flex min-h-11 items-center rounded-full border border-border bg-surface/80 px-4 text-sm font-semibold text-foreground no-underline hover:border-brand hover:text-brand hover:no-underline"
        >
          Report a problem
        </Link>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
        <nav aria-label="Topics" className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-3 hidden text-xs font-semibold tracking-[0.12em] text-muted uppercase lg:block">
            Topics
          </p>
          <ul className="cascade flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
            {faqGroups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="pill inline-flex min-h-11 items-center rounded-full border border-border bg-surface/70 px-4 text-sm font-semibold text-foreground no-underline hover:border-brand hover:bg-surface-2 hover:text-brand lg:w-full lg:rounded-xl lg:border-transparent lg:bg-transparent"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-20">
          {faqGroups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className="scroll-mt-28 border-t border-border/70 pt-10 first:border-t-0 first:pt-0"
            >
              <Headline id={`${group.id}-heading`} className="text-2xl font-extrabold sm:text-3xl">
                {group.title}
              </Headline>
              <Reveal delay={80} className="mt-6">
                <FaqList items={group.items} />
              </Reveal>
            </section>
          ))}
        </div>
      </div>
    </InfoPage>
  );
}
