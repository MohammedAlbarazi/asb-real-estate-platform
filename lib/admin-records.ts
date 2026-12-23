import { ar } from "@/content/dictionaries/ar";
import { adminDict } from "@/content/dictionaries/admin";
import { formatBytes } from "./storage";
import type { RecordView } from "@/components/admin/types";
import type {
  BudgetRange,
  City,
  ContactPreference,
  DeedType,
  PropertyAge,
  PropertyType,
  RecordStatus,
  SubmitterRole,
} from "./options";

const options = ar.options;
const t = adminDict.table;

/**
 * Fixed format rather than Intl: `ar-SA` defaults to the Hijri calendar and
 * Arabic-Indic digits, which differ between Node and the browser and would
 * produce a hydration mismatch.
 */
function formatDate(value: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(value.getDate())}/${pad(value.getMonth() + 1)}/${value.getFullYear()} — ${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

/** Looks up a label, falling back to the raw stored key if it's unrecognised. */
function label<T extends string>(
  source: Record<string, string>,
  key: T | null | undefined,
): string {
  if (!key) return t.none;
  return source[key] ?? key;
}

export type BuyerInquiryRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  propertyType: string;
  deedType: string;
  city: string;
  district: string | null;
  budgetRange: string;
  areaSqm: number | null;
  contactPref: string;
  notes: string | null;
  status: string;
  createdAt: Date;
};

export type SellerSubmissionRow = {
  id: string;
  name: string;
  phone: string;
  propertyType: string;
  // Everything below is optional on the form, so it can be null here.
  submitterRole: string | null;
  deedType: string | null;
  city: string | null;
  district: string | null;
  areaSqm: number | null;
  propertyAge: string | null;
  askingPrice: number | null;
  negotiable: boolean;
  description: string | null;
  status: string;
  createdAt: Date;
  files: Array<{ id: string; originalName: string; sizeBytes: number }>;
};

export function toInquiryView(row: BuyerInquiryRow): RecordView {
  return {
    id: row.id,
    kind: "inquiry",
    name: row.name,
    phone: row.phone,
    status: row.status as RecordStatus,
    createdAtISO: row.createdAt.toISOString(),
    createdAtLabel: formatDate(row.createdAt),
    summary: [
      label(options.propertyType, row.propertyType as PropertyType),
      label(options.budget, row.budgetRange as BudgetRange),
    ],
    details: [
      { label: t.propertyType, value: label(options.propertyType, row.propertyType as PropertyType) },
      { label: t.deedType, value: label(options.deedType, row.deedType as DeedType) },
      { label: t.city, value: label(options.city, row.city as City) },
      { label: t.district, value: row.district || t.none },
      { label: t.budget, value: label(options.budget, row.budgetRange as BudgetRange) },
      {
        label: t.area,
        value: row.areaSqm ? `${formatNumber(row.areaSqm)} ${t.sqm}` : t.none,
      },
      {
        label: t.contactPref,
        value: label(options.contactPref, row.contactPref as ContactPreference),
      },
      { label: t.email, value: row.email || t.none },
      { label: t.notes, value: row.notes || t.none },
    ],
    files: [],
  };
}

export function toSubmissionView(row: SellerSubmissionRow): RecordView {
  return {
    id: row.id,
    kind: "submission",
    name: row.name,
    phone: row.phone,
    status: row.status as RecordStatus,
    createdAtISO: row.createdAt.toISOString(),
    createdAtLabel: formatDate(row.createdAt),
    summary: [
      label(options.propertyType, row.propertyType as PropertyType),
      row.askingPrice ? `${formatNumber(row.askingPrice)} ${t.sar}` : t.none,
    ],
    details: [
      { label: t.submitterRole, value: label(options.submitterRole, row.submitterRole as SubmitterRole | null) },
      { label: t.propertyType, value: label(options.propertyType, row.propertyType as PropertyType) },
      { label: t.deedType, value: label(options.deedType, row.deedType as DeedType | null) },
      { label: t.city, value: label(options.city, row.city as City | null) },
      { label: t.district, value: row.district || t.none },
      {
        label: t.area,
        value: row.areaSqm ? `${formatNumber(row.areaSqm)} ${t.sqm}` : t.none,
      },
      {
        label: t.propertyAge,
        value: label(options.propertyAge, row.propertyAge as PropertyAge),
      },
      {
        label: t.price,
        value: row.askingPrice
          ? `${formatNumber(row.askingPrice)} ${t.sar}`
          : t.none,
      },
      { label: t.negotiable, value: row.negotiable ? t.yes : t.no },
      { label: t.description, value: row.description || t.none },
    ],
    files: row.files.map((file) => ({
      id: file.id,
      name: file.originalName,
      size: formatBytes(file.sizeBytes),
    })),
  };
}
