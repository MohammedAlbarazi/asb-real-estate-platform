"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { ar } from "@/content/dictionaries/ar";
import { adminDict } from "@/content/dictionaries/admin";
import { RECORD_STATUSES, type RecordStatus } from "@/lib/options";
import { updateRecordStatus } from "@/app/actions/admin";
import { Icon } from "@/components/ui/Icon";
import { StatusBadge } from "./StatusBadge";
import type { RecordView } from "./types";

export function RecordList({
  records,
  emptyLabel,
}: {
  records: RecordView[];
  emptyLabel: string;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RecordStatus | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return records.filter((record) => {
      const statusOk = status === "ALL" || record.status === status;
      const queryOk =
        needle === "" ||
        record.name.toLowerCase().includes(needle) ||
        record.phone.includes(needle);
      return statusOk && queryOk;
    });
  }, [records, query, status]);

  if (records.length === 0) {
    return (
      <p className="rounded-card border border-dashed border-line bg-white py-20 text-center text-sm text-muted">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={adminDict.search.label}
            placeholder={adminDict.search.placeholder}
            className="h-11 w-full rounded-xl border border-line bg-white ps-11 pe-4 text-sm text-ink transition-colors placeholder:text-muted/60 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/25"
          />
          <Icon
            name="search"
            className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["ALL", ...RECORD_STATUSES] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              aria-pressed={status === value}
              className={cn(
                "h-9 rounded-full px-3.5 text-xs font-semibold transition-colors",
                status === value
                  ? "bg-navy-900 text-white"
                  : "border border-line bg-white text-muted hover:text-navy-900",
              )}
            >
              {value === "ALL"
                ? adminDict.filter.all
                : ar.options.status[value]}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-line bg-white py-16 text-center text-sm text-muted">
          {adminDict.search.resultsNone}
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {visible.map((record) => {
            const isOpen = expanded === record.id;

            return (
              <li
                key={record.id}
                className="overflow-hidden rounded-card border border-line bg-white shadow-soft"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : record.id)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 items-center gap-4 text-start"
                  >
                    <span
                      className={cn(
                        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tint text-muted transition-transform duration-200",
                        isOpen && "rotate-90 rtl:-rotate-90",
                      )}
                    >
                      <Icon name="arrow" className="h-4 w-4 rtl:-scale-x-100" />
                    </span>

                    <span className="min-w-0">
                      <span className="block truncate font-bold text-navy-900">
                        {record.name}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span dir="ltr">{record.phone}</span>
                        {record.summary.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </span>
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs text-muted">
                      {record.createdAtLabel}
                    </span>
                    <StatusBadge status={record.status} />
                    <StatusSelect record={record} />
                  </div>
                </div>

                {isOpen ? (
                  <div className="border-t border-line bg-tint/50 p-5">
                    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                      {record.details.map((detail) => (
                        <div key={detail.label}>
                          <dt className="text-xs font-semibold text-muted">
                            {detail.label}
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-navy-900">
                            {detail.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {record.kind === "submission" ? (
                      <div className="mt-6 border-t border-line pt-5">
                        <p className="text-xs font-semibold text-muted">
                          {adminDict.submissions.files}
                        </p>

                        {record.files.length === 0 ? (
                          <p className="mt-2 text-sm text-muted">
                            {adminDict.submissions.noFiles}
                          </p>
                        ) : (
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {record.files.map((file) => (
                              <li key={file.id}>
                                <a
                                  href={`/api/files/${file.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-navy-900 transition-colors hover:border-navy-900/30"
                                >
                                  <Icon
                                    name="file"
                                    className="h-4 w-4 text-muted"
                                  />
                                  <span className="max-w-[16rem] truncate">
                                    {file.name}
                                  </span>
                                  <span className="text-muted" dir="ltr">
                                    {file.size}
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Submits on change — no separate save button to forget to press. */
function StatusSelect({ record }: { record: RecordView }) {
  return (
    <form action={updateRecordStatus}>
      <input type="hidden" name="kind" value={record.kind} />
      <input type="hidden" name="id" value={record.id} />
      <select
        name="status"
        defaultValue={record.status}
        aria-label={adminDict.actions.updateStatus}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-navy-900 transition-colors hover:border-navy-900/30 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/25"
      >
        {RECORD_STATUSES.map((value) => (
          <option key={value} value={value}>
            {ar.options.status[value]}
          </option>
        ))}
      </select>
    </form>
  );
}
