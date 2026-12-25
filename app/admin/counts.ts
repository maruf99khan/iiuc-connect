import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export type AdminQueueCounts = {
  verifications: number | null;
  events: number | null;
  reports: number | null;
  suspended: number | null;
};

/**
 * Shared per-request admin queue counts so `AdminLayout` sidebar badges and
 * `AdminPage` overview KPI tiles issue one set of 4 COUNT queries instead of 8.
 */
export const getAdminQueueCounts = cache(async (): Promise<AdminQueueCounts> => {
  const supabase = await createClient();
  const [claims, events, reports, suspended] = await Promise.all([
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("status", "waiting")
      .gt("starts_at", new Date().toISOString()),
    supabase.from("reports").select("id", { count: "exact", head: true }).is("closed_at", null),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("verification_status", "suspended"),
  ]);

  const read = (label: string, res: { count: number | null; error: object | null; status: number }) => {
    if (res.error) console.error(`admin ${label} count failed with status`, res.status);
    return res.error ? null : res.count;
  };

  return {
    verifications: read("verifications", claims),
    events: read("events", events),
    reports: read("reports", reports),
    suspended: read("suspended", suspended),
  };
});
