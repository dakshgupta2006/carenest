import { Link } from "@tanstack/react-router";
import { HeartHandshake } from "lucide-react";

import { SERVICES } from "@/lib/services";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-gradient-soft">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-hero text-primary-foreground">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold">CareNest</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            Compassionate, verified home healthcare for the elderly — booked in minutes, tracked in
            real time.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold">Services</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link to="/services" className="hover:text-foreground">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold">Company</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/about" className="hover:text-foreground">
                About us
              </Link>
            </li>
            <li>
              <Link to="/caregivers" className="hover:text-foreground">
                Find caregivers
              </Link>
            </li>
            <li>
              <Link to="/auth" search={{ mode: "signup" }} className="hover:text-foreground">
                Become a caregiver
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold">Trust & safety</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>Background-verified caregivers</li>
            <li>Transparent, upfront pricing</li>
            <li>Real-time service tracking</li>
            <li>Dedicated dispute support</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} CareNest. Caring for those who cared for us.</p>
          <p>Made with warmth for families everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
