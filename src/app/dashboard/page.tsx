"use client";

import { ProgressSteps } from "@/components/school/ProgressSteps";
import { SubmittedDocuments } from "@/components/school/SubmittedDocuments";
import {
  Bar,
  ButtonLink,
  Card,
  CardTitle,
  Empty,
  PageTitle,
  StatStrip,
  StatusBadge,
  TextLink,
} from "@/components/school/ui";
import { currentSchoolDay, formatDate } from "@/lib/demo/dates";
import {
  admissionLetterHref,
  applicationSlots,
  classStudents,
  ownApplications,
  ownStudents,
} from "@/lib/demo/records";
import { useDemo } from "@/lib/demo/store";
import {
  STATUS_LABEL,
  type ApplicationStatus,
  type DemoState,
  type TimetableSlot,
  type User,
} from "@/lib/demo/types";

const SUBTITLE: Record<User["role"], string> = {
  admin: "Here is how the school office looks today.",
  admissions: "Here is what is waiting in the admissions office.",
  teacher: "Your lessons and classes.",
  student: "Your day, your attendance and your latest marks.",
  parent: "How your child is doing at school.",
  applicant: "Follow your application from here.",
};

export default function DashboardHome() {
  const { user, state } = useDemo();
  if (!user) return null;
  const child = user.role === "parent" ? ownStudents(state, user)[0] : undefined;

  return (
    <>
      <PageTitle
        title={`Hello, ${user.firstName}`}
        subtitle={child ? `How ${child.firstName} is doing at school.` : SUBTITLE[user.role]}
      />
      {user.role === "admin" || user.role === "admissions" ? <OfficeHome state={state} user={user} /> : null}
      {user.role === "teacher" ? <TeacherHome state={state} user={user} /> : null}
      {user.role === "student" || user.role === "parent" ? <FamilyHome state={state} user={user} /> : null}
      {user.role === "applicant" ? <ApplicantHome state={state} user={user} /> : null}
    </>
  );
}

type HomeProps = { state: DemoState; user: User };

function OfficeHome({ state, user }: HomeProps) {
  const waiting = state.applications.filter((a) =>
    ["submitted", "under_review", "interview"].includes(a.status)
  );
  const unplaced = state.applications.filter((a) => a.status === "admitted" && !a.studentId).length;
  const toVerify = state.documents.filter((d) => d.status === "received").length;
  const order: ApplicationStatus[] = ["submitted", "under_review", "interview", "admitted", "waitlisted", "rejected"];
  const counts = order.map((status) => ({
    status,
    count: state.applications.filter((a) => a.status === status).length,
  }));
  const most = Math.max(1, ...counts.map((c) => c.count));
  const classSizes = state.classes.map((c) => ({
    ...c,
    size: classStudents(state, c.id).length,
  }));
  const largest = Math.max(1, ...classSizes.map((c) => c.size));

  return (
    <div className="space-y-6">
      <StatStrip
        items={[
          { label: "Applications to decide", value: waiting.length, href: "/dashboard/applications" },
          { label: "Admitted, not registered", value: unplaced, href: "/dashboard/registration" },
          { label: "Papers to verify", value: toVerify, href: "/dashboard/documents?view=verify" },
        ]}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardTitle action={<TextLink href="/dashboard/applications" className="text-sm">All applications</TextLink>}>
            Waiting for a decision
          </CardTitle>
          {waiting.length === 0 ? (
            <p className="text-ink-soft">Every application has a decision.</p>
          ) : (
            <ul className="@container divide-y divide-line">
              {waiting.slice(0, 5).map((app) => (
                <li key={app.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1 @md:flex @md:items-center @md:justify-between @md:gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-sm text-ink-soft">
                        {state.calls.find((c) => c.id === app.callId)?.title}, sent {formatDate(app.submittedAt)}
                      </p>
                    </div>
                    <div className="mt-1.5 shrink-0 @md:mt-0">
                      <StatusBadge status={app.status} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardTitle>Applications by status</CardTitle>
            <div className="space-y-2.5">
              {counts.map(({ status, count }) => (
                <Bar key={status} label={STATUS_LABEL[status]} value={count} max={most} />
              ))}
            </div>
          </Card>
          {user.role === "admin" ? (
            <Card>
              <CardTitle>Students in each class</CardTitle>
              <div className="space-y-2.5">
                {classSizes.map((c) => (
                  <Bar key={c.id} label={c.name} value={c.size} max={largest} />
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Lessons for one day, in period order. */
function DayList({
  slots,
  state,
  describe,
  empty,
}: {
  slots: TimetableSlot[];
  state: DemoState;
  describe: (slot: TimetableSlot) => string;
  empty: string;
}) {
  if (slots.length === 0) return <p className="text-ink-soft">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {[...slots]
        .sort((a, b) => a.period.localeCompare(b.period))
        .map((slot) => (
          <li key={slot.id} className="flex items-baseline gap-5 py-3 first:pt-0 last:pb-0">
            <span className="w-24 shrink-0 text-sm tabular-nums text-ink-soft">{slot.period}</span>
            <span>
              <span className="block font-semibold">
                {state.subjects.find((s) => s.id === slot.subjectId)?.name}
              </span>
              <span className="block text-sm text-ink-soft">{describe(slot)}</span>
            </span>
          </li>
        ))}
    </ul>
  );
}

function TeacherHome({ state, user }: HomeProps) {
  const { day, isToday } = currentSchoolDay();
  const classes = state.classes.filter((c) => c.teacherId === user.id || user.classIds?.includes(c.id));
  const lessons = state.timetable.filter((t) => t.teacherId === user.id && t.day === day);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
      <div className="grid content-start gap-5 sm:grid-cols-2">
        {classes.map((c) => (
          <Card key={c.id}>
            <h2 className="heading text-2xl">{c.name}</h2>
            <p className="mt-1 text-ink-soft">
              {classStudents(state, c.id).length} students, {c.room}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink href={`/dashboard/school?class=${c.id}&tab=attendance`} size="sm">
                Mark attendance
              </ButtonLink>
              <ButtonLink href={`/dashboard/school?class=${c.id}&tab=grades`} size="sm" variant="secondary">
                Enter grades
              </ButtonLink>
            </div>
          </Card>
        ))}
      </div>
      <Card className="self-start">
        <CardTitle>{isToday ? "Your lessons today" : "Your lessons on Monday"}</CardTitle>
        <DayList
          slots={lessons}
          state={state}
          describe={(slot) => {
            const klass = state.classes.find((c) => c.id === slot.classId);
            return `${klass?.name}, ${klass?.room}`;
          }}
          empty="No lessons on this day."
        />
      </Card>
    </div>
  );
}

function FamilyHome({ state, user }: HomeProps) {
  const student = ownStudents(state, user)[0];
  if (!student) {
    return <Empty title="No student is linked yet" body="The school office links a student to this account after registration." />;
  }

  if (student.status === "left") {
    return (
      <Empty
        title={`${student.firstName} left the school on ${formatDate(student.leftAt ?? "")}`}
        body="The transcript, report cards and leaving certificate stay available here."
        action={<ButtonLink href="/dashboard/documents">Open documents</ButtonLink>}
      />
    );
  }

  const { day, isToday } = currentSchoolDay();
  const lessons = state.timetable.filter((t) => t.classId === student.classId && t.day === day);
  const records = state.attendance.filter((a) => a.studentId === student.id);
  const attended = records.filter((a) => a.status !== "absent").length;
  const term = [...state.terms]
    .reverse()
    .find((t) => state.grades.some((g) => g.studentId === student.id && g.term === t));
  const grades = state.grades.filter((g) => g.studentId === student.id && g.term === term);
  const average = grades.length ? Math.round(grades.reduce((sum, g) => sum + g.score, 0) / grades.length) : null;

  return (
    <div className="space-y-6">
      <StatStrip
        items={[
          { label: term ? `Average, ${term}` : "No marks yet", value: average === null ? "–" : `${average}%` },
          {
            label: "Attendance",
            value: records.length ? `${Math.round((attended / records.length) * 100)}%` : "–",
          },
          { label: "Transcript, report cards and letters", value: "Documents", href: "/dashboard/documents" },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="self-start">
          <CardTitle action={<TextLink href="/dashboard/school" className="text-sm">Full week</TextLink>}>
            {isToday ? "Lessons today" : "Lessons on Monday"}
          </CardTitle>
          <DayList
            slots={lessons}
            state={state}
            describe={(slot) => {
              const teacher = state.users.find((u) => u.id === slot.teacherId);
              return `${teacher?.firstName} ${teacher?.lastName}`;
            }}
            empty="No lessons on this day."
          />
        </Card>
        <Card className="self-start">
          <CardTitle action={<TextLink href="/dashboard/school?tab=grades" className="text-sm">All grades</TextLink>}>
            {term ? `Marks, ${term}` : "Marks"}
          </CardTitle>
          {grades.length === 0 ? (
            <p className="text-ink-soft">No marks have been entered yet.</p>
          ) : (
            <div className="space-y-2.5">
              {[...grades]
                .sort((a, b) => b.score - a.score)
                .map((g) => (
                  <Bar
                    key={g.id}
                    label={state.subjects.find((s) => s.id === g.subjectId)?.name ?? ""}
                    value={g.score}
                    max={g.maxScore}
                    suffix="%"
                  />
                ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ApplicantHome({ state, user }: HomeProps) {
  const mine = ownApplications(state, user);
  if (mine.length === 0) {
    return (
      <Empty
        title="You have not applied yet"
        body="Choose an open intake, complete the form and upload your papers."
        action={<ButtonLink href="/apply">Start an application</ButtonLink>}
      />
    );
  }
  return (
    <div className="space-y-5">
      {mine.map((app) => (
        <Card key={app.id} className="md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{state.calls.find((c) => c.id === app.callId)?.title}</h2>
              <p className="text-ink-soft">
                {app.firstName} {app.lastName}, code {app.trackingCode}
              </p>
            </div>
            <StatusBadge status={app.status} />
          </div>
          <div className="mt-8">
            <ProgressSteps application={app} />
          </div>
          {app.notes ? (
            <div className="mt-7 border-l-4 border-pink-bright bg-canvas px-5 py-4">
              <p className="text-sm font-semibold">Note from the office</p>
              <p className="mt-1">{app.notes}</p>
            </div>
          ) : null}
          {app.status === "admitted" ? (
            <ButtonLink href={admissionLetterHref(app.id)} className="mt-6">
              Open admission letter
            </ButtonLink>
          ) : null}
          <h3 className="mb-2 mt-8 font-semibold">Your papers</h3>
          <SubmittedDocuments ownerId={app.id} slots={applicationSlots(state, app)} />
        </Card>
      ))}
      <ButtonLink href="/apply" variant="secondary">
        Apply to another intake
      </ButtonLink>
    </div>
  );
}
