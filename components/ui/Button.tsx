import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "gold" | "navy" | "outline" | "onNavy" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold " +
  "transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 " +
  "active:translate-y-px";

const variants: Record<Variant, string> = {
  gold:
    "gold-gradient text-navy-950 shadow-[0_10px_24px_-12px_rgba(201,162,39,0.9)] " +
    "hover:brightness-105 hover:shadow-[0_14px_30px_-12px_rgba(201,162,39,1)]",
  navy: "bg-navy-900 text-white hover:bg-navy-800",
  outline:
    "border border-navy-900/20 bg-white text-navy-900 hover:border-navy-900/40 hover:bg-tint",
  onNavy:
    "border border-white/25 text-white hover:border-white/60 hover:bg-white/10",
  ghost: "text-navy-900 hover:bg-tint",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

export function Button({
  href,
  variant = "gold",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & { href: string } & Omit<
    React.ComponentProps<typeof Link>,
    "href" | "className" | "children"
  >) {
  return (
    <Link
      href={href}
      className={cn(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function ButtonAction({
  variant = "gold",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
    </button>
  );
}

/** External links (tel:, wa.me, mailto:) — Link is for in-app routes only. */
export function ButtonLink({
  href,
  variant = "gold",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      className={cn(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
    </a>
  );
}
