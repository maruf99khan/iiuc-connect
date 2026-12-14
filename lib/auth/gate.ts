import { safeNextPath } from "./schemas";

/** Paths that send a signed-out visitor to the sign-in page. */
const SIGNED_IN_ONLY = [
  "/dashboard",
  "/verify",
  "/admin",
  "/profile",
  "/directory",
  "/members",
  "/sessions",
  "/events",
  "/jobs",
  "/chat",
  "/announcements",
  "/notifications",
  "/report",
];

/** Forms a signed-in member has no use for. Not /reset-password: the emailed link signs them in first. */
const SIGNED_OUT_ONLY = ["/sign-in", "/sign-up"];

const within = (pathname: string, paths: string[]) => paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/**
 * Where the proxy sends this page request instead, as a path with its query, or null to let it
 * through. A convenience, not a security control: pages check the session again and the database
 * enforces access.
 */
export function redirectFor(url: URL, method: string, signedIn: boolean): string | null {
  const { pathname, search, searchParams } = url;
  if (!signedIn) {
    return within(pathname, SIGNED_IN_ONLY) ? `/sign-in?${new URLSearchParams({ next: pathname + search })}` : null;
  }
  // The landing page invites people to join; a signed-in member goes to their home instead.
  if (pathname === "/") return "/dashboard";
  // Only page loads: a form posted to these addresses is left to its own action.
  if (method === "GET" && within(pathname, SIGNED_OUT_ONLY)) {
    const next = safeNextPath(searchParams.get("next"));
    return within(new URL(next, url).pathname, SIGNED_OUT_ONLY) ? "/dashboard" : next;
  }
  return null;
}
