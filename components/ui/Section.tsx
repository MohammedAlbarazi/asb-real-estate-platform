import { cn } from "@/lib/cn";
import { Container } from "./Container";
import { Reveal } from "./Reveal";

export function Section({
  children,
  className,
  tone = "white",
  id,
  size = "default",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "white" | "tint" | "navy";
  id?: string;
  size?: "default" | "narrow" | "wide";
}) {
  return (
    <section
      id={id}
      className={cn(
        "py-16 sm:py-24",
        tone === "tint" && "bg-tint",
        tone === "navy" && "bg-navy-900 text-white",
        className,
      )}
    >
      <Container size={size}>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "start",
  tone = "dark",
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "start" | "center";
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "mb-3 text-sm font-semibold tracking-wide",
            tone === "dark" ? "text-gold-600" : "text-gold-300",
          )}
        >
          {eyebrow}
        </p>
      ) : null}

      <h2
        className={cn(
          "rule-gold text-3xl font-bold sm:text-4xl",
          tone === "dark" ? "text-navy-900" : "text-white",
          align === "center" && "[&::after]:mx-auto",
        )}
      >
        {title}
      </h2>

      {subtitle ? (
        <p
          className={cn(
            "mt-5 text-base leading-relaxed sm:text-lg",
            tone === "dark" ? "text-muted" : "text-white/70",
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}
