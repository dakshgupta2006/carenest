import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  BadgeCheck,
  Briefcase,
  GraduationCap,
  CalendarPlus,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell } from "@/components/PageShell";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { serviceMeta } from "@/lib/services";
import { SCHEDULE_TYPES } from "@/lib/services";
import type { CaregiverRow } from "@/components/CaregiverCard";

export const Route = createFileRoute("/caregivers/$id")({
  component: CaregiverDetail,
});

function computeAmount(rate: number, schedule: string, units: number) {
  if (schedule === "daily") return rate * 12 * units;
  if (schedule === "long_term") return rate * 24 * units;
  return rate * units;
}

function CaregiverDetail() {
  const { id } = Route.useParams();
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [patientId, setPatientId] = useState<string>("");
  const [schedule, setSchedule] = useState("hourly");
  const [startDate, setStartDate] = useState("");
  const [units, setUnits] = useState(4);
  const [notes, setNotes] = useState("");

  const { data: c, isLoading } = useQuery({
    queryKey: ["caregiver", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("caregivers").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as CaregiverRow | null;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("id, rating, comment, created_at")
        .eq("caregiver_id", id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  const { data: patients } = useQuery({
    queryKey: ["patients", user?.id],
    enabled: !!user && role === "user",
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("id, name")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const booking = useMutation({
    mutationFn: async () => {
      if (!user || !c) throw new Error("Missing data");
      if (!patientId) throw new Error("Please select a patient");
      if (!startDate) throw new Error("Please choose a start date");
      const amount = computeAmount(c.hourly_rate, schedule, units);
      const { error } = await supabase.from("bookings").insert({
        user_id: user.id,
        patient_id: patientId,
        caregiver_id: c.id,
        service_category: c.category,
        schedule_type: schedule,
        start_date: startDate,
        hours: units,
        notes: notes.trim() || null,
        amount,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Booking requested! Track it in your dashboard.");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setOpen(false);
      navigate({ to: "/dashboard" });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Booking failed"),
  });

  if (isLoading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12">
          <Skeleton className="h-80 rounded-3xl" />
        </div>
      </PageShell>
    );
  }

  if (!c) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="font-display text-3xl font-semibold">Caregiver not found</h1>
          <Button variant="outline" className="mt-6" asChild>
            <Link to="/caregivers">Back to caregivers</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const meta = serviceMeta(c.category);
  const amount = computeAmount(c.hourly_rate, schedule, units);
  const unitLabel = schedule === "hourly" ? "hours" : "days";

  function openBooking() {
    if (!user) {
      toast.info("Please sign in to book care");
      navigate({ to: "/auth", search: { mode: "signin" } });
      return;
    }
    if (role !== "user") {
      toast.info("Only family accounts can book care");
      return;
    }
    setOpen(true);
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link
          to="/caregivers"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All caregivers
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card className="border-border/60 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar className="h-20 w-20 border border-border/60">
                  {c.photo_url && <AvatarImage src={c.photo_url} alt={c.full_name} />}
                  <AvatarFallback className="bg-gradient-hero text-2xl font-semibold text-primary-foreground">
                    {c.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-2xl font-semibold">{c.full_name}</h1>
                    <BadgeCheck className="h-5 w-5 text-primary" />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <Badge variant="secondary">{meta.title}</Badge>
                    <span className="flex items-center gap-1 text-sm">
                      <Stars value={c.rating} />
                      <span className="font-medium">{c.rating.toFixed(1)}</span>
                      <span className="text-muted-foreground">({c.total_reviews} reviews)</span>
                    </span>
                    {c.available && (
                      <Badge className="bg-chart-3/20 text-primary hover:bg-chart-3/20">
                        Available
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-muted-foreground">{c.bio}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-secondary/50 p-4">
                  <Briefcase className="h-4 w-4 text-primary" />
                  <div className="mt-2 font-display text-lg font-semibold">{c.experience_years} yrs</div>
                  <div className="text-xs text-muted-foreground">Experience</div>
                </div>
                <div className="rounded-xl bg-secondary/50 p-4">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <div className="mt-2 text-sm font-semibold">{c.qualifications}</div>
                  <div className="text-xs text-muted-foreground">Qualifications</div>
                </div>
                <div className="rounded-xl bg-secondary/50 p-4">
                  <MapPin className="h-4 w-4 text-primary" />
                  <div className="mt-2 text-sm font-semibold">{c.service_areas}</div>
                  <div className="text-xs text-muted-foreground">Service areas</div>
                </div>
              </div>
            </Card>

            <Card className="mt-6 border-border/60 p-6">
              <h2 className="font-display text-xl font-semibold">Reviews</h2>
              {!reviews || reviews.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  No reviews yet. Be the first to share your experience after a booking.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-border/60 pb-4 last:border-0">
                      <Stars value={r.rating} />
                      {r.comment && <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div>
            <Card className="sticky top-20 border-border/60 p-6">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-3xl font-semibold text-primary">
                  ₹{c.hourly_rate}
                </span>
                <span className="text-muted-foreground">/hour</span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Background verified
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Flexible scheduling
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Real-time tracking
                </li>
              </ul>
              <Button variant="hero" size="lg" className="mt-6 w-full" onClick={openBooking}>
                <CalendarPlus className="h-4 w-4" /> Book this caregiver
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                You won't be charged until the caregiver accepts.
              </p>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book {c.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Patient</Label>
              {patients && patients.length > 0 ? (
                <Select value={patientId} onValueChange={setPatientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="rounded-lg border border-dashed border-border/60 p-3 text-sm text-muted-foreground">
                  You need a patient profile first.{" "}
                  <Link to="/patients" className="font-semibold text-primary hover:underline">
                    Add a patient
                  </Link>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Schedule</Label>
                <Select value={schedule} onValueChange={setSchedule}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SCHEDULE_TYPES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Start date</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Number of {unitLabel}</Label>
              <Input
                type="number"
                min={1}
                value={units}
                onChange={(e) => setUnits(Math.max(1, Number(e.target.value)))}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Care notes (optional)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any specific needs or instructions…"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-secondary/50 p-4">
              <span className="text-sm text-muted-foreground">Estimated total</span>
              <span className="font-display text-xl font-semibold text-primary">₹{amount}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="hero"
              onClick={() => booking.mutate()}
              disabled={booking.isPending || !patients || patients.length === 0}
            >
              {booking.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
