export type Role =
  | "admin"
  | "admissions"
  | "teacher"
  | "student"
  | "parent"
  | "applicant";

export type CallLevel = "S1" | "S4";
export type Stream = "General" | "Sciences" | "Arts" | "Languages";
export type CallStatus = "draft" | "open" | "closed";
export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "interview"
  | "admitted"
  | "waitlisted"
  | "rejected";
export type AttendanceStatus = "present" | "absent" | "late";
export type StudentStatus = "active" | "left";
export type LeavingReason = "completed" | "transfer" | "other";

export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role;
  phone?: string;
  studentId?: string;
  childIds?: string[];
  classIds?: string[];
}

export interface AdmissionCall {
  id: string;
  title: string;
  level: CallLevel;
  stream: Stream;
  academicYear: string;
  opensAt: string;
  closesAt: string;
  capacity: number;
  description: string;
  requirements: string[];
  status: CallStatus;
  publishedBy: string;
}

export interface Application {
  id: string;
  callId: string;
  trackingCode: string;
  applicantUserId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "female" | "male";
  previousSchool: string;
  previousLevel: string;
  averageScore: number;
  guardianName: string;
  guardianPhone: string;
  statement: string;
  status: ApplicationStatus;
  submittedAt: string;
  notes: string;
  studentId?: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  level: string;
  stream: Stream;
  teacherId: string;
  room: string;
}

export interface Student {
  id: string;
  userId: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  classId: string;
  status: StudentStatus;
  enrolledAt: string;
  applicationId?: string;
  /** Set together when the student leaves the school. */
  leftAt?: string;
  leavingReason?: LeavingReason;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  term: string;
  score: number;
  maxScore: number;
  comment: string;
}

export interface TimetableSlot {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  day: string;
  period: string;
}

/** Papers a family hands in. */
export type DocumentKind =
  | "birth_certificate"
  | "leaving_certificate"
  | "previous_report"
  | "recommendation"
  | "passport_photo";

export type DocumentStatus = "received" | "verified" | "returned";

export interface SubmittedDocument {
  id: string;
  /** The application it came with, or the student when there is no application. */
  ownerId: string;
  kind: DocumentKind;
  fileName: string;
  uploadedAt: string;
  status: DocumentStatus;
}

export interface DemoState {
  users: User[];
  calls: AdmissionCall[];
  applications: Application[];
  classes: SchoolClass[];
  students: Student[];
  subjects: Subject[];
  attendance: AttendanceRecord[];
  grades: Grade[];
  timetable: TimetableSlot[];
  documents: SubmittedDocument[];
  /** Terms of the current school year, newest last. */
  terms: string[];
  nextTracking: number;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "School admin",
  admissions: "Admissions office",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent",
  applicant: "Applicant",
};

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  interview: "Interview invited",
  admitted: "Admitted",
  waitlisted: "Waitlisted",
  rejected: "Not admitted",
};

export const CALL_STATUS_LABEL: Record<CallStatus, string> = {
  draft: "Draft",
  open: "Open",
  closed: "Closed",
};

export const LEVEL_LABEL: Record<CallLevel, string> = {
  S1: "Senior 1",
  S4: "Senior 4",
};

export const DOCUMENT_LABEL: Record<DocumentKind, string> = {
  birth_certificate: "Birth certificate",
  leaving_certificate: "Primary leaving certificate",
  previous_report: "Senior 3 report",
  recommendation: "Recommendation letter",
  passport_photo: "Passport photo",
};

export const DOCUMENT_STATUS_LABEL: Record<DocumentStatus | "missing", string> = {
  missing: "Missing",
  received: "To verify",
  verified: "Verified",
  returned: "New copy needed",
};

export const LEAVING_LABEL: Record<LeavingReason, string> = {
  completed: "Completed studies",
  transfer: "Moved to another school",
  other: "Other reason",
};

export const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
};
