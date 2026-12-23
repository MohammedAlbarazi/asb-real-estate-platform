import type { Dictionary } from "@/content/dictionaries/ar";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Icon, type IconName } from "@/components/ui/Icon";

/** Positional — pairs with الخصوصية / التفكير الإبداعي / النزاهة in the dictionary. */
const icons: IconName[] = ["shield", "spark", "scale"];

export function WhyUs({ dict }: { dict: Dictionary }) {
  return (
    <Section tone="navy" size="wide">
      <SectionHeading
        eyebrow={dict.home.whyUs.eyebrow}
        title={dict.home.whyUs.title}
        tone="light"
      />

      <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {dict.home.whyUs.items.map((item, index) => (
          <Reveal
            as="li"
            key={item.title}
            delay={index * 80}
            className="flex gap-5"
          >
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-300">
              <Icon name={icons[index] ?? "spark"} className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                {item.body}
              </p>
            </div>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
