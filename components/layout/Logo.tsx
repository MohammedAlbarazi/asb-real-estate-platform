import { cn } from "@/lib/cn";
import { site } from "@/content/site";

/**
 * The supplied logo is a raster lockup on a solid navy background: the gold ASB
 * mark sits above the Arabic wordmark. At header size the baked-in Arabic is
 * far too small to read, so we crop to the mark alone (via background-position,
 * which takes percentages of the image) and set the company name in the site's
 * own typeface beside it. Rounded with a hairline ring so it reads as a
 * deliberate tile rather than a mismatched rectangle.
 */
/** Size must come from the caller — no default, so nothing competes with it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="ASB"
      className={cn(
        "block shrink-0 rounded-lg bg-navy-900 ring-1 ring-white/10",
        className,
      )}
      // Framing knobs: backgroundSize zooms, backgroundPosition pans. At 250%
      // the visible window is ~40% of the image's width and ~42% of its height,
      // which is the gold mark plus a little navy around it. Nudge the second
      // percentage down to pan up, up to pan down.
      style={{
        backgroundImage: `url(${site.logo})`,
        backgroundSize: "250% auto",
        backgroundPosition: "50% 12%",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}

/** The full supplied lockup, uncropped — used where there is room for it. */
export function LogoFull({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="ASB"
      className={cn("block rounded-xl bg-navy-900 ring-1 ring-white/10", className)}
      style={{
        backgroundImage: `url(${site.logo})`,
        backgroundSize: "contain",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}
