"use client";

import Link from "next/link";
import { useSyncExternalStore, type ComponentProps } from "react";

import { LinkButton } from "@/components/ui/button";

// The session cookie (whole or in chunks), not the sign-up code verifier. Read in the browser so
// the public pages stay prerendered. Only picks the link; /dashboard still checks the session itself.
const SESSION_COOKIE = /(^|; )sb-[^=;]+-auth-token(\.\d+)?=/;
const noChanges = () => () => {};

function useSignedIn() {
  return useSyncExternalStore(
    noChanges,
    () => SESSION_COOKIE.test(document.cookie),
    () => false,
  );
}

/** "Sign in" on a public page, or the way to the dashboard for a signed-in member. */
export function SignInLink({
  label = "Sign in",
  signedInLabel = "Dashboard",
  className,
}: {
  label?: string;
  signedInLabel?: string;
  className?: string;
}) {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/dashboard" : "/sign-in"} className={className}>
      {signedIn ? signedInLabel : label}
    </Link>
  );
}

/** "Create an account", which a signed-in member already has. */
export function JoinButton(props: Omit<ComponentProps<typeof LinkButton>, "href" | "children">) {
  const signedIn = useSignedIn();
  return (
    <LinkButton {...props} href={signedIn ? "/dashboard" : "/sign-up"}>
      {signedIn ? "Go to dashboard" : "Create an account"}
    </LinkButton>
  );
}
