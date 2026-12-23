"use client";

import type { Dictionary } from "@/content/dictionaries/ar";
import { ButtonAction, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { whatsappLink } from "@/content/site";

export function SuccessPanel({
  dict,
  onReset,
}: {
  dict: Dictionary;
  onReset: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-card border border-line bg-white p-10 text-center shadow-soft sm:p-14"
    >
      <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-gold-100 text-gold-600">
        <Icon name="check" className="h-8 w-8" strokeWidth={2.2} />
      </span>

      <h2 className="mt-7 text-2xl font-bold text-navy-900">
        {dict.form.successTitle}
      </h2>

      <p className="mt-3 text-base text-muted">{dict.form.successBody}</p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <ButtonAction type="button" variant="outline" onClick={onReset}>
          {dict.form.successAgain}
        </ButtonAction>
        <ButtonLink
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          variant="gold"
        >
          <Icon name="whatsapp" className="h-5 w-5" />
          {dict.actions.whatsapp}
        </ButtonLink>
      </div>
    </div>
  );
}

export function ErrorNotice({
  dict,
  body,
}: {
  dict: Dictionary;
  /** Overrides the generic copy when the failure has a specific cause. */
  body?: string;
}) {
  return (
    <div
      role="alert"
      className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4"
    >
      <p className="text-sm font-semibold text-red-800">
        {dict.form.errorTitle}
      </p>
      <p className="mt-1 text-sm text-red-700">{body ?? dict.form.errorBody}</p>
    </div>
  );
}
