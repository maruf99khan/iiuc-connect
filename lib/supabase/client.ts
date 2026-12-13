import { createBrowserClient } from "@supabase/ssr";

import { publicEnv } from "@/lib/env";
import type { Database } from "@/types/database.types";

/**
 * Supabase client for Client Components. It uses the publishable key and the
 * signed-in user's session, so every query is subject to Row Level Security.
 */
export function createClient() {
  return createBrowserClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    // Chat waits for one answer before it asks again, so no query may hang for good.
    { db: { timeout: 15_000 } },
  );
}
