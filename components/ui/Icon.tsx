import { cn } from "@/lib/cn";

export type IconName =
  // service icons
  | "land"
  | "villa"
  | "building"
  | "commercial"
  | "restHouse"
  | "megaphone"
  | "development"
  | "advisory"
  // interface icons
  | "arrow"
  | "phone"
  | "whatsapp"
  | "mail"
  | "pin"
  | "clock"
  | "menu"
  | "close"
  | "check"
  | "globe"
  | "shield"
  | "handshake"
  | "spark"
  | "search"
  | "upload"
  | "file"
  | "gavel"
  | "chart"
  | "scale";

const paths: Record<IconName, React.ReactNode> = {
  land: (
    <>
      <path d="M3 18h18" />
      <path d="m6 18 4-9 4 6 2-3 2 6" />
      <circle cx="17" cy="6" r="2" />
    </>
  ),
  villa: (
    <>
      <path d="m3 11 9-7 9 7" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" />
      <path d="M15 10h4a1 1 0 0 1 1 1v10" />
      <path d="M8 7h3M8 11h3M8 15h3" />
      <path d="M2 21h20" />
    </>
  ),
  commercial: (
    <>
      <path d="M3 9h18l-1.5-4.5A1 1 0 0 0 18.5 4h-13a1 1 0 0 0-1 .5L3 9Z" />
      <path d="M5 9v11h14V9" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  restHouse: (
    <>
      <path d="M12 3v4" />
      <path d="M8.5 7h7l2.5 5H6l2.5-5Z" />
      <path d="M5 12h14v8H5z" />
      <path d="M9 20v-4h6v4" />
    </>
  ),
  megaphone: (
    <>
      <path d="m3 11 14-6v14L3 13z" />
      <path d="M3 11v2a2 2 0 0 0 2 2h1v4h3v-4" />
      <path d="M20 9v6" />
    </>
  ),
  development: (
    <>
      <path d="M3 21h18" />
      <path d="M5 21V8l5-4v17" />
      <path d="M10 21V11h6a2 2 0 0 1 2 2v8" />
      <path d="M13 15h2" />
    </>
  ),
  advisory: (
    <>
      <path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3Z" />
      <path d="M10 20h4" />
    </>
  ),
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  phone: (
    <path d="M15.5 21A12.5 12.5 0 0 1 3 8.5 2.5 2.5 0 0 1 5.5 6h1.8a1 1 0 0 1 1 .8l.7 3a1 1 0 0 1-.3 1L7.5 12a11 11 0 0 0 4.5 4.5l1.2-1.2a1 1 0 0 1 1-.3l3 .7a1 1 0 0 1 .8 1v1.8A2.5 2.5 0 0 1 15.5 21Z" />
  ),
  whatsapp: (
    <>
      <path d="M3.5 20.5 5 16a8 8 0 1 1 3 3l-4.5 1.5Z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5.6 0 1-.4 1-1v-.7l-2-.8-.8.8a5.6 5.6 0 0 1-2-2l.8-.8-.8-2H10c-.6 0-1 .4-1 1Z" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 13 4 4L19 7" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v6c0 4.5 3 7.9 7 9 4-1.1 7-4.5 7-9V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  handshake: (
    <>
      <path d="m3 12 4-4 3 2 2-2 2 2 3-2 4 4" />
      <path d="M7 14l3 3a2 2 0 0 0 3 0l1-1 2 2" />
      <path d="M3 12v3M21 12v3" />
    </>
  ),
  spark: (
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </>
  ),
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
    </>
  ),
  gavel: (
    <>
      <path d="m5 19 6-6" />
      <path d="M3.5 17.5 6.5 20.5" />
      <path d="m10.5 12.5 5-5" />
      <path d="m12 6 6 6" />
      <path d="m15.5 2.5 6 6" />
      <path d="M14 21h7" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 17v-5M12.5 17V8M17 17v-7" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16" />
      <path d="M7 20h10" />
      <path d="M5 8h14" />
      <path d="m5 8-2.5 5.5a3 3 0 0 0 5 0Z" />
      <path d="m19 8-2.5 5.5a3 3 0 0 0 5 0Z" />
    </>
  ),
};

export function Icon({
  name,
  className,
  strokeWidth = 1.6,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-6 w-6 shrink-0", className)}
    >
      {paths[name]}
    </svg>
  );
}

/** Arrow that points "forward" in the current writing direction. */
export function ArrowForward({ className }: { className?: string }) {
  return <Icon name="arrow" className={cn("rtl:-scale-x-100", className)} />;
}
