import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CalendarHeart,
  Users,
  Clock,
  Plus,
  Star,
  MessageSquareWarning,
  Loader2,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell } from "@/components/PageShell";
import { StatusBadge } from "@/components/StatusBadge";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { serviceMeta } from "@/lib/services";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: FamilyDashboard,
});

interface BookingRow {
  id: string;
  service_category: "nursing" | "attendant" | "physiotherapy" | "post_hospital";
  schedule_type: string;
  start_date: string;
  hours: number;
  amount: number;
  status: string;
  notes: string | null;
  caregiver_id: string;
  caregivers: { full_name: string } | null;
  patients: { name: string } | null;
  reviews: { id: string }[];
}

function FamilyDashboard() {
  const { user, role, displayName } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [reviewFor, setReviewFor] = useState<BookingRow | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (role && role !== "user") {
      navigate({ to: role === "admin" ? "/admin" : "/agent" });
    }
  }, [role, navigate]);

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["bookings", "family", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(
          "id, service_category, schedule_type, start_date, hours, amount, status, notes, caregiver_id, caregivers(full_name), patients(name), reviews(id)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as BookingRow[];
    },
  });

  const cancel = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase.from("bookings").update({ status: "cancelled" }).eq("id", bookingId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Booking cancelled");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: () => toast.error("Could not cancel booking"),
  });

  const submitReview = useMutation({
    mutationFn: async () => {
      if (!reviewFor || !user) return;
      const { error } = await supabase.from("reviews").insert({
        booking_id: reviewFor.id,
        user_id: user.id,
        caregiver_id: reviewFor.caregiver_id,
        rating,
        comment: comment.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Thank you for your review!");
      setReviewFor(null);
      setComment("");
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit review"),
  });

  const submitComplaint = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (subject.trim().length < 3) throw new Error("Please enter a subject");
      const { error } = await supabase.from("complaints").insert({
        user_id: user.id,
        subject: subject.trim(),
        description: description.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Complaint submitted. Our team will review it.");
      setComplaintOpen(false);
      setSubject("");
      setDescription("");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit"),
  });

  const active = (bookings ?? []).filter((b) => ["pending", "accepted", "in_progress"].includes(b.status));
  const totalSpent = (bookings ?? [])
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + Number(b.amount), 0);

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Welcome back,</p>
            <h1 className="font-display text-3xl font-semibold">{displayName}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setComplaintOpen(true)}>
              <MessageSquareWarning className="h-4 w-4" /> Raise a concern
            </Button>
            <Button variant="hero" asChild>
              <Link to="/caregivers">
                <Search className="h-4 w-4" /> Book care
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card className="border-border/60 p-5">
            <CalendarHeart className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">{active.length}</div>
            <div className="text-sm text-muted-foreground">Active bookings</div>
          </Card>
          <Card className="border-border/60 p-5">
            <Clock className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">{bookings?.length ?? 0}</div>
            <div className="text-sm text-muted-foreground">Total bookings</div>
          </Card>
          <Card className="border-border/60 p-5">
            <Users className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-2xl font-semibold">₹{totalSpent}</div>
            <div className="text-sm text-muted-foreground">Total spent on care</div>
          </Card>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Your bookings</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/patients">
              <Plus className="h-4 w-4" /> Manage patients
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : !bookings || bookings.length === 0 ? (
          <Card className="mt-4 border-dashed border-border/60 py-16 text-center">
            <p className="font-display text-lg font-semibold">No bookings yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Find a verified caregiver to get started.
            </p>
            <Button variant="hero" className="mt-4" asChild>
              <Link to="/caregivers">Browse caregivers</Link>
            </Button>
          </Card>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((b) => (
              <Card key={b.id} className="border-border/60 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold">
                        {b.caregivers?.full_name ?? "Caregiver"}
                      </h3>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {serviceMeta(b.service_category).title} · for {b.patients?.name ?? "patient"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {new Date(b.start_date).toLocaleDateString()} · {b.hours}{" "}
                      {b.schedule_type === "hourly" ? "hrs" : "days"} · ₹{b.amount}
                    </p>
                    {b.notes && <p className="mt-2 text-sm italic text-muted-foreground">"{b.notes}"</p>}
                  </div>
                  <div className="flex gap-2">
                    {b.status === "pending" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => cancel.mutate(b.id)}
                      >
                        Cancel
                      </Button>
                    )}
                    {b.status === "completed" && b.reviews.length === 0 && (
                      <Button variant="warm" size="sm" onClick={() => setReviewFor(b)}>
                        <Star className="h-4 w-4" /> Review
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Review dialog */}
      <Dialog open={!!reviewFor} onOpenChange={(o) => !o && setReviewFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review {reviewFor?.caregivers?.full_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Rating</Label>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)}>
                    <Star
                      className={`h-8 w-8 ${n <= rating ? "fill-accent text-accent" : "fill-muted text-muted"}`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Comment (optional)</Label>
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setReviewFor(null)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={() => submitReview.mutate()} disabled={submitReview.isPending}>
              {submitReview.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Submit review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complaint dialog */}
      <Dialog open={complaintOpen} onOpenChange={setComplaintOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise a concern</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief summary" />
            </div>
            <div className="space-y-1.5">
              <Label>Details</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe the issue…"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setComplaintOpen(false)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={() => submitComplaint.mutate()} disabled={submitComplaint.isPending}>
              {submitComplaint.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
