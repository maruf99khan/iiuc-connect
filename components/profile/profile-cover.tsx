import { Badge } from "@/components/ui/badge";

/** Forest-themed cover banner at the top of the profile page, showing real verified details only. */
export function ProfileCover({
  department,
  batch,
  graduationYear,
  affiliation,
  isAdmin = false,
}: {
  department: string | null;
  batch: string | null;
  graduationYear: number | null;
  affiliation: string | null;
  isAdmin?: boolean;
}) {
  const deptLabel = department ? department.toUpperCase() : "IIUC";
  const roleText = isAdmin
    ? "Admin Profile"
    : affiliation === "alumni"
      ? "Graduate Profile"
      : "Student Profile";

  return (
    <div className="dot-grid relative flex min-h-20 flex-wrap items-end justify-between gap-4 overflow-hidden rounded-2xl border border-white/15 bg-linear-to-r from-forest via-forest-deep to-surface-2 px-5 py-4 sm:min-h-24 sm:px-6">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-bold text-accent">{roleText}</span>
        <p className="text-sm font-semibold text-white/90">
          International Islamic University Chittagong
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge tone="brand">{deptLabel}</Badge>
        {batch ? <Badge tone="neutral">Batch {batch}</Badge> : null}
        {graduationYear ? <Badge tone="accent">Class of {graduationYear}</Badge> : null}
      </div>
    </div>
  );
}
