"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { formatDate } from "@/lib/demo/dates";
import type { DocumentSlot } from "@/lib/demo/records";
import { useDemo } from "@/lib/demo/store";
import { DOCUMENT_LABEL, type DocumentKind } from "@/lib/demo/types";
import { cn } from "@/lib/utils";
import { Button, DocumentBadge } from "./ui";

/** A file picker that looks like the other buttons. */
export function UploadButton({
  kind,
  label = "Upload",
  onPick,
}: {
  kind: DocumentKind;
  label?: string;
  onPick: (fileName: string) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-line-strong bg-white px-3 py-1.5 text-sm font-semibold transition-colors hover:border-ink hover:bg-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pink-bright">
      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
      <span className="sr-only">{DOCUMENT_LABEL[kind]}</span>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file.name);
          e.target.value = "";
        }}
      />
    </label>
  );
}

/**
 * The papers a family must hand in. Families upload and replace them.
 * The office can also upload on their behalf, and decides if each one is valid.
 */
export function SubmittedDocuments({
  ownerId,
  slots,
  isOffice = false,
}: {
  ownerId: string;
  slots: DocumentSlot[];
  isOffice?: boolean;
}) {
  const { addDocument, setDocumentStatus } = useDemo();
  const [message, setMessage] = useState("");

  return (
    <div>
      <ul className="divide-y divide-line border-t border-line">
        {slots.map(({ kind, status, document }) => (
          <li key={kind} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{DOCUMENT_LABEL[kind]}</span>
                <DocumentBadge status={status} />
              </p>
              <p className="break-all text-sm text-ink-soft">
                {document ? `${document.fileName}, ${formatDate(document.uploadedAt)}` : "Not handed in yet"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {isOffice && document && status !== "verified" ? (
                <Button
                  size="sm"
                  onClick={() => {
                    setDocumentStatus(document.id, "verified");
                    setMessage(`${DOCUMENT_LABEL[kind]} verified.`);
                  }}
                >
                  Verify
                </Button>
              ) : null}
              {isOffice && document && status !== "returned" ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setDocumentStatus(document.id, "returned");
                    setMessage(`The family will be asked for a new ${DOCUMENT_LABEL[kind].toLowerCase()}.`);
                  }}
                >
                  Ask for new copy
                </Button>
              ) : null}
              {!document || (!isOffice && status !== "verified") ? (
                <UploadButton
                  kind={kind}
                  label={document ? "Replace" : "Upload"}
                  onPick={(fileName) => {
                    addDocument(ownerId, kind, fileName);
                    setMessage(`${DOCUMENT_LABEL[kind]} added. The office will check it.`);
                  }}
                />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <p role="status" className={cn("text-sm font-medium", message && "mt-3")}>
        {message}
      </p>
    </div>
  );
}
