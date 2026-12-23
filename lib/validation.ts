import { z } from "zod";
import type { Dictionary } from "@/content/dictionaries/ar";
import {
  BUDGET_RANGES,
  CITIES,
  CONTACT_PREFERENCES,
  DEED_TYPES,
  PRICE_UNITS,
  PROPERTY_AGES,
  PROPERTY_TYPES,
  SUBMITTER_ROLES,
} from "./options";

type Messages = Dictionary["form"]["validation"];

/**
 * Saudi mobile numbers: 9 digits starting with 5, optionally prefixed with 0,
 * +966, or 00966. Accepts Arabic-Indic digits too, since a phone keyboard set
 * to Arabic will produce them.
 */
const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

function toWesternDigits(value: string): string {
  return value.replace(ARABIC_DIGITS, (digit) => {
    const code = digit.charCodeAt(0);
    const base = code >= 0x06f0 ? 0x06f0 : 0x0660;
    return String(code - base);
  });
}

/** Returns the canonical 05XXXXXXXX form, or null if it isn't a valid number. */
export function normalizeSaudiPhone(input: string): string | null {
  const digits = toWesternDigits(input).replace(/[\s()-]/g, "");
  const match = digits.match(/^(?:\+?966|00966|0)?(5\d{8})$/);
  return match ? `0${match[1]}` : null;
}

/** "" and undefined both mean "not provided" when reading FormData. */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

function phoneField(messages: Messages) {
  return z
    .string({ required_error: messages.phoneRequired })
    .min(1, messages.phoneRequired)
    .transform((value) => normalizeSaudiPhone(value))
    .refine((value): value is string => value !== null, {
      message: messages.phoneInvalid,
    });
}

function nameField(messages: Messages) {
  return z
    .string({ required_error: messages.nameRequired })
    .trim()
    .min(1, messages.nameRequired)
    .min(3, messages.nameShort)
    .max(120);
}

/** Accepts Arabic-Indic digits, spaces, and thousands separators. */
function parseNumeric(value: string): number {
  return Number(toWesternDigits(value).replace(/[,\s٬]/g, ""));
}

function isSaneAmount(value: number, max: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= max;
}

function optionalNumberField(invalid: string, max: number) {
  return z
    .string()
    .trim()
    .optional()
    .transform((value) =>
      value === undefined || value === "" ? undefined : parseNumeric(value),
    )
    .refine((value) => value === undefined || isSaneAmount(value, max), invalid);
}

export function buildBuyerSchema(messages: Messages) {
  return z.object({
    name: nameField(messages),
    phone: phoneField(messages),
    email: z.preprocess(
      emptyToUndefined,
      z.string().email(messages.emailInvalid).max(160).optional(),
    ),
    propertyType: z.enum(PROPERTY_TYPES, {
      errorMap: () => ({ message: messages.selectRequired }),
    }),
    deedType: z.enum(DEED_TYPES, {
      errorMap: () => ({ message: messages.selectRequired }),
    }),
    city: z.enum(CITIES, {
      errorMap: () => ({ message: messages.selectRequired }),
    }),
    district: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(120).optional(),
    ),
    budgetRange: z.enum(BUDGET_RANGES, {
      errorMap: () => ({ message: messages.selectRequired }),
    }),
    areaSqm: optionalNumberField(messages.areaInvalid, 10_000_000),
    contactPref: z.enum(CONTACT_PREFERENCES, {
      errorMap: () => ({ message: messages.selectRequired }),
    }),
    notes: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(2000).optional(),
    ),
  });
}

/**
 * Listing a property is a first contact, not an application: only the name,
 * phone, and property type are required. Everything else is collected over
 * WhatsApp, so an owner can send their details in seconds.
 */
export function buildSellerSchema(messages: Messages) {
  return z.object({
    name: nameField(messages),
    phone: phoneField(messages),
    propertyType: z.enum(PROPERTY_TYPES, {
      errorMap: () => ({ message: messages.selectRequired }),
    }),
    submitterRole: z.preprocess(
      emptyToUndefined,
      z.enum(SUBMITTER_ROLES).optional(),
    ),
    deedType: z.preprocess(emptyToUndefined, z.enum(DEED_TYPES).optional()),
    city: z.preprocess(emptyToUndefined, z.enum(CITIES).optional()),
    district: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(120).optional(),
    ),
    areaSqm: optionalNumberField(messages.areaInvalid, 10_000_000),
    propertyAge: z.preprocess(
      emptyToUndefined,
      z.enum(PROPERTY_AGES).optional(),
    ),
    // Capped below 2^31: askingPrice is an Int column, and both SQLite and
    // Postgres would overflow past that.
    askingPrice: optionalNumberField(messages.priceInvalid, 2_000_000_000),
    negotiable: z.preprocess((value) => value === "on" || value === "true", z.boolean()),
    description: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(3000).optional(),
    ),
  });
}

export type BuyerInput = z.infer<ReturnType<typeof buildBuyerSchema>>;
export type SellerInput = z.infer<ReturnType<typeof buildSellerSchema>>;

// ── Admin: editing a public property listing ────────────────────────────────

/** A cleared admin input means NULL in the database, not an empty string. */
const emptyToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;

function nullableText(max: number) {
  return z.preprocess(emptyToNull, z.string().trim().max(max).nullable());
}

/** Accepts Arabic-Indic digits and separators, like the public forms do. */
function nullableAmount(max: number) {
  return z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== ""
        ? parseNumeric(value)
        : null,
    z
      .number()
      .nullable()
      .refine(
        (value) => value === null || isSaneAmount(value, max),
        "قيمة غير صالحة",
      ),
  );
}

/**
 * Every field is optional: a listing may exist with nothing but its image, and
 * clearing a field is a legitimate edit rather than a validation failure.
 */
export const propertyEditSchema = z
  .object({
    title: nullableText(200),
    location: nullableText(300),
    description: nullableText(5000),
    propertyType: z.preprocess(emptyToNull, z.enum(PROPERTY_TYPES).nullable()),
    city: z.preprocess(emptyToNull, z.enum(CITIES).nullable()),
    areaSqm: nullableAmount(10_000_000),
    // Capped below 2^31 — priceAmount is an Int column.
    priceAmount: nullableAmount(2_000_000_000),
    priceUnit: z.preprocess(emptyToNull, z.enum(PRICE_UNITS).nullable()),
  })
  .transform((value) => ({
    ...value,
    // A price with no unit would render as a total by default; make that
    // explicit rather than implicit. No price clears the unit too.
    priceUnit:
      value.priceAmount === null ? null : (value.priceUnit ?? "TOTAL"),
  }));

export type PropertyEditInput = z.infer<typeof propertyEditSchema>;

/** Flattens Zod issues into { fieldName: firstMessage } for the form UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}
