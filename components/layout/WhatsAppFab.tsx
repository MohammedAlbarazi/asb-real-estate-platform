import { site, whatsappLink } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import type { Locale } from "@/lib/i18n";

const prefill: Record<Locale, string> = {
  ar: "السلام عليكم، أرغب بالاستفسار عن خدماتكم العقارية.",
  en: "Hello, I'd like to ask about your real estate services.",
};

/** Opens WhatsApp on the company's primary line, with the message prefilled. */
export function WhatsAppFab({ locale, label }: { locale: Locale; label: string }) {
  return (
    <a
      href={whatsappLink(prefill[locale])}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} — ${site.whatsapp.display}`}
      className="group fixed bottom-5 end-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-10px_rgba(37,211,102,0.8)] transition-transform duration-200 hover:scale-105 focus-visible:scale-105 sm:h-15 sm:w-15"
    >
      <Icon name="whatsapp" className="h-7 w-7" strokeWidth={1.8} />
      <span className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/40 opacity-0 transition-opacity group-hover:opacity-100" />
    </a>
  );
}
