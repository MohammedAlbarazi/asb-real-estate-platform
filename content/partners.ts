import type { LocalizedText } from "./types";

export type Partner = {
  id: string;
  name: LocalizedText;
  /**
   * Logo in public/partners/. Leave undefined and the card falls back to the
   * company name set in type, so nothing renders broken.
   */
  logo?: string;
  /** Intrinsic pixel size of the file — keeps next/image from shifting layout. */
  logoWidth?: number;
  logoHeight?: number;
};

/**
 * REAL COMPANIES — named by the company as the well-known names they have
 * worked with. This is a partial list, not everyone they have worked with.
 */
export const partners: Partner[] = [];
