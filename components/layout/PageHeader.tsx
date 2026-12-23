import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

/** Navy banner that opens every inner page, keeping the brand frame consistent. */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 text-white">
      <svg
        className="absolute inset-0 -z-10 h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1200 320"
      >
        <defs>
          <linearGradient id="ph-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0b1a41" />
            <stop offset="100%" stopColor="#1a3070" />
          </linearGradient>
          <pattern
            id="ph-lattice"
            width="30"
            height="30"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path
              d="M0 0H30M0 0V30"
              stroke="#e8c766"
              strokeOpacity="0.09"
              strokeWidth="1"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="1200" height="320" fill="url(#ph-bg)" />
        <rect width="1200" height="320" fill="url(#ph-lattice)" />
      </svg>

      <Container size="wide">
        <div className="py-16 sm:py-20">
          <Reveal className="max-w-2xl">
            {eyebrow ? (
              <p className="mb-3 text-sm font-semibold text-gold-300">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="rule-gold text-3xl font-bold sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">
                {subtitle}
              </p>
            ) : null}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
