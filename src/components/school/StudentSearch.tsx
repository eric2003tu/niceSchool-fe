"use client";

import { useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import type { Student } from "@/lib/demo/types";
import { Button, Empty, Input, Select } from "./ui";

const LEFT = "left";

/** Search and class filter for the office lists. Students who left are a group of their own. */
export function StudentSearch({ children }: { children: (students: Student[]) => ReactNode }) {
  const { state } = useDemo();
  const [group, setGroup] = useState("all");
  const [search, setSearch] = useState("");

  const term = search.trim().toLowerCase();
  const students = state.students.filter((s) => {
    const inGroup =
      group === LEFT ? s.status === "left" : s.status === "active" && (group === "all" || s.classId === group);
    return inGroup && `${s.firstName} ${s.lastName} ${s.studentNumber}`.toLowerCase().includes(term);
  });

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Search students by name or number"
            placeholder="Name or student number"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select aria-label="Class" value={group} onChange={(e) => setGroup(e.target.value)} className="sm:w-56">
          <option value="all">All classes</option>
          {state.classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value={LEFT}>Left the school</option>
        </Select>
        <p className="text-sm text-ink-soft sm:ml-auto" aria-live="polite">
          {students.length} {students.length === 1 ? "student" : "students"}
        </p>
      </div>
      {students.length === 0 ? (
        <Empty
          title="No student matches"
          body="Try another name or another class."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                setGroup("all");
              }}
            >
              Show all students
            </Button>
          }
        />
      ) : (
        children(students)
      )}
    </>
  );
}
