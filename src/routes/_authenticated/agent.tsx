import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Stethoscope,
  Wallet,
  ClipboardList,
  Loader2,
  BadgeCheck,
  Clock3,
  NotebookPen,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell } from "@/components/PageShell";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SERVICES, serviceMeta, type ServiceCategory } from "@/lib/services";

export const Route = createFileRoute("/_authenticated/agent")({
  component: AgentDashboard,
});

interface Caregiver {
  id: string;
  full_name: string;
  category: ServiceCategory;
  qualifications: string | null;
  bio: string | null;
  experience_years: number;
  hourly_rate: number;
  service_areas: string | null;
  available: boolean;
  status: string;
  rating: number;
  total_reviews: number;
}

interface AgentBooking {
  id: string;
  service_category: ServiceCategory;
  schedule_type: string;
  start_date: string;
  hours: number;
  amount: number;
  status: string;
  notes: string | null;
  patients: { name: string; age: number | null; medical_needs: string | null } | null;
}

function AgentDashboard() {
  const { user, role, displayName } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (role && role !== "agent") navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
  }, [role, navigate]);

  const { data: cg, isLoading } = useQuery({
    queryKey: ["my-caregiver", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("caregivers")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data as Caregiver | null;
    },
  });

  const { data: bookings } = useQuery({
    queryKey: ["bookings", "agent", cg?.id],
    enabled: !!cg,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(
          "id, service_category, schedule_type, start_date, hours, amount, status, notes, patients(name, age, medical_needs)",
        )
        .eq("caregiver_id", cg!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as AgentBooking[];
    },
  });

  const [form, setForm] = useState({
    full_name: "",
    category: "nursing" as ServiceCategory,
    qualifications: "",
    bio: "",
    experience_years: "",
    hourly_rate: "",
    service_areas: "",
  });

  useEffect(() => {
    if (cg === null && user) {
      setForm((f) => ({ ...f, full_name: displayName }));
    }
  }, [cg, user, displayName]);

  const createProfile = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (form.full_name.trim().length < 2) throw new Error("Enter your name");
      if (!form.hourly_rate) throw new Error("Enter your hourly rate");
      const { error } = await supabase.from("caregivers").insert({
        user_id: user.id,
        full_name: form.full_name.trim(),
        category: form.category,
        qualifications: form.qualifications.trim() || null,
        bio: form.bio.trim() || null,
        experience_years: form.experience_years ? Number(form.experience_years) : 0,
        hourly_rate: Number(form.hourly_rate),
        service_areas: form.service_areas.trim() || null,
        status: "pending",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile submitted for verification!");
      queryClient.invalidateQueries({ queryKey: ["my-caregiver"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit"),
  });

  const toggleAvailable = useMutation({
    mutationFn: async (val: boolean) => {
      if (!cg) return;
      const { error } = await supabase.from("caregivers").update({ available: val }).eq("id", cg.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-caregiver"] }),
    onError: () => toast.error("Could not update availability"),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Booking updated");
      queryClient.invalidateQueries({ queryKey: ["bookings", "agent"] });
    },
    onError: () => toast.error("Could not update"),
  });

  const addNote = useMutation({
    mutationFn: async () => {
      if (!noteFor || !user) return;
      if (note.trim().length < 2) throw new Error("Enter a note");
      const { error } = await supabase
        .from("care_notes")
        .insert({ booking_id: noteFor, author_id: user.id, note: note.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Care note added");
      setNoteFor(null);
      setNote("");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not add note"),
  });

  if (isLoading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-10">
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </PageShell>
    );
  }

  // No profile yet -> onboarding form
  if (!cg) {
    return (
      <PageShell>
        <div className="mx-auto max-w-2xl px-4 py-10">
          <h1 className="font-display text-3xl font-semibold">Set up your caregiver profile</h1>
          <p className="mt-1 text-muted-foreground">
            Complete your profile to get verified and start receiving bookings.
          </p>
          <Card className="mt-6 border-border/60 p-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Display name</Label>
                <Input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Primary service</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm({ ...form, category: v as ServiceCategory })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICES.map((s) => (
                        <SelectItem key={s.slug} value={s.slug}>
                          {s.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Hourly rate (₹)</Label>
                  <Input
                    type="number"
                    value={form.hourly_rate}
                    onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Experience (years)</Label>
                  <Input
                    type="number"
                    value={form.experience_years}
                    onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Service areas</Label>
                  <Input
                    value={form.service_areas}
                    onChange={(e) => setForm({ ...form, service_areas: e.target.value })}
                    placeholder="e.g. South Delhi"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Qualifications</Label>
                <Input
                  value={form.qualifications}
                  onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                  placeholder="e.g. B.Sc Nursing, RN"
                />
              </div>
              <div className="space-y-1.5">
                <Label>About you</Label>
                <Textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  placeholder="Tell families about your experience and approach to care."
                />
              </div>
              <Button
                variant="hero"
                className="w-full"
                onClick={() => createProfile.mutate()}
                disabled={createProfile.isPending}
              >
                {createProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit for verification
              </Button>
            </div>
          </Card>
        </div>
      </PageShell>
    );
  }

  const requests = (bookings ?? []).filter((b) => b.status === "pending");
  const activeJobs = (bookings ?? []).filter((b) => ["accepted", "in_progress"].includes(b.status));
  const earnings = (bookings ?? [])
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + Number(b.amount), 0);

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Caregiver dashboard</p>
            <h1 className="font-display text-3xl font-semibold">{cg.full_name}</h1>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-2">
            <span className="text-sm font-medium">Available for work</span>
            <Switch
              checked={cg.available}
              onCheckedChange={(v) => toggleAvailable.mutate(v)}
            />
          </div>
        </div>

        {cg.status === "pending" && (
          <Alert className="mt-6 border-accent/40 bg-accent/10">
            <Clock3 className="h-4 w-4" />
            <AlertTitle>Verification pending</AlertTitle>
            <AlertDescription>
              Your profile is under review by our team. You'll appear in search and receive bookings
              once verified.
            </AlertDescription>
          </Alert>
        )}
        {cg.status === "verified" && (
          <Alert className="mt-6 border-primary/30 bg-primary/5">
            <BadgeCheck className="h-4 w-4" />
            <AlertTitle>You're verified</AlertTitle>
            <AlertDescription>
              Your profile is live. Keep your availability updated to receive more bookings.
            </AlertDescription>
          </Alert>
        )}
        {cg.status === "rejected" && (
          <Alert variant="destructive" className="mt-6">
            <AlertTitle>Profile not approved</AlertTitle>
            <AlertDescription>
              Please contact support to update your credentials for re-verification.
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <Card className="border-border/60 p-5">
            <ClipboardList className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">{requests.length}</div>
            <div className="text-sm text-muted-foreground">New requests</div>
          </Card>
          <Card className="border-border/60 p-5">
            <Stethoscope className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">{activeJobs.length}</div>
            <div className="text-sm text-muted-foreground">Active jobs</div>
          </Card>
          <Card className="border-border/60 p-5">
            <Wallet className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">₹{earnings}</div>
            <div className="text-sm text-muted-foreground">Total earnings</div>
          </Card>
          <Card className="border-border/60 p-5">
            <BadgeCheck className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">{cg.rating.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">{cg.total_reviews} reviews</div>
          </Card>
        </div>

        <h2 className="mt-8 font-display text-xl font-semibold">Service requests & jobs</h2>
        {!bookings || bookings.length === 0 ? (
          <Card className="mt-4 border-dashed border-border/60 py-14 text-center">
            <p className="font-display text-lg font-semibold">No bookings yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {cg.status === "verified"
                ? "New requests will appear here."
                : "You'll receive requests once your profile is verified."}
            </p>
          </Card>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((b) => (
              <Card key={b.id} className="border-border/60 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold">
                        {serviceMeta(b.service_category).title}
                      </h3>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Patient: {b.patients?.name ?? "—"}
                      {b.patients?.age ? ` (${b.patients.age} yrs)` : ""}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {new Date(b.start_date).toLocaleDateString()} · {b.hours}{" "}
                      {b.schedule_type === "hourly" ? "hrs" : "days"} · ₹{b.amount}
                    </p>
                    {b.patients?.medical_needs && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Needs:</span>{" "}
                        {b.patients.medical_needs}
                      </p>
                    )}
                    {b.notes && (
                      <p className="mt-1 text-sm italic text-muted-foreground">"{b.notes}"</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.status === "pending" && (
                      <>
                        <Button
                          variant="hero"
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: b.id, status: "accepted" })}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => updateStatus.mutate({ id: b.id, status: "rejected" })}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {b.status === "accepted" && (
                      <Button
                        variant="hero"
                        size="sm"
                        onClick={() => updateStatus.mutate({ id: b.id, status: "in_progress" })}
                      >
                        Start service
                      </Button>
                    )}
                    {b.status === "in_progress" && (
                      <Button
                        variant="hero"
                        size="sm"
                        onClick={() => updateStatus.mutate({ id: b.id, status: "completed" })}
                      >
                        Mark complete
                      </Button>
                    )}
                    {["accepted", "in_progress", "completed"].includes(b.status) && (
                      <Button variant="outline" size="sm" onClick={() => setNoteFor(b.id)}>
                        <NotebookPen className="h-4 w-4" /> Note
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!noteFor} onOpenChange={(o) => !o && setNoteFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add care note</DialogTitle>
          </DialogHeader>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder="Record vitals, observations, tasks completed…"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setNoteFor(null)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={() => addNote.mutate()} disabled={addNote.isPending}>
              {addNote.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
