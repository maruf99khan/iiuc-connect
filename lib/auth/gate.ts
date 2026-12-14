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
  // Only page loads. A form posted by a member whose session ran out reaches its own action, which
  // says so or sends them to sign in; a redirect here would replay the post somewhere else.
  if (method !== "GET" && method !== "HEAD") return null;
  const { pathname, search, searchParams } = url;
  if (!signedIn) {
    return within(pathname, SIGNED_IN_ONLY) ? `/sign-in?${new URLSearchParams({ next: pathname + search })}` : null;
  }
  // The landing page invites people to join; a signed-in member goes to their home instead.
  if (pathname === "/") return "/dashboard";
  if (within(pathname, SIGNED_OUT_ONLY)) {
    const next = safeNextPath(searchParams.get("next"));
    return within(new URL(next, url).pathname, SIGNED_OUT_ONLY) ? "/dashboard" : next;
  }
  return null;
}
