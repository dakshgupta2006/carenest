import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ShieldCheck,
  Users,
  CalendarCheck,
  Wallet,
  Loader2,
  BadgeCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell } from "@/components/PageShell";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { serviceMeta } from "@/lib/services";
import { claimAdmin } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { role, refreshRole } = useAuth();
  const queryClient = useQueryClient();
  const runClaim = useServerFn(claimAdmin);

  const claim = useMutation({
    mutationFn: () => runClaim(),
    onSuccess: () => {
      toast.success("You are now the platform administrator");
      refreshRole();
      queryClient.invalidateQueries();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not claim admin"),
  });

  if (role && role !== "admin") {
    return (
      <PageShell>
        <div className="mx-auto max-w-lg px-4 py-24 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-hero text-primary-foreground">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold">Administrator access</h1>
          <p className="mt-2 text-muted-foreground">
            This area is for platform administrators. If no admin has been set up yet, you can claim
            the administrator role for this account.
          </p>
          <Button
            variant="hero"
            className="mt-6"
            onClick={() => claim.mutate()}
            disabled={claim.isPending}
          >
            {claim.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Claim admin role
          </Button>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <AdminContent />
    </PageShell>
  );
}

interface AdminBooking {
  id: string;
  service_category: "nursing" | "attendant" | "physiotherapy" | "post_hospital";
  start_date: string;
  amount: number;
  status: string;
  caregivers: { full_name: string } | null;
  patients: { name: string } | null;
}

function AdminContent() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("overview");

  const { data: caregivers, isLoading: cgLoading } = useQuery({
    queryKey: ["admin", "caregivers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("caregivers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: bookings } = useQuery({
    queryKey: ["admin", "bookings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, service_category, start_date, amount, status, caregivers(full_name), patients(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as AdminBooking[];
    },
  });

  const { data: complaints } = useQuery({
    queryKey: ["admin", "complaints"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const verify = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("caregivers").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Caregiver status updated");
      queryClient.invalidateQueries({ queryKey: ["admin", "caregivers"] });
    },
    onError: () => toast.error("Could not update"),
  });

  const resolveComplaint = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("complaints").update({ status: "resolved" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Complaint resolved");
      queryClient.invalidateQueries({ queryKey: ["admin", "complaints"] });
    },
    onError: () => toast.error("Could not update"),
  });

  const pending = (caregivers ?? []).filter((c) => c.status === "pending");
  const revenue = (bookings ?? [])
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + Number(b.amount), 0);
  const openComplaints = (complaints ?? []).filter((c) => c.status === "open");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-hero text-primary-foreground">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm text-muted-foreground">Platform administrator</p>
          <h1 className="font-display text-2xl font-semibold">Daksh Gupta</h1>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <Card className="border-border/60 p-5">
          <Users className="h-5 w-5 text-primary" />
          <div className="mt-3 font-display text-2xl font-semibold">{caregivers?.length ?? 0}</div>
          <div className="text-sm text-muted-foreground">Caregivers</div>
        </Card>
        <Card className="border-border/60 p-5">
          <CalendarCheck className="h-5 w-5 text-primary" />
          <div className="mt-3 font-display text-2xl font-semibold">{bookings?.length ?? 0}</div>
          <div className="text-sm text-muted-foreground">Total bookings</div>
        </Card>
        <Card className="border-border/60 p-5">
          <Wallet className="h-5 w-5 text-primary" />
          <div className="mt-3 font-display text-2xl font-semibold">₹{revenue}</div>
          <div className="text-sm text-muted-foreground">Completed revenue</div>
        </Card>
        <Card className="border-border/60 p-5">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <div className="mt-3 font-display text-2xl font-semibold">{pending.length}</div>
          <div className="text-sm text-muted-foreground">Pending verification</div>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-8">
        <TabsList>
          <TabsTrigger value="overview">Verification</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="complaints">
            Complaints{openComplaints.length > 0 && ` (${openComplaints.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-3">
          {cgLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : (
            (caregivers ?? []).map((c) => (
              <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-border/60 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold">{c.full_name}</h3>
                    <Badge variant="secondary">{serviceMeta(c.category).title}</Badge>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {c.qualifications} · {c.experience_years} yrs · ₹{c.hourly_rate}/hr
                    {c.service_areas ? ` · ${c.service_areas}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  {c.status !== "verified" && (
                    <Button variant="hero" size="sm" onClick={() => verify.mutate({ id: c.id, status: "verified" })}>
                      <BadgeCheck className="h-4 w-4" /> Verify
                    </Button>
                  )}
                  {c.status !== "rejected" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => verify.mutate({ id: c.id, status: "rejected" })}
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="bookings" className="mt-6 space-y-3">
          {!bookings || bookings.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">No bookings yet.</p>
          ) : (
            bookings.map((b) => (
              <Card key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-border/60 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold">{serviceMeta(b.service_category).title}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {b.caregivers?.full_name ?? "—"} → {b.patients?.name ?? "—"} ·{" "}
                    {new Date(b.start_date).toLocaleDateString()} · ₹{b.amount}
                  </p>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="complaints" className="mt-6 space-y-3">
          {!complaints || complaints.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">No complaints filed.</p>
          ) : (
            complaints.map((c) => (
              <Card key={c.id} className="flex flex-wrap items-start justify-between gap-3 border-border/60 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold">{c.subject}</h3>
                    <StatusBadge status={c.status === "resolved" ? "completed" : "pending"} />
                  </div>
                  <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{c.description}</p>
                </div>
                {c.status === "open" && (
                  <Button variant="outline" size="sm" onClick={() => resolveComplaint.mutate(c.id)}>
                    Mark resolved
                  </Button>
                )}
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
