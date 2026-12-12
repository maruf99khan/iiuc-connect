// The order of work for deleting files, without Deno or Supabase in it, so that
// lib/evidence/purge.test.ts can check it.

export type EvidenceDue = {
  path: string;
  /** The verification_documents row, or null for a file with no record. */
  document_id: string | null;
};

export type PurgeDeps = {
  evidenceDue(limit: number): Promise<EvidenceDue[]>;
  cvsDue(limit: number): Promise<{ path: string }[]>;
  /** Resolves with how many files storage says it removed. Rejects if storage fails. */
  remove(bucket: string, paths: string[]): Promise<number>;
  /** Marks those whose file the database no longer finds, and resolves with how many. */
  markPurged(documentIds: string[]): Promise<number>;
};

export const EVIDENCE_BUCKET = "verification-documents";
export const CV_BUCKET = "application-cvs";
const MAX = 100;

/** At most this many expired documents, documents without a claim, and CVs. Anything odd means the usual 100. */
export function readLimit(body: unknown): number {
  const limit = (body as { limit?: unknown } | null)?.limit;
  return Number.isInteger(limit) && (limit as number) >= 1 && (limit as number) <= MAX ? (limit as number) : MAX;
}

/** ID documents past their 30 days, or that no claim points to. */
export async function purgeEvidence(deps: PurgeDeps, limit: number) {
  const due = await deps.evidenceDue(limit);
  if (due.length === 0) return { due: 0, removed: 0, marked: 0 };
  const removed = await deps.remove(EVIDENCE_BUCKET, [...new Set(due.map((d) => d.path))]);
  const ids = due.flatMap((d) => (d.document_id ? [d.document_id] : []));
  const marked = ids.length > 0 ? await deps.markPurged(ids) : 0;
  return { due: due.length, removed, marked };
}

/** CVs of withdrawn applications, or that no application points to. */
export async function purgeCvs(deps: PurgeDeps, limit: number) {
  const due = await deps.cvsDue(limit);
  if (due.length === 0) return { due: 0, removed: 0 };
  return { due: due.length, removed: await deps.remove(CV_BUCKET, due.map((d) => d.path)) };
}

/**
 * Repeats a purge while it keeps filling its batch and getting somewhere, so a backlog bigger than
 * one batch is cleared in one run instead of 100 files a day. Capped, so a file that cannot be
 * removed cannot keep the job running.
 */
export async function drain<T extends { due: number; removed: number; marked?: number }>(
  round: () => Promise<T>,
  limit: number,
  maxRounds = 10,
): Promise<T> {
  let last = await round();
  for (let i = 1; i < maxRounds && last.due >= limit && (last.removed > 0 || (last.marked ?? 0) > 0); i++) {
    last = await round();
  }
  return last;
}
