"use client";

import { useState } from "react";
import { average, classStudents, letterFor, markedTerms } from "@/lib/demo/records";
import { useDemo } from "@/lib/demo/store";
import type { Grade, SchoolClass, Student } from "@/lib/demo/types";
import { Bar, Card, Empty, Field, Input, Notice, Segmented, Select, TextLink } from "./ui";

/** Staff enter marks for a class. Students and parents see the marks of one term. */
export function Grades({ klass, student }: { klass: SchoolClass; student?: Student }) {
  return student ? <TermMarks student={student} /> : <Gradebook key={klass.id} klass={klass} />;
}

function Gradebook({ klass }: { klass: SchoolClass }) {
  const { user, state } = useDemo();
  const students = classStudents(state, klass.id);
  const lessons = state.timetable.filter((t) => t.classId === klass.id);
  const taught = state.subjects.filter((s) => lessons.some((t) => t.subjectId === s.id));
  const own = taught.find((s) => lessons.some((t) => t.subjectId === s.id && t.teacherId === user?.id));
  const [subjectId, setSubjectId] = useState((own ?? taught[0])?.id ?? "");
  const [term, setTerm] = useState(state.terms[state.terms.length - 1] ?? "");
  const [message, setMessage] = useState("");

  if (students.length === 0) {
    return <Empty title="No students in this class" body="Students appear after the office registers them." />;
  }

  const find = (studentId: string) =>
    state.grades.find((g) => g.studentId === studentId && g.subjectId === subjectId && g.term === term);
  const scores = students.map((s) => find(s.id)?.score).filter((s): s is number => s !== undefined);

  return (
    <Card>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Subject" className="w-full sm:w-52">
          <Select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setMessage("");
            }}
          >
            {taught.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Term" className="w-full sm:w-48">
          <Select
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setMessage("");
            }}
          >
            {state.terms.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
        <p className="text-sm text-ink-soft sm:ml-auto sm:pb-3">
          {scores.length
            ? `Class average ${average(scores)}%, ${scores.length} of ${students.length} marked`
            : "No marks entered yet"}
        </p>
      </div>
      <div
        aria-hidden="true"
        className="mt-6 hidden grid-cols-[1fr_7rem_1.4fr] gap-4 border-b border-line pb-2 text-sm font-semibold sm:grid"
      >
        <span>Student</span>
        <span>Score (%)</span>
        <span>Comment</span>
      </div>
      <ul className="divide-y divide-line">
        {students.map((st) => (
          <GradeRow
            key={`${st.id}-${subjectId}-${term}`}
            student={st}
            subjectId={subjectId}
            term={term}
            grade={find(st.id)}
            onSaved={() => setMessage(`Saved for ${st.firstName} ${st.lastName}.`)}
          />
        ))}
      </ul>
      <div className="mt-4 flex min-h-9 flex-wrap items-center gap-4">
        <p className="text-sm text-ink-soft">Marks save as soon as you leave a field.</p>
        <Notice>{message}</Notice>
      </div>
    </Card>
  );
}

function GradeRow({
  student,
  subjectId,
  term,
  grade,
  onSaved,
}: {
  student: Student;
  subjectId: string;
  term: string;
  grade?: Grade;
  onSaved: () => void;
}) {
  const { saveGrade } = useDemo();
  const [score, setScore] = useState(grade ? String(grade.score) : "");
  const [comment, setComment] = useState(grade?.comment ?? "");
  const name = `${student.firstName} ${student.lastName}`;

  const value = Number(score);
  const outOfRange = score !== "" && (Number.isNaN(value) || value < 0 || value > 100);
  const missing = score === "" && (comment.trim() !== "" || Boolean(grade));

  // An empty score means "not marked", never zero, so nothing is saved without one.
  function save() {
    if (score === "" || outOfRange) return;
    if (grade && grade.score === value && grade.comment === comment.trim()) return;
    saveGrade(student.id, subjectId, term, value, comment.trim());
    onSaved();
  }

  return (
    <li className="grid items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[1fr_7rem_1.4fr]">
      <span className="font-semibold">{name}</span>
      <Input
        type="number"
        min={0}
        max={100}
        inputMode="numeric"
        aria-label={`Score for ${name}`}
        aria-invalid={outOfRange || missing}
        value={score}
        onChange={(e) => setScore(e.target.value)}
        onBlur={save}
      />
      <Input
        aria-label={`Comment for ${name}`}
        placeholder="Comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        onBlur={save}
      />
      {outOfRange || missing ? (
        <p role="alert" className="text-sm font-semibold sm:col-start-2 sm:col-end-4">
          {outOfRange ? "Scores go from 0 to 100." : "Enter a score to save this row."}
        </p>
      ) : null}
    </li>
  );
}

function TermMarks({ student }: { student: Student }) {
  const { state } = useDemo();
  const mine = state.grades.filter((g) => g.studentId === student.id);
  const latest = markedTerms(state, student.id).at(-1);
  const [term, setTerm] = useState(latest ?? state.terms[0] ?? "");
  const rows = mine.filter((g) => g.term === term);

  return (
    <Card className="md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented
          label="Term"
          options={state.terms.map((t) => ({ value: t, label: t.replace(/ \d{4}$/, "") }))}
          value={term}
          onChange={setTerm}
        />
        {rows.length ? (
          <p className="text-lg">
            Average <span className="heading ml-1 text-3xl">{average(rows.map((g) => g.score))}%</span>
          </p>
        ) : null}
      </div>
      {rows.length === 0 ? (
        <p className="py-12 text-center text-ink-soft">No marks for this term yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-t border-line">
          {rows.map((g) => (
            <li key={g.id} className="grid items-center gap-x-8 gap-y-1 py-3.5 md:grid-cols-[1.4fr_1fr]">
              <Bar
                label={state.subjects.find((s) => s.id === g.subjectId)?.name ?? ""}
                value={g.score}
                max={g.maxScore}
                suffix="%"
              />
              <span className="text-sm text-ink-soft">
                <span className="mr-2 inline-block w-4 font-semibold text-ink">{letterFor(g.score)}</span>
                {g.comment}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6">
        <TextLink href="/dashboard/documents">Print the report card or transcript</TextLink>
      </p>
    </Card>
  );
}
