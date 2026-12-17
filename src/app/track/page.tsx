"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProgressSteps } from "@/components/school/ProgressSteps";
import { PublicShell } from "@/components/school/SiteHeader";
import { SubmittedDocuments } from "@/components/school/SubmittedDocuments";
import {
  Button,
  ButtonLink,
  Card,
  Empty,
  Input,
  Loading,
  PageBand,
  StatusBadge,
} from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { DEMO_PASSWORD } from "@/lib/demo/seed";
import { applicationSlots } from "@/lib/demo/records";
import { useDemo } from "@/lib/demo/store";
import type { Application } from "@/lib/demo/types";

function nextStep(app: Application): string {
  if (app.studentId) return "The student is registered in a class and can sign in to see the timetable, attendance, marks and documents.";
  switch (app.status) {
    case "submitted":
      return "We received the form. The admissions office will open it soon.";
    case "under_review":
      return "The admissions office is reading the file now.";
    case "interview":
      return "The student is invited for an interview. The office will call the guardian with a time.";
    case "admitted":
      return "The student is admitted. The office will check the papers below and then register the student in a class.";
    case "waitlisted":
      return "The intake is close to full. We will contact the family if a place opens.";
    case "rejected":
      return "We could not offer a place in this intake. The family is welcome to apply again next year.";
  }
}

function TrackInner() {
  const params = useSearchParams();
  const { state } = useDemo();
  const fromLink = params.get("code") ?? "";
  const [code, setCode] = useState(fromLink);
  const [query, setQuery] = useState(fromLink);

  const app = state.applications.find(
    (a) => a.trackingCode.toLowerCase() === query.trim().toLowerCase()
  );
  const call = state.calls.find((c) => c.id === app?.callId);
  const account = state.users.find((u) => app?.studentId && u.studentId === app.studentId);
  const samples = state.applications.filter((a) => !a.studentId).slice(0, 4);

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(code);
        }}
      >
        <label htmlFor="code" className="mb-2 block font-semibold">
          Tracking code
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={samples[0]?.trackingCode}
            autoComplete="off"
            spellCheck={false}
            className="px-4 py-3 text-lg font-semibold uppercase tabular-nums placeholder:font-normal"
          />
          <Button type="submit" size="lg">
            Find application
          </Button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-soft">Try a sample code:</span>
        {samples.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => {
              setCode(sample.trackingCode);
              setQuery(sample.trackingCode);
            }}
            className="rounded border border-line-strong bg-white px-2.5 py-1 font-medium tabular-nums transition-colors hover:border-ink"
          >
            {sample.trackingCode}
          </button>
        ))}
      </div>

      <div className="mt-8" aria-live="polite">
        {!query.trim() ? null : !app ? (
          <Empty
            title={`No application with the code ${query.trim()}`}
            body="Check the code for typing mistakes. It looks like NHS, a year, then four numbers."
          />
        ) : (
          <Card className="md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="heading text-2xl md:text-3xl">
                  {app.firstName} {app.lastName}
                </h2>
                <p className="mt-1 text-ink-soft">
                  {call?.title}, sent {formatDate(app.submittedAt)}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </div>
            <div className="my-8">
              <ProgressSteps application={app} />
            </div>
            <p className="text-lg leading-relaxed">{nextStep(app)}</p>
            {account ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-md bg-canvas px-5 py-4">
                <p>
                  Student account: <strong className="break-all font-semibold">{account.email}</strong>
                  <span className="block text-sm text-ink-soft">
                    The password of every demo account is {DEMO_PASSWORD}.
                  </span>
                </p>
                <ButtonLink href="/login" variant="secondary" size="sm">
                  Go to sign in
                </ButtonLink>
              </div>
            ) : null}
            {app.notes ? (
              <div className="mt-5 border-l-4 border-pink-bright bg-canvas px-5 py-4">
                <p className="text-sm font-semibold">Note from the office</p>
                <p className="mt-1">{app.notes}</p>
              </div>
            ) : null}
            <h3 className="mb-3 mt-8 text-lg font-semibold">Papers</h3>
            <SubmittedDocuments key={app.id} ownerId={app.id} slots={applicationSlots(state, app)} />
          </Card>
        )}
      </div>
    </>
  );
}

export default function TrackPage() {
  return (
    <PublicShell>
      <PageBand
        title="Track an application"
        subtitle="Enter the code you received after applying. You do not need an account."
      />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="max-w-3xl">
          <Suspense fallback={<Loading>Loading…</Loading>}>
            <TrackInner />
          </Suspense>
        </div>
      </div>
    </PublicShell>
  );
}
