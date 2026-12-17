"use client";

import { useRef, useState } from "react";
import { Guard } from "@/components/school/DashboardShell";
import { ProgressSteps } from "@/components/school/ProgressSteps";
import { SubmittedDocuments } from "@/components/school/SubmittedDocuments";
import {
  Button,
  ButtonLink,
  Card,
  Empty,
  Field,
  Notice,
  PageTitle,
  StatusBadge,
  Textarea,
} from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { admissionLetterHref, applicationSlots, ownApplications } from "@/lib/demo/records";
import { APP_ROLES, STAFF_ROLES, useDemo } from "@/lib/demo/store";
import { STATUS_LABEL, type Application, type ApplicationStatus } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

const statuses: ApplicationStatus[] = [
  "submitted",
  "under_review",
  "interview",
  "admitted",
  "waitlisted",
  "rejected",
];

export default function ApplicationsPage() {
  const { user, state } = useDemo();
  const [filter, setFilter] = useState<"all" | ApplicationStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detail = useRef<HTMLDivElement>(null);

  const isStaff = Boolean(user && STAFF_ROLES.includes(user.role));
  const visible = isStaff
    ? state.applications
    : ownApplications(state, user);
  const list = filter === "all" ? visible : visible.filter((a) => a.status === filter);
  const selected = visible.find((a) => a.id === selectedId) ?? list[0];

  function select(id: string) {
    setSelectedId(id);
    // On small screens the file sits under the list, so bring it into view.
    if (window.innerWidth < 1280) {
      requestAnimationFrame(() => detail.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  return (
    <Guard roles={APP_ROLES}>
      <PageTitle
        title={isStaff ? "Applications" : "My applications"}
        subtitle={
          isStaff
            ? "Open a file, leave a note, and move it to the next step."
            : "Every application you sent, with notes from the office."
        }
        action={isStaff ? null : <ButtonLink href="/apply">New application</ButtonLink>}
      />

      {isStaff ? (
        <div role="group" aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
          {(["all", ...statuses] as const).map((s) => {
            const count = s === "all" ? visible.length : visible.filter((a) => a.status === s).length;
            const active = filter === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(s);
                  setSelectedId(null);
                }}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
                  active ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-line-strong"
                )}
              >
                {s === "all" ? "All" : STATUS_LABEL[s]} <span className="tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {!selected ? (
        <Empty
          title={filter === "all" ? "No applications yet" : `Nothing is marked "${STATUS_LABEL[filter]}"`}
          body={
            isStaff
              ? "Applications sent from the public form appear here."
              : "Send the form for an open intake and it will appear here."
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <ul className="@container space-y-2">
            {list.length === 0 ? <li>No more applications with this status.</li> : null}
            {list.map((app) => {
              const active = selected.id === app.id;
              return (
                <li key={app.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => select(app.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                      active ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-line-strong"
                    )}
                  >
                    <span className="min-w-0 flex-1 @sm:flex @sm:items-center @sm:justify-between @sm:gap-3">
                      <span className="block min-w-0">
                        <span className="block truncate font-semibold">
                          {app.firstName} {app.lastName}
                        </span>
                        <span className="block text-sm tabular-nums text-ink-soft">
                          {app.trackingCode}
                        </span>
                      </span>
                      <span className="mt-1.5 block shrink-0 @sm:mt-0">
                        <StatusBadge status={app.status} />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div ref={detail} className="scroll-mt-4">
            <ApplicationFile
              key={selected.id}
              application={selected}
              isStaff={isStaff}
              onWork={() => setSelectedId(selected.id)}
            />
          </div>
        </div>
      )}
    </Guard>
  );
}

function ApplicationFile({
  application,
  isStaff,
  onWork,
}: {
  application: Application;
  isStaff: boolean;
  /** Keeps this file open when a change moves it out of the current filter. */
  onWork: () => void;
}) {
  const { state, setApplicationStatus } = useDemo();
  const [notes, setNotes] = useState(application.notes);
  const [message, setMessage] = useState("");

  const call = state.calls.find((c) => c.id === application.callId);
  const student = state.students.find((s) => s.id === application.studentId);
  const klass = state.classes.find((c) => c.id === student?.classId);
  const facts = [
    ["Previous school", application.previousSchool || "Not given"],
    ["Completed", application.previousLevel],
    ["Average score", `${application.averageScore}%`],
    ["Date of birth", formatDate(application.dateOfBirth)],
    ["Email", application.email],
    ["Phone", application.phone || "Not given"],
    ["Guardian", application.guardianName],
    ["Guardian phone", application.guardianPhone],
  ];

  function act(run: () => string) {
    onWork();
    setMessage(run());
  }

  return (
    <Card className="md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="heading text-3xl">
            {application.firstName} {application.lastName}
          </h2>
          <p className="mt-1 text-ink-soft">
            {call?.title}, sent {formatDate(application.submittedAt)}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="mt-7">
        <ProgressSteps application={application} />
      </div>

      <dl className="mt-7 grid gap-x-6 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="break-words font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {application.statement ? (
        <blockquote className="mt-6 max-w-prose text-lg leading-relaxed">
          “{application.statement}”
        </blockquote>
      ) : null}

      <div className="mt-7">
        <h3 className="mb-2 font-semibold">Papers</h3>
        <SubmittedDocuments
          ownerId={application.id}
          slots={applicationSlots(state, application)}
          isOffice={isStaff}
        />
      </div>

      {!isStaff && application.status === "admitted" ? (
        <ButtonLink href={admissionLetterHref(application.id)} className="mt-6">
          Open admission letter
        </ButtonLink>
      ) : null}

      {!isStaff && application.notes ? (
        <div className="mt-6">
          <p className="text-sm font-semibold">Note from the office</p>
          <p className="mt-1">{application.notes}</p>
        </div>
      ) : null}

      {isStaff ? (
        <div className="mt-6 space-y-6 border-t border-line pt-6">
          <div>
            <Field label="Office note" hint="The family sees this when they track the application.">
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              disabled={notes === application.notes}
              onClick={() =>
                act(() => {
                  setApplicationStatus(application.id, application.status, notes);
                  return "Note saved.";
                })
              }
            >
              Save note
            </Button>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Move to</p>
            <div className="flex flex-wrap gap-2">
              {statuses
                .filter((s) => s !== application.status)
                .map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant={status === "admitted" ? "primary" : "secondary"}
                    disabled={Boolean(application.studentId)}
                    onClick={() =>
                      act(() => {
                        setApplicationStatus(application.id, status, notes);
                        return `Moved to ${STATUS_LABEL[status]}.`;
                      })
                    }
                  >
                    {STATUS_LABEL[status]}
                  </Button>
                ))}
            </div>
            {application.studentId ? (
              <p className="mt-2 text-sm text-ink-soft">
                Registered as {student?.studentNumber} in {klass?.name}, so the decision is final.
              </p>
            ) : null}
          </div>

          {application.status === "admitted" ? (
            <div className="flex flex-wrap gap-2 border-t border-line pt-6">
              {application.studentId ? (
                <ButtonLink href={`/dashboard/documents?student=${application.studentId}`}>
                  Open student record
                </ButtonLink>
              ) : (
                <ButtonLink href="/dashboard/registration">Continue to registration</ButtonLink>
              )}
              <ButtonLink href={admissionLetterHref(application.id)} variant="secondary">
                Admission letter
              </ButtonLink>
            </div>
          ) : null}

          <Notice>{message}</Notice>
        </div>
      ) : null}
    </Card>
  );
}
