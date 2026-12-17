import Link from "next/link";
import {
  CalendarClock,
  Check,
  CircleAlert,
  Hourglass,
  Lock,
  PencilLine,
  RotateCcw,
  Search,
  Send,
  X,
  type LucideIcon,
} from "lucide-react";
import type {
  ButtonHTMLAttributes,
  ComponentProps,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";
import {
  CALL_STATUS_LABEL,
  DOCUMENT_STATUS_LABEL,
  STATUS_LABEL,
  type ApplicationStatus,
  type CallStatus,
  type DocumentStatus,
} from "@/lib/demo/types";

/* ---------- Brand ---------- */

/** School crest: a shield in the scarf colours. */
export function Crest({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 36" className={cn("h-9 w-8 shrink-0", className)} aria-hidden="true">
      <path d="M2 2h12v31.2C6.8 30 2 25.2 2 18Z" className="fill-orange-bright" />
      <path d="M18 33.2V2h12v16c0 7.2-4.8 12-12 15.2Z" className="fill-pink-bright" />
      <path d="M14 2h4v31.2L16 34l-2-.8Z" className="fill-white" />
    </svg>
  );
}

/* ---------- Surfaces ---------- */

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0 rounded-lg border border-line bg-white p-5 md:p-6", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-semibold">{children}</h2>
      {action}
    </div>
  );
}

/** Headline numbers for a dashboard, on one dark strip. */
export function StatStrip({
  items,
}: {
  items: { label: string; value: string | number; href?: string }[];
}) {
  const body = (value: string | number, label: string) => (
    <>
      <span className="heading block text-4xl tabular-nums">{value}</span>
      <span className="mt-1.5 block text-white/80">{label}</span>
    </>
  );
  return (
    <ul className="grid overflow-hidden rounded-lg bg-ink text-white sm:grid-cols-3">
      {items.map((item) => (
        <li
          key={item.label}
          className="border-t border-white/15 first:border-t-0 sm:border-l sm:border-t-0 sm:first:border-l-0"
        >
          {item.href ? (
            <Link
              href={item.href}
              className="block h-full px-6 py-5 transition-colors hover:bg-ink-raised focus-visible:-outline-offset-4"
            >
              {body(item.value, item.label)}
            </Link>
          ) : (
            <div className="px-6 py-5">{body(item.value, item.label)}</div>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Buttons ---------- */

type ButtonVariant = "primary" | "secondary" | "onDark" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary: "border-orange bg-orange text-white hover:border-orange-deep hover:bg-orange-deep",
  secondary: "border-line-strong bg-white text-ink hover:border-ink hover:bg-canvas",
  onDark: "border-white/45 bg-transparent text-white hover:border-white hover:bg-white/10",
  ghost: "border-transparent bg-transparent text-ink underline decoration-ink/30 hover:decoration-ink",
  danger: "border-ink bg-ink text-white hover:bg-ink-raised",
};

const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-base",
};

function buttonClass(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border font-semibold underline-offset-4 transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-45",
    BUTTON_SIZE[size],
    BUTTON_VARIANT[variant],
    className
  );
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "font-semibold text-pink underline decoration-pink/40 underline-offset-4 hover:decoration-pink",
        className
      )}
      {...props}
    />
  );
}

type Option<T extends string> = { value: T; label: string };

/** Switches between sections of one page. */
export function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-6 border-b border-line", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "-mb-px border-b-[3px] pb-2.5 pt-1 font-semibold transition-colors",
              active ? "border-orange" : "border-transparent text-ink-soft hover:border-line-strong hover:text-ink"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** A small set of choices for one value. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex divide-x divide-line-strong rounded-md border border-line-strong bg-white", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "px-3.5 py-2 text-sm font-medium transition-colors first:rounded-l-[5px] last:rounded-r-[5px]",
              active ? "bg-ink text-white" : "hover:bg-canvas"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Form controls ---------- */

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block text-sm", className)}>
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-ink-soft">{hint}</span> : null}
    </label>
  );
}

const fieldClass =
  "w-full min-w-0 rounded-md border border-line-strong bg-white px-3 py-2.5 text-base text-ink transition-colors placeholder:text-ink-soft/80 hover:border-ink focus:border-ink focus:outline-2 focus:outline-offset-0 focus:outline-pink-bright aria-invalid:border-pink aria-invalid:bg-pink-tint";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(fieldClass, "select-chevron pr-9", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, "min-h-28 leading-relaxed", className)} {...props} />;
}

export function FormError({ children }: { children?: ReactNode }) {
  return (
    <div role="alert">
      {children ? (
        <p className="flex items-center gap-2.5 rounded-md border border-pink bg-pink-tint px-4 py-3 text-sm font-medium">
          <CircleAlert className="h-4 w-4 shrink-0 text-pink" aria-hidden="true" />
          {children}
        </p>
      ) : null}
    </div>
  );
}

/** Confirmation after something was saved. Stays mounted so it is announced. */
export function Notice({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div role="status" className={children ? className : undefined}>
      {children ? (
        <p className="inline-flex items-center gap-2 rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-white">
          <Check className="h-4 w-4 shrink-0 text-orange-bright" aria-hidden="true" />
          {children}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Status ---------- */

// Colour alone never carries a status: each one has its own icon and words.
// Solid orange is kept for buttons, so a finished status is dark with an orange tick.
const DONE = "border-ink bg-ink text-white [&>svg]:text-orange-bright";
const REFUSED = "border-pink bg-white text-pink";

const STATUS_STYLE: Record<ApplicationStatus, { icon: LucideIcon; className: string }> = {
  submitted: { icon: Send, className: "border-line-strong bg-white" },
  under_review: { icon: Search, className: "border-pink-tint bg-pink-tint text-[#7d1d40]" },
  interview: { icon: CalendarClock, className: "border-orange-tint bg-orange-tint text-[#7a3500]" },
  admitted: { icon: Check, className: DONE },
  waitlisted: { icon: Hourglass, className: "border-line bg-line" },
  rejected: { icon: X, className: REFUSED },
};

const CALL_STYLE: Record<CallStatus, { icon: LucideIcon; className: string }> = {
  draft: { icon: PencilLine, className: "border-line-strong bg-white" },
  open: { icon: Check, className: DONE },
  closed: { icon: Lock, className: "border-line bg-line" },
};

const DOCUMENT_STYLE: Record<DocumentStatus | "missing", { icon: LucideIcon; className: string }> = {
  missing: { icon: CircleAlert, className: "border-line-strong bg-white" },
  received: { icon: Search, className: "border-pink-tint bg-pink-tint text-[#7d1d40]" },
  verified: { icon: Check, className: DONE },
  returned: { icon: RotateCcw, className: REFUSED },
};

function Badge({ icon: Icon, className, children }: { icon: LucideIcon; className: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-semibold",
        className
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <Badge {...STATUS_STYLE[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function CallBadge({ status }: { status: CallStatus }) {
  return <Badge {...CALL_STYLE[status]}>{CALL_STATUS_LABEL[status]}</Badge>;
}

export function DocumentBadge({ status }: { status: DocumentStatus | "missing" }) {
  return <Badge {...DOCUMENT_STYLE[status]}>{DOCUMENT_STATUS_LABEL[status]}</Badge>;
}

/* ---------- Small pieces ---------- */

/** One labelled amount on a track. The number is always written out. */
export function Bar({
  label,
  value,
  max,
  suffix = "",
}: {
  label: string;
  value: number;
  max: number;
  suffix?: string;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[8.5rem_1fr_2.75rem] items-center gap-3 text-sm">
      <span className="truncate">{label}</span>
      <span className="h-2 bg-canvas">
        {pct > 0 ? (
          <span className="block h-full rounded-r-[3px] bg-orange" style={{ width: `${pct}%` }} />
        ) : null}
      </span>
      <span className="text-right font-semibold tabular-nums">
        {value}
        {suffix}
      </span>
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-white px-6 py-12 md:px-10">
      <p className="heading text-2xl">{title}</p>
      <p className="mt-2 max-w-md text-ink-soft">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <p className="py-16 text-ink-soft" role="status">
      {children}
    </p>
  );
}

/** Heading for dashboard pages. */
export function PageTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="heading text-3xl">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-2xl text-ink-soft">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Dark band that opens every public page except the home page. */
export function PageBand({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 md:pb-16 md:pt-14">
        <h1 className="heading text-4xl md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/80">{subtitle}</p>
      </div>
      <div className="scarf" aria-hidden="true" />
    </section>
  );
}
