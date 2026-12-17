"use client";

import { PublicShell } from "@/components/school/SiteHeader";
import { ButtonLink, CallBadge, Empty, PageBand, TextLink } from "@/components/school/ui";
import { formatDate } from "@/lib/demo/dates";
import { useDemo } from "@/lib/demo/store";

export default function AdmissionsPage() {
  const { state } = useDemo();
  const open = state.calls.filter((c) => c.status === "open");
  const closed = state.calls.filter((c) => c.status === "closed");

  return (
    <PublicShell>
      <PageBand
        title="Admissions"
        subtitle="New students enter in Senior 1 or Senior 4. Check the requirements for each open intake, then apply online."
      />
      <div className="mx-auto max-w-6xl px-5 py-12 md:py-20">
        {open.length === 0 ? (
          <Empty title="No intake is open" body="The admissions office will publish the next intake here." />
        ) : (
          <div className="space-y-14">
            {open.map((call) => (
              <article key={call.id} className="border-t-2 border-ink pt-6">
                <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:gap-14">
                  <div>
                    <h2 className="heading text-3xl">{call.title}</h2>
                    <p className="mt-3 max-w-prose text-lg leading-relaxed text-ink-soft">{call.description}</p>
                    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                      {[
                        ["Opened", formatDate(call.opensAt)],
                        ["Closes", formatDate(call.closesAt)],
                        ["Places", String(call.capacity)],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-sm text-ink-soft">{label}</dt>
                          <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <ButtonLink href={`/apply?call=${call.id}`} size="lg" className="mt-8">
                      Apply for this intake
                    </ButtonLink>
                  </div>
                  <div>
                    <h3 className="font-semibold">Requirements</h3>
                    <ul className="mt-3 border-t border-line">
                      {call.requirements.map((req) => (
                        <li key={req} className="border-b border-line py-3">
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-14 text-lg">
          Already applied? <TextLink href="/track">Track your application</TextLink>
        </p>

        {closed.length > 0 ? (
          <section className="mt-16">
            <h2 className="heading text-2xl">Past intakes</h2>
            <ul className="mt-4 border-t border-line">
              {closed.map((call) => (
                <li
                  key={call.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"
                >
                  <div>
                    <p className="font-semibold">{call.title}</p>
                    <p className="text-ink-soft">
                      {formatDate(call.opensAt)} to {formatDate(call.closesAt)}
                    </p>
                  </div>
                  <CallBadge status={call.status} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </PublicShell>
  );
}
