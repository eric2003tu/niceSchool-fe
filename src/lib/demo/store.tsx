"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toISODate } from "./dates";
import { createSeed, DEMO_PASSWORD, PRERENDER_DATE } from "./seed";
import type {
  AdmissionCall,
  Application,
  ApplicationStatus,
  AttendanceStatus,
  CallStatus,
  DemoState,
  DocumentKind,
  DocumentStatus,
  LeavingReason,
  Role,
  Student,
  SubmittedDocument,
  User,
} from "./types";

const STORAGE_KEY = "niceschool-demo-v2";
const SESSION_KEY = "niceschool-demo-session";

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/** A school address such as amina.niyonsaba@niceschool.demo that nobody else has. */
function schoolEmail(users: User[], firstName: string, lastName: string): string {
  const clean = (name: string) =>
    name
      .normalize("NFD")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
  const base = [clean(firstName), clean(lastName)].filter(Boolean).join(".") || "student";
  let email = `${base}@niceschool.demo`;
  for (let n = 2; users.some((u) => u.email === email); n++) email = `${base}${n}@niceschool.demo`;
  return email;
}

function loadState(): DemoState {
  if (typeof window === "undefined") return createSeed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeed();
    return { ...createSeed(), ...JSON.parse(raw) } as DemoState;
  } catch {
    return createSeed();
  }
}

function persist(state: DemoState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

interface DemoContextValue {
  ready: boolean;
  state: DemoState;
  user: User | null;
  login: (email: string, password: string) => string | null;
  logout: () => void;
  resetDemo: () => void;
  saveCall: (call: Omit<AdmissionCall, "id" | "publishedBy"> & { id?: string }) => void;
  setCallStatus: (id: string, status: CallStatus) => void;
  submitApplication: (
    input: Omit<Application, "id" | "trackingCode" | "submittedAt" | "status" | "notes" | "studentId">
  ) => Application;
  setApplicationStatus: (id: string, status: ApplicationStatus, notes?: string) => void;
  /** Creates the student and, if the family applied without one, an account. Returns a message if refused. */
  registerStudent: (applicationId: string, classId: string) => { student: Student; email: string } | string;
  recordLeaving: (studentId: string, reason: LeavingReason) => void;
  /** Undoes recordLeaving: the student is back in the same class. */
  returnStudent: (studentId: string) => void;
  setAttendance: (studentId: string, classId: string, date: string, status: AttendanceStatus) => void;
  saveGrade: (studentId: string, subjectId: string, term: string, score: number, comment: string) => void;
  /** Adds a paper, or replaces the one already there. Only the file name is kept. */
  addDocument: (ownerId: string, kind: DocumentKind, fileName: string) => void;
  setDocumentStatus: (id: string, status: DocumentStatus) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createSeed(PRERENDER_DATE));
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next = loadState();
    setState(next);
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (sessionId) {
      setUser(next.users.find((u) => u.id === sessionId) ?? null);
    }
    setReady(true);
  }, []);

  const commit = useCallback((updater: (prev: DemoState) => DemoState) => {
    setState((prev) => {
      const next = updater(prev);
      persist(next);
      return next;
    });
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const found = state.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
      );
      if (!found) return "That email and password do not match a demo account.";
      localStorage.setItem(SESSION_KEY, found.id);
      setUser(found);
      return null;
    },
    [state.users]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const resetDemo = useCallback(() => {
    const seed = createSeed();
    persist(seed);
    setState(seed);
    const sessionId = localStorage.getItem(SESSION_KEY);
    setUser(sessionId ? seed.users.find((u) => u.id === sessionId) ?? null : null);
  }, []);

  const saveCall: DemoContextValue["saveCall"] = useCallback(
    (call) => {
      commit((prev) => {
        if (call.id) {
          return {
            ...prev,
            calls: prev.calls.map((c) =>
              c.id === call.id ? { ...c, ...call, id: c.id, publishedBy: c.publishedBy } : c
            ),
          };
        }
        const created: AdmissionCall = {
          ...call,
          id: uid("call"),
          publishedBy: user?.id ?? "u-admin",
        };
        return { ...prev, calls: [created, ...prev.calls] };
      });
    },
    [commit, user]
  );

  const setCallStatus = useCallback(
    (id: string, status: CallStatus) => {
      commit((prev) => ({
        ...prev,
        calls: prev.calls.map((c) => (c.id === id ? { ...c, status } : c)),
      }));
    },
    [commit]
  );

  const submitApplication: DemoContextValue["submitApplication"] = useCallback(
    (input) => {
      const year =
        state.calls.find((c) => c.id === input.callId)?.academicYear ?? new Date().getFullYear();
      const created: Application = {
        ...input,
        id: uid("app"),
        trackingCode: `NHS-${year}-${String(state.nextTracking).padStart(4, "0")}`,
        submittedAt: new Date().toISOString(),
        status: "submitted",
        notes: "",
      };
      commit((prev) => ({
        ...prev,
        nextTracking: prev.nextTracking + 1,
        applications: [created, ...prev.applications],
      }));
      return created;
    },
    [commit, state.calls, state.nextTracking]
  );

  const setApplicationStatus = useCallback(
    (id: string, status: ApplicationStatus, notes?: string) => {
      commit((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === id ? { ...a, status, notes: notes ?? a.notes } : a
        ),
      }));
    },
    [commit]
  );

  const registerStudent: DemoContextValue["registerStudent"] = useCallback(
    (applicationId, classId) => {
      const app = state.applications.find((a) => a.id === applicationId);
      if (!app) return "Application not found.";
      if (app.status !== "admitted") return "Only admitted applicants can be registered.";
      if (app.studentId) return "This applicant is already registered.";

      // An applicant's own account becomes the student account, unless it already belongs to one.
      const applicant = state.users.find((u) => u.id === app.applicantUserId && !u.studentId);

      // Built outside the updater: React may run updaters later, or twice.
      const studentId = uid("st");
      const account: User = applicant
        ? { ...applicant, role: "student", studentId }
        : {
            id: uid("u"),
            email: schoolEmail(state.users, app.firstName, app.lastName),
            password: DEMO_PASSWORD,
            firstName: app.firstName,
            lastName: app.lastName,
            role: "student",
            phone: app.phone,
            studentId,
          };
      const student: Student = {
        id: studentId,
        userId: account.id,
        studentNumber: `NHS-${new Date().getFullYear()}-${String(40 + state.students.length).padStart(3, "0")}`,
        firstName: app.firstName,
        lastName: app.lastName,
        classId,
        status: "active",
        enrolledAt: toISODate(new Date()),
        applicationId: app.id,
      };
      commit((prev) => ({
        ...prev,
        students: [student, ...prev.students],
        applications: prev.applications.map((a) =>
          a.id === app.id ? { ...a, studentId } : a
        ),
        users: [...prev.users.filter((u) => u.id !== account.id), account],
      }));
      return { student, email: account.email };
    },
    [commit, state.applications, state.students.length, state.users]
  );

  const recordLeaving = useCallback(
    (studentId: string, reason: LeavingReason) => {
      commit((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? { ...s, status: "left", leftAt: toISODate(new Date()), leavingReason: reason }
            : s
        ),
      }));
    },
    [commit]
  );

  const returnStudent = useCallback(
    (studentId: string) => {
      commit((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, status: "active", leftAt: undefined, leavingReason: undefined } : s
        ),
      }));
    },
    [commit]
  );

  const setAttendance = useCallback(
    (studentId: string, classId: string, date: string, status: AttendanceStatus) => {
      commit((prev) => {
        const existing = prev.attendance.find(
          (a) => a.studentId === studentId && a.classId === classId && a.date === date
        );
        if (existing) {
          return {
            ...prev,
            attendance: prev.attendance.map((a) => (a.id === existing.id ? { ...a, status } : a)),
          };
        }
        return {
          ...prev,
          attendance: [
            ...prev.attendance,
            { id: uid("att"), studentId, classId, date, status },
          ],
        };
      });
    },
    [commit]
  );

  const saveGrade = useCallback(
    (studentId: string, subjectId: string, term: string, score: number, comment: string) => {
      commit((prev) => {
        const existing = prev.grades.find(
          (g) => g.studentId === studentId && g.subjectId === subjectId && g.term === term
        );
        if (existing) {
          return {
            ...prev,
            grades: prev.grades.map((g) =>
              g.id === existing.id ? { ...g, score, comment } : g
            ),
          };
        }
        return {
          ...prev,
          grades: [
            ...prev.grades,
            { id: uid("g"), studentId, subjectId, term, score, maxScore: 100, comment },
          ],
        };
      });
    },
    [commit]
  );

  const addDocument = useCallback(
    (ownerId: string, kind: DocumentKind, fileName: string) => {
      const created: SubmittedDocument = {
        id: uid("doc"),
        ownerId,
        kind,
        fileName,
        uploadedAt: new Date().toISOString(),
        status: "received",
      };
      commit((prev) => ({
        ...prev,
        documents: [
          ...prev.documents.filter((d) => !(d.ownerId === ownerId && d.kind === kind)),
          created,
        ],
      }));
    },
    [commit]
  );

  const setDocumentStatus = useCallback(
    (id: string, status: DocumentStatus) => {
      commit((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === id ? { ...d, status } : d)),
      }));
    },
    [commit]
  );

  const value = useMemo(
    () => ({
      ready,
      state,
      user,
      login,
      logout,
      resetDemo,
      saveCall,
      setCallStatus,
      submitApplication,
      setApplicationStatus,
      registerStudent,
      recordLeaving,
      returnStudent,
      setAttendance,
      saveGrade,
      addDocument,
      setDocumentStatus,
    }),
    [
      ready,
      state,
      user,
      login,
      logout,
      resetDemo,
      saveCall,
      setCallStatus,
      submitApplication,
      setApplicationStatus,
      registerStudent,
      recordLeaving,
      returnStudent,
      setAttendance,
      saveGrade,
      addDocument,
      setDocumentStatus,
    ]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

export const STAFF_ROLES: Role[] = ["admin", "admissions"];
export const SCHOOL_ROLES: Role[] = ["admin", "teacher", "student", "parent"];
export const CALL_ROLES: Role[] = ["admin", "admissions"];
export const APP_ROLES: Role[] = ["admin", "admissions", "applicant"];
export const STUDENT_ROLES: Role[] = ["admin", "admissions"];
export const DOCUMENT_ROLES: Role[] = ["admin", "admissions", "student", "parent", "applicant"];
