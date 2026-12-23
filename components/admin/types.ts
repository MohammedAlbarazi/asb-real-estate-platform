import type { RecordStatus } from "@/lib/options";

export type RecordFile = {
  id: string;
  name: string;
  size: string;
};

/**
 * A database row flattened into display-ready fields on the server, so the
 * client list component stays generic and no Date objects cross the boundary.
 */
export type RecordView = {
  id: string;
  kind: "inquiry" | "submission";
  name: string;
  phone: string;
  status: RecordStatus;
  createdAtISO: string;
  createdAtLabel: string;
  /** Two or three headline values shown on the collapsed row. */
  summary: string[];
  details: Array<{ label: string; value: string }>;
  files: RecordFile[];
};
