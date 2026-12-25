import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Dedicated frame for all /admin/* routes, separate from the member AppShell. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}

async function AdminGuard({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/admin");

  const admin = await getCurrentAdmin();
  if (!admin) redirect("/dashboard");

  const supabase = await createClient();
  const [claimsRes, eventsRes, reportsRes, suspendedRes] = await Promise.all([
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("status", "waiting")
      .gt("starts_at", new Date().toISOString()),
    supabase.from("reports").select("id", { count: "exact", head: true }).is("closed_at", null),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("verification_status", "suspended"),
  ]);

  return (
    <AdminShell
      counts={{
        verifications: claimsRes.error ? null : claimsRes.count,
        events: eventsRes.error ? null : eventsRes.count,
        reports: reportsRes.error ? null : reportsRes.count,
        suspended: suspendedRes.error ? null : suspendedRes.count,
      }}
    >
      {children}
    </AdminShell>
  );
}
