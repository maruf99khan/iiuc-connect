"use client";

import { useEffect } from "react";

import { dropForeignSubscription } from "@/lib/push/client";

/**
 * A session can end without Sign out being pressed. So whenever the app or the sign-in pages open,
 * alerts left in this browser by anyone but the signed-in member are stopped.
 */
export function PushGuard() {
  useEffect(() => {
    dropForeignSubscription().catch((error) => console.error("push check failed:", error instanceof Error ? error.message : error));
  }, []);
  return null;
}
