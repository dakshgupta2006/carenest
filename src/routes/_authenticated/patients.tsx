import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, UserRound, Loader2, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/patients")({
  component: PatientsPage,
});

interface Patient {
  id: string;
  name: string;
  age: number | null;
  gender: string | null;
  medical_needs: string | null;
  address: string | null;
}

function PatientsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState({ name: "", age: "", gender: "", medical_needs: "", address: "" });

  const { data: patients, isLoading } = useQuery({
    queryKey: ["patients", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Patient[];
    },
  });

  function openNew() {
    setEditing(null);
    setForm({ name: "", age: "", gender: "", medical_needs: "", address: "" });
    setOpen(true);
  }

  function openEdit(p: Patient) {
    setEditing(p);
    setForm({
      name: p.name,
      age: p.age?.toString() ?? "",
      gender: p.gender ?? "",
      medical_needs: p.medical_needs ?? "",
      address: p.address ?? "",
    });
    setOpen(true);
  }

  const save = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (form.name.trim().length < 2) throw new Error("Please enter a name");
      const payload = {
        name: form.name.trim(),
        age: form.age ? Number(form.age) : null,
        gender: form.gender.trim() || null,
        medical_needs: form.medical_needs.trim() || null,
        address: form.address.trim() || null,
      };
      if (editing) {
        const { error } = await supabase.from("patients").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("patients").insert({ ...payload, owner_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editing ? "Patient updated" : "Patient added");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("patients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Patient removed");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: () => toast.error("Could not remove"),
  });

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold">Patient profiles</h1>
            <p className="mt-1 text-muted-foreground">
              Add the elderly loved ones you're arranging care for.
            </p>
          </div>
          <Button variant="hero" onClick={openNew}>
            <Plus className="h-4 w-4" /> Add patient
          </Button>
        </div>

        {isLoading ? (
          <div className="mt-8 space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : !patients || patients.length === 0 ? (
          <Card className="mt-8 border-dashed border-border/60 py-16 text-center">
            <UserRound className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-display text-lg font-semibold">No patients added yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a patient profile to start booking care.
            </p>
            <Button variant="hero" className="mt-4" onClick={openNew}>
              Add your first patient
            </Button>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {patients.map((p) => (
              <Card key={p.id} className="border-border/60 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {[p.age && `${p.age} yrs`, p.gender].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => remove.mutate(p.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {p.medical_needs && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Needs:</span> {p.medical_needs}
                  </p>
                )}
                {p.address && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Address:</span> {p.address}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit patient" : "Add patient"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Age</Label>
                <Input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Input
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  placeholder="Male / Female / Other"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Medical needs</Label>
              <Textarea
                value={form.medical_needs}
                onChange={(e) => setForm({ ...form, medical_needs: e.target.value })}
                rows={2}
                placeholder="Conditions, medications, mobility, etc."
              />
            </div>
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Save changes" : "Add patient"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
