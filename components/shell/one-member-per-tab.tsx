"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    iiucMember?: string;
  }
}

/**
 * Loads the page again when someone else is signed in than this tab has shown before (the session
 * ran out or the account was deleted, and the next person signed in). Without it the pages already
 * loaded, chat messages among them, would stay in the tab of a shared computer.
 */
export function OneMemberPerTab({ id }: { id: string }) {
  useEffect(() => {
    if (window.iiucMember && window.iiucMember !== id) window.location.reload();
    else window.iiucMember = id;
  }, [id]);
  return null;
}
