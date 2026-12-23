import { cn } from "@/lib/cn";
import { ar } from "@/content/dictionaries/ar";
import type { RecordStatus } from "@/lib/options";

const tones: Record<RecordStatus, string> = {
  NEW: "bg-gold-100 text-gold-600 ring-gold-500/30",
  IN_REVIEW: "bg-sea-100 text-sea-700 ring-sea-600/25",
  CONTACTED: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
  CLOSED: "bg-line/70 text-muted ring-navy-900/10",
};

export function StatusBadge({
  status,
  className,
}: {
  status: RecordStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        tones[status],
        className,
      )}
    >
      {ar.options.status[status]}
    </span>
  );
}
