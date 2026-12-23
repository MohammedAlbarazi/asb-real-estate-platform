import type { LocalizedText } from "./types";

export type AboutPhoto = {
  id: string;
  src: string;
  /** Intrinsic pixel size of the file — required by next/image. */
  width: number;
  height: number;
  /** Caption printed under the photo. */
  caption: LocalizedText;
  /** Alt text for screen readers; mirrors the caption. */
  alt: LocalizedText;
};

/** The two photographs that open the About page, in order. */
export const founders: AboutPhoto[] = [];
