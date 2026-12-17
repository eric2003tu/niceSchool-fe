"use client";

import { useRef, useState } from "react";
import { Guard } from "@/components/school/DashboardShell";
import {
  Button,
  CallBadge,
  Card,
  Field,
  FormError,
  Input,
  Notice,
  PageTitle,
  Select,
  Textarea,
} from "@/components/school/ui";
import { addDays, formatDate, toISODate } from "@/lib/demo/dates";
import { CALL_ROLES, useDemo } from "@/lib/demo/store";
import type { AdmissionCall, CallLevel, CallStatus, Stream } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

function emptyForm() {
  const now = new Date();
  return {
    title: "",
    level: "S1" as CallLevel,
    stream: "General" as Stream,
    academicYear: String(now.getFullYear() + 1),
    opensAt: toISODate(now),
    closesAt: toISODate(addDays(now, 60)),
    capacity: "40",
    description: "",
    requirements: "Birth certificate\nPrevious school report",
    status: "draft" as CallStatus,
  };
}

type Form = ReturnType<typeof emptyForm>;

export default function CallsPage() {
  const { state, saveCall, setCallStatus } = useDemo();
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function load(call: AdmissionCall) {
    setEditing(call.id);
    setError("");
    setMessage("");
    setForm({
      title: call.title,
      level: call.level,
      stream: call.stream,
      academicYear: call.academicYear,
      opensAt: call.opensAt,
      closesAt: call.closesAt,
      capacity: String(call.capacity),
      description: call.description,
      requirements: call.requirements.join("\n"),
      status: call.status,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clear() {
    setEditing(null);
    setError("");
    setForm(emptyForm());
  }

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (form.closesAt <= form.opensAt) return setError("The closing date must be after the opening date.");
    saveCall({
      id: editing ?? undefined,
      title: form.title.trim(),
      level: form.level,
      stream: form.stream,
      academicYear: form.academicYear.trim(),
      opensAt: form.opensAt,
      closesAt: form.closesAt,
      capacity: Number(form.capacity),
      description: form.description.trim(),
      requirements: form.requirements.split("\n").map((r) => r.trim()).filter(Boolean),
      status: form.status,
    });
    setMessage(editing ? "Changes saved." : "Draft saved. Publish it when you are ready.");
    clear();
  }

  function move(call: AdmissionCall, status: CallStatus, text: string) {
    setCallStatus(call.id, status);
    // Keep an open edit form in step, so saving it does not undo this.
    if (editing === call.id) update("status", status);
    setMessage(`${call.title} ${text}`);
  }

  return (
    <Guard roles={CALL_ROLES}>
      <PageTitle
        title="Intakes"
        subtitle="Write a draft, publish it so families can apply, and close it when places are full."
      />
      <Notice className="mb-5">{message}</Notice>
      <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_1fr]">
        <ul className="space-y-4">
          {state.calls.map((call) => {
            const count = state.applications.filter((a) => a.callId === call.id).length;
            return (
              <li key={call.id}>
                <Card className={cn(editing === call.id && "border-ink ring-1 ring-ink")}>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-semibold">{call.title}</h2>
                    <CallBadge status={call.status} />
                  </div>
                  <p className="mt-1 text-ink-soft">
                    {formatDate(call.opensAt)} to {formatDate(call.closesAt)}
                  </p>
                  <p className="mt-3">
                    <strong className="tabular-nums">{count}</strong>{" "}
                    {count === 1 ? "application" : "applications"} for{" "}
                    <strong className="tabular-nums">{call.capacity}</strong> places
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {call.status === "draft" ? (
                      <Button size="sm" onClick={() => move(call, "open", "is published.")}>
                        Publish
                      </Button>
                    ) : null}
                    {call.status === "open" ? (
                      <Button size="sm" variant="secondary" onClick={() => move(call, "closed", "is closed.")}>
                        Close intake
                      </Button>
                    ) : null}
                    {call.status === "closed" ? (
                      <Button size="sm" variant="secondary" onClick={() => move(call, "open", "is open again.")}>
                        Reopen
                      </Button>
                    ) : null}
                    <Button size="sm" variant="ghost" onClick={() => load(call)}>
                      Edit
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>

        <div ref={formRef} className="scroll-mt-4">
          <Card>
            <h2 className="mb-5 text-lg font-semibold">{editing ? "Edit intake" : "New intake"}</h2>
            <form onSubmit={onSave} className="space-y-4">
              <Field label="Title">
                <Input
                  value={form.title}
                  placeholder={`Senior 4 Languages ${form.academicYear}`}
                  onChange={(e) => update("title", e.target.value)}
                  required
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Level">
                  <Select value={form.level} onChange={(e) => update("level", e.target.value as CallLevel)}>
                    <option value="S1">Senior 1</option>
                    <option value="S4">Senior 4</option>
                  </Select>
                </Field>
                <Field label="Stream">
                  <Select value={form.stream} onChange={(e) => update("stream", e.target.value as Stream)}>
                    <option>General</option>
                    <option>Sciences</option>
                    <option>Arts</option>
                    <option>Languages</option>
                  </Select>
                </Field>
                <Field label="School year">
                  <Input
                    inputMode="numeric"
                    pattern="\d{4}"
                    title="A year, such as 2027"
                    value={form.academicYear}
                    onChange={(e) => update("academicYear", e.target.value)}
                    required
                  />
                </Field>
                <Field label="Places">
                  <Input
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(e) => update("capacity", e.target.value)}
                    required
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Opens">
                  <Input type="date" value={form.opensAt} onChange={(e) => update("opensAt", e.target.value)} required />
                </Field>
                <Field label="Closes">
                  <Input type="date" value={form.closesAt} onChange={(e) => update("closesAt", e.target.value)} required />
                </Field>
              </div>
              <Field label="Description">
                <Textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  required
                />
              </Field>
              <Field label="Requirements" hint="One item on each line.">
                <Textarea value={form.requirements} onChange={(e) => update("requirements", e.target.value)} />
              </Field>
              <FormError>{error}</FormError>
              <div className="flex flex-wrap gap-2">
                <Button type="submit">{editing ? "Save changes" : "Save draft"}</Button>
                {editing ? (
                  <Button variant="ghost" onClick={clear}>
                    Cancel
                  </Button>
                ) : null}
              </div>
            </form>
          </Card>
        </div>
      </div>
    </Guard>
  );
}
