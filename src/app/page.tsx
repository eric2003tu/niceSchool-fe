"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Transcript } from "@/components/school/OfficialDocument";
import { PublicShell } from "@/components/school/SiteHeader";
import { Button, ButtonLink, Empty, TextLink } from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { DEMO_ACCOUNT_IDS, DEMO_PASSWORD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { LEVEL_LABEL, ROLE_LABEL, type Role } from "@/lib/demo/types";

const steps = [
  { title: "Apply online", body: "Choose an open intake, complete one form and add your papers. You receive a tracking code immediately." },
  { title: "Review", body: "The admissions office checks marks and papers, and adds notes you can read." },
  { title: "Interview", body: "Selected applicants are invited to meet a teacher before the decision." },
  { title: "Registration", body: "When every paper is verified, the student is placed in a class and receives a student number." },
];

const documents = [
  { title: "Academic transcript", body: "Every subject and term, with averages and grades" },
  { title: "Report cards", body: "One for each term, with comments and place in class" },
  { title: "Admission letter and proof of enrolment", body: "For the family, banks, embassies and scholarships" },
  { title: "Student card and leaving certificate", body: "From the first day at school to the last" },
];

const roleBlurb: Record<Role, string> = {
  admin: "Intakes, applications, student records and classes",
  admissions: "Applications, registration and document checks",
  teacher: "Attendance, marks and the class timetable",
  student: "Timetable, marks, report cards and transcript",
  parent: "A child's attendance, marks and documents",
  applicant: "Progress of an application and its papers",
};

export default function HomePage() {
  const { state, ready, login } = useDemo();
  const router = useRouter();
  const openCalls = state.calls.filter((c) => c.status === "open");
  const accounts = state.users.filter((u) => DEMO_ACCOUNT_IDS.includes(u.id));
  const year = openCalls[0]?.academicYear;
  const student = accounts.find((u) => u.role === "student");
  const sample = state.students.find((s) => s.id === student?.studentId);

  function open(email: string, href: string) {
    if (!login(email, DEMO_PASSWORD)) router.push(href);
  }

  return (
    <PublicShell>
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col justify-center px-5 py-14 md:py-28 md:pr-12">
            <h1 className="heading text-[clamp(2.5rem,5.2vw,4.25rem)]">
              {year ? `Admissions for ${year} are open` : "A school that expects more of you"}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
              Nice High School takes new students into Senior 1 and Senior 4. Apply online, then follow
              your application from submission to decision.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/apply" size="lg">
                Start an application
              </ButtonLink>
              <ButtonLink href="/track" size="lg" variant="onDark">
                Track an application
              </ButtonLink>
            </div>
          </div>
          <div className="flex min-h-80 md:-mr-[max(0px,calc((100vw-72rem)/2))] md:min-h-full">
            <div className="scarf-vertical shrink-0" aria-hidden="true" />
            <div className="relative flex-1">
              <img
                src="/education-square-11.webp"
                alt="Five students standing together outside the school building"
                className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="heading text-3xl md:text-4xl">Open intakes</h2>
          <TextLink href="/admissions">Entry requirements</TextLink>
        </div>
        {openCalls.length === 0 ? (
          <div className="mt-8">
            <Empty title="No intake is open" body="The admissions office will publish the next intake here." />
          </div>
        ) : (
          <ul className="mt-8 border-t-2 border-ink">
            {openCalls.map((call) => (
              <li
                key={call.id}
                className="grid gap-x-8 gap-y-5 border-b border-line py-7 md:grid-cols-[1.5fr_1fr_auto] md:items-center"
              >
                <div>
                  <h3 className="heading text-2xl">
                    {LEVEL_LABEL[call.level]}
                    <span className="text-ink-soft">
                      {" "}
                      {call.stream === "General" ? "General studies" : call.stream}
                    </span>
                  </h3>
                  <p className="mt-2 max-w-lg leading-relaxed text-ink-soft">{call.description}</p>
                </div>
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm text-ink-soft">Places</dt>
                    <dd className="mt-0.5 text-lg font-semibold tabular-nums">{call.capacity}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink-soft">Closes</dt>
                    <dd className="mt-0.5 text-lg font-semibold">{formatDate(call.closesAt)}</dd>
                  </div>
                </dl>
                <ButtonLink href={`/apply?call=${call.id}`} className="justify-self-start">
                  Apply
                  <span className="sr-only">for {call.title}</span>
                </ButtonLink>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bg-pink text-white">
        <div className="mx-auto grid max-w-6xl md:grid-cols-[1fr_1.1fr]">
          <div className="relative min-h-72 md:-ml-[max(0px,calc((100vw-72rem)/2))] md:min-h-full">
            <img
              src="/education-8.webp"
              alt="Two students talking on the way to class, carrying folders"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="px-5 py-14 md:py-20 md:pl-14">
            <h2 className="heading text-3xl md:text-4xl">How admission works</h2>
            <ol className="mt-8">
              {steps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[2.5rem_1fr] border-t border-white/30 py-5">
                  <span className="text-lg font-semibold tabular-nums" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1 leading-relaxed text-white/90">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="mx-auto grid max-w-6xl gap-x-16 px-5 pt-16 md:pt-24 lg:grid-cols-[1fr_1.15fr]">
          <div className="pb-16 md:pb-24">
            <h2 className="heading text-3xl md:text-4xl">Student documents, ready to print</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-soft">
              Every registered student has one record. Families and the school office print documents from
              it, or save them as PDF.
            </p>
            <dl className="mt-8 border-b border-line-strong/40">
              {documents.map((item) => (
                <div key={item.title} className="border-t border-line-strong/40 py-4">
                  <dt className="text-lg font-semibold">{item.title}</dt>
                  <dd className="text-ink-soft">{item.body}</dd>
                </div>
              ))}
            </dl>
            {student ? (
              <Button
                size="lg"
                className="mt-8"
                onClick={() => open(student.email, "/dashboard/documents")}
              >
                Open a sample record
              </Button>
            ) : null}
          </div>
          {/* A real transcript from the sample data, cut off at the edge of the section. */}
          <div className="relative hidden overflow-hidden lg:block" aria-hidden="true" inert>
            {ready && sample ? (
              <div className="absolute inset-x-0 top-0 [zoom:0.8]">
                <Transcript state={state} student={sample} />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <h2 className="heading text-3xl md:text-4xl">One account for each person</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Staff, teachers, students and parents each see what they need. Open any sample account to look
          around; no password is needed.
        </p>
        <ul className="mt-10 grid gap-x-10 md:grid-cols-2">
          {accounts.map((account) => (
            <li key={account.id} className="border-t border-line">
              <button
                type="button"
                onClick={() => open(account.email, "/dashboard")}
                className="group flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span>
                  <span className="block text-lg font-semibold group-hover:text-pink">
                    {ROLE_LABEL[account.role]}
                  </span>
                  <span className="block text-ink-soft">{roleBlurb[account.role]}</span>
                </span>
                <ArrowRight
                  className="h-5 w-5 shrink-0 text-pink transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </PublicShell>
  );
}
