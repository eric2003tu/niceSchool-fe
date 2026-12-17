"use client";

import { Guard } from "@/components/school/DashboardShell";
import { StudentSearch } from "@/components/school/StudentSearch";
import { PageTitle, TextLink } from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { STUDENT_ROLES, useDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

const cell = "px-4 py-3 first:pl-5 last:pr-5";

export default function StudentsPage() {
  const { state } = useDemo();

  return (
    <Guard roles={STUDENT_ROLES}>
      <PageTitle title="Students" subtitle="Everyone registered at the school." />
      <StudentSearch>
        {(students) => (
          <div className="overflow-hidden rounded-lg border border-line bg-white">
            <table className="w-full text-left">
              <thead className="bg-ink text-sm text-white">
                <tr>
                  <th className={cn(cell, "font-semibold")}>Student</th>
                  <th className={cn(cell, "hidden font-semibold sm:table-cell")}>Number</th>
                  <th className={cn(cell, "hidden font-semibold sm:table-cell")}>Class</th>
                  <th className={cn(cell, "hidden font-semibold md:table-cell")}>At the school</th>
                  <th className={cell}>
                    <span className="sr-only">Record</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {students.map((st) => {
                  const className = state.classes.find((c) => c.id === st.classId)?.name;
                  return (
                    <tr key={st.id} className="hover:bg-canvas">
                      <td className={cell}>
                        <span className="block font-semibold">
                          {st.firstName} {st.lastName}
                        </span>
                        <span className="block text-sm text-ink-soft sm:hidden">
                          {className}, {st.studentNumber}
                        </span>
                      </td>
                      <td className={cn(cell, "hidden whitespace-nowrap tabular-nums sm:table-cell")}>
                        {st.studentNumber}
                      </td>
                      <td className={cn(cell, "hidden sm:table-cell")}>{className}</td>
                      <td className={cn(cell, "hidden whitespace-nowrap text-ink-soft md:table-cell")}>
                        {st.leftAt
                          ? `${formatDate(st.enrolledAt)} to ${formatDate(st.leftAt)}`
                          : `Since ${formatDate(st.enrolledAt)}`}
                      </td>
                      <td className={cn(cell, "text-right")}>
                        <TextLink href={`/dashboard/documents?student=${st.id}`} className="whitespace-nowrap text-sm">
                          Record
                          <span className="sr-only">
                            {" "}
                            for {st.firstName} {st.lastName}
                          </span>
                        </TextLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </StudentSearch>
    </Guard>
  );
}
