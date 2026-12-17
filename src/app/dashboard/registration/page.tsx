"use client";

import Link from "next/link";
import { useState } from "react";
import { Guard } from "@/components/school/DashboardShell";
import { SubmittedDocuments } from "@/components/school/SubmittedDocuments";
import { Button, ButtonLink, Card, Empty, Field, Notice, PageTitle, Select } from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { admissionLetterHref, applicationSlots, classStudents } from "@/lib/demo/records";
import { STUDENT_ROLES, useDemo } from "@/lib/demo/store";
import type { Application } from "@/lib/demo/types";

export default function RegistrationPage() {
  const { state } = useDemo();
  const [message, setMessage] = useState("");
  const waiting = state.applications.filter((a) => a.status === "admitted" && !a.studentId);
  const registered = state.students.filter((s) => s.applicationId && s.status === "active").slice(0, 6);

  return (
    <Guard roles={STUDENT_ROLES}>
      <PageTitle
        title="Registration"
        subtitle="Check the papers of each admitted applicant, then place them in a class. They receive a student number."
      />
      <Notice className="mb-5">{message}</Notice>
      {waiting.length === 0 ? (
        <Empty
          title="Nobody is waiting"
          body="Applicants appear here as soon as they are admitted."
          action={<ButtonLink href="/dashboard/applications">Open applications</ButtonLink>}
        />
      ) : (
        <div className="space-y-6">
          {waiting.map((app) => (
            <RegistrationCard key={app.id} application={app} onDone={setMessage} />
          ))}
        </div>
      )}

      {registered.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">Registered from applications</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
            {registered.map((student) => (
              <li key={student.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3.5">
                <span>
                  <span className="font-semibold">
                    {student.firstName} {student.lastName}
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {student.studentNumber}, {state.classes.find((c) => c.id === student.classId)?.name}, since{" "}
                    {formatDate(student.enrolledAt)}
                  </span>
                </span>
                <Link
                  href={`/dashboard/documents?student=${student.id}`}
                  className="text-sm font-semibold text-pink underline decoration-pink/40 underline-offset-4 hover:decoration-pink"
                >
                  Open record
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Guard>
  );
}

function RegistrationCard({
  application,
  onDone,
}: {
  application: Application;
  onDone: (message: string) => void;
}) {
  const { state, registerStudent } = useDemo();
  const call = state.calls.find((c) => c.id === application.callId);
  const suggested = state.classes.find((c) => c.level === call?.level) ?? state.classes[0];
  const [classId, setClassId] = useState(suggested?.id ?? "");
  const slots = applicationSlots(state, application);
  const open = slots.filter((s) => s.status !== "verified").length;
  const name = `${application.firstName} ${application.lastName}`;

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="heading text-2xl">{name}</h2>
          <p className="mt-1 text-ink-soft">
            {call?.title}, code {application.trackingCode}, entry average {application.averageScore}%
          </p>
        </div>
        <ButtonLink href={admissionLetterHref(application.id)} size="sm" variant="secondary">
          Admission letter
        </ButtonLink>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h3 className="mb-2 font-semibold">Papers</h3>
          <SubmittedDocuments ownerId={application.id} slots={slots} isOffice />
        </div>
        <div>
          <Field label="Class">
            <Select value={classId} onChange={(e) => setClassId(e.target.value)}>
              {state.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({classStudents(state, c.id).length} students)
                </option>
              ))}
            </Select>
          </Field>
          <Button
            className="mt-4 w-full"
            disabled={open > 0}
            onClick={() => {
              const result = registerStudent(application.id, classId);
              const klass = state.classes.find((c) => c.id === classId);
              onDone(
                typeof result === "string"
                  ? result
                  : `${name} is registered in ${klass?.name} as ${result.student.studentNumber}. Student account: ${result.email}`
              );
            }}
          >
            Register student
          </Button>
          <p className="mt-3 text-sm text-ink-soft">
            {open > 0
              ? `Verify ${open === 1 ? "the last paper" : `the ${open} open papers`} before registering.`
              : "All papers are verified."}
          </p>
        </div>
      </div>
    </Card>
  );
}
