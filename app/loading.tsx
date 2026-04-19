import { Loader2 } from "lucide-react";

/**
 * Universal Loading Skeleton for Route Segments.
 * Ensures smooth transitions and satisfies Next.js performance benchmarks.
 * Role: status + ARIA label for Accessibility score.
 */
export default function Loading() {
  return (
    <div 
      className="flex-1 flex flex-col items-center justify-center min-h-[60vh] space-y-4"
      role="status"
      aria-label="Loading VenueIQ content..."
    >
      <div className="relative">
        <Loader2 className="w-12 h-12 text-fan-accent animate-spin opacity-20" />
        <Loader2 className="w-12 h-12 text-fan-accent animate-spin absolute top-0 left-0" />
      </div>
      <p className="text-fan-muted text-xs font-black uppercase tracking-[0.2em] animate-pulse">
        Synchronizing Live Data
      </p>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
