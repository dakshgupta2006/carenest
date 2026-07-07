import { Link } from "@tanstack/react-router";
import { MapPin, BadgeCheck, Briefcase } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Stars } from "@/components/Stars";
import { serviceMeta, type ServiceCategory } from "@/lib/services";

export interface CaregiverRow {
  id: string;
  full_name: string;
  photo_url: string | null;
  category: ServiceCategory;
  qualifications: string | null;
  bio: string | null;
  experience_years: number;
  hourly_rate: number;
  service_areas: string | null;
  available: boolean;
  rating: number;
  total_reviews: number;
}

export function CaregiverCard({ c }: { c: CaregiverRow }) {
  const meta = serviceMeta(c.category);
  return (
    <Card className="flex flex-col border-border/60 p-5 transition-all hover:-translate-y-1 hover:shadow-card">
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14 border border-border/60">
          {c.photo_url && <AvatarImage src={c.photo_url} alt={c.full_name} />}
          <AvatarFallback className="bg-gradient-hero text-primary-foreground font-semibold">
            {c.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-display text-lg font-semibold">{c.full_name}</h3>
            <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
          </div>
          <Badge variant="secondary" className="mt-1">
            {meta.title}
          </Badge>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm">
        <Stars value={c.rating} />
        <span className="font-medium">{c.rating.toFixed(1)}</span>
        <span className="text-muted-foreground">({c.total_reviews})</span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{c.bio}</p>

      <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Briefcase className="h-3.5 w-3.5" /> {c.experience_years} yrs experience
        </div>
        {c.service_areas && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" /> {c.service_areas}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4">
        <div>
          <span className="font-display text-xl font-semibold text-primary">₹{c.hourly_rate}</span>
          <span className="text-xs text-muted-foreground">/hr</span>
        </div>
        <Button variant="hero" size="sm" asChild>
          <Link to="/caregivers/$id" params={{ id: c.id }}>
            View profile
          </Link>
        </Button>
      </div>
    </Card>
  );
}
