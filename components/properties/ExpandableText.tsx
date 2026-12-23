"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Text that occupies the same fixed height on every card no matter how much
 * was typed, and opens to its full length only when clicked. Keeping the
 * collapsed height constant is what stops one long description from making a
 * card taller than its neighbours.
 */
export function ExpandableText({
  text,
  lines = 2,
  className,
  label,
}: {
  text: string;
  /** Collapsed height, in lines. */
  lines?: 2 | 3;
  className?: string;
  /** Accessible name for the toggle. */
  label: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setOpen((value) => !value)}
      aria-expanded={open}
      aria-label={label}
      className={cn(
        "block w-full cursor-pointer text-start transition-colors",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40",
        className,
      )}
    >
      <span
        className={cn(
          "block",
          !open && (lines === 3 ? "line-clamp-3" : "line-clamp-2"),
        )}
      >
        {text}
      </span>
    </button>
  );
}
