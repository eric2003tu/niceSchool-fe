"use client";

import { useState } from "react";
import { Button, Card, Notice, PageTitle } from "@/components/school/ui";
import { useDemo } from "@/lib/demo/store";
import { ROLE_LABEL } from "@/lib/demo/types";

export default function ProfilePage() {
  const { user, resetDemo, state } = useDemo();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  if (!user) return null;

  const student = state.students.find((s) => s.id === user.studentId);
  const children = state.students.filter((s) => user.childIds?.includes(s.id));
  const rows = [
    ["Email", user.email],
    ["Phone", user.phone],
    ["Student number", student?.studentNumber],
    ["Class", state.classes.find((c) => c.id === student?.classId)?.name],
    ["Children", children.map((c) => `${c.firstName} ${c.lastName}`).join(", ")],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <>
      <PageTitle title="My profile" />
      <div className="grid max-w-4xl items-start gap-6 md:grid-cols-[1.3fr_1fr]">
        <Card className="md:p-8">
          <h2 className="heading text-2xl">
            {user.firstName} {user.lastName}
          </h2>
          <p className="mt-1 text-ink-soft">{ROLE_LABEL[user.role]}</p>
          <dl className="mt-6 divide-y divide-line border-t border-line">
            {rows.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">Start the demo again</h2>
          <p className="mt-2 leading-relaxed text-ink-soft">
            Puts the sample school back as it was. Applications, documents, marks and attendance you added in this browser are removed.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {confirming ? (
              <>
                <Button
                  variant="danger"
                  onClick={() => {
                    resetDemo();
                    setConfirming(false);
                    setDone(true);
                  }}
                >
                  Yes, reset it
                </Button>
                <Button variant="secondary" onClick={() => setConfirming(false)}>
                  Keep my changes
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setConfirming(true);
                  setDone(false);
                }}
              >
                Reset demo data
              </Button>
            )}
          </div>
          <Notice className="mt-4">{done ? "The sample school is back." : null}</Notice>
        </Card>
      </div>
    </>
  );
}
