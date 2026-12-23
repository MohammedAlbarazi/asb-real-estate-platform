"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { adminDict } from "@/content/dictionaries/admin";

const links = [
  { href: "/admin", label: adminDict.nav.dashboard, exact: true },
  { href: "/admin/inquiries", label: adminDict.nav.inquiries, exact: false },
  { href: "/admin/submissions", label: adminDict.nav.submissions, exact: false },
  { href: "/admin/properties", label: adminDict.nav.properties, exact: false },
];

export function AdminNav({ owner = false }: { owner?: boolean }) {
  const pathname = usePathname();
  const visibleLinks = owner ? [...links, { href: "/admin/team", label: "الفريق والنشاط", exact: false }] : links;

  return (
    <nav className="flex gap-1 overflow-x-auto">
      {visibleLinks.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
              active
                ? "bg-white/12 text-white"
                : "text-white/60 hover:bg-white/8 hover:text-white",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
