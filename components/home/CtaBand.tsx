import type { Dictionary } from "@/content/dictionaries/ar";
import { hrefFor, type Locale } from "@/lib/i18n";
import { Container } from "@/components/ui/Container";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowForward, Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { whatsappLink } from "@/content/site";

export function CtaBand({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <Container size="wide">
        <Reveal className="relative isolate overflow-hidden rounded-[1.5rem] bg-navy-900 px-7 py-14 text-white sm:px-14">
          <svg
            className="absolute inset-0 -z-10 h-full w-full"
            aria-hidden="true"
            preserveAspectRatio="xMidYMid slice"
            viewBox="0 0 1000 400"
          >
            <defs>
              <pattern
                id="cta-lattice"
                width="30"
                height="30"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <path
                  d="M0 0H30M0 0V30"
                  stroke="#e8c766"
                  strokeOpacity="0.12"
                  strokeWidth="1"
                  fill="none"
                />
              </pattern>
              <radialGradient id="cta-glow" cx="15%" cy="90%" r="60%">
                <stop offset="0%" stopColor="#c9a227" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#c9a227" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1000" height="400" fill="#0f2050" />
            <rect width="1000" height="400" fill="url(#cta-lattice)" />
            <rect width="1000" height="400" fill="url(#cta-glow)" />
          </svg>

          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold sm:text-3xl">
                {dict.home.cta.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/70">
                {dict.home.cta.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button href={hrefFor(locale, "/sell")} variant="gold" size="lg">
                {dict.actions.listProperty}
                <ArrowForward className="h-5 w-5" />
              </Button>
              <ButtonLink
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                variant="onNavy"
                size="lg"
              >
                <Icon name="whatsapp" className="h-5 w-5" />
                {dict.actions.whatsapp}
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
