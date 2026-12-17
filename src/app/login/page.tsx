"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/school/SiteHeader";
import { Button, Field, FormError, Input, PageBand } from "@/components/school/ui";
import { DEMO_ACCOUNT_IDS, DEMO_PASSWORD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { ROLE_LABEL, type Role } from "@/lib/demo/types";

const ROLE_CAN: Record<Role, string> = {
  admin: "Sees the whole school",
  admissions: "Decides applications, checks papers, registers students",
  teacher: "Marks attendance and enters marks",
  student: "Sees timetable, marks and transcript",
  parent: "Follows a child and downloads documents",
  applicant: "Follows an application and uploads papers",
};

export default function LoginPage() {
  const { state, login } = useDemo();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function enter(withEmail: string, withPassword: string) {
    const message = login(withEmail, withPassword);
    if (message) return setError(message);
    router.push("/dashboard");
  }

  return (
    <PublicShell>
      <PageBand
        title="Sign in"
        subtitle="This is a demo school. Open any account below, or type its email and password."
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-10 md:grid-cols-[1.5fr_1fr] md:pb-28 md:pt-14">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Demo accounts</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
            {state.users
              .filter((u) => DEMO_ACCOUNT_IDS.includes(u.id))
              .map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => enter(u.email, DEMO_PASSWORD)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-canvas focus-visible:-outline-offset-2"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold">
                        {ROLE_LABEL[u.role]}
                        <span className="font-normal text-ink-soft">
                          , {u.firstName} {u.lastName}
                        </span>
                      </span>
                      <span className="block text-sm text-ink-soft">{ROLE_CAN[u.role]}</span>
                    </span>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-line-strong transition-transform group-hover:translate-x-0.5 group-hover:text-orange"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
          </ul>
        </section>
        <section className="self-start rounded-lg border border-line bg-canvas p-6 md:p-7">
          <h2 className="mb-4 text-xl font-semibold">Sign in with email</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enter(email, password);
            }}
            className="space-y-4"
          >
            <Field label="Email">
              <Input
                type="email"
                autoComplete="username"
                placeholder="teacher@niceschool.demo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field label="Password" hint={`Every demo account uses ${DEMO_PASSWORD}.`}>
              <Input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>
            <FormError>{error}</FormError>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
        </section>
      </div>
    </PublicShell>
  );
}
