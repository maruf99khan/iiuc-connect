import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { getCurrentUser } from "@/lib/auth/session";

import { getAdminQueueCounts } from "./counts";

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

  const counts = await getAdminQueueCounts();

  return <AdminShell counts={counts}>{children}</AdminShell>;
}
