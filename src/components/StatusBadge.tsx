import { BOOKING_STATUS } from "@/lib/services";

export function StatusBadge({ status }: { status: string }) {
  const s = BOOKING_STATUS[status] ?? { label: status, className: "bg-muted text-muted-foreground" };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.className}`}>
      {s.label}
    </span>
  );
}
