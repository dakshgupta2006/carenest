import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Target, Eye, Heart, Users, Building2 } from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About CareNest — Reimagining Elderly Home Care" },
      {
        name: "description",
        content:
          "CareNest digitizes elderly nursing and healthcare assistance — connecting families with verified caregivers through transparent, reliable and compassionate home care.",
      },
      { property: "og:title", content: "About CareNest" },
      {
        property: "og:description",
        content: "Our mission to make trusted, transparent elderly home care accessible to every family.",
      },
    ],
  }),
  component: AboutPage,
});

const OBJECTIVES = [
  "Digitize elderly nursing and healthcare assistance services",
  "Connect families with verified and trained caregivers",
  "Enable easy booking and scheduling of care services",
  "Improve quality, safety and reliability of elderly care",
];

const VALUES = [
  { icon: ShieldCheck, title: "Trust first", text: "Rigorous verification for every caregiver on the platform." },
  { icon: Heart, title: "Compassion", text: "Care delivered with the warmth every elder deserves." },
  { icon: Eye, title: "Transparency", text: "Clear pricing, availability and real-time tracking." },
  { icon: Users, title: "Accessibility", text: "Quality home care within reach of every family." },
];

function AboutPage() {
  return (
    <PageShell>
      <section className="bg-gradient-soft">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
            <Building2 className="h-3.5 w-3.5" /> Our story
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Reimagining care for those who cared for us
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            Traditional elder care means endless phone calls, unverified referrals and hidden costs.
            CareNest replaces that with a transparent, digital platform that connects families with
            trusted caregivers — quickly and reliably.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-border/60 p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-hero text-primary-foreground">
              <Target className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold">Our mission</h2>
            <p className="mt-2 text-muted-foreground">
              To make dependable, compassionate elderly home healthcare accessible to every family
              through technology, transparency and verified expertise.
            </p>
            <ul className="mt-5 space-y-2">
              {OBJECTIVES.map((o) => (
                <li key={o} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {o}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="border-border/60 p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-warm text-accent-foreground">
              <Eye className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold">Our vision</h2>
            <p className="mt-2 text-muted-foreground">
              A future where every elderly individual receives consistent, high-quality care at home
              — supported by real-time tracking, long-term planning and a network that scales across
              regions.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="font-display text-2xl font-semibold text-primary">1.2k+</div>
                <div className="text-xs text-muted-foreground">Families</div>
              </div>
              <div>
                <div className="font-display text-2xl font-semibold text-primary">350+</div>
                <div className="text-xs text-muted-foreground">Caregivers</div>
              </div>
              <div>
                <div className="font-display text-2xl font-semibold text-primary">15+</div>
                <div className="text-xs text-muted-foreground">Cities</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="mb-8 text-center font-display text-3xl font-semibold">What we stand for</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <Card key={v.title} className="border-border/60 p-6 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <v.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-8">
        <Card className="flex flex-col items-center justify-between gap-4 border-border/60 p-8 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold">Join the CareNest community</h2>
            <p className="mt-1 text-muted-foreground">
              Whether you need care or provide it, there's a place for you here.
            </p>
          </div>
          <Button variant="hero" size="lg" asChild>
            <Link to="/auth" search={{ mode: "signup" }}>
              Get started
            </Link>
          </Button>
        </Card>
      </section>
    </PageShell>
  );
}
