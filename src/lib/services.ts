import { Link } from "@tanstack/react-router";

import nursingImg from "@/assets/service-nursing.jpg";
import attendantImg from "@/assets/service-attendant.jpg";
import physioImg from "@/assets/service-physio.jpg";
import postHospitalImg from "@/assets/service-posthospital.jpg";

export type ServiceCategory = "nursing" | "attendant" | "physiotherapy" | "post_hospital";

export interface ServiceMeta {
  slug: ServiceCategory;
  title: string;
  short: string;
  description: string;
  image: string;
  from: number;
}

export const SERVICES: ServiceMeta[] = [
  {
    slug: "nursing",
    title: "Nursing Care",
    short: "Skilled medical nursing at home",
    description:
      "Registered nurses for injections, wound care, vitals monitoring, medication management and post-operative recovery.",
    image: nursingImg,
    from: 450,
  },
  {
    slug: "attendant",
    title: "Elderly Attendant",
    short: "Daily living & companionship",
    description:
      "Trained attendants who assist with bathing, mobility, meals, hygiene and provide warm companionship throughout the day.",
    image: attendantImg,
    from: 250,
  },
  {
    slug: "physiotherapy",
    title: "Physiotherapy",
    short: "Rehabilitation & mobility",
    description:
      "Certified physiotherapists delivering guided exercises, mobility restoration and pain management in the comfort of home.",
    image: physioImg,
    from: 600,
  },
  {
    slug: "post_hospital",
    title: "Post-Hospital Care",
    short: "Recovery after discharge",
    description:
      "Structured recovery support after hospital discharge — medication schedules, monitoring and coordinated follow-up care.",
    image: postHospitalImg,
    from: 550,
  },
];

export function serviceMeta(slug: ServiceCategory): ServiceMeta {
  return SERVICES.find((s) => s.slug === slug) ?? SERVICES[0];
}

export const SCHEDULE_TYPES = [
  { value: "hourly", label: "Hourly" },
  { value: "daily", label: "Daily (12 hrs)" },
  { value: "long_term", label: "Long-term (24 hrs)" },
] as const;

export const BOOKING_STATUS: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-accent/20 text-accent-foreground" },
  accepted: { label: "Accepted", className: "bg-primary/15 text-primary" },
  rejected: { label: "Rejected", className: "bg-destructive/15 text-destructive" },
  in_progress: { label: "In Progress", className: "bg-chart-3/20 text-chart-3" },
  completed: { label: "Completed", className: "bg-chart-3/25 text-primary" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
};

export { Link };
