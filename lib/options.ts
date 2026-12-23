/**
 * Stable option keys. These are what get written to the database — never the
 * Arabic or English label — so the same record renders correctly in either
 * locale and the labels can be reworded without a migration.
 * Labels live in content/dictionaries/{ar,en}.ts under `options`.
 */

export const PROPERTY_TYPES = [
  "LAND",
  "VILLA",
  "APARTMENT",
  "BUILDING",
  "COMMERCIAL",
  "REST_HOUSE",
  "OTHER",
] as const;

export const DEED_TYPES = ["RESIDENTIAL", "COMMERCIAL"] as const;

export const BUDGET_RANGES = [
  "UNDER_500K",
  "500K_1M",
  "1M_3M",
  "3M_5M",
  "OVER_5M",
] as const;

export const CONTACT_PREFERENCES = ["CALL", "WHATSAPP", "EMAIL"] as const;

export const SUBMITTER_ROLES = ["OWNER", "LEGAL_AGENT", "BROKER"] as const;

export const PROPERTY_AGES = [
  "UNDER_CONSTRUCTION",
  "NEW",
  "ONE_TO_FIVE",
  "OVER_FIVE",
] as const;

export const CITIES = [
  "JEDDAH",
  "MAKKAH",
  "TAIF",
  "RIYADH",
  "DAMMAM",
  "MADINAH",
  "OTHER",
] as const;

export const RECORD_STATUSES = [
  "NEW",
  "IN_REVIEW",
  "CONTACTED",
  "CLOSED",
] as const;

/** Where a property image's bytes live. See PropertyImage.source. */
export const IMAGE_SOURCES = ["STATIC", "R2"] as const;

/** Whether a property price is the whole thing or a rate per square metre. */
export const PRICE_UNITS = ["TOTAL", "PER_SQM"] as const;

export const PROJECT_CATEGORIES = [
  "LAND",
  "VILLA",
  "BUILDING",
  "COMMERCIAL",
  "DEVELOPMENT",
] as const;

export type ImageSource = (typeof IMAGE_SOURCES)[number];
export type PriceUnit = (typeof PRICE_UNITS)[number];
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type DeedType = (typeof DEED_TYPES)[number];
export type BudgetRange = (typeof BUDGET_RANGES)[number];
export type ContactPreference = (typeof CONTACT_PREFERENCES)[number];
export type SubmitterRole = (typeof SUBMITTER_ROLES)[number];
export type PropertyAge = (typeof PROPERTY_AGES)[number];
export type City = (typeof CITIES)[number];
export type RecordStatus = (typeof RECORD_STATUSES)[number];
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
