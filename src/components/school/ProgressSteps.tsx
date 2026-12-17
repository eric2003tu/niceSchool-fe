import { cn } from "@/lib/utils";
import { STATUS_LABEL, type Application, type ApplicationStatus } from "@/lib/demo/types";

const PATH: ApplicationStatus[] = ["submitted", "under_review", "interview", "admitted"];

/** Where an application stands, as a bar that fills from left to right. */
export function ProgressSteps({ application }: { application: Application }) {
  const { status } = application;
  const stopped = status === "waitlisted" || status === "rejected";
  const steps = stopped
    ? (["submitted", "under_review", status] as ApplicationStatus[])
    : PATH;
  const current = steps.indexOf(status);

  return (
    <ol className="flex gap-1.5">
      {steps.map((step, index) => {
        const reached = index <= current;
        const isCurrent = index === current;
        return (
          <li key={step} aria-current={isCurrent ? "step" : undefined} className="min-w-0 flex-1">
            <span
              aria-hidden="true"
              className={cn(
                "block h-1.5",
                !reached ? "bg-line" : step === "rejected" ? "bg-ink" : step === "waitlisted" ? "bg-pink" : "bg-orange"
              )}
            />
            <span
              className={cn(
                "mt-2 block pr-2 text-sm leading-tight",
                isCurrent ? "font-semibold" : "text-ink-soft"
              )}
            >
              {STATUS_LABEL[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
