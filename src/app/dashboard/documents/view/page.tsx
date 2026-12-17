"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { Guard } from "@/components/school/DashboardShell";
import {
  AdmissionLetter,
  LeavingCertificate,
  ProofOfEnrolment,
  ReportCard,
  StudentCard,
  Transcript,
} from "@/components/school/OfficialDocument";
import { Button, ButtonLink, Empty, Loading } from "@/components/school/ui";
import { isOffice, issuedDocuments, ownApplications, ownStudents } from "@/lib/demo/records";
import { DOCUMENT_ROLES, useDemo } from "@/lib/demo/store";

export default function DocumentViewPage() {
  return (
    <Guard roles={DOCUMENT_ROLES}>
      <Suspense fallback={<Loading>Opening the document…</Loading>}>
        <DocumentView />
      </Suspense>
    </Guard>
  );
}

function DocumentView() {
  const { user, state } = useDemo();
  const params = useSearchParams();
  const type = params.get("type");
  const office = isOffice(user);

  // Families only ever reach their own records, whatever the address says.
  const students = office ? state.students : ownStudents(state, user);
  const student = students.find((s) => s.id === params.get("student"));
  const ownStudentApplications = students.map((s) => s.applicationId);
  const application = state.applications.find(
    (a) =>
      a.id === params.get("application") &&
      a.status === "admitted" &&
      (office || ownApplications(state, user).includes(a) || ownStudentApplications.includes(a.id))
  );

  // Only what the record lists as issued can be opened.
  const issued = student
    ? issuedDocuments(state, student).filter(
        (d) => d.kind === type && (type !== "report" || d.term === params.get("term"))
      )[0]
    : undefined;

  let document: ReactNode = null;
  if (type === "admission" && application) {
    document = <AdmissionLetter state={state} application={application} />;
  } else if (student && issued) {
    const props = { state, student };
    if (issued.kind === "transcript") document = <Transcript {...props} />;
    if (issued.kind === "report" && issued.term) document = <ReportCard {...props} term={issued.term} />;
    if (issued.kind === "card") document = <StudentCard {...props} />;
    if (issued.kind === "enrolment") document = <ProofOfEnrolment {...props} />;
    if (issued.kind === "leaving") document = <LeavingCertificate {...props} />;
  }

  if (!document) {
    return (
      <Empty
        title="This document is not available"
        body="It has not been issued yet, or it belongs to another student."
        action={<ButtonLink href="/dashboard/documents">Go to documents</ButtonLink>}
      />
    );
  }

  const recordId = student?.id ?? application?.studentId;
  const back =
    office && recordId
      ? `/dashboard/documents?student=${recordId}`
      : office
        ? "/dashboard/applications"
        : "/dashboard/documents";

  return (
    <>
      <div className="mx-auto mb-5 flex max-w-[52rem] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={back} className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print or save as PDF
        </Button>
      </div>
      {document}
    </>
  );
}
