import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search, SlidersHorizontal } from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { CaregiverCard, type CaregiverRow } from "@/components/CaregiverCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { SERVICES, type ServiceCategory } from "@/lib/services";

const searchSchema = z.object({
  category: z.enum(["nursing", "attendant", "physiotherapy", "post_hospital"]).optional(),
});

export const Route = createFileRoute("/caregivers/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Find Verified Caregivers Near You | CareNest" },
      {
        name: "description",
        content:
          "Browse verified nurses, attendants and physiotherapists. Compare qualifications, ratings and hourly rates, then book trusted home care for your elderly loved ones.",
      },
      { property: "og:title", content: "Find Verified Caregivers | CareNest" },
      {
        property: "og:description",
        content: "Compare verified caregivers by service, rating and price — then book in minutes.",
      },
    ],
  }),
  component: CaregiversPage,
});

function CaregiversPage() {
  const initial = Route.useSearch();
  const [category, setCategory] = useState<ServiceCategory | "all">(initial.category ?? "all");
  const [sort, setSort] = useState<"rating" | "price_low" | "price_high" | "experience">("rating");
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["caregivers", category, sort],
    queryFn: async () => {
      let query = supabase.from("caregivers").select("*").eq("status", "verified");
      if (category !== "all") query = query.eq("category", category);
      if (sort === "rating") query = query.order("rating", { ascending: false });
      if (sort === "price_low") query = query.order("hourly_rate", { ascending: true });
      if (sort === "price_high") query = query.order("hourly_rate", { ascending: false });
      if (sort === "experience") query = query.order("experience_years", { ascending: false });
      const { data, error } = await query;
      if (error) throw error;
      return data as CaregiverRow[];
    },
  });

  const filtered = (data ?? []).filter(
    (c) =>
      !q ||
      c.full_name.toLowerCase().includes(q.toLowerCase()) ||
      (c.service_areas ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <PageShell>
      <section className="bg-gradient-soft">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h1 className="font-display text-4xl font-semibold tracking-tight">Find your caregiver</h1>
          <p className="mt-2 text-muted-foreground">
            {isLoading ? "Loading caregivers…" : `${filtered.length} verified caregivers available`}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or area…"
                className="pl-9"
              />
            </div>
            <Select value={category} onValueChange={(v) => setCategory(v as ServiceCategory | "all")}>
              <SelectTrigger className="w-full sm:w-52">
                <SlidersHorizontal className="h-4 w-4" />
                <SelectValue placeholder="Service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All services</SelectItem>
                {SERVICES.map((s) => (
                  <SelectItem key={s.slug} value={s.slug}>
                    {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Top rated</SelectItem>
                <SelectItem value="price_low">Price: low to high</SelectItem>
                <SelectItem value="price_high">Price: high to low</SelectItem>
                <SelectItem value="experience">Most experienced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/60 py-20 text-center">
            <p className="font-display text-xl font-semibold">No caregivers found</p>
            <p className="mt-2 text-muted-foreground">Try adjusting your filters or search.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setCategory("all");
                setQ("");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <CaregiverCard key={c.id} c={c} />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
