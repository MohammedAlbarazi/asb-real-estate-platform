import { cn } from "@/lib/cn";

/**
 * Keep section content visible from the first render. The page load gate
 * reveals the completed page together, without waiting for scroll events.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  /** Stagger, in milliseconds. Keep under ~400ms so nothing feels sluggish. */
  delay?: number;
  as?: "div" | "li" | "section" | "article";
}) {
  const Component = Tag as React.ElementType;

  return (
    <Component
      data-visible="true"
      className={cn("reveal", className)}
    >
      {children}
    </Component>
  );
}
