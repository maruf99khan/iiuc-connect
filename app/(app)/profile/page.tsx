import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ProfileCover } from "@/components/profile/profile-cover";
import { CountUp } from "@/components/motion/primitives";
import { Avatar, Portrait } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/icons";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUser } from "@/lib/auth/session";
import { memberLine } from "@/lib/directory/format";
import { sectionLabel } from "@/lib/groups/section";
import { VISIBILITY_LABELS, visibilityOf } from "@/lib/profile/schema";
import { profileStrength } from "@/lib/profile/strength";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { ProfileForm } from "./profile-form";
import { YourSessionsAndEvents } from "./yours";

export const metadata: Metadata = { title: "Your profile" };

function ProfileSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <Skeleton className="min-h-20 rounded-2xl sm:min-h-24" />
      <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Skeleton className="aspect-[10/11] max-w-36 rounded-tr-[2.75rem] sm:max-w-48 lg:max-w-none" />
        <div className="grid min-w-0 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 border-b border-border/65 pb-4">
              <Skeleton className="h-9 w-56 rounded-lg" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-7 w-24 rounded-full" />
                <Skeleton className="h-7 w-40 rounded-full" />
              </div>
              <div className="flex gap-3">
                <Skeleton className="h-11 w-32 rounded-full" />
                <Skeleton className="h-11 w-48 rounded-md" />
              </div>
            </div>
            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
              <div className="flex justify-between">
                <Skeleton className="h-6 w-36 rounded-md" />
                <Skeleton className="h-5 w-24 rounded-md" />
              </div>
              <Skeleton className="h-2.5 w-full rounded-full" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <Skeleton className="h-56 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Profile searchParams={searchParams} />
    </Suspense>
  );
}

async function Profile({
  searchParams,
}: Pick<PageProps<"/profile">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/profile");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, full_name, headline, bio, job_title, company, location, industry, skills, linkedin_url, portfolio_url, github_url, visibility, verification_status, affiliation, role, department, batch, graduation_year, updated_at",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    return <Alert tone="danger">We could not load your profile. Refresh the page to try again.</Alert>;
  }

  if (profile.verification_status === "suspended") redirect("/verify");
  const verified = isVerified(profile.verification_status);

  // The form is asked for; otherwise the page shows the profile as it is.
  if (params.edit === "1") {
    return (
      <Page width="form">
        <PageHeader motif="ring"
          title="Edit your profile"
          description={
            verified
              ? "Your name, department and batch come from your verified details and cannot be changed here."
              : undefined
          }
        />
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
          <Avatar id={profile.id} name={profile.full_name} size={56} />
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Saved profile</p>
            <p className="font-bold">{profile.full_name}</p>
            {profile.headline && <p className="text-sm text-muted">{profile.headline}</p>}
            <p className="text-sm text-brand">{VISIBILITY_LABELS[visibilityOf(profile.visibility)].title}</p>
          </div>
        </div>
        {/* Keyed on the save time so the form remounts with the saved values. */}
        <ProfileForm
          key={profile.updated_at}
          nameLocked={verified}
          initial={{
            fullName: profile.full_name,
            headline: profile.headline ?? "",
            bio: profile.bio ?? "",
            jobTitle: profile.job_title ?? "",
            company: profile.company ?? "",
            location: profile.location ?? "",
            industry: profile.industry ?? "",
            skills: profile.skills.join(", "),
            linkedinUrl: profile.linkedin_url ?? "",
            portfolioUrl: profile.portfolio_url ?? "",
            githubUrl: profile.github_url ?? "",
            visibility: visibilityOf(profile.visibility),
          }}
        />
      </Page>
    );
  }

  const details = profileStrength(profile);
  const filled = details.filter((d) => d.value);
  const missing = details.filter((d) => !d.value);
  const ratio = filled.length / details.length;
  const visibility = VISIBILITY_LABELS[visibilityOf(profile.visibility)];
  const { data: groups, error: groupsError } = verified
    ? await supabase.rpc("my_groups").maybeSingle()
    : { data: null, error: null };

  return (
    <div className="flex flex-col gap-6">
      <ProfileCover
        department={profile.department}
        batch={profile.batch}
        graduationYear={profile.graduation_year}
        affiliation={profile.affiliation}
        isAdmin={profile.role === "admin"}
      />
    <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <Portrait id={profile.id} name={profile.full_name} className="max-w-36 sm:max-w-48 lg:max-w-none" />

      <div className="grid min-w-0 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-8">
        {params.saved === "1" ? <Alert tone="success">Profile saved.</Alert> : null}

        <div className="flex flex-col gap-3">
          <PageHeader bare motif="ring" title={profile.full_name || "Your profile"} />
          {verified ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand" icon="shield-check">
                Verified
              </Badge>
              {missing.length === 0 ? (
                <Badge tone="brand" icon="check">
                  Profile complete
                </Badge>
              ) : (
                <Badge tone="warn" icon="alert">
                  Profile incomplete · {missing.length} needed
                </Badge>
              )}
              <p className="text-muted">{memberLine(profile)}</p>
            </div>
          ) : (
            <Alert tone="info" title="Account not verified yet">
              Other members can find you once your IIUC affiliation is verified.{" "}
              <Link href="/verify">Verify your affiliation</Link>
            </Alert>
          )}
          {verified && missing.length > 0 ? (
            <p className="text-sm text-muted">
              <span className="font-semibold text-warn">Needs:</span>{" "}
              {missing.map((m) => m.label).join(", ")}.{" "}
              <Link href="/profile?edit=1" className="font-semibold text-brand">
                Complete now
              </Link>
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-4">
            <LinkButton href="/profile?edit=1">Edit profile</LinkButton>
            {verified ? (
              <Link href={`/members/${profile.id}`}>See your profile as other members see it</Link>
            ) : null}
          </div>
        </div>

        {/* How complete the profile is, and the next thing worth adding, with the reason. */}
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Profile strength</h2>
            <p className="text-sm font-semibold text-muted tabular-nums">
              <CountUp value={filled.length} fromZero={false} /> of {details.length} added
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Profile strength"
            aria-valuemin={0}
            aria-valuemax={details.length}
            aria-valuenow={filled.length}
            className="h-2.5 overflow-hidden rounded-full bg-border/65"
          >
            <div
              style={{ transform: `scaleX(${ratio})` }}
              className="h-full origin-left rounded-full bg-accent [animation:meter-in_900ms_var(--ease-out)_backwards]"
            />
          </div>
          {missing.length > 0 ? (
            <ul className="cascade grid gap-3 sm:grid-cols-2">
              {missing.slice(0, 6).map((item) => (
                <Card as="li" key={item.label} interactive padded={false} className="flex items-start gap-3 bg-background p-4">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-border">
                    <Icon name="plus" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <Link
                      href="/profile?edit=1"
                      className="font-bold text-foreground no-underline after:absolute after:inset-0"
                    >
                      {item.add}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{item.tip}</p>
                  </div>
                </Card>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 font-semibold text-brand">
              <Icon name="check" className="size-5" />
              Everything is filled in. Check it still reads well.
            </p>
          )}
        </Card>

        {filled.length > 0 ? (
          <dl className="cascade flex flex-col border-t border-border">
            {filled.map((d) => (
              <div key={d.label} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="text-sm font-semibold text-muted">{d.label}</dt>
                <dd className="break-words whitespace-pre-line">{d.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {verified ? (
          <Suspense fallback={<Skeleton className="h-44 rounded-2xl" />}>
            <YourSessionsAndEvents userId={user.id} />
          </Suspense>
        ) : null}

        <p className="border-t border-border pt-4 text-sm max-xl:hidden">
          <Link href="/profile/delete" className="inline-flex min-h-11 items-center">Delete your account</Link>
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        {verified ? (
          <Card as="section" className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-extrabold">Your groups</h2>
              <p className="mt-1 text-sm text-muted">
                They come from your verified details. Other members cannot see your section here.
              </p>
            </div>
            {groupsError || !groups ? (
              <Alert tone="danger">We could not load your groups. Refresh the page to try again.</Alert>
            ) : (
              <ul className="flex flex-col gap-3">
                <Group name="CSE community" detail="Every verified member" />
                {groups.batch ? (
                  <Group name={`Batch ${groups.batch}`} detail="Everyone in your batch" />
                ) : (
                  <Group name="Batch" detail="Your batch is not set. Ask an admin to add it." waiting />
                )}
                {groups.section_letter && groups.section_gender ? (
                  <Group
                    name={sectionLabel(groups.section_letter, groups.section_gender)}
                    detail="Only your section"
                  />
                ) : groups.section_waiting ? (
                  <Group
                    name="Section"
                    detail="Waiting for confirmation. It opens when the official student list confirms it."
                    waiting
                  />
                ) : null}
              </ul>
            )}
            {groups?.section_letter ? (
              <Link href="/chat" className="self-start">
                Open your chats
              </Link>
            ) : null}
          </Card>
        ) : null}

        <ul className="cascade grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Card as="li" className="flex flex-col gap-2">
            <Icon name="user" className="size-6 text-brand" />
            <h2 className="text-lg font-bold">Who can find you</h2>
            <p className="font-semibold">{visibility.title}</p>
            <p className="text-sm text-muted">{visibility.detail}</p>
            <Link href="/profile?edit=1" className="mt-auto pt-2 text-sm">
              Change this
            </Link>
          </Card>
          {!verified ? (
            <Card as="li" className="flex flex-col gap-2">
              <Icon name="shield-check" className="size-6 text-brand" />
              <h2 className="text-lg font-bold">Verification</h2>
              <p className="font-semibold">Not verified yet</p>
              <p className="text-sm text-muted">
                Send your details and a document, and an admin will check them.
              </p>
              <Link href="/verify" className="mt-auto pt-2 text-sm">
                Verify your affiliation
              </Link>
            </Card>
          ) : null}
        </ul>
        <p className="border-t border-border pt-4 text-sm xl:hidden">
          <Link href="/profile/delete" className="inline-flex min-h-11 items-center">Delete your account</Link>
        </p>
      </div>
      </div>
    </div>
    </div>
  );
}

function Group({ name, detail, waiting = false }: { name: string; detail: string; waiting?: boolean }) {
  return (
    <li className="flex items-start gap-3">
      <Icon name={waiting ? "clock" : "users"} className={`mt-1 size-5 shrink-0 ${waiting ? "text-muted" : "text-brand"}`} />
      <div className="min-w-0">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-muted">{detail}</p>
      </div>
    </li>
  );
}
