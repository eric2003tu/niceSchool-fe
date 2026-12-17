"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarRange,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  UserCheck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_LABEL, type Role } from "@/lib/demo/types";
import { DOCUMENT_ROLES, useDemo } from "@/lib/demo/store";
import { Logo } from "./SiteHeader";
import { ButtonLink, Empty, Loading } from "./ui";

const EVERYONE: Role[] = ["admin", "admissions", "teacher", "student", "parent", "applicant"];
const OFFICE: Role[] = ["admin", "admissions"];

const allNav: { href: string; label: string; icon: LucideIcon; roles: Role[] }[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, roles: EVERYONE },
  { href: "/dashboard/calls", label: "Intakes", icon: Megaphone, roles: OFFICE },
  { href: "/dashboard/applications", label: "Applications", icon: ClipboardList, roles: ["admin", "admissions", "applicant"] },
  { href: "/dashboard/registration", label: "Registration", icon: UserCheck, roles: OFFICE },
  { href: "/dashboard/students", label: "Students", icon: Users, roles: OFFICE },
  { href: "/dashboard/documents", label: "Documents", icon: FileText, roles: DOCUMENT_ROLES },
  { href: "/dashboard/school", label: "Classes", icon: CalendarRange, roles: ["admin", "teacher", "student", "parent"] },
  { href: "/dashboard/profile", label: "My profile", icon: UserRound, roles: EVERYONE },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items = useMemo(
    () => allNav.filter((item) => user && item.roles.includes(user.role)),
    [user]
  );

  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas">
        <Loading>Opening your dashboard…</Loading>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas lg:pl-64 print:bg-white print:pl-0">
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-ink/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        id="dashboard-menu"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto bg-ink text-white transition-transform lg:visible lg:w-64 lg:translate-x-0 print:hidden",
          open ? "translate-x-0" : "invisible -translate-x-full"
        )}
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            className="-mr-2 grid h-10 w-10 place-items-center rounded-md hover:bg-white/10 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="scarf shrink-0" aria-hidden="true" />

        <nav aria-label="Dashboard" className="flex-1 space-y-0.5 px-3 py-5">
          {items.map((item) => {
            const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 font-medium transition-colors",
                  active ? "bg-ink-raised text-white" : "text-white/75 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className={cn("h-[1.15rem] w-[1.15rem]", active && "text-orange-bright")} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/15 px-3 py-4">
          <p className="truncate px-3 font-semibold">
            {user.firstName} {user.lastName}
          </p>
          <p className="px-3 text-sm text-white/70">{ROLE_LABEL[user.role]}</p>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="mt-3 flex w-full items-center gap-3 rounded-md px-3 py-2.5 font-medium text-white/75 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <header className="flex h-[4.5rem] items-center justify-between gap-4 border-b border-line bg-white px-5 lg:px-10 print:hidden">
        <button
          type="button"
          className="-ml-2 grid h-11 w-11 place-items-center rounded-md hover:bg-canvas lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="dashboard-menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <p className="hidden text-sm text-ink-soft sm:block">Demo school. Changes are saved in this browser only.</p>
        <Link href="/" className="text-sm font-semibold underline-offset-4 hover:underline">
          School website
        </Link>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 lg:px-10 print:max-w-none print:p-0">{children}</main>
    </div>
  );
}

export function Guard({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { user } = useDemo();
  if (!user || !roles.includes(user.role)) {
    return (
      <Empty
        title="This page is for other roles"
        body="Your account does not use this page. Everything you can open is in the menu."
        action={<ButtonLink href="/dashboard">Go to my overview</ButtonLink>}
      />
    );
  }
  return <>{children}</>;
}
