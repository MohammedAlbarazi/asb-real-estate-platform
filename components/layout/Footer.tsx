import Link from "next/link";
import { hrefFor, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionaries/ar";
import { site, whatsappLink } from "@/content/site";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { LogoMark } from "./Logo";

export function Footer({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const year = new Date().getFullYear();

  const links = [
    { href: "/about", label: dict.nav.about },
    { href: "/services", label: dict.nav.services },
    // Projects is unlinked until real projects exist:
    // { href: "/projects", label: dict.nav.projects },
    { href: "/buy", label: dict.nav.buy },
    { href: "/sell", label: dict.nav.sell },
    { href: "/contact", label: dict.nav.contact },
  ];

  return (
    <footer className="mt-auto bg-navy-900 text-white">
      <div className="h-0.5 gold-gradient" />

      <Container size="wide">
        <div className="grid gap-12 py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <LogoMark className="h-12 w-14" />
              <span className="text-sm font-bold leading-tight">
                {dict.brand.short}
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
              {dict.footer.about}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-white">
              {dict.footer.linksTitle}
            </h3>
            <ul className="mt-5 space-y-3">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={hrefFor(locale, link.href)}
                    className="text-sm text-white/60 transition-colors hover:text-gold-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-bold text-white">
              {dict.footer.contactTitle}
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-white/60">
              <li>
                <a
                  href={`tel:+${site.phone.e164}`}
                  className="flex items-center gap-3 transition-colors hover:text-gold-300"
                >
                  <Icon name="phone" className="h-5 w-5 text-gold-400" />
                  <span dir="ltr">{site.phone.display}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:+${site.phoneSecondary.e164}`}
                  className="flex items-center gap-3 transition-colors hover:text-gold-300"
                >
                  {/* Spacer keeps the second number aligned under the first. */}
                  <span className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span dir="ltr">{site.phoneSecondary.display}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 transition-colors hover:text-gold-300"
                >
                  <Icon name="whatsapp" className="h-5 w-5 text-gold-400" />
                  <span dir="ltr">{site.whatsapp.display}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 transition-colors hover:text-gold-300"
                >
                  <Icon name="mail" className="h-5 w-5 text-gold-400" />
                  <span dir="ltr">{site.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={site.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition-colors hover:text-gold-300"
                >
                  <Icon name="pin" className="h-5 w-5 shrink-0 text-gold-400" />
                  <span>
                    {site.address[locale]}
                    <span className="mt-0.5 block text-xs text-gold-300/80">
                      {dict.footer.viewOnMap}
                    </span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Icon name="clock" className="h-5 w-5 shrink-0 text-gold-400" />
                <span>{site.hours[locale]}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-6 text-xs text-white/40">
          <p>
            © {year} {dict.brand.name} — {dict.footer.rights}
          </p>
        </div>
      </Container>
    </footer>
  );
}
