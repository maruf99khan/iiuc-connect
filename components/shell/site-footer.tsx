import Image from "next/image";
import Link from "next/link";

import { SignInLink } from "./account-link";

const linkClass =
  "inline-flex min-h-11 min-w-11 items-center text-sm font-semibold text-foreground/90 no-underline transition-colors hover:text-brand hover:underline";

const links = [
  { href: "/about", label: "About" },
  { href: "/help", label: "Help and questions" },
  { href: "/rules", label: "Rules" },
  { href: "/privacy", label: "Privacy" },
] as const;

/** Footer of the public pages. Says only what is true. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-4">
          <Image
            src="/brand/logos/logo-compact-horizontal.png"
            alt="IIUC Connect"
            width={1200}
            height={400}
            sizes="120px"
            className="h-10 w-auto shrink-0"
          />
          <div className="min-w-0 flex-[1_1_14rem] [overflow-wrap:anywhere]">
            <p className="max-w-md text-sm leading-relaxed text-muted">
              A CSE undergraduate thesis project for International Islamic University Chittagong. Free to use.
            </p>
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 sm:justify-end">
            {links.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <SignInLink className={linkClass} />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
