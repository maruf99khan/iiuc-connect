import { Alert } from "@/components/ui/feedback";
import { createClient } from "@/lib/supabase/server";

import { setPoster } from "./admin-actions";

/** For admins only, on a verified graduate: whether they may post announcements. */
export async function PosterSwitch({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("announcement_posters").select("user_id").eq("user_id", userId).maybeSingle();
  if (error) return <Alert tone="danger">We could not load whether they may post announcements.</Alert>;

  return (
    <form action={setPoster} className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-6 lg:col-start-2">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="allow" value={data ? "0" : "1"} />
      <p>{data ? "This graduate may post announcements." : "This graduate may not post announcements."}</p>
      <button type="submit" className="button button-quiet">
        {data ? "Stop them posting" : "Let them post announcements"}
      </button>
    </form>
  );
}
