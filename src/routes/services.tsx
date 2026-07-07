import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SERVICES } from "@/lib/services";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Care Services — Nursing, Attendants & Physiotherapy | CareNest" },
      {
        name: "description",
        content:
          "Explore CareNest's home healthcare services: skilled nursing, elderly attendants, physiotherapy and post-hospital recovery care with transparent pricing.",
      },
      { property: "og:title", content: "Care Services | CareNest" },
      {
        property: "og:description",
        content: "Nursing, attendants, physiotherapy and post-hospital care — booked in minutes.",
      },
    ],
  }),
  component: ServicesPage,
});

const INCLUDES: Record<string, string[]> = {
  nursing: ["Injections & IV care", "Wound dressing", "Vitals monitoring", "Medication management"],
  attendant: ["Bathing & hygiene", "Mobility support", "Meal assistance", "Companionship"],
  physiotherapy: ["Guided exercises", "Mobility restoration", "Pain management", "Recovery plans"],
  post_hospital: ["Discharge follow-up", "Medication schedules", "Vitals tracking", "Care coordination"],
};

function ServicesPage() {
  return (
    <PageShell>
      <section className="bg-gradient-soft">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Home healthcare, tailored to your family
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Every service is delivered by verified, trained professionals — with clear pricing and
            no surprises.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-16 px-4 py-16">
        {SERVICES.map((s, i) => (
          <div
            key={s.slug}
            className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[&>div:first-child]:order-2" : ""}`}
          >
            <div className="overflow-hidden rounded-3xl border border-border/60 shadow-card">
              <img
                src={s.image}
                alt={s.title}
                width={800}
                height={600}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                from ₹{s.from}/hr
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold">{s.title}</h2>
              <p className="mt-3 text-muted-foreground">{s.description}</p>
              <ul className="mt-5 grid grid-cols-2 gap-2">
                {INCLUDES[s.slug].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-primary">
                      <Check className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Button variant="hero" className="mt-6" asChild>
                <Link to="/caregivers" search={{ category: s.slug }}>
                  Find {s.title.toLowerCase()} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-8">
        <Card className="border-border/60 bg-gradient-hero p-10 text-center text-primary-foreground shadow-glow">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">
            Not sure which service you need?
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-primary-foreground/85">
            Browse our verified caregivers and filter by service, rating and price to find the right
            match.
          </p>
          <Button variant="warm" size="lg" className="mt-6" asChild>
            <Link to="/caregivers">Browse all caregivers</Link>
          </Button>
        </Card>
      </section>
    </PageShell>
  );
}
