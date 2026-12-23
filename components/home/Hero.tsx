import type { Dictionary } from "@/content/dictionaries/ar";
import { hrefFor, type Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ArrowForward, Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { LogoFull } from "@/components/layout/Logo";

/**
 * With no project photography available, the hero leans on the brand itself:
 * navy field, gold lattice, and the supplied lockup shown at a size where it
 * actually reads. Swap the right-hand panel for a photo when one exists.
 */
export function Hero({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 text-white">
      <svg
        className="absolute inset-0 -z-10 h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1200 700"
      >
        <defs>
          <linearGradient id="hero-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#08122f" />
            <stop offset="55%" stopColor="#0f2050" />
            <stop offset="100%" stopColor="#1d3576" />
          </linearGradient>
          <pattern
            id="hero-lattice"
            width="34"
            height="34"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path
              d="M0 0H34M0 0V34"
              stroke="#e8c766"
              strokeOpacity="0.1"
              strokeWidth="1"
              fill="none"
            />
          </pattern>
          <radialGradient id="hero-glow" cx="72%" cy="12%" r="55%">
            <stop offset="0%" stopColor="#c9a227" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#c9a227" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="700" fill="url(#hero-bg)" />
        <rect width="1200" height="700" fill="url(#hero-lattice)" />
        <rect width="1200" height="700" fill="url(#hero-glow)" />
      </svg>

      <Container size="wide">
        <div className="grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-300">
                <Icon name="shield" className="h-4 w-4" />
                {dict.home.hero.eyebrow}
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-7 text-4xl font-bold leading-[1.25] sm:text-5xl lg:text-[3.4rem]">
                {dict.home.hero.title}
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
                {dict.home.hero.subtitle}
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-10 flex flex-wrap gap-3">
                <Button href={hrefFor(locale, "/sell")} variant="gold" size="lg">
                  {dict.actions.listProperty}
                  <ArrowForward className="h-5 w-5" />
                </Button>
                <Button href={hrefFor(locale, "/buy")} variant="onNavy" size="lg">
                  {dict.actions.requestProperty}
                </Button>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={200}>
              <div className="relative mx-auto max-w-sm lg:max-w-none">
                <div className="absolute -inset-3 rounded-[1.75rem] bg-gold-500/10 blur-2xl" />
                <LogoFull className="relative aspect-[1379/1123] w-full ring-gold-500/25" />
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
