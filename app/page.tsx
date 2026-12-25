import type { Metadata } from "next";

import { faqGroups } from "@/components/content/faq-data";
import { FaqList } from "@/components/ui/faq";
import { AudienceSpotlight } from "@/components/landing/audience-spotlight";
import { JobsDemo, NotifyDemo, PrivacyDemo, RequestDemo, SearchDemo } from "@/components/landing/demos";
import { GlobeHero } from "@/components/landing/globe-hero";
import { HowItWorksStage } from "@/components/landing/how-it-works-stage";
import { RouteLink } from "@/components/landing/route-link";
import { TrustStack3D } from "@/components/landing/trust-stack-3d";
import { Headline, Live, Reveal, Scene, Tilt } from "@/components/motion/primitives";
import { JoinButton } from "@/components/shell/account-link";
import { SiteFooter } from "@/components/shell/site-footer";
import { SiteHeader } from "@/components/shell/site-header";
import { SkipLink } from "@/components/shell/skip-link";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = {
  description:
    "A verified network for students and graduates of International Islamic University Chittagong: find people by skill, book a 30-minute mentorship session, see jobs.",
};

const TEASER = [
  "Who can use IIUC Connect?",
  "What do I need to get verified?",
  "Who can see my profile?",
  "What if nobody answers?",
];
const teaser = faqGroups.flatMap((group) => group.items).filter((item) => TEASER.includes(item.q));

/** Scoped editorial card surface used by the landing tools bento. `data-glow` adds pointer spotlight. */
const tile = "glow-card rounded-2xl border border-border bg-surface/75 p-6 shadow-card sm:p-8";

export default function HomePage() {
  return (
    <div className="dark-art flex flex-1 flex-col bg-background">
      <SkipLink />
      <SiteHeader landing />
      {/* The page's one heading is in the hero, so the hero is part of the main content. */}
      <main id="main">
        <GlobeHero
          hero={
            <div className="flex max-w-3xl flex-col items-center gap-5 text-center sm:gap-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-leaf/30 bg-forest/80 px-4 py-1.5 text-sm font-medium text-leaf-light">
                <span aria-hidden="true" className="size-2 rounded-full bg-leaf" />
                Verified IIUC community
              </p>
              <h1 className="text-4xl leading-[1.04] font-extrabold text-white [text-shadow:0_2px_24px_rgb(6_26_16/0.9)] sm:text-6xl lg:text-7xl">
                Find your people
                <br />
                <span className="display-script">at IIUC.</span>
                <br />
                Build what&apos;s next.
              </h1>
              <p className="max-w-xl text-pretty text-base text-white [text-shadow:0_1px_12px_rgb(6_26_16/0.95)] sm:text-lg">
                Verified CSE students and graduates for mentoring, opportunities, and lifelong
                community.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <JoinButton
                  variant="quiet"
                  size="lg"
                  icon="arrow-right"
                  className="rounded-full border-transparent bg-white text-forest hover:bg-white/90"
                />
              </div>
            </div>
          }
          about={
            <div className="mx-auto flex h-full w-full max-w-6xl items-start px-4 pt-28 sm:px-6 lg:items-center lg:pt-0">
              <div className="flex max-w-md flex-col gap-5">
                <h2 id="globe-heading" className="text-3xl font-extrabold text-white sm:text-5xl">
                  A network that goes where you go
                </h2>
                <p className="text-lg text-white/85">
                  Search verified members by name, skill, company or department, wherever they are
                  working now.
                </p>
                <p className="text-sm text-white/75">
                  Drag the globe to look around. Its dots are illustrative cities, not member
                  locations.
                </p>
                <LinkButton
                  href="/directory"
                  variant="quiet"
                  size="lg"
                  className="self-start rounded-full border-transparent bg-white text-forest hover:bg-white/90"
                >
                  Find people
                </LinkButton>
              </div>
            </div>
          }
        />

        <div className="overflow-x-clip">
          <div aria-hidden="true" className="h-10 bg-forest-deep sm:h-16" />

          <HowItWorksStage />

          <div className="bg-linear-to-b from-surface/55 via-background/80 to-background py-8 sm:py-14">
            <RouteLink />
          </div>

          {/*
            L4.1: Two alternating 5/7 rows on desktop (heading -> purpose -> example on phones),
            sharing the same fictional graduate across discovery and mentoring.
          */}
          <Scene className="scene drift page-glow py-20 sm:py-32">
            <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 sm:gap-36 sm:px-6">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <Reveal from="left" className="lg:col-span-5">
                  <p className="text-sm font-semibold tracking-[0.06em] text-brand">Member search</p>
                  <Headline className="mt-2 text-3xl font-extrabold sm:text-4xl">
                    Find verified people by skill
                  </Headline>
                  <p className="mt-3 max-w-md text-base text-muted sm:text-lg">
                    Search by skill, company, or role. Results rank verified matches first and still
                    find the right graduate when a word is slightly misspelt.
                  </p>
                </Reveal>
                <Reveal from="right" delay={100} className="lg:col-span-7">
                  <SearchDemo />
                </Reveal>
              </div>

              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <Reveal from="up" className="order-1 lg:order-2 lg:col-span-5">
                  <p className="text-sm font-semibold tracking-[0.06em] text-brand">Mentoring</p>
                  <Headline className="mt-2 text-3xl font-extrabold sm:text-4xl">
                    Book a short slot that fits your week
                  </Headline>
                  <p className="mt-3 max-w-md text-base text-muted sm:text-lg">
                    Pick an open Dhaka time window, send a concise topic, and wait for the graduate
                    to confirm with a meeting link.
                  </p>
                </Reveal>
                <Reveal from="scale" delay={100} className="order-2 lg:order-1 lg:col-span-7">
                  <RequestDemo />
                </Reveal>
              </div>
            </div>
          </Scene>

          <div className="py-8 sm:py-14">
            <RouteLink shape="tick" />
          </div>

          {/* L4.2: Tools bento — Jobs 4/6, Notifications 2/6, Privacy full row on a distinct tonal band. */}
          <section
            aria-labelledby="also-heading"
            className="border-y border-border/75 bg-surface/35 py-20 sm:py-32"
          >
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
              <p className="text-sm font-semibold tracking-[0.06em] text-brand">Built for everyday use</p>
              <Headline id="also-heading" className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
                Opportunities, updates, and privacy controls
              </Headline>
              <div className="mt-10 grid gap-5 md:grid-cols-6">
                <Tilt className="md:col-span-4">
                  <Reveal from="left" data-glow="" className={`${tile} h-full`}>
                    <Live className="grid h-full gap-6 lg:grid-cols-12 lg:content-center lg:items-center">
                      <div className="lg:col-span-5">
                        <h3 className="text-xl font-bold text-foreground">Alumni jobs board</h3>
                        <p className="mt-2 text-base text-muted">
                          Graduates share real openings with clear Dhaka deadlines. Apply with a short
                          note and optional PDF CV.
                        </p>
                      </div>
                      <div className="lg:col-span-7">
                        <JobsDemo />
                      </div>
                    </Live>
                  </Reveal>
                </Tilt>

                <Tilt className="md:col-span-2">
                  <Reveal from="right" delay={100} data-glow="" className={`${tile} h-full`}>
                    <Live className="flex h-full flex-col justify-between gap-5">
                      <div>
                        <h3 className="text-xl font-bold text-foreground">Notifications</h3>
                        <p className="mt-2 text-base text-muted">
                          In-app updates when a mentoring request or job application changes.
                        </p>
                      </div>
                      <NotifyDemo />
                    </Live>
                  </Reveal>
                </Tilt>

                <Tilt className="md:col-span-6">
                  <Reveal from="up" delay={60} data-glow="" className={`${tile} h-full`}>
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
                      <div className="lg:col-span-5">
                        <h3 className="text-xl font-bold text-foreground">Privacy you control</h3>
                        <p className="mt-2 max-w-lg text-base text-muted">
                          Switch between verified IIUC members and Only me at any time. Your student ID
                          and verification proof are never shown to other members.
                        </p>
                      </div>
                      <div className="lg:col-span-7">
                        <PrivacyDemo />
                      </div>
                    </div>
                  </Reveal>
                </Tilt>
              </div>
            </div>
          </section>

          <div className="py-8 sm:py-14">
            <RouteLink shape="merge" />
          </div>

          <AudienceSpotlight />

          <div aria-hidden="true" className="h-8 bg-background sm:h-16" />

          <TrustStack3D />

          {/* L6: FAQ teaser — heading and Help link left, expandable answers right. */}
          <section
            aria-labelledby="faq-heading"
            className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 sm:py-36"
          >
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-4">
                <p className="text-sm font-semibold tracking-[0.06em] text-brand">Questions</p>
                <Headline id="faq-heading" className="mt-2 text-3xl font-extrabold sm:text-4xl">
                  Before you sign up
                </Headline>
                <Reveal delay={100} className="mt-4 flex flex-col items-start gap-5">
                  <p className="text-base text-muted sm:text-lg">
                    Short answers to the essentials. Read every topic on the help page.
                  </p>
                  <LinkButton href="/help" variant="quiet" icon="arrow-right" className="rounded-full">
                    All questions
                  </LinkButton>
                </Reveal>
              </div>
              <Reveal delay={80} className="lg:col-span-8">
                <FaqList items={teaser} />
              </Reveal>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
