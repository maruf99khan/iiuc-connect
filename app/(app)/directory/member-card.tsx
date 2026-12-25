import "./network.css";
import Link from "next/link";

import { Reveal } from "@/components/motion/primitives";
import { ArrowUpRight } from "lucide-react";
import { avatarTint } from "@/lib/ui/avatar";
import { Avatar, Portrait } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { workLine } from "@/lib/directory/format";
import { cn } from "@/lib/ui/cn";
import type { Database } from "@/types/database.types";

export type Member = Pick<
  Database["public"]["Functions"]["search_members"]["Returns"][number],
  | "id"
  | "full_name"
  | "headline"
  | "job_title"
  | "company"
  | "location"
  | "department"
  | "batch"
  | "affiliation"
  | "skills"
>;

const SHOWN_SKILLS = 3;

/**
 * One person as a portrait tile, or as a wide row card (`row`). The name is the only link; it
 * stretches over the whole card.
 */
export function MemberCard({
  member,
  mentoring = false,
  query = "",
  row = false,
}: {
  member: Member;
  mentoring?: boolean;
  query?: string;
  row?: boolean;
}) {
  const work = workLine(row ? member : { ...member, location: null });
  const alumni = member.affiliation === "alumni";
  const batch = [member.department, member.batch ? `batch ${member.batch}` : null]
    .filter(Boolean)
    .join(" · ");
  const match = member.skills.find((skill) => query.trim() && skill.toLowerCase() === query.trim().toLowerCase());
  const skills = match ? [match, ...member.skills.filter((s) => s !== match)] : member.skills;
  const open = mentoring ? (
    <span className="inline-flex rounded-full border border-brand/40 bg-brand/15 px-3 py-1 text-xs font-bold text-brand-strong">
      Open to mentor
    </span>
  ) : null;

  const details = (
    <>
      <h2 className={cn("text-lg leading-snug font-bold break-words", !row && "mt-2")}>
        <Link
          href={`/members/${member.id}`}
          className="font-extrabold text-foreground no-underline after:absolute after:inset-0 group-hover:underline"
        >
          {member.full_name}
        </Link>
      </h2>
      <p className="text-sm break-words">{member.headline ?? work}</p>
      {member.headline && work ? <p className="text-sm break-words text-muted">{work}</p> : null}
      {batch ? <p className="text-sm text-muted">{batch}</p> : null}
      {member.skills.length > 0 ? (
        <p className="text-sm break-words text-muted">{member.skills.slice(0, SHOWN_SKILLS).join(" · ")}</p>
      ) : null}
      <span className="mt-1 flex flex-wrap items-center gap-2">
        <Badge tone={alumni ? "accent" : "ink"}>{alumni ? "Graduate" : "Student"}</Badge>
        {row ? open : null}
      </span>
    </>
  );

  const frame =
    "group relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-brand";

  // The outer item carries the arrival, the inner box the card, so their transitions never clash.
  return row ? (
    <Reveal as="li" from="rise">
      <div
        data-glow=""
        className={cn(
          frame,
          "glow-card flex h-full items-start gap-4 rounded-2xl border border-border bg-surface p-4 transition-[border-color,box-shadow] duration-300 hover:border-brand/50 hover:shadow-lift",
        )}
      >
        <div className="w-20 shrink-0 sm:w-24">
          <Portrait id={member.id} name={member.full_name} className="rounded-tr-3xl [&_span]:text-2xl" />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1">{details}</div>
      </div>
    </Reveal>
  ) : (
    <li className="network-card" data-glow="" data-tint={avatarTint(member.id)}>
      <Avatar id={member.id} name={member.full_name} size={56} className="network-avatar" />
      <div className="min-w-0">
        <h3>
          <Link href={`/members/${member.id}`} prefetch={false}>{member.full_name}</Link>
        </h3>
        <p>{member.headline || work}</p>
        {member.headline && work && !member.headline.toLowerCase().includes(work.toLowerCase()) && <p className="text-muted">{work}</p>}
        <p className="text-[.84rem] text-muted">{[batch, member.location].filter(Boolean).join(" · ")}</p>
      </div>
      {skills.length > 0 && (
        <div className="network-skills">
          {skills.slice(0, SHOWN_SKILLS).map((skill) => (
            <span key={skill} data-match={skill === match}>{skill}</span>
          ))}
        </div>
      )}
      <div className="network-card-footer">
        <span className="text-muted">{mentoring ? <><i /> Open to mentor</> : alumni ? "Graduate" : "Student"}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-brand">View profile <ArrowUpRight size={16} /></span>
      </div>
    </li>
  );
}
