import { addDays, toISODate, WEEKDAYS } from "./dates";
import type {
  Application,
  AttendanceRecord,
  AttendanceStatus,
  DemoState,
  DocumentKind,
  DocumentStatus,
  Grade,
  Student,
  SubmittedDocument,
  TimetableSlot,
} from "./types";

export const DEMO_PASSWORD = "demo123";

/** One account per role, offered on the home and sign-in pages. */
export const DEMO_ACCOUNT_IDS = [
  "u-admin",
  "u-admissions",
  "u-teacher",
  "u-student",
  "u-parent",
  "u-applicant",
];

/**
 * Pages are prerendered, so the first render must not depend on the clock.
 * The store swaps in a seed dated today as soon as it runs in the browser.
 */
export const PRERENDER_DATE = new Date(2026, 11, 16, 12);

const PERIODS = ["08:00–08:50", "09:00–09:50", "10:10–11:00", "11:10–12:00"];

const SUBJECT_TEACHER: Record<string, string> = {
  math: "u-teacher-3",
  eng: "u-teacher",
  hist: "u-teacher",
  phy: "u-teacher-2",
  chem: "u-teacher-2",
  bio: "u-teacher-4",
  geo: "u-teacher-4",
  kin: "u-teacher-5",
};

// Monday to Friday, four periods a day. No teacher is in two rooms at once.
const WEEK: Record<string, string[]> = {
  "c-s1a": ["eng math kin bio", "math eng geo phy", "hist math eng kin", "phy chem hist eng", "geo kin math bio"],
  "c-s1b": ["math eng hist kin", "eng math kin geo", "phy bio math eng", "hist math bio kin", "eng chem geo phy"],
  "c-s3a": ["kin phy math eng", "kin geo math hist", "math eng bio chem", "kin geo phy bio", "chem hist eng math"],
  "c-s4sci": ["phy bio chem math", "phy chem eng math", "bio phy kin math", "bio eng math phy", "math bio chem eng"],
};

const ROSTER: Record<string, [id: string, first: string, last: string, ability: number][]> = {
  "c-s1a": [
    ["st-isaac", "Isaac", "Nkurunziza", 68],
    ["st-belise", "Belise", "Uwineza", 81],
    ["st-yves", "Yves", "Manzi", 59],
    ["st-sandrine", "Sandrine", "Mukandayisenga", 74],
    ["st-olivier", "Olivier", "Rukundo", 77],
  ],
  "c-s1b": [
    ["st-ange", "Ange", "Ishimwe", 72],
    ["st-fabrice", "Fabrice", "Nshuti", 64],
    ["st-clarisse", "Clarisse", "Umutoni", 88],
    ["st-thierry", "Thierry", "Gasana", 70],
  ],
  "c-s3a": [
    ["st-amina", "Amina", "Niyonsaba", 80],
    ["st-diane", "Diane", "Uwase", 65],
    ["st-patrick", "Patrick", "Bizimana", 73],
    ["st-joselyne", "Joselyne", "Mutesi", 85],
    ["st-emmanuel", "Emmanuel", "Hakizimana", 57],
    ["st-lilian", "Lilian", "Kamikazi", 76],
  ],
  "c-s4sci": [
    ["st-jean", "Jean Claude", "Habimana", 79],
    ["st-nadine", "Nadine", "Ingabire", 90],
    ["st-cedric", "Cedric", "Mugabo", 67],
    ["st-esther", "Esther", "Uwamahoro", 83],
    ["st-bruno", "Bruno", "Ntwali", 71],
    ["st-gloria", "Gloria", "Umwali", 84],
  ],
};

const CLASS_SUBJECTS: Record<string, string[]> = {
  "c-s1a": ["math", "eng", "kin", "phy", "chem", "bio", "hist", "geo"],
  "c-s1b": ["math", "eng", "kin", "phy", "chem", "bio", "hist", "geo"],
  "c-s3a": ["math", "eng", "kin", "phy", "chem", "bio", "hist", "geo"],
  "c-s4sci": ["math", "eng", "kin", "phy", "chem", "bio"],
};

// Days back from the latest school day on which a student was not "present".
const ATTENDANCE_EXCEPTIONS: Record<string, Record<number, AttendanceStatus>> = {
  "st-amina": { 1: "late", 6: "absent" },
  "st-diane": { 0: "absent", 1: "absent", 5: "late" },
  "st-emmanuel": { 2: "absent", 3: "late", 7: "absent" },
  "st-yves": { 1: "late", 2: "late", 8: "absent" },
  "st-jean": { 4: "late" },
  "st-fabrice": { 0: "late", 6: "absent" },
  "st-cedric": { 3: "absent" },
};

function comment(score: number): string {
  if (score >= 85) return "Excellent work. Keep it up.";
  if (score >= 75) return "Strong and steady.";
  if (score >= 65) return "Good effort. Review the last unit.";
  if (score >= 55) return "Passing. Needs extra practice.";
  return "Please join the support sessions.";
}

/** The latest school days before `now`, newest first. */
function schoolDays(now: Date, count: number): string[] {
  const days: string[] = [];
  for (let back = 1; days.length < count; back++) {
    const date = addDays(now, -back);
    if (date.getDay() !== 0 && date.getDay() !== 6) days.push(toISODate(date));
  }
  return days;
}

function buildTimetable(): TimetableSlot[] {
  return Object.entries(WEEK).flatMap(([classId, days]) =>
    days.flatMap((line, d) =>
      line.split(" ").map((subject, p) => ({
        id: `tt-${classId}-${d}-${p}`,
        classId,
        subjectId: `sub-${subject}`,
        teacherId: SUBJECT_TEACHER[subject],
        day: WEEKDAYS[d],
        period: PERIODS[p],
      }))
    )
  );
}

function buildStudents(now: Date): Student[] {
  const year = now.getFullYear();
  const linked: Record<string, Partial<Student>> = {
    "st-amina": { userId: "u-student", applicationId: "app-5" },
    "st-jean": { userId: "u-student-2" },
    // Left the school recently, so the office has a leaving certificate to show.
    "st-gloria": {
      studentNumber: `NHS-${year - 1}-044`,
      enrolledAt: `${year - 1}-01-13`,
      status: "left",
      leftAt: toISODate(addDays(now, -20)),
      leavingReason: "transfer",
    },
  };
  let number = 10;
  return Object.entries(ROSTER).flatMap(([classId, rows]) =>
    rows.map(([id, firstName, lastName]) => {
      number += 1;
      return {
        id,
        userId: "",
        studentNumber: `NHS-${year}-${String(number).padStart(3, "0")}`,
        firstName,
        lastName,
        classId,
        status: "active" as const,
        enrolledAt: `${year}-01-${classId === "c-s1a" || classId === "c-s1b" ? "14" : "12"}`,
        ...linked[id],
      };
    })
  );
}

function buildAttendance(now: Date, students: Student[]): AttendanceRecord[] {
  const days = schoolDays(now, 10);
  return students
    .filter((s) => s.status === "active")
    .flatMap(({ id, classId }) =>
      days.map((date, back) => ({
        id: `att-${id}-${date}`,
        studentId: id,
        classId,
        date,
        status: ATTENDANCE_EXCEPTIONS[id]?.[back] ?? ("present" as const),
      }))
    );
}

function buildGrades(terms: string[]): Grade[] {
  // Terms 1 and 2 are marked. Term 3 is left open for the teacher to fill in.
  return terms.slice(0, 2).flatMap((term, t) =>
    Object.entries(ROSTER).flatMap(([classId, rows]) =>
      rows.flatMap(([studentId, , , ability], s) =>
        CLASS_SUBJECTS[classId].map((subject, i) => {
          const swing = ((s * 5 + i * 7 + t * 3) % 17) - 8;
          const score = Math.max(38, Math.min(98, ability + swing + t * 2));
          return {
            id: `g-${t}-${studentId}-${subject}`,
            studentId,
            subjectId: `sub-${subject}`,
            term,
            score,
            maxScore: 100,
            comment: comment(score),
          };
        })
      )
    )
  );
}

// Papers handed in with each application. Anything not listed is still missing.
const APPLICATION_PAPERS: Record<string, Partial<Record<DocumentKind, DocumentStatus>>> = {
  "app-6": { birth_certificate: "received", leaving_certificate: "received" },
  "app-1": { leaving_certificate: "verified", passport_photo: "verified" },
  "app-2": { birth_certificate: "verified", recommendation: "verified" },
  "app-7": { birth_certificate: "received", previous_report: "received", recommendation: "received" },
  "app-3": { birth_certificate: "verified", leaving_certificate: "verified", passport_photo: "verified" },
  "app-4": { birth_certificate: "verified", leaving_certificate: "verified", passport_photo: "returned" },
  "app-5": { birth_certificate: "verified", leaving_certificate: "verified", passport_photo: "verified" },
};

const FILE_NAME: Record<DocumentKind, string> = {
  birth_certificate: "birth-certificate.pdf",
  leaving_certificate: "leaving-certificate.pdf",
  previous_report: "senior-3-report.pdf",
  recommendation: "recommendation-letter.pdf",
  passport_photo: "passport-photo.jpg",
};

function buildDocuments(applications: Application[], students: Student[]): SubmittedDocument[] {
  const make = (ownerId: string, kind: DocumentKind, status: DocumentStatus, uploadedAt: string) => ({
    id: `doc-${ownerId}-${kind}`,
    ownerId,
    kind,
    fileName: FILE_NAME[kind],
    uploadedAt,
    status,
  });
  const fromApplications = applications.flatMap((app) =>
    Object.entries(APPLICATION_PAPERS[app.id] ?? {}).map(([kind, status]) =>
      make(app.id, kind as DocumentKind, status, app.submittedAt)
    )
  );
  // Students who joined before online applications have their papers on file.
  const onFile = students
    .filter((s) => !s.applicationId)
    .flatMap((s, i) => {
      const kinds: DocumentKind[] =
        s.classId === "c-s4sci"
          ? ["birth_certificate", "previous_report", "recommendation"]
          : ["birth_certificate", "leaving_certificate", "passport_photo"];
      return kinds
        .filter((_, k) => !(i % 7 === 2 && k === 2))
        .map((kind) => make(s.id, kind, "verified", s.enrolledAt));
    });
  return [...fromApplications, ...onFile];
}

export function createSeed(now: Date = new Date()): DemoState {
  const year = now.getFullYear();
  const next = year + 1;
  const day = (offset: number) => toISODate(addDays(now, offset));
  const stamp = (offset: number, time: string) => `${day(offset)}T${time}:00.000Z`;
  const terms = [1, 2, 3].map((n) => `Term ${n} ${year}`);

  const applications: Application[] = [
    {
      id: "app-6",
      callId: "call-s1",
      trackingCode: `NHS-${next}-1006`,
      firstName: "Sonia",
      lastName: "Umuhoza",
      email: "sonia.umuhoza@email.demo",
      phone: "+250 788 400 006",
      dateOfBirth: `${year - 13}-03-27`,
      gender: "female",
      previousSchool: "Kacyiru Primary",
      previousLevel: "Primary 6",
      averageScore: 73,
      guardianName: "Claudine Umuhoza",
      guardianPhone: "+250 788 400 016",
      statement: "I enjoy reading and I would like to join the debate club.",
      status: "submitted",
      submittedAt: stamp(-1, "15:40"),
      notes: "",
    },
    {
      id: "app-1",
      callId: "call-s1",
      trackingCode: `NHS-${next}-1001`,
      applicantUserId: "u-applicant",
      firstName: "David",
      lastName: "Iradukunda",
      email: "applicant@niceschool.demo",
      phone: "+250 788 400 001",
      dateOfBirth: `${year - 13}-04-12`,
      gender: "male",
      previousSchool: "Kigali Primary School",
      previousLevel: "Primary 6",
      averageScore: 78,
      guardianName: "Alice Iradukunda",
      guardianPhone: "+250 788 400 010",
      statement: "I want to join Nice High School because of the science clubs and calm classrooms.",
      status: "under_review",
      submittedAt: stamp(-12, "09:12"),
      notes: "Strong primary marks. Waiting on birth certificate copy.",
    },
    {
      id: "app-2",
      callId: "call-s4-sci",
      trackingCode: `NHS-${next}-1002`,
      firstName: "Keza",
      lastName: "Uwimana",
      email: "keza.uwimana@email.demo",
      phone: "+250 788 400 002",
      dateOfBirth: `${year - 16}-08-21`,
      gender: "female",
      previousSchool: "Nyamirambo Secondary",
      previousLevel: "Senior 3",
      averageScore: 86,
      guardianName: "Joseph Uwimana",
      guardianPhone: "+250 788 400 011",
      statement: "I hope to study medicine. Sciences at Nice High School is my first choice.",
      status: "interview",
      submittedAt: stamp(-20, "11:00"),
      notes: "Invited for an interview. Please bring the Senior 3 report.",
    },
    {
      id: "app-7",
      callId: "call-s4-sci",
      trackingCode: `NHS-${next}-1007`,
      firstName: "Arnaud",
      lastName: "Twagirayezu",
      email: "arnaud.t@email.demo",
      phone: "+250 788 400 007",
      dateOfBirth: `${year - 16}-12-05`,
      gender: "male",
      previousSchool: "Lycée de Huye",
      previousLevel: "Senior 3",
      averageScore: 80,
      guardianName: "Beatrice Mukarugwiza",
      guardianPhone: "+250 788 400 017",
      statement: "Physics is my favourite subject and I want to build things.",
      status: "under_review",
      submittedAt: stamp(-9, "10:05"),
      notes: "Recommendation letter received.",
    },
    {
      id: "app-3",
      callId: "call-s1",
      trackingCode: `NHS-${next}-1003`,
      firstName: "Eliane",
      lastName: "Mukeshimana",
      email: "eliane.m@email.demo",
      phone: "+250 788 400 003",
      dateOfBirth: `${year - 13}-01-09`,
      gender: "female",
      previousSchool: "Remera Primary",
      previousLevel: "Primary 6",
      averageScore: 91,
      guardianName: "Diane Mukeshimana",
      guardianPhone: "+250 788 400 012",
      statement: "My sister studied here. I want the same teachers.",
      status: "admitted",
      submittedAt: stamp(-28, "08:30"),
      notes: "Ready to register into Senior 1.",
    },
    {
      id: "app-4",
      callId: "call-s1",
      trackingCode: `NHS-${next}-1004`,
      firstName: "Kevin",
      lastName: "Mugisha",
      email: "kevin.mugisha@email.demo",
      phone: "+250 788 400 004",
      dateOfBirth: `${year - 13}-11-02`,
      gender: "male",
      previousSchool: "Gisozi Primary",
      previousLevel: "Primary 6",
      averageScore: 54,
      guardianName: "Paul Mugisha",
      guardianPhone: "+250 788 400 013",
      statement: "I will work hard if given a place.",
      status: "waitlisted",
      submittedAt: stamp(-15, "14:22"),
      notes: "Borderline average. Waitlist pending space.",
    },
    {
      id: "app-5",
      callId: "call-s1-previous",
      trackingCode: `NHS-${year}-0888`,
      firstName: "Amina",
      lastName: "Niyonsaba",
      email: "student@niceschool.demo",
      phone: "+250 788 200 001",
      dateOfBirth: `${year - 15}-06-15`,
      gender: "female",
      previousSchool: "Kimironko Primary",
      previousLevel: "Other",
      averageScore: 82,
      guardianName: "Immaculee Niyonsaba",
      guardianPhone: "+250 788 300 001",
      statement: "I want to be a teacher.",
      status: "admitted",
      submittedAt: `${year - 1}-10-01T10:00:00.000Z`,
      notes: "Registered and now in Senior 3 A.",
      studentId: "st-amina",
    },
  ];

  const students = buildStudents(now);

  return {
    nextTracking: 1012,
    terms,
    users: [
      {
        id: "u-admin",
        email: "admin@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Claire",
        lastName: "Mukamana",
        role: "admin",
        phone: "+250 788 100 001",
      },
      {
        id: "u-admissions",
        email: "admissions@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Patrick",
        lastName: "Ndayisaba",
        role: "admissions",
        phone: "+250 788 100 002",
      },
      {
        id: "u-teacher",
        email: "teacher@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Grace",
        lastName: "Uwase",
        role: "teacher",
        phone: "+250 788 100 003",
        classIds: ["c-s3a", "c-s1a"],
      },
      {
        id: "u-teacher-2",
        email: "science@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Eric",
        lastName: "Habimana",
        role: "teacher",
        phone: "+250 788 100 004",
        classIds: ["c-s4sci", "c-s1b"],
      },
      {
        id: "u-teacher-3",
        email: "maths@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Solange",
        lastName: "Ingabire",
        role: "teacher",
        phone: "+250 788 100 005",
        classIds: ["c-s4sci", "c-s3a"],
      },
      {
        id: "u-teacher-4",
        email: "biology@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Bosco",
        lastName: "Nshimiyimana",
        role: "teacher",
        phone: "+250 788 100 006",
        classIds: ["c-s1a"],
      },
      {
        id: "u-teacher-5",
        email: "kinyarwanda@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Olive",
        lastName: "Kayitesi",
        role: "teacher",
        phone: "+250 788 100 007",
        classIds: ["c-s1b"],
      },
      {
        id: "u-student",
        email: "student@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Amina",
        lastName: "Niyonsaba",
        role: "student",
        phone: "+250 788 200 001",
        studentId: "st-amina",
      },
      {
        id: "u-student-2",
        email: "jean@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Jean Claude",
        lastName: "Habimana",
        role: "student",
        studentId: "st-jean",
      },
      {
        id: "u-parent",
        email: "parent@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "Immaculee",
        lastName: "Niyonsaba",
        role: "parent",
        phone: "+250 788 300 001",
        childIds: ["st-amina"],
      },
      {
        id: "u-applicant",
        email: "applicant@niceschool.demo",
        password: DEMO_PASSWORD,
        firstName: "David",
        lastName: "Iradukunda",
        role: "applicant",
        phone: "+250 788 400 001",
      },
    ],
    calls: [
      {
        id: "call-s1",
        title: `Senior 1 intake ${next}`,
        level: "S1",
        stream: "General",
        academicYear: String(next),
        opensAt: day(-45),
        closesAt: day(37),
        capacity: 120,
        description:
          "For students finishing primary school. Apply online, then follow the file until the office publishes a decision.",
        requirements: [
          "Primary leaving certificate or equivalent",
          "Birth certificate",
          "Passport photo",
          "Average of 50% or higher in Primary 6",
        ],
        status: "open",
        publishedBy: "u-admissions",
      },
      {
        id: "call-s4-sci",
        title: `Senior 4 Sciences ${next}`,
        level: "S4",
        stream: "Sciences",
        academicYear: String(next),
        opensAt: day(-45),
        closesAt: day(23),
        capacity: 40,
        description:
          "For students completing Senior 3 who want Physics, Chemistry, Biology and Mathematics in upper secondary.",
        requirements: [
          "Senior 3 report",
          "Birth certificate",
          "Recommendation letter from the current school",
          "Strong marks in Mathematics and Sciences",
        ],
        status: "open",
        publishedBy: "u-admissions",
      },
      {
        id: "call-s4-arts",
        title: `Senior 4 Arts ${next}`,
        level: "S4",
        stream: "Arts",
        academicYear: String(next),
        opensAt: day(7),
        closesAt: day(60),
        capacity: 40,
        description: "History, Geography, Literature and languages for students entering Senior 4.",
        requirements: ["Senior 3 report", "Birth certificate", "Recommendation letter from the current school"],
        status: "draft",
        publishedBy: "u-admissions",
      },
      {
        id: "call-s1-previous",
        title: `Senior 1 intake ${year}`,
        level: "S1",
        stream: "General",
        academicYear: String(year),
        opensAt: `${year - 1}-09-01`,
        closesAt: `${year - 1}-12-01`,
        capacity: 120,
        description: "Last year's intake. Kept here so staff can look back at past decisions.",
        requirements: ["Primary leaving certificate"],
        status: "closed",
        publishedBy: "u-admissions",
      },
    ],
    applications,
    classes: [
      { id: "c-s1a", name: "Senior 1 A", level: "S1", stream: "General", teacherId: "u-teacher", room: "Block A, room 12" },
      { id: "c-s1b", name: "Senior 1 B", level: "S1", stream: "General", teacherId: "u-teacher-2", room: "Block A, room 14" },
      { id: "c-s3a", name: "Senior 3 A", level: "S3", stream: "General", teacherId: "u-teacher", room: "Block B, room 3" },
      { id: "c-s4sci", name: "Senior 4 Sciences", level: "S4", stream: "Sciences", teacherId: "u-teacher-2", room: "Lab 1" },
    ],
    students,
    documents: buildDocuments(applications, students),
    subjects: [
      { id: "sub-math", name: "Mathematics", code: "MATH" },
      { id: "sub-eng", name: "English", code: "ENG" },
      { id: "sub-kin", name: "Kinyarwanda", code: "KIN" },
      { id: "sub-phy", name: "Physics", code: "PHY" },
      { id: "sub-chem", name: "Chemistry", code: "CHEM" },
      { id: "sub-bio", name: "Biology", code: "BIO" },
      { id: "sub-hist", name: "History", code: "HIST" },
      { id: "sub-geo", name: "Geography", code: "GEO" },
    ],
    attendance: buildAttendance(now, students),
    grades: buildGrades(terms),
    timetable: buildTimetable(),
  };
}
