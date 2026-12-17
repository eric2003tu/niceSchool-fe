"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";
import { ButtonLink, Crest } from "./ui";

const links = [
  { href: "/", label: "Home" },
  { href: "/admissions", label: "Admissions" },
  { href: "/apply", label: "Apply" },
  { href: "/track", label: "Track application" },
];

/** Crest and name, for dark backgrounds. */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded">
      <Crest />
      <span className="heading whitespace-nowrap text-lg">Nice High School</span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useDemo();
  const [open, setOpen] = useState(false);
  const account = user
    ? { href: "/dashboard", label: "My dashboard" }
    : { href: "/login", label: "Sign in" };

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-ink text-white">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav className="hidden h-full items-center gap-7 md:flex" aria-label="Main">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full items-center border-b-[3px] border-t-[3px] border-t-transparent text-[0.95rem] font-medium transition-colors",
                  active ? "border-b-orange-bright" : "border-b-transparent text-white/80 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <ButtonLink href={account.href} variant="onDark">
            {account.label}
          </ButtonLink>
        </nav>
        <button
          type="button"
          className="-mr-2 grid h-11 w-11 place-items-center rounded-md hover:bg-white/10 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open ? (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-white/15 px-5 pb-5 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "block border-b border-white/15 py-3.5 font-medium",
                pathname === link.href ? "text-orange-bright" : "text-white"
              )}
            >
              {link.label}
            </Link>
          ))}
          <ButtonLink href={account.href} onClick={() => setOpen(false)} className="mt-5 w-full">
            {account.label}
          </ButtonLink>
        </nav>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="scarf" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1fr_auto]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm leading-relaxed text-white/75">
            This is a demo school. Everything you enter is saved in this browser and is never sent anywhere.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-12 gap-y-3">
            {[...links, { href: "/login", label: "Sign in" }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/85 underline-offset-4 hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
