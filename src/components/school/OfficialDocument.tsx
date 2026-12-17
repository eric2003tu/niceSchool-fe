import type { ReactNode } from "react";
import { UserRound } from "lucide-react";
import { formatDate, toISODate } from "@/lib/demo/dates";
import {
  average,
  GRADE_SCALE,
  gradesFor,
  letterFor,
  markedTerms,
  positionInClass,
  schoolYear,
  transcriptRows,
} from "@/lib/demo/records";
import {
  LEVEL_LABEL,
  type Application,
  type DemoState,
  type LeavingReason,
  type Student,
} from "@/lib/demo/types";
import { cn } from "@/lib/utils";
import { Crest } from "./ui";

/** Letterhead, body and signature, sized for an A4 page. */
function Paper({ title, reference, children }: { title: string; reference: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-[52rem] border border-line bg-white px-6 pb-10 text-[0.95rem] leading-relaxed md:px-14 md:pb-14 print:max-w-none print:border-0 print:p-0">
      <div className="scarf -mx-6 md:-mx-14 print:mx-0" aria-hidden="true" />
      <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-ink pb-5 pt-8 print:pt-5">
        <div className="flex items-center gap-4">
          <Crest className="h-14 w-12" />
          <div>
            <p className="heading text-xl">Nice High School</p>
            <p className="text-sm text-ink-soft">Office of the registrar, Kigali</p>
          </div>
        </div>
        <dl className="text-sm">
          <div className="flex gap-2">
            <dt className="text-ink-soft">Reference</dt>
            <dd className="font-semibold tabular-nums">{reference}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-ink-soft">Issued</dt>
            <dd className="font-semibold">{formatDate(toISODate(new Date()))}</dd>
          </div>
        </dl>
      </header>
      <h1 className="heading mt-7 text-2xl md:text-3xl print:mt-5">{title}</h1>
      {children}
      <footer className="mt-12 print:mt-8">
        <div className="max-w-60 border-t border-ink pt-2">
          <p className="font-semibold">Claire Mukamana</p>
          <p className="text-sm text-ink-soft">School administrator</p>
        </div>
        <p className="mt-8 border-t border-line pt-3 text-sm text-ink-soft print:mt-5">
          Sample document from a demo school. It is not an official record.
        </p>
      </footer>
    </article>
  );
}

function Facts({ rows }: { rows: [string, string | undefined][] }) {
  return (
    <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 md:grid-cols-4 print:grid-cols-4">
      {rows
        .filter((row): row is [string, string] => Boolean(row[1]))
        .map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function GradeKey() {
  return (
    <p className="mt-4 text-sm text-ink-soft">
      Grades:{" "}
      {GRADE_SCALE.map((g) => `${g.letter} ${g.from}–${g.to}`).join(", ")}. The pass mark is 50.
      Averages are rounded to a whole number for the grade.
    </p>
  );
}

const th = "border-b border-ink px-1 py-2 text-sm font-semibold first:pl-0 last:pr-0 sm:px-2 print:px-2";
const td = "border-b border-line px-1 py-2 first:pl-0 last:pr-0 sm:px-2 print:px-2";

// Phones show the short version, wider screens and paper the full one.
const onPhone = "sm:hidden print:hidden";
const offPhone = "max-sm:hidden print:inline";
const num = "text-right tabular-nums";

const fullName = (person: { firstName: string; lastName: string }) => `${person.firstName} ${person.lastName}`;

/** Average of the subject averages, as printed on the transcript. */
function overallAverage(state: DemoState, student: Student): number | null {
  return average(
    transcriptRows(state, student.id)
      .map((r) => r.average)
      .filter((s): s is number => s !== null)
  );
}

export function Transcript({ state, student }: { state: DemoState; student: Student }) {
  const klass = state.classes.find((c) => c.id === student.classId);
  const application = state.applications.find((a) => a.id === student.applicationId);
  const rows = transcriptRows(state, student.id);
  const termAverage = (i: number) => average(rows.map((r) => r.scores[i]).filter((s): s is number => s !== null));
  const overall = overallAverage(state, student);

  return (
    <Paper title="Academic transcript" reference={`TR-${student.studentNumber.replace("NHS-", "")}`}>
      <Facts
        rows={[
          ["Student", fullName(student)],
          ["Student number", student.studentNumber],
          ["Class", klass?.name],
          ["Date of birth", application && formatDate(application.dateOfBirth)],
          ["Enrolled", formatDate(student.enrolledAt)],
          ["Terms on record", `${markedTerms(state, student.id).length} of ${state.terms.length}`],
          ["Overall average", overall === null ? undefined : `${overall.toFixed(1)}%, grade ${letterFor(overall)}`],
        ]}
      />
      <div className="mt-7 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={th}>Subject</th>
              {state.terms.map((term) => (
                <th key={term} className={cn(th, num)}>
                  <abbr title={term} className={cn(onPhone, "no-underline")}>
                    T{term[5]}
                  </abbr>
                  <span className={offPhone}>{term}</span>
                </th>
              ))}
              <th className={cn(th, num)}>
                <abbr title="Average" className={cn(onPhone, "no-underline")}>
                  Avg
                </abbr>
                <span className={offPhone}>Average</span>
              </th>
              <th className={cn(th, "text-right")}>Grade</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.subject.id}>
                <td className={td}>
                  {row.subject.name} <span className={cn("text-sm text-ink-soft", offPhone)}>{row.subject.code}</span>
                </td>
                {row.scores.map((score, i) => (
                  <td key={state.terms[i]} className={cn(td, num)}>
                    {score ?? "–"}
                  </td>
                ))}
                <td className={cn(td, num, "font-semibold")}>{row.average?.toFixed(1) ?? "–"}</td>
                <td className={cn(td, "text-right font-semibold")}>
                  {row.average === null ? "–" : letterFor(row.average)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td className="py-3 pr-2">Average</td>
              {state.terms.map((term, i) => (
                <td key={term} className={cn("px-1 py-3 sm:px-2 print:px-2", num)}>
                  {termAverage(i)?.toFixed(1) ?? "–"}
                </td>
              ))}
              <td className={cn("px-1 py-3 sm:px-2 print:px-2", num)}>{overall?.toFixed(1) ?? "–"}</td>
              <td className="py-3 pl-1 text-right">{overall === null ? "–" : letterFor(overall)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <GradeKey />
    </Paper>
  );
}

export function ReportCard({ state, student, term }: { state: DemoState; student: Student; term: string }) {
  const klass = state.classes.find((c) => c.id === student.classId);
  const teacher = state.users.find((u) => u.id === klass?.teacherId);
  const grades = gradesFor(state, student.id, term);
  const position = positionInClass(state, student, term);
  const overall = average(grades.map((g) => g.score));
  // The register only covers the current term, so older reports leave attendance out.
  const days =
    term === state.terms.at(-1) ? state.attendance.filter((a) => a.studentId === student.id) : [];

  return (
    <Paper title={`Report card, ${term}`} reference={`RC-${term[5]}-${student.studentNumber.replace("NHS-", "")}`}>
      <Facts
        rows={[
          ["Student", fullName(student)],
          ["Student number", student.studentNumber],
          ["Class", klass?.name],
          ["Class teacher", teacher && fullName(teacher)],
          ["Average", overall === null ? undefined : `${overall.toFixed(1)}%, grade ${letterFor(overall)}`],
          ["Place in class", position ? `${position.place} of ${position.of}` : undefined],
          [
            "Attendance",
            days.length
              ? `${days.filter((d) => d.status !== "absent").length} of ${days.length} days`
              : undefined,
          ],
        ]}
      />
      <div className="mt-7 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={th}>Subject</th>
              <th className={cn(th, num)}>Mark</th>
              <th className={cn(th, "text-right")}>Grade</th>
              <th className={cn(th, "pl-8 max-sm:hidden print:table-cell")}>Teacher&rsquo;s comment</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((g) => (
              <tr key={g.id}>
                <td className={td}>
                  {state.subjects.find((s) => s.id === g.subjectId)?.name}
                  <span className={cn("block text-sm text-ink-soft", onPhone)}>{g.comment}</span>
                </td>
                <td className={cn(td, num)}>{g.score}</td>
                <td className={cn(td, "text-right font-semibold")}>{letterFor(g.score)}</td>
                <td className={cn(td, "pl-8 max-sm:hidden print:table-cell")}>{g.comment || "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <GradeKey />
    </Paper>
  );
}

export function ProofOfEnrolment({ state, student }: { state: DemoState; student: Student }) {
  const klass = state.classes.find((c) => c.id === student.classId);
  return (
    <Paper title="Proof of enrolment" reference={`PE-${student.studentNumber.replace("NHS-", "")}`}>
      <div className="mt-6 max-w-prose space-y-4 text-base">
        <p>To whom it may concern,</p>
        <p>
          This letter confirms that <strong>{fullName(student)}</strong>, student number{" "}
          <strong className="tabular-nums">{student.studentNumber}</strong>, is enrolled at Nice High School in{" "}
          <strong>{klass?.name}</strong>.
        </p>
        <p>
          The student joined the school on {formatDate(student.enrolledAt)} and attends full time.
        </p>
        <p>This letter is issued at the request of the student or their family.</p>
      </div>
    </Paper>
  );
}

const LEFT_BECAUSE: Record<LeavingReason, string> = {
  completed: "after completing their studies at this school",
  transfer: "to continue at another school",
  other: "at the request of the family",
};

export function LeavingCertificate({ state, student }: { state: DemoState; student: Student }) {
  const klass = state.classes.find((c) => c.id === student.classId);
  const overall = overallAverage(state, student);
  return (
    <Paper title="Leaving certificate" reference={`LC-${student.studentNumber.replace("NHS-", "")}`}>
      <div className="mt-6 max-w-prose space-y-4 text-base">
        <p>
          This is to certify that <strong>{fullName(student)}</strong>, student number{" "}
          <strong className="tabular-nums">{student.studentNumber}</strong>, attended Nice High School from{" "}
          <strong>{formatDate(student.enrolledAt)}</strong> to <strong>{formatDate(student.leftAt ?? "")}</strong>.
        </p>
        <p>
          The last class was <strong>{klass?.name}</strong>. The student left{" "}
          {LEFT_BECAUSE[student.leavingReason ?? "other"]}.
        </p>
        {overall === null ? null : (
          <p>
            The overall average on record is <strong>{overall.toFixed(1)}%</strong>, grade {letterFor(overall)}. The
            academic transcript lists every subject and term.
          </p>
        )}
        <p>We wish the student every success.</p>
      </div>
    </Paper>
  );
}

/**
 * Front of the student card. All sizes are relative to the card's own width, so
 * the same design fills the screen and prints at the size of a bank card.
 */
export function StudentCard({ state, student }: { state: DemoState; student: Student }) {
  const klass = state.classes.find((c) => c.id === student.classId);
  return (
    <div className="@container mx-auto w-full max-w-[34rem] print:mx-0 print:w-[85.6mm]">
      <article className="print-colors flex aspect-[85.6/54] flex-col overflow-hidden rounded-[3.5cqw] border border-line bg-white text-[3.4cqw] leading-tight">
        <header className="flex items-center justify-between bg-ink px-[5cqw] py-[3cqw] text-white">
          <div className="flex items-center gap-[2.5cqw]">
            <Crest className="h-[8.5cqw] w-[7.5cqw]" />
            <p className="heading text-[4.6cqw]">Nice High School</p>
          </div>
          <p className="text-right">
            Student card
            <span className="block font-semibold">{schoolYear(state, student)}</span>
          </p>
        </header>
        <div className="flex h-[1.6cqw] shrink-0 flex-col" aria-hidden="true">
          <span className="flex-[4] bg-orange-bright" />
          <span className="flex-1" />
          <span className="flex-[3] bg-pink-bright" />
        </div>
        <div className="flex flex-1 items-center gap-[5cqw] px-[5cqw]">
          <div className="grid h-[28cqw] w-[22cqw] shrink-0 place-items-center rounded-[1cqw] border border-line-strong bg-canvas text-ink-soft">
            <span className="text-center text-[2.8cqw]">
              <UserRound className="mx-auto mb-[1cqw] h-[9cqw] w-[9cqw]" strokeWidth={1.25} aria-hidden="true" />
              Photo
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="heading text-[6cqw]">{fullName(student)}</h1>
            <dl className="mt-[3cqw] grid grid-cols-[auto_1fr] gap-x-[4cqw] gap-y-[1.2cqw]">
              <dt className="text-ink-soft">Number</dt>
              <dd className="font-semibold tabular-nums">{student.studentNumber}</dd>
              <dt className="text-ink-soft">Class</dt>
              <dd className="font-semibold">{klass?.name}</dd>
            </dl>
          </div>
        </div>
        <p className="px-[5cqw] pb-[2.5cqw] text-[2.5cqw] text-ink-soft">
          Sample card from a demo school. It is not an official document.
        </p>
      </article>
    </div>
  );
}

export function AdmissionLetter({ state, application }: { state: DemoState; application: Application }) {
  const call = state.calls.find((c) => c.id === application.callId);
  const student = state.students.find((s) => s.id === application.studentId);
  const klass = state.classes.find((c) => c.id === student?.classId);
  return (
    <Paper title="Admission letter" reference={`AL-${application.trackingCode.replace("NHS-", "")}`}>
      <div className="mt-6 max-w-prose space-y-4 text-base">
        <p>Dear {application.guardianName},</p>
        <p>
          We are pleased to offer <strong>{fullName(application)}</strong> a place in{" "}
          <strong>
            {call ? LEVEL_LABEL[call.level] : "our school"}
            {call && call.stream !== "General" ? ` ${call.stream}` : ""}
          </strong>{" "}
          at Nice High School for the {call?.academicYear} school year.
        </p>
        <p>
          {student
            ? `Registration is complete. The student number is ${student.studentNumber} and the class is ${klass?.name}.`
            : "To accept the place, make sure every required document is verified. The admissions office will then register the student in a class."}
        </p>
        <p>
          The application code is <strong className="tabular-nums">{application.trackingCode}</strong>. Please use
          it whenever you contact the school.
        </p>
        <p>We look forward to welcoming your family.</p>
      </div>
    </Paper>
  );
}
