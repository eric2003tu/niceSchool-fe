"use client";

import { useState } from "react";
import { Check, Clock, X, type LucideIcon } from "lucide-react";
import { addDays, formatDay, toISODate, WEEKDAYS } from "@/lib/demo/dates";
import { classStudents } from "@/lib/demo/records";
import { useDemo } from "@/lib/demo/store";
import {
  ATTENDANCE_LABEL,
  type AttendanceStatus,
  type SchoolClass,
  type Student,
} from "@/lib/demo/types";
import { cn } from "@/lib/utils";
import { Button, Card, Empty, Field, Input, Segmented } from "./ui";

/** Staff mark the register for a class. Students and parents see one record. */
export function Attendance({ klass, student }: { klass: SchoolClass; student?: Student }) {
  return student ? <MyAttendance student={student} /> : <Register key={klass.id} klass={klass} />;
}

const OPTIONS = (["present", "late", "absent"] as const).map((value) => ({
  value,
  label: ATTENDANCE_LABEL[value],
}));

function Register({ klass }: { klass: SchoolClass }) {
  const { state, setAttendance } = useDemo();
  const today = toISODate(new Date());
  const [date, setDate] = useState(today);
  const students = classStudents(state, klass.id);

  const statusOf = (studentId: string) =>
    state.attendance.find(
      (a) => a.studentId === studentId && a.classId === klass.id && a.date === date
    )?.status ?? null;
  const unmarked = students.filter((s) => !statusOf(s.id));

  if (students.length === 0) {
    return <Empty title="No students in this class" body="Students appear after the office registers them." />;
  }

  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Field label="Date">
          <Input
            type="date"
            value={date}
            max={today}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm text-ink-soft" aria-live="polite">
            {unmarked.length === 0
              ? `All ${students.length} students marked`
              : `${unmarked.length} of ${students.length} not marked yet`}
          </p>
          <Button
            variant="secondary"
            disabled={unmarked.length === 0}
            onClick={() => unmarked.forEach((s) => setAttendance(s.id, klass.id, date, "present"))}
          >
            {unmarked.length === students.length ? "Mark all present" : "Mark the rest present"}
          </Button>
        </div>
      </div>
      <ul className="mt-5 divide-y divide-line border-t border-line">
        {students.map((st) => (
          <li key={st.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className="font-semibold">
              {st.firstName} {st.lastName}
            </span>
            <Segmented
              label={`Attendance for ${st.firstName} ${st.lastName}`}
              options={OPTIONS}
              value={statusOf(st.id)}
              onChange={(status) => setAttendance(st.id, klass.id, date, status)}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}

const DAY_STYLE: Record<AttendanceStatus, { icon: LucideIcon; className: string }> = {
  present: { icon: Check, className: "bg-white" },
  late: { icon: Clock, className: "bg-orange-tint" },
  absent: { icon: X, className: "bg-ink text-white" },
};

/** The Monday of the week a school day belongs to. */
function mondayOf(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  return addDays(date, -((date.getDay() + 6) % 7));
}

/** One row per week, one column per school day, newest week first. */
function MyAttendance({ student }: { student: Student }) {
  const { state } = useDemo();
  const records = state.attendance.filter((a) => a.studentId === student.id);

  if (records.length === 0) {
    return <Empty title="No attendance yet" body="Days appear here once a teacher marks the register." />;
  }

  const byDate = new Map(records.map((r) => [r.date, r.status]));
  const weeks = [...new Set(records.map((r) => toISODate(mondayOf(r.date))))].sort().reverse();
  const late = records.filter((r) => r.status === "late").length;
  const attended = records.filter((r) => r.status !== "absent").length;

  return (
    <Card>
      <p className="text-lg">
        {student.firstName} came to school on{" "}
        <strong className="font-semibold">
          {attended} of {records.length}
        </strong>{" "}
        recorded days{late ? `, and was late ${late === 1 ? "once" : `${late} times`}` : ""}.
      </p>
      <table className="mt-5 w-full table-fixed border-collapse text-left">
        <thead>
          <tr>
            {WEEKDAYS.map((day) => (
              <th key={day} scope="col" className="border border-ink bg-ink px-2 py-2 text-sm font-semibold text-white sm:px-3">
                <span className="sm:hidden">{day.slice(0, 3)}</span>
                <span className="hidden sm:inline">{day}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week}>
              {WEEKDAYS.map((day, index) => {
                const date = toISODate(addDays(mondayOf(week), index));
                const status = byDate.get(date);
                const style = status ? DAY_STYLE[status] : null;
                return (
                  <td
                    key={day}
                    className={cn("h-20 border border-line p-2 align-top sm:px-3", style ? style.className : "bg-canvas")}
                  >
                    <span className={cn("block text-xs tabular-nums sm:text-sm", status !== "absent" && "text-ink-soft")}>
                      {formatDay(date).slice(4)}
                    </span>
                    {status && style ? (
                      <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs font-semibold sm:text-sm">
                        <style.icon
                          className={cn("h-3.5 w-3.5", status === "present" && "text-orange")}
                          aria-hidden="true"
                        />
                        {ATTENDANCE_LABEL[status]}
                      </span>
                    ) : (
                      <span className="sr-only">No record</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
