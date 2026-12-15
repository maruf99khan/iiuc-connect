import { Alert } from "@/components/ui/feedback";
import { createClient } from "@/lib/supabase/server";

import { PosterSwitchForm } from "./poster-switch-form";

/** For admins only, on a verified graduate: whether they may post announcements. */
export async function PosterSwitch({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("announcement_posters").select("user_id").eq("user_id", userId).maybeSingle();
  if (error) return <Alert tone="danger">We could not load whether they may post announcements.</Alert>;

  return <PosterSwitchForm userId={userId} allowed={Boolean(data)} />;
}
