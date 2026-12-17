"use client";

import { useState } from "react";
import { currentSchoolDay, WEEKDAYS } from "@/lib/demo/dates";
import { useDemo } from "@/lib/demo/store";
import type { SchoolClass } from "@/lib/demo/types";
import { cn } from "@/lib/utils";
import { Segmented } from "./ui";

/** A week grid where there is room for five columns, otherwise one day at a time. */
export function Timetable({ klass }: { klass: SchoolClass }) {
  const { state } = useDemo();
  const { day: today, isToday } = currentSchoolDay();
  const [shownDay, setShownDay] = useState(today);
  const slots = state.timetable.filter((t) => t.classId === klass.id);
  const periods = [...new Set(slots.map((s) => s.period))].sort();

  function lesson(day: string, period: string) {
    const slot = slots.find((s) => s.day === day && s.period === period);
    if (!slot) return <span className="text-ink-soft">Free</span>;
    const teacher = state.users.find((u) => u.id === slot.teacherId);
    return (
      <>
        <span className="block font-semibold">
          {state.subjects.find((s) => s.id === slot.subjectId)?.name}
        </span>
        <span className="block text-sm text-ink-soft">
          {teacher?.firstName} {teacher?.lastName}
        </span>
      </>
    );
  }

  return (
    <div className="@container">
      <div className="@3xl:hidden">
        <Segmented
          label="Day"
          options={WEEKDAYS.map((d) => ({ value: d, label: d.slice(0, 3) }))}
          value={shownDay}
          onChange={setShownDay}
          className="mb-4"
        />
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {periods.map((period) => (
            <li key={period} className="flex gap-4 px-4 py-3.5">
              <span className="w-24 shrink-0 text-sm tabular-nums text-ink-soft">{period}</span>
              <span>{lesson(shownDay, period)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="hidden overflow-hidden rounded-lg border border-line bg-white @3xl:block">
        <table className="w-full table-fixed text-left">
          <thead className="bg-ink text-white">
            <tr>
              <th className="w-24 border-t-4 border-ink">
                <span className="sr-only">Period</span>
              </th>
              {WEEKDAYS.map((day) => {
                const current = isToday && day === today;
                return (
                  <th
                    key={day}
                    scope="col"
                    className={cn("border-t-4 px-4 py-3 font-semibold", current ? "border-orange-bright" : "border-ink")}
                  >
                    {day}
                    {current ? <span className="ml-1.5 text-sm font-normal text-white/80">today</span> : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {periods.map((period) => {
              const [from, to] = period.split("–");
              return (
                <tr key={period} className="divide-x divide-line">
                  <th scope="row" className="px-4 py-3.5 align-top text-sm font-semibold tabular-nums">
                    {from}
                    <span className="block font-normal text-ink-soft">{to}</span>
                  </th>
                  {WEEKDAYS.map((day) => (
                    <td
                      key={day}
                      className={cn("px-4 py-3.5 align-top", isToday && day === today && "bg-orange-tint/45")}
                    >
                      {lesson(day, period)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
