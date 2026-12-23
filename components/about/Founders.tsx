import Image from "next/image";
import { founders } from "@/content/founders";
import type { Locale } from "@/lib/i18n";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Opens the About page. Forced to RTL so the photographs keep the order the
 * company reads them in, in both locales. Captions come from
 * content/founders.ts; the fixed min-height keeps both cards level when one
 * caption wraps to a second line and the other does not.
 */
export function Founders({ locale }: { locale: Locale }) {
  if (!founders.length) return null;
  return (
    <div dir="rtl" className="grid gap-6 sm:gap-8 md:grid-cols-2">
      {founders.map((photo, index) => (
        <Reveal key={photo.id} delay={index * 90}>
          <figure className="h-full overflow-hidden rounded-card border border-line bg-white shadow-soft">
            <Image
              src={photo.src}
              alt={photo.alt[locale]}
              width={photo.width}
              height={photo.height}
              priority={index === 0}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="aspect-3/2 w-full object-cover object-center"
            />

            <figcaption className="flex min-h-[4.5rem] items-center justify-center border-t border-line px-6 py-5 text-center text-sm font-semibold leading-relaxed text-navy-900 sm:text-base">
              {photo.caption[locale]}
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}
