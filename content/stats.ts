import type { LocalizedText } from "./types";

export type Stat = {
  id: string;
  /** Rendered as-is. Kept a string so "+120" and "12" both work. */
  value: string;
  label: LocalizedText;
};

/**
 * Only figures the company has actually stated appear here. The invented
 * "companies" and "projects" counters were removed rather than left as
 * placeholders. Add entries back once there are real numbers — the strip
 * lays itself out for one, two, or three.
 */
export const stats: Stat[] = [
  {
    // The company states "خبرة تزيد عن 30 عاماً".
    id: "experience",
    value: "+30",
    label: { ar: "سنة من الخبرة", en: "Years of experience" },
  },
];
