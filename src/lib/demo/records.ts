import type {
  Application,
  CallLevel,
  DemoState,
  DocumentKind,
  DocumentStatus,
  Grade,
  Student,
  Subject,
  SubmittedDocument,
  User,
} from "./types";

/* ---------- Papers handed in by families ---------- */

export const REQUIRED_DOCUMENTS: Record<CallLevel, DocumentKind[]> = {
  S1: ["birth_certificate", "leaving_certificate", "passport_photo"],
  S4: ["birth_certificate", "previous_report", "recommendation"],
};

export interface DocumentSlot {
  kind: DocumentKind;
  status: DocumentStatus | "missing";
  document?: SubmittedDocument;
}

/** Every required paper for an application or student, whether handed in or not. */
export function documentSlots(state: DemoState, ownerId: string, level: CallLevel): DocumentSlot[] {
  return REQUIRED_DOCUMENTS[level].map((kind) => {
    const document = state.documents.find((d) => d.ownerId === ownerId && d.kind === kind);
    return { kind, document, status: document?.status ?? "missing" };
  });
}

export function applicationSlots(state: DemoState, application: Application): DocumentSlot[] {
  const level = state.calls.find((c) => c.id === application.callId)?.level ?? "S1";
  return documentSlots(state, application.id, level);
}

/** Papers stay filed under the application they came with, if there was one. */
export function studentOwner(state: DemoState, student: Student): { ownerId: string; level: CallLevel } {
  const application = state.applications.find((a) => a.id === student.applicationId);
  const level = application
    ? state.calls.find((c) => c.id === application.callId)?.level
    : state.classes.find((c) => c.id === student.classId)?.level;
  return { ownerId: application?.id ?? student.id, level: level === "S4" ? "S4" : "S1" };
}

export function studentSlots(state: DemoState, student: Student): DocumentSlot[] {
  const { ownerId, level } = studentOwner(state, student);
  return documentSlots(state, ownerId, level);
}

/* ---------- Students ---------- */

/** Students in a class today. Those who left keep their record, but are not in the class. */
export function classStudents(state: DemoState, classId: string): Student[] {
  return state.students.filter((s) => s.classId === classId && s.status === "active");
}

/** The year on a student card. New students are registered ahead of the year they start in. */
export function schoolYear(state: DemoState, student: Student): string {
  const application = state.applications.find((a) => a.id === student.applicationId);
  const intakeYear = state.calls.find((c) => c.id === application?.callId)?.academicYear ?? "";
  const currentYear = state.terms.at(-1)?.slice(-4) ?? "";
  return intakeYear > currentYear ? intakeYear : currentYear;
}

/* ---------- Results ---------- */

export const GRADE_SCALE = [
  { letter: "A", from: 80, to: 100 },
  { letter: "B", from: 70, to: 79 },
  { letter: "C", from: 60, to: 69 },
  { letter: "D", from: 50, to: 59 },
  { letter: "F", from: 0, to: 49 },
];

export function letterFor(score: number): string {
  return GRADE_SCALE.find((g) => Math.round(score) >= g.from)?.letter ?? "F";
}

export function average(scores: number[]): number | null {
  return scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
}

export function gradesFor(state: DemoState, studentId: string, term?: string): Grade[] {
  return state.grades.filter((g) => g.studentId === studentId && (!term || g.term === term));
}

/** Terms with at least one mark, oldest first. */
export function markedTerms(state: DemoState, studentId: string): string[] {
  return state.terms.filter((term) => gradesFor(state, studentId, term).length > 0);
}

export interface TranscriptRow {
  subject: Subject;
  scores: (number | null)[];
  average: number | null;
}

export function transcriptRows(state: DemoState, studentId: string): TranscriptRow[] {
  const grades = gradesFor(state, studentId);
  return state.subjects
    .filter((subject) => grades.some((g) => g.subjectId === subject.id))
    .map((subject) => {
      const scores = state.terms.map(
        (term) => grades.find((g) => g.subjectId === subject.id && g.term === term)?.score ?? null
      );
      return { subject, scores, average: average(scores.filter((s): s is number => s !== null)) };
    });
}

/** Place in class by term average. Students with equal averages share a place. */
export function positionInClass(state: DemoState, student: Student, term: string): { place: number; of: number } | null {
  const averages = state.students
    .filter((s) => s.classId === student.classId)
    .map((s) => ({ id: s.id, value: average(gradesFor(state, s.id, term).map((g) => g.score)) }))
    .filter((s): s is { id: string; value: number } => s.value !== null);
  const own = averages.find((s) => s.id === student.id);
  if (!own) return null;
  return { place: averages.filter((s) => s.value > own.value).length + 1, of: averages.length };
}

/* ---------- Documents the school issues ---------- */

export type IssuedKind = "transcript" | "report" | "admission" | "enrolment" | "card" | "leaving";

export interface IssuedDocument {
  kind: IssuedKind;
  /** Only for report cards. */
  term?: string;
  title: string;
  description: string;
  href: string;
}

export function issuedDocuments(state: DemoState, student: Student): IssuedDocument[] {
  const base = "/dashboard/documents/view";
  const terms = markedTerms(state, student.id);
  const list: IssuedDocument[] = [];
  if (terms.length > 0) {
    list.push({
      kind: "transcript",
      title: "Academic transcript",
      description: "Every subject and term with averages",
      href: `${base}?type=transcript&student=${student.id}`,
    });
  }
  for (const term of [...terms].reverse()) {
    list.push({
      kind: "report",
      term,
      title: `Report card, ${term}`,
      description: "Marks, comments and place in class",
      href: `${base}?type=report&student=${student.id}&term=${encodeURIComponent(term)}`,
    });
  }
  if (student.status === "active") {
    list.push(
      {
        kind: "card",
        title: "Student card",
        description: "Prints at the size of a bank card",
        href: `${base}?type=card&student=${student.id}`,
      },
      {
        kind: "enrolment",
        title: "Proof of enrolment",
        description: "Confirms the student attends this school",
        href: `${base}?type=enrolment&student=${student.id}`,
      }
    );
  } else {
    list.unshift({
      kind: "leaving",
      title: "Leaving certificate",
      description: "Dates, last class and result at this school",
      href: `${base}?type=leaving&student=${student.id}`,
    });
  }
  if (student.applicationId) {
    list.push({
      kind: "admission",
      title: "Admission letter",
      description: "The decision sent to the family",
      href: admissionLetterHref(student.applicationId),
    });
  }
  return list;
}

export function admissionLetterHref(applicationId: string): string {
  return `/dashboard/documents/view?type=admission&application=${applicationId}`;
}

/* ---------- Who may see what ---------- */

export function isOffice(user: User | null): boolean {
  return user?.role === "admin" || user?.role === "admissions";
}

export function ownStudents(state: DemoState, user: User | null): Student[] {
  if (!user) return [];
  return state.students.filter((s) => s.id === user.studentId || user.childIds?.includes(s.id));
}

export function ownApplications(state: DemoState, user: User | null): Application[] {
  if (!user) return [];
  return state.applications.filter((a) => a.applicantUserId === user.id || a.email === user.email);
}
