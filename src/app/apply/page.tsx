"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { PublicShell } from "@/components/school/SiteHeader";
import { UploadButton } from "@/components/school/SubmittedDocuments";
import {
  Button,
  ButtonLink,
  Empty,
  Field,
  FormError,
  Input,
  Loading,
  PageBand,
  Select,
  Textarea,
} from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { REQUIRED_DOCUMENTS } from "@/lib/demo/records";
import { useDemo } from "@/lib/demo/store";
import { DOCUMENT_LABEL, type DocumentKind } from "@/lib/demo/types";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6">
      <legend className="float-left mb-4 w-full text-xl font-semibold">{title}</legend>
      <div className="clear-both grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Receipt({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="max-w-2xl rounded-lg border border-line bg-white p-6 md:p-9">
      <h2 className="heading text-3xl">We have your application</h2>
      <p className="mt-3 max-w-lg leading-relaxed">
        Keep this tracking code. Anyone in the family can use it to check the status or add a missing
        paper, without signing in.
      </p>
      <p className="heading mt-6 border-y border-line py-5 text-3xl tabular-nums sm:text-5xl">{code}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/track?code=${code}`}>
          Track this application
        </ButtonLink>
        <Button variant="secondary" onClick={copy}>
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy code"}
        </Button>
      </div>
    </div>
  );
}

function ApplyForm() {
  const { state, user, submitApplication, addDocument } = useDemo();
  const params = useSearchParams();
  const openCalls = state.calls.filter((c) => c.status === "open");
  const requested = openCalls.find((c) => c.id === params.get("call"));
  const applicant = user?.role === "applicant" ? user : null;

  const [form, setForm] = useState({
    callId: (requested ?? openCalls[0])?.id ?? "",
    firstName: applicant?.firstName ?? "",
    lastName: applicant?.lastName ?? "",
    email: applicant?.email ?? "",
    phone: applicant?.phone ?? "",
    dateOfBirth: "",
    gender: "female" as "female" | "male",
    previousSchool: "",
    previousLevel: (requested ?? openCalls[0])?.level === "S4" ? "Senior 3" : "Primary 6",
    averageScore: "",
    guardianName: "",
    guardianPhone: "",
    statement: "",
  });
  const [papers, setPapers] = useState<Partial<Record<DocumentKind, string>>>({});
  const [error, setError] = useState("");
  const [code, setCode] = useState<string | null>(null);

  const selected = openCalls.find((c) => c.id === form.callId);
  const requiredPapers = selected ? REQUIRED_DOCUMENTS[selected.level] : [];

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function chooseCall(id: string) {
    const call = openCalls.find((c) => c.id === id);
    setForm((prev) => ({
      ...prev,
      callId: id,
      previousLevel: call?.level === "S4" ? "Senior 3" : "Primary 6",
    }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return setError("Choose an open intake first.");
    const required = [form.firstName, form.lastName, form.email, form.guardianName, form.guardianPhone];
    if (required.some((v) => !v.trim())) {
      return setError("Fill in the student's name and email, and the guardian's name and phone.");
    }
    const score = Number(form.averageScore);
    if (form.averageScore === "" || Number.isNaN(score) || score < 0 || score > 100) {
      return setError("Enter the average score as a number from 0 to 100.");
    }

    const created = submitApplication({
      callId: form.callId,
      applicantUserId: applicant?.id,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      previousSchool: form.previousSchool.trim(),
      previousLevel: form.previousLevel,
      averageScore: score,
      guardianName: form.guardianName.trim(),
      guardianPhone: form.guardianPhone.trim(),
      statement: form.statement.trim(),
    });
    for (const kind of requiredPapers) {
      const fileName = papers[kind];
      if (fileName) addDocument(created.id, kind, fileName);
    }
    setError("");
    setCode(created.trackingCode);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (code) return <Receipt code={code} />;

  if (openCalls.length === 0) {
    return (
      <Empty
        title="No intake is open right now"
        body="You can apply as soon as the admissions office publishes the next one."
        action={<ButtonLink href="/admissions">See admissions</ButtonLink>}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-9">
        <fieldset>
          <legend className="mb-4 text-xl font-semibold">Which intake?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {openCalls.map((call) => (
              <label
                key={call.id}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-line-strong bg-white p-4 transition-colors hover:border-ink has-checked:border-orange has-checked:ring-1 has-checked:ring-orange has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pink-bright"
              >
                <input
                  type="radio"
                  name="call"
                  value={call.id}
                  checked={form.callId === call.id}
                  onChange={() => chooseCall(call.id)}
                  className="mt-1 h-4 w-4 accent-orange"
                />
                <span>
                  <span className="block font-semibold">{call.title}</span>
                  <span className="block text-sm text-ink-soft">Closes {formatDate(call.closesAt)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Group title="The student">
          <Field label="First name">
            <Input autoComplete="given-name" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} required />
          </Field>
          <Field label="Last name">
            <Input autoComplete="family-name" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} required />
          </Field>
          <Field label="Email">
            <Input type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
          </Field>
          <Field label="Phone (optional)">
            <Input type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </Field>
          <Field label="Date of birth">
            <Input type="date" value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} required />
          </Field>
          <Field label="Gender">
            <Select value={form.gender} onChange={(e) => update("gender", e.target.value as "female" | "male")}>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </Select>
          </Field>
        </Group>

        <Group title="School so far">
          <Field label="Previous school">
            <Input value={form.previousSchool} onChange={(e) => update("previousSchool", e.target.value)} required />
          </Field>
          <Field label="Last completed level">
            <Select value={form.previousLevel} onChange={(e) => update("previousLevel", e.target.value)}>
              <option>Primary 6</option>
              <option>Senior 3</option>
              <option>Other</option>
            </Select>
          </Field>
          <Field label="Average score (%)" hint="From the latest school report.">
            <Input
              type="number"
              min={0}
              max={100}
              step="any"
              inputMode="decimal"
              value={form.averageScore}
              onChange={(e) => update("averageScore", e.target.value)}
              required
            />
          </Field>
          <Field label="Why this school? (optional)" className="sm:col-span-2">
            <Textarea value={form.statement} onChange={(e) => update("statement", e.target.value)} />
          </Field>
        </Group>

        <Group title="Parent or guardian">
          <Field label="Full name">
            <Input value={form.guardianName} onChange={(e) => update("guardianName", e.target.value)} required />
          </Field>
          <Field label="Phone">
            <Input type="tel" value={form.guardianPhone} onChange={(e) => update("guardianPhone", e.target.value)} required />
          </Field>
        </Group>

        <fieldset className="border-t border-line pt-6">
          <legend className="float-left w-full text-xl font-semibold">Documents</legend>
          <p className="clear-both mt-1 text-ink-soft">
            Add a scan or photo of each paper now, or later with the tracking code.
          </p>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {requiredPapers.map((kind) => (
              <li key={kind} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{DOCUMENT_LABEL[kind]}</p>
                  <p className="break-all text-sm text-ink-soft">{papers[kind] ?? "No file chosen"}</p>
                </div>
                <UploadButton
                  kind={kind}
                  label={papers[kind] ? "Replace" : "Choose file"}
                  onPick={(fileName) => setPapers((prev) => ({ ...prev, [kind]: fileName }))}
                />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-ink-soft">
            This is a demo: only the file name is saved. The file itself never leaves your device.
          </p>
        </fieldset>

        <div className="space-y-4">
          <FormError>{error}</FormError>
          <Button type="submit" size="lg">
            Send application
          </Button>
        </div>
      </div>

      {selected ? (
        <aside className="rounded-lg border border-line bg-canvas p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold">What you need for {selected.title}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-orange">
            {selected.requirements.map((req) => (
              <li key={req}>{req}</li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed">
            Bring the originals when the student comes to register. The office compares them with your files.
          </p>
        </aside>
      ) : null}
    </form>
  );
}

function ApplyContent() {
  const { ready } = useDemo();
  return ready ? <ApplyForm /> : <Loading>Opening the form…</Loading>;
}

export default function ApplyPage() {
  return (
    <PublicShell>
      <PageBand
        title="Apply"
        subtitle="One form for each student. When you send it, you get a tracking code to follow the decision."
      />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-10 md:pb-28 md:pt-14">
        <Suspense fallback={<Loading>Opening the form…</Loading>}>
          <ApplyContent />
        </Suspense>
      </div>
    </PublicShell>
  );
}
