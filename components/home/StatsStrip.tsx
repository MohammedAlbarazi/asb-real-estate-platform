import type { Locale } from "@/lib/i18n";
import { stats } from "@/content/stats";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

/** Columns follow however many figures content/stats.ts actually holds. */
const columns: Record<number, string> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
};

export function StatsStrip({ locale }: { locale: Locale }) {
  if (stats.length === 0) return null;

  return (
    <section className="border-b border-line bg-white">
      <Container size="wide">
        <dl
          className={`grid divide-y divide-line sm:divide-x sm:divide-y-0 sm:rtl:divide-x-reverse ${
            columns[stats.length] ?? "sm:grid-cols-3"
          }`}
        >
          {stats.map((stat, index) => (
            <Reveal
              key={stat.id}
              delay={index * 90}
              className="px-2 py-10 text-center sm:px-8"
            >
              <dt className="sr-only">{stat.label[locale]}</dt>
              <dd>
                <span
                  className="gold-text block text-4xl font-bold sm:text-5xl"
                  dir="ltr"
                >
                  {stat.value}
                </span>
                <span className="mt-2 block text-sm font-medium text-muted">
                  {stat.label[locale]}
                </span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}
