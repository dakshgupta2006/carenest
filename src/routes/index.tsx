import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  CalendarClock,
  MapPin,
  Activity,
  Search,
  CalendarCheck,
  HeartPulse,
  ArrowRight,
  Quote,
} from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SERVICES } from "@/lib/services";
import heroImg from "@/assets/hero-care.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

const STATS = [
  { value: "1,200+", label: "Families served" },
  { value: "350+", label: "Verified caregivers" },
  { value: "4.9/5", label: "Average rating" },
  { value: "24/7", label: "Care availability" },
];

const STEPS = [
  {
    icon: Search,
    title: "Browse & compare",
    text: "Explore verified caregivers by service, qualifications, ratings and hourly rates.",
  },
  {
    icon: CalendarCheck,
    title: "Book in minutes",
    text: "Choose hourly, daily or long-term care and schedule around your family's needs.",
  },
  {
    icon: HeartPulse,
    title: "Track & relax",
    text: "Follow every visit with real-time status updates and care notes from your caregiver.",
  },
];

const WHY = [
  {
    icon: ShieldCheck,
    title: "Verified & trained",
    text: "Every caregiver is background-checked and credential-verified before onboarding.",
  },
  {
    icon: CalendarClock,
    title: "Flexible scheduling",
    text: "Book by the hour, day or for long-term recovery — change plans anytime.",
  },
  {
    icon: MapPin,
    title: "Care that comes home",
    text: "Compassionate, professional care delivered in the comfort of your own home.",
  },
  {
    icon: Activity,
    title: "Transparent pricing",
    text: "See upfront rates with no hidden fees — you approve every booking before it starts.",
  },
];

function Index() {
  return (
    <PageShell>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified home healthcare
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
              Warm, trusted care for the people who raised us
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              CareNest connects your family with verified nurses, attendants and physiotherapists —
              booked in minutes and tracked in real time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="hero" size="xl" asChild>
                <Link to="/caregivers">
                  Find a caregiver <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/services">Explore services</Link>
              </Button>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <div className="font-display text-2xl font-semibold text-primary">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-hero opacity-10 blur-2xl" />
            <img
              src={heroImg}
              alt="A caring nurse holding hands with a smiling elderly woman at home"
              width={1600}
              height={1200}
              className="relative rounded-[1.75rem] border border-border/60 object-cover shadow-glow"
            />
            <Card className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border-border/60 bg-card/95 p-4 shadow-card backdrop-blur">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-warm text-accent-foreground">
                <HeartPulse className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-semibold">Nurse arriving in 20 min</div>
                <div className="text-xs text-muted-foreground">Live tracking enabled</div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Care for every need
          </h2>
          <p className="mt-3 text-muted-foreground">
            From skilled nursing to daily companionship, choose the support that fits your loved one.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <Card
              key={s.slug}
              className="group overflow-hidden border-border/60 pt-0 transition-all hover:-translate-y-1 hover:shadow-card"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={s.image}
                  alt={s.title}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="px-5 pb-5">
                <h3 className="font-display text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.short}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary">
                    from ₹{s.from}
                    <span className="text-xs font-normal text-muted-foreground">/hr</span>
                  </span>
                  <Link
                    to="/caregivers"
                    search={{ category: s.slug }}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:gap-2"
                  >
                    Book <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-gradient-soft py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              How CareNest works
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Getting dependable care for your family takes three simple steps.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-hero text-primary-foreground shadow-soft">
                  <step.icon className="h-6 w-6" />
                </span>
                <div className="mt-4 font-display text-xs font-semibold uppercase tracking-widest text-accent">
                  Step {i + 1}
                </div>
                <h3 className="mt-1 font-display text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <Card key={w.title} className="border-border/60 p-6 transition-all hover:shadow-soft">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <w.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{w.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="mx-auto max-w-4xl px-4 pb-4">
        <Card className="relative overflow-hidden border-border/60 bg-gradient-hero p-10 text-center text-primary-foreground shadow-glow">
          <Quote className="mx-auto h-8 w-8 opacity-70" />
          <p className="mt-4 font-display text-2xl font-medium leading-relaxed">
            “Finding a trustworthy nurse for my father used to mean weeks of phone calls. With
            CareNest I booked verified care the same evening — and I could follow every visit.”
          </p>
          <div className="mt-6 text-sm opacity-90">Ananya R. — daughter & caregiver</div>
        </Card>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-border/60 bg-card p-10 text-center shadow-soft md:flex-row md:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold md:text-3xl">
              Ready to give your family the care they deserve?
            </h2>
            <p className="mt-2 text-muted-foreground">
              Join CareNest today — as a family seeking care, or as a caregiver ready to help.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="hero" size="lg" asChild>
              <Link to="/auth" search={{ mode: "signup" }}>
                Get started
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/caregivers">Browse caregivers</Link>
            </Button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
