import Link from "next/link";

import { LinkButton } from "@/components/ui/button";
import { HELP_KIND_LABEL } from "@/lib/help/schemas";
import { NOT_NOW, askerStatus, canRate, effectiveStatus, graduateStatus } from "@/lib/help/status";
import { isHttpsLink } from "@/lib/mentorship/time";
import { formatDay } from "@/lib/ui/format";
import type { Tables } from "@/types/database.types";

import { ReportLink } from "../report/report-link";

import { sayUseful, withdrawHelpRequest } from "./help-actions";

type Person = { full_name: string | null } | null;
export type HelpRow = Tables<"help_requests"> & { student: Person; graduate: Person; suggested: Person };

/** The columns and the three people a list needs. A hidden profile comes back empty. */
export const HELP_COLUMNS =
  "*, student:profiles!help_requests_student_id_fkey(full_name), graduate:profiles!help_requests_graduate_id_fkey(full_name), suggested:profiles!help_requests_suggested_id_fkey(full_name)";

const CARD = "flex flex-col items-start gap-2 rounded-2xl bg-background p-4 sm:p-5";
const SECTION = "flex scroll-mt-28 flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-7";
const SUMMARY = "min-h-11 cursor-pointer py-2 text-sm font-semibold underline underline-offset-4";
const LOAD_ERROR = "We could not load this. Reload the page.";

function Pill({ children, waiting }: { children: string; waiting: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        waiting ? "border-warn text-warn" : "border-transparent bg-surface-2 text-foreground"
      }`}
    >
      {children}
    </span>
  );
}

/** What the student wrote, as it was sent. */
export function HelpQuestions({ r }: { r: HelpRow }) {
  return (
    <div className="flex w-full flex-col items-start gap-2 leading-7">
      <p className="break-words whitespace-pre-line">{r.question_1}</p>
      {r.question_2 ? <p className="break-words whitespace-pre-line">{r.question_2}</p> : null}
      {r.link && isHttpsLink(r.link) ? (
        <a href={r.link} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center break-all">
          Open the link (opens in a new tab)
        </a>
      ) : null}
      <p className="text-sm text-muted">{r.wants_talk ? "Wish: to talk." : "Wish: an answer in writing is enough."}</p>
    </div>
  );
}

/** The answer, as the student reads it and as the graduate sees what they did. */
export function HelpOutcome({ r, mine, now }: { r: HelpRow; mine: boolean; now: number }) {
  const status = effectiveStatus(r, now);
  const graduate = r.graduate?.full_name || "The graduate";
  if (status === "answered") {
    return (
      <div className="w-full rounded-xl border border-border bg-surface p-4">
        <p className="text-sm font-bold">{mine ? `${graduate} wrote` : "You wrote"}</p>
        <p className="mt-1 break-words whitespace-pre-line">{r.answer}</p>
      </div>
    );
  }
  if (status === "time_offered") {
    // A hidden or suspended graduate comes back empty, and their page would not open.
    if (mine && !r.graduate) {
      return (
        <p>
          They offered a time, but their page is no longer available. <Link href="/directory">Find another graduate</Link>
        </p>
      );
    }
    return mine ? (
      <>
        <p>{graduate} asks you to book one of their open times.</p>
        <LinkButton href={`/members/${r.graduate_id}#request-heading`} variant="quiet" icon="arrow-right">
          See open times
        </LinkButton>
      </>
    ) : (
      <p className="text-muted">They can now book one of your open times.</p>
    );
  }
  if (status === "suggested") {
    const name = r.suggested?.full_name;
    return (
      <p className="break-words">
        {mine ? `${graduate} suggests ` : "You suggested "}
        {r.suggested_id && name ? (
          <Link href={`/members/${r.suggested_id}`}>{name}</Link>
        ) : (
          "a graduate whose page is no longer available"
        )}
        .{mine ? " Whether to ask them is your choice." : ""}
      </p>
    );
  }
  if (status === "declined" && mine) {
    return (
      <p>
        {NOT_NOW} <Link href="/directory">Find another graduate</Link>
      </p>
    );
  }
  if (status === "expired" && mine) {
    return (
      <p className="text-muted">
        There was no answer within 7 days. <Link href="/directory">Find another graduate</Link>
      </p>
    );
  }
  return null;
}

/** "Your written requests": the student's side. */
export function HelpSent({ rows, failed, verified, now }: { rows: HelpRow[]; failed: boolean; verified: boolean; now: number }) {
  return (
    <section id="help-sent" aria-labelledby="help-sent-heading" className={SECTION}>
      <h2 id="help-sent-heading" className="text-xl font-semibold">
        Your written requests
      </h2>
      {failed ? (
        <p role="alert" className="text-danger">
          {LOAD_ERROR}
        </p>
      ) : rows.length === 0 ? (
        <p className="leading-7 text-muted">
          Nothing yet.{" "}
          {verified ? (
            <>
              For one question, such as about your CV, open a graduate’s page from the <Link href="/directory">Network page</Link>{" "}
              and press Ask for help.
            </>
          ) : (
            <>
              Written help is for verified members. <Link href="/verify">Verify your affiliation</Link>
            </>
          )}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => {
            const status = effectiveStatus(r, now);
            const graduate = r.graduate?.full_name || "a graduate";
            return (
              <li key={r.id} className={CARD}>
                <p className="font-semibold break-words">
                  {HELP_KIND_LABEL[r.kind]} · to {graduate}
                </p>
                <Pill waiting={status === "open"}>{askerStatus[status]}</Pill>
                {status === "open" ? <p className="text-sm text-muted">Ends {formatDay(r.expires_at)} if not answered.</p> : null}
                <HelpOutcome r={r} mine now={now} />
                <details className="w-full">
                  <summary className={SUMMARY}>What you asked</summary>
                  <HelpQuestions r={r} />
                </details>
                {status === "open" ? (
                  <form action={withdrawHelpRequest}>
                    <input type="hidden" name="requestId" value={r.id} />
                    <button type="submit" className="button button-quiet min-h-11 px-4 text-sm">
                      Withdraw
                    </button>
                  </form>
                ) : null}
                {canRate(status, r.useful) ? (
                  <form action={sayUseful} className="flex flex-wrap items-center gap-3">
                    <input type="hidden" name="requestId" value={r.id} />
                    <p className="text-sm font-semibold">Was this useful?</p>
                    {(["yes", "no"] as const).map((value) => (
                      <button key={value} type="submit" name="useful" value={value} className="button button-quiet min-h-11 px-5 text-sm">
                        {value === "yes" ? "Yes" : "No"}
                      </button>
                    ))}
                  </form>
                ) : r.useful !== null ? (
                  <p className="text-sm text-muted">You said it was {r.useful ? "useful" : "not useful"}.</p>
                ) : null}
                <ReportLink kind="member" id={r.graduate_id} label="Report this person" about={graduate} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** "Written questions to you": the graduate's side, what waits first and oldest first. */
export function HelpReceived({ rows, failed, accepting, now }: { rows: HelpRow[]; failed: boolean; accepting: boolean; now: number }) {
  const waiting = rows.filter((r) => effectiveStatus(r, now) === "open").reverse();
  const done = rows.filter((r) => effectiveStatus(r, now) !== "open");
  const from = (r: HelpRow) => `${HELP_KIND_LABEL[r.kind]} · from ${r.student?.full_name || "a verified member"}`;
  return (
    <section id="help-received" aria-labelledby="help-received-heading" className={SECTION}>
      <h2 id="help-received-heading" className="text-xl font-semibold">
        Written questions to you
      </h2>
      {failed ? (
        <p role="alert" className="text-danger">
          {LOAD_ERROR}
        </p>
      ) : waiting.length === 0 ? (
        <p className="leading-7 text-muted">
          Nothing is waiting for your answer.{" "}
          {accepting ? null : (
            <>
              Written help is off. <a href="#help-switch">Switch it on</a> to be asked.
            </>
          )}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {waiting.map((r) => (
            <li key={r.id} className={CARD}>
              <p className="font-semibold break-words">{from(r)}</p>
              <p className="line-clamp-2 text-sm break-words">{r.question_1}</p>
              <p className="text-sm text-muted">Answer by {formatDay(r.expires_at)}.</p>
              <LinkButton href={`/sessions/help/${r.id}`} icon="arrow-right">
                Read and answer
              </LinkButton>
            </li>
          ))}
        </ul>
      )}
      {!failed && done.length > 0 ? (
        <details>
          <summary className={SUMMARY}>Earlier ({done.length})</summary>
          <ul className="mt-2 flex flex-col gap-3">
            {done.map((r) => (
              <li key={r.id} className={CARD}>
                <Link href={`/sessions/help/${r.id}`} className="inline-flex min-h-11 items-center font-semibold break-words">
                  {from(r)}
                </Link>
                <p className="text-sm text-muted">{graduateStatus[effectiveStatus(r, now)]}</p>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
