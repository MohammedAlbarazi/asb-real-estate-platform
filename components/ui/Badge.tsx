import { cn } from "@/lib/cn";

type Tone = "gold" | "navy" | "sea" | "neutral" | "onNavy";

const tones: Record<Tone, string> = {
  gold: "bg-gold-100 text-gold-600",
  navy: "bg-navy-900/8 text-navy-900",
  sea: "bg-sea-100 text-sea-700",
  neutral: "bg-line/60 text-muted",
  onNavy: "bg-white/10 text-white ring-1 ring-inset ring-white/20",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
