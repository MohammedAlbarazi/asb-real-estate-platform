import Link from "next/link";
import { getDb } from "@/lib/db";
import { adminDict } from "@/content/dictionaries/admin";
import { ar } from "@/content/dictionaries/ar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Icon } from "@/components/ui/Icon";
import type { RecordStatus } from "@/lib/options";

export const dynamic = "force-dynamic";

function formatDate(value: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(value.getDate())}/${pad(value.getMonth() + 1)}/${value.getFullYear()}`;
}

export default async function AdminDashboardPage() {
  const db = await getDb();
  const [
    newInquiries,
    newSubmissions,
    totalInquiries,
    totalSubmissions,
    latestInquiries,
    latestSubmissions,
  ] = await Promise.all([
    db.buyerInquiry.count({ where: { status: "NEW" } }),
    db.sellerSubmission.count({ where: { status: "NEW" } }),
    db.buyerInquiry.count(),
    db.sellerSubmission.count(),
    db.buyerInquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.sellerSubmission.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const cards = [
    {
      label: adminDict.dashboard.newInquiries,
      value: newInquiries,
      accent: true,
      href: "/admin/inquiries",
    },
    {
      label: adminDict.dashboard.newSubmissions,
      value: newSubmissions,
      accent: true,
      href: "/admin/submissions",
    },
    {
      label: adminDict.dashboard.totalInquiries,
      value: totalInquiries,
      accent: false,
      href: "/admin/inquiries",
    },
    {
      label: adminDict.dashboard.totalSubmissions,
      value: totalSubmissions,
      accent: false,
      href: "/admin/submissions",
    },
  ];

  const columns = [
    {
      title: adminDict.nav.inquiries,
      href: "/admin/inquiries",
      rows: latestInquiries.map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        meta: ar.options.propertyType[
          row.propertyType as keyof typeof ar.options.propertyType
        ] ?? row.propertyType,
        status: row.status as RecordStatus,
        date: formatDate(row.createdAt),
      })),
    },
    {
      title: adminDict.nav.submissions,
      href: "/admin/submissions",
      rows: latestSubmissions.map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        meta: ar.options.propertyType[
          row.propertyType as keyof typeof ar.options.propertyType
        ] ?? row.propertyType,
        status: row.status as RecordStatus,
        date: formatDate(row.createdAt),
      })),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">
        {adminDict.dashboard.title}
      </h1>
      <p className="mt-2 text-sm text-muted">{adminDict.dashboard.subtitle}</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label}>
            <Link
              href={card.href}
              className="block rounded-card border border-line bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <p className="text-xs font-semibold text-muted">{card.label}</p>
              <p
                className={
                  card.accent
                    ? "gold-text mt-3 text-4xl font-bold"
                    : "mt-3 text-4xl font-bold text-navy-900"
                }
                dir="ltr"
              >
                {card.value}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {columns.map((column) => (
          <section
            key={column.title}
            className="rounded-card border border-line bg-white shadow-soft"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="font-bold text-navy-900">{column.title}</h2>
              <Link
                href={column.href}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sea-700 hover:text-sea-600"
              >
                {ar.actions.viewAll}
                <Icon name="arrow" className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
            </div>

            {column.rows.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-muted">
                {adminDict.dashboard.noneYet}
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {column.rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center gap-3 px-6 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {row.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
                        <span dir="ltr">{row.phone}</span>
                        <span>{row.meta}</span>
                      </p>
                    </div>
                    <span className="text-xs text-muted">{row.date}</span>
                    <StatusBadge status={row.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
