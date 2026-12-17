"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { Guard } from "@/components/school/DashboardShell";
import { StudentSearch } from "@/components/school/StudentSearch";
import { SubmittedDocuments } from "@/components/school/SubmittedDocuments";
import {
  Button,
  ButtonLink,
  Card,
  CardTitle,
  Empty,
  Field,
  Loading,
  Notice,
  PageTitle,
  Select,
  Tabs,
} from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import {
  admissionLetterHref,
  applicationSlots,
  isOffice,
  issuedDocuments,
  ownApplications,
  ownStudents,
  studentOwner,
  studentSlots,
} from "@/lib/demo/records";
import { DOCUMENT_ROLES, useDemo } from "@/lib/demo/store";
import { DOCUMENT_LABEL, LEAVING_LABEL, type LeavingReason, type Student } from "@/lib/demo/types";

export default function DocumentsPage() {
  return (
    <Guard roles={DOCUMENT_ROLES}>
      <Suspense fallback={<Loading>Opening the records…</Loading>}>
        <Documents />
      </Suspense>
    </Guard>
  );
}

function Documents() {
  const { user, state } = useDemo();
  const params = useSearchParams();

  if (isOffice(user)) {
    const student = state.students.find((s) => s.id === params.get("student"));
    return student ? (
      <StudentRecord key={student.id} student={student} forOffice />
    ) : (
      <OfficeDocuments startWithQueue={params.get("view") === "verify"} />
    );
  }

  const students = ownStudents(state, user);
  if (students.length > 0) {
    return (
      <div className="space-y-12">
        {students.map((student) => (
          <StudentRecord key={student.id} student={student} />
        ))}
      </div>
    );
  }

  return <ApplicantDocuments />;
}

/* ---------- Office: find a student ---------- */

function OfficeDocuments({ startWithQueue }: { startWithQueue: boolean }) {
  const { state } = useDemo();
  const [view, setView] = useState<"records" | "queue">(startWithQueue ? "queue" : "records");
  const waiting = state.documents.filter((d) => d.status === "received").length;

  return (
    <>
      <PageTitle
        title="Documents"
        subtitle="Open a student's record to print a transcript, report card or letter. Check the papers families send."
      />
      <Tabs
        label="Documents"
        options={[
          { value: "records", label: "Student records" },
          { value: "queue", label: `To verify (${waiting})` },
        ]}
        value={view}
        onChange={setView}
        className="mb-6"
      />
      {view === "records" ? <RecordIndex /> : <VerifyQueue />}
    </>
  );
}

/** Every paper that nobody has checked yet, oldest first, from applicants and students alike. */
function VerifyQueue() {
  const { state, setDocumentStatus } = useDemo();
  const [message, setMessage] = useState("");
  const waiting = state.documents
    .filter((d) => d.status === "received")
    .sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt));

  function ownerOf(ownerId: string) {
    const student = state.students.find((s) => s.id === ownerId || s.applicationId === ownerId);
    if (student) return { name: `${student.firstName} ${student.lastName}`, code: student.studentNumber };
    const application = state.applications.find((a) => a.id === ownerId);
    return application
      ? { name: `${application.firstName} ${application.lastName}`, code: `Applicant ${application.trackingCode}` }
      : null;
  }

  return (
    <>
      {waiting.length === 0 ? (
        <Empty title="Nothing to verify" body="New papers from families appear here." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {waiting.map((document) => {
            const owner = ownerOf(document.ownerId);
            if (!owner) return null;
            const label = DOCUMENT_LABEL[document.kind];
            return (
              <li
                key={document.id}
                className="grid gap-x-6 gap-y-3 px-5 py-4 md:grid-cols-[1fr_1.2fr_auto] md:items-center"
              >
                <div>
                  <p className="font-semibold">{owner.name}</p>
                  <p className="text-sm tabular-nums text-ink-soft">{owner.code}</p>
                </div>
                <div className="min-w-0">
                  <p className="font-medium">{label}</p>
                  <p className="break-all text-sm text-ink-soft">
                    {document.fileName}, {formatDate(document.uploadedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setDocumentStatus(document.id, "verified");
                      setMessage(`${label} of ${owner.name} verified.`);
                    }}
                  >
                    Verify
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setDocumentStatus(document.id, "returned");
                      setMessage(`${owner.name} will be asked for a new copy.`);
                    }}
                  >
                    Ask for new copy
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Notice className="mt-4">{message}</Notice>
    </>
  );
}

function RecordIndex() {
  const { state } = useDemo();

  return (
    <StudentSearch>
      {(students) => (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {students.map((student) => {
            const open = studentSlots(state, student).filter((s) => s.status !== "verified").length;
            const className = state.classes.find((c) => c.id === student.classId)?.name;
            return (
              <li key={student.id}>
                <Link
                  href={`/dashboard/documents?student=${student.id}`}
                  className="grid gap-x-6 gap-y-1 px-5 py-3.5 transition-colors hover:bg-canvas focus-visible:-outline-offset-2 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center"
                >
                  <span className="font-semibold">
                    {student.firstName} {student.lastName}
                  </span>
                  <span className="text-sm text-ink-soft sm:hidden">
                    {className}, {student.studentNumber}
                  </span>
                  <span className="hidden tabular-nums text-ink-soft sm:block">{student.studentNumber}</span>
                  <span className="hidden text-ink-soft sm:block">{className}</span>
                  <span className="text-sm sm:w-40 sm:text-right">
                    {open === 0 ? (
                      "Papers complete"
                    ) : (
                      <strong className="text-pink">
                        {open} {open === 1 ? "paper" : "papers"} not verified
                      </strong>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </StudentSearch>
  );
}

/* ---------- One student ---------- */

function StudentRecord({ student, forOffice = false }: { student: Student; forOffice?: boolean }) {
  const { state } = useDemo();
  const klass = state.classes.find((c) => c.id === student.classId);
  const application = state.applications.find((a) => a.id === student.applicationId);
  const { ownerId } = studentOwner(state, student);

  return (
    <section>
      {forOffice ? (
        <Link
          href="/dashboard/documents"
          className="mb-5 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All students
        </Link>
      ) : null}
      <PageTitle
        title={forOffice ? `${student.firstName} ${student.lastName}` : `Documents for ${student.firstName} ${student.lastName}`}
        subtitle={`${student.studentNumber}, ${klass?.name}. Joined ${formatDate(student.enrolledAt)}${
          student.leftAt ? `, left ${formatDate(student.leftAt)}` : ""
        }.`}
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle>Issued by the school</CardTitle>
          <ul className="divide-y divide-line border-y border-line">
            {issuedDocuments(state, student).map((doc) => (
              <li key={doc.href} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 items-start gap-3">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-orange" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{doc.title}</p>
                    <p className="text-sm text-ink-soft">{doc.description}</p>
                  </div>
                </div>
                <ButtonLink href={doc.href} size="sm" variant="secondary">
                  Open
                  <span className="sr-only">{doc.title}</span>
                </ButtonLink>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardTitle>Handed in by the family</CardTitle>
            <SubmittedDocuments ownerId={ownerId} slots={studentSlots(state, student)} isOffice={forOffice} />
          </Card>
          {forOffice && application ? (
            <Card>
              <CardTitle>From the application</CardTitle>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {[
                  ["Application code", application.trackingCode],
                  ["Date of birth", formatDate(application.dateOfBirth)],
                  ["Previous school", application.previousSchool || "Not given"],
                  ["Average on entry", `${application.averageScore}%`],
                  ["Guardian", application.guardianName],
                  ["Guardian phone", application.guardianPhone],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-ink-soft">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ) : null}
          {forOffice ? <Leaving student={student} /> : null}
        </div>
      </div>
    </section>
  );
}

/** The last step of a record: the student leaves, and the leaving certificate becomes available. */
function Leaving({ student }: { student: Student }) {
  const { recordLeaving, returnStudent } = useDemo();
  const [reason, setReason] = useState<LeavingReason>("completed");
  const [confirming, setConfirming] = useState(false);

  if (student.status === "left") {
    return (
      <Card>
        <CardTitle>Left the school</CardTitle>
        <p>
          {formatDate(student.leftAt ?? "")}. {LEAVING_LABEL[student.leavingReason ?? "other"]}.
        </p>
        <p className="mt-1 text-ink-soft">The leaving certificate is in the list of issued documents.</p>
        <Button variant="secondary" className="mt-4" onClick={() => returnStudent(student.id)}>
          Put back in class
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <CardTitle>When the student leaves</CardTitle>
      <p className="text-ink-soft">
        The student is taken off the class lists. The record stays, and a leaving certificate is added to it.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <Field label="Reason" className="w-full sm:w-60">
          <Select
            value={reason}
            onChange={(e) => {
              setReason(e.target.value as LeavingReason);
              setConfirming(false);
            }}
          >
            {Object.entries(LEAVING_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        {confirming ? (
          <>
            <Button
              variant="danger"
              onClick={() => {
                recordLeaving(student.id, reason);
                setConfirming(false);
              }}
            >
              Yes, {student.firstName} left
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => setConfirming(true)}>
            Record leaving
          </Button>
        )}
      </div>
    </Card>
  );
}

/* ---------- Applicant ---------- */

function ApplicantDocuments() {
  const { user, state } = useDemo();
  const applications = ownApplications(state, user);

  if (applications.length === 0) {
    return (
      <Empty
        title="No documents yet"
        body="Start an application first. You can then upload the papers the school asks for."
        action={<ButtonLink href="/apply">Start an application</ButtonLink>}
      />
    );
  }

  return (
    <>
      <PageTitle title="Documents" subtitle="Upload the papers for your application and see which ones are verified." />
      <div className="space-y-6">
        {applications.map((app) => (
          <Card key={app.id}>
            <CardTitle
              action={
                app.status === "admitted" ? (
                  <ButtonLink href={admissionLetterHref(app.id)} size="sm">
                    Open admission letter
                  </ButtonLink>
                ) : null
              }
            >
              {state.calls.find((c) => c.id === app.callId)?.title}, {app.firstName} {app.lastName}
            </CardTitle>
            <SubmittedDocuments ownerId={app.id} slots={applicationSlots(state, app)} />
          </Card>
        ))}
      </div>
    </>
  );
}
