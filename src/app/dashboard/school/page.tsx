"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Attendance } from "@/components/school/Attendance";
import { Guard } from "@/components/school/DashboardShell";
import { Grades } from "@/components/school/Grades";
import { Timetable } from "@/components/school/Timetable";
import { Empty, Loading, PageTitle, Select, Tabs } from "@/components/school/ui";
import { ownStudents } from "@/lib/demo/records";
import { SCHOOL_ROLES, useDemo } from "@/lib/demo/store";

const TABS = [
  { value: "timetable", label: "Timetable" },
  { value: "attendance", label: "Attendance" },
  { value: "grades", label: "Grades" },
] as const;
type Tab = (typeof TABS)[number]["value"];

export default function SchoolPage() {
  return (
    <Guard roles={SCHOOL_ROLES}>
      <Suspense fallback={<Loading>Opening the class…</Loading>}>
        <School />
      </Suspense>
    </Guard>
  );
}

function School() {
  const { user, state } = useDemo();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>(
    TABS.find((t) => t.value === params.get("tab"))?.value ?? "timetable"
  );
  const [chosen, setChosen] = useState(params.get("class") ?? "");

  const isStaff = user?.role === "teacher" || user?.role === "admin";
  const classes = state.classes.filter(
    (c) => user?.role === "admin" || c.teacherId === user?.id || user?.classIds?.includes(c.id)
  );
  const student = isStaff ? undefined : ownStudents(state, user).find((s) => s.status === "active");
  const klass = isStaff
    ? (classes.find((c) => c.id === chosen) ?? classes[0])
    : state.classes.find((c) => c.id === student?.classId);

  if (!klass) {
    return <Empty title="No current class" body="Timetable, attendance and marks appear here while a student is in a class." />;
  }
  const classTeacher = state.users.find((u) => u.id === klass.teacherId);

  return (
    <>
      <PageTitle
        title={klass.name}
        subtitle={`${klass.room}. Class teacher: ${classTeacher?.firstName} ${classTeacher?.lastName}.`}
        action={
          isStaff && classes.length > 1 ? (
            <Select
              aria-label="Choose a class"
              value={klass.id}
              onChange={(e) => setChosen(e.target.value)}
              className="w-auto font-semibold"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          ) : null
        }
      />
      <Tabs label="Section" options={TABS} value={tab} onChange={setTab} className="mb-6" />
      {tab === "timetable" ? <Timetable klass={klass} /> : null}
      {tab === "attendance" ? <Attendance klass={klass} student={student} /> : null}
      {tab === "grades" ? <Grades klass={klass} student={student} /> : null}
    </>
  );
}
