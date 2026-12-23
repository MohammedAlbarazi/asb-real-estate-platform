import type { ProjectCategory } from "@/lib/options";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Stands in for project photography until real images arrive.
 *
 * Deliberately abstract rather than photo-like: a brand gradient, a fine
 * geometric lattice, and the category glyph. It reads as a designed panel
 * instead of a broken image. Set `image` on a project in content/projects.ts
 * to replace it with a real photo.
 */

const palettes: Array<[string, string]> = [
  ["#0f2050", "#274492"],
  ["#08122f", "#1b5b9e"],
  ["#16295f", "#2a6fc4"],
  ["#0a1638", "#1d3576"],
  ["#12275e", "#3d86dc"],
];

const categoryIcon: Record<ProjectCategory, IconName> = {
  LAND: "land",
  VILLA: "villa",
  BUILDING: "building",
  COMMERCIAL: "commercial",
  DEVELOPMENT: "development",
};

/** Stable per-project index so a card always looks the same between renders. */
function hashIndex(seed: string, buckets: number): number {
  let total = 0;
  for (let i = 0; i < seed.length; i += 1) {
    total = (total * 31 + seed.charCodeAt(i)) % 100000;
  }
  return total % buckets;
}

export function ProjectPlaceholder({
  seed,
  category,
  className,
}: {
  seed: string;
  category: ProjectCategory;
  className?: string;
}) {
  const [from, to] = palettes[hashIndex(seed, palettes.length)];
  const patternId = `lattice-${seed}`;
  const glowId = `glow-${seed}`;

  return (
    <div className={cn("relative isolate overflow-hidden", className)}>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${seed}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>

          {/* Fine diamond lattice — a nod to mashrabiya without imitating it. */}
          <pattern
            id={patternId}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path
              d="M0 0H28M0 0V28"
              stroke="#e8c766"
              strokeOpacity="0.16"
              strokeWidth="1"
              fill="none"
            />
          </pattern>

          <radialGradient id={glowId} cx="78%" cy="18%" r="62%">
            <stop offset="0%" stopColor="#e8c766" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#e8c766" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="400" height="300" fill={`url(#bg-${seed})`} />
        <rect width="400" height="300" fill={`url(#${patternId})`} />
        <rect width="400" height="300" fill={`url(#${glowId})`} />

        {/* Horizon line: keeps the panel from reading as flat wallpaper. */}
        <path
          d="M0 232h400"
          stroke="#ffffff"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
        <path
          d="M0 244h400"
          stroke="#ffffff"
          strokeOpacity="0.06"
          strokeWidth="1"
        />
      </svg>

      <Icon
        name={categoryIcon[category]}
        strokeWidth={1}
        className="absolute bottom-4 end-4 h-20 w-20 text-white/15"
      />
    </div>
  );
}
