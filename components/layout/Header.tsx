"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { hrefFor, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionaries/ar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Container } from "@/components/ui/Container";
import { LocaleSwitch } from "./LocaleSwitch";
import { LogoMark } from "./Logo";

type Props = {
  locale: Locale;
  brand: Dictionary["brand"];
  nav: Dictionary["nav"];
  actions: Dictionary["actions"];
};

export function Header({ locale, brand, nav, actions }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Close the mobile panel whenever navigation happens.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- pathname is external router state.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/", label: nav.home },
    { href: "/about", label: nav.about },
    { href: "/services", label: nav.services },
    { href: "/properties", label: nav.properties },
    // Projects is unlinked until real projects exist:
    // { href: "/projects", label: nav.projects },
    { href: "/contact", label: nav.contact },
  ];

  const isActive = (href: string) => {
    const full = hrefFor(locale, href);
    return href === "/" ? pathname === full : pathname.startsWith(full);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-navy-900 transition-shadow duration-300",
        scrolled && "shadow-[0_10px_30px_-18px_rgba(8,18,47,0.9)]",
      )}
    >
      {/* Hairline gold rule: ties the navy bar to the logo's finish. */}
      <div className="h-0.5 gold-gradient" />

      <Container size="wide">
        <div className="flex h-20 items-center gap-4">
          <Link
            href={hrefFor(locale, "/")}
            className="flex items-center gap-3"
            aria-label={brand.name}
          >
            <LogoMark className="h-12 w-14" />
            {/* Broken across two fixed lines rather than left to wrap: the
                name is long, and free wrapping inside the header's height
                clipped it. Mirrors how the logo stacks the same words. */}
            <span className="hidden leading-tight sm:block" dir="rtl">
              <span className="block whitespace-nowrap text-[13px] font-bold leading-snug text-white">
                {brand.nameLine1}
              </span>
              <span className="block whitespace-nowrap text-[13px] font-bold leading-snug text-gold-300">
                {brand.nameLine2}
              </span>
            </span>
          </Link>

          <nav className="ms-auto hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={hrefFor(locale, link.href)}
                className={cn(
                  "relative rounded-full px-3 py-2 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm",
                  isActive(link.href)
                    ? "text-white"
                    : "text-white/65 hover:text-white",
                )}
              >
                {link.label}
                {isActive(link.href) ? (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold-400 xl:inset-x-3.5" />
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="ms-auto hidden items-center gap-2.5 lg:ms-6 lg:flex">
            <LocaleSwitch locale={locale} />
            <Button href={hrefFor(locale, "/buy")} variant="onNavy">
              {actions.requestProperty}
            </Button>
            <Button href={hrefFor(locale, "/sell")} variant="gold">
              {actions.listProperty}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? nav.close : nav.menu}
            className="ms-auto inline-flex h-11 w-11 items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </Container>

      {open ? (
        <div className="border-t border-white/10 bg-navy-900 lg:hidden">
          <Container size="wide">
            <nav className="flex flex-col py-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={hrefFor(locale, link.href)}
                  className={cn(
                    "rounded-xl px-3 py-3 text-base font-medium transition-colors",
                    isActive(link.href)
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-wrap items-center gap-2.5 pb-5">
              <Button
                href={hrefFor(locale, "/sell")}
                variant="gold"
                className="flex-1"
              >
                {actions.listProperty}
              </Button>
              <Button
                href={hrefFor(locale, "/buy")}
                variant="onNavy"
                className="flex-1"
              >
                {actions.requestProperty}
              </Button>
              <LocaleSwitch locale={locale} className="h-11 px-4 text-sm" />
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
