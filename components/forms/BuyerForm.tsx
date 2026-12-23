"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { Locale } from "@/lib/i18n";
import {
  BUDGET_RANGES,
  CITIES,
  CONTACT_PREFERENCES,
  DEED_TYPES,
  PROPERTY_TYPES,
} from "@/lib/options";
import { submitBuyerInquiry } from "@/app/actions/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import { Field, RadioGroup, Select, TextArea, TextInput } from "./Fields";
import { SubmitButton } from "./SubmitButton";
import { TurnstileWidget } from "./TurnstileWidget";
import { ErrorNotice, SuccessPanel } from "./SuccessPanel";
import { TURNSTILE_SITE_KEY } from "@/content/site";
import { TURNSTILE_ACTIONS } from "@/lib/turnstile-config";

export function BuyerForm({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(
    submitBuyerInquiry,
    initialFormState,
  );

  // Lets the visitor dismiss the success panel and file another request.
  // Any fresh action result clears the dismissal again.
  const [dismissed, setDismissed] = useState(false);
  // Turnstile tokens are single-use, so every action result has to issue a
  // fresh challenge — otherwise a retry submits a spent token.
  const [attempt, setAttempt] = useState(0);
  const [turnstileVerified, setTurnstileVerified] = useState(false);
  const handleTurnstileChange = useCallback((verified: boolean) => {
    setTurnstileVerified(verified);
  }, []);
  const previous = useRef(state);
  useEffect(() => {
    if (previous.current !== state) {
      previous.current = state;
      setDismissed(false);
      setAttempt((n) => n + 1);
    }
  }, [state]);

  const errors = state.errors;
  const labels = dict.buy.fields;
  const hints = dict.buy.placeholders;

  const optionsFrom = <T extends string>(
    values: readonly T[],
    source: Record<T, string>,
  ) => values.map((value) => ({ value, label: source[value] }));

  if (state.status === "success" && !dismissed) {
    return <SuccessPanel dict={dict} onReset={() => setDismissed(true)} />;
  }

  return (
    <div className="rounded-card border border-line bg-white p-6 shadow-soft sm:p-10">
      <h2 className="text-xl font-bold text-navy-900">{dict.buy.formTitle}</h2>

      <form action={formAction} className="mt-8" noValidate>
        <input type="hidden" name="locale" value={locale} />

        {state.status === "error" && Object.keys(errors).length === 0 ? (
          <ErrorNotice dict={dict} body={state.notice} />
        ) : null}

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label={labels.name} htmlFor="name" error={errors.name}>
            <TextInput
              id="name"
              name="name"
              autoComplete="name"
              placeholder={hints.name}
              error={errors.name}
            />
          </Field>

          <Field label={labels.phone} htmlFor="phone" error={errors.phone}>
            <TextInput
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              autoComplete="tel"
              placeholder={hints.phone}
              error={errors.phone}
            />
          </Field>

          <Field
            label={labels.email}
            htmlFor="email"
            error={errors.email}
            optional
            optionalLabel={dict.form.optional}
          >
            <TextInput
              id="email"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              placeholder={hints.email}
              error={errors.email}
            />
          </Field>

          <Field
            label={labels.propertyType}
            htmlFor="propertyType"
            error={errors.propertyType}
          >
            <Select
              id="propertyType"
              name="propertyType"
              placeholder={dict.form.selectPlaceholder}
              error={errors.propertyType}
              options={optionsFrom(PROPERTY_TYPES, dict.options.propertyType)}
            />
          </Field>

          <Field label={labels.deedType} error={errors.deedType}>
            <RadioGroup
              name="deedType"
              error={errors.deedType}
              options={optionsFrom(DEED_TYPES, dict.options.deedType)}
            />
          </Field>

          <Field label={labels.city} htmlFor="city" error={errors.city}>
            <Select
              id="city"
              name="city"
              defaultValue="JEDDAH"
              placeholder={dict.form.selectPlaceholder}
              error={errors.city}
              options={optionsFrom(CITIES, dict.options.city)}
            />
          </Field>

          <Field
            label={labels.district}
            htmlFor="district"
            error={errors.district}
            optional
            optionalLabel={dict.form.optional}
          >
            <TextInput
              id="district"
              name="district"
              placeholder={hints.district}
              error={errors.district}
            />
          </Field>

          <Field
            label={labels.budget}
            htmlFor="budgetRange"
            error={errors.budgetRange}
          >
            <Select
              id="budgetRange"
              name="budgetRange"
              placeholder={dict.form.selectPlaceholder}
              error={errors.budgetRange}
              options={optionsFrom(BUDGET_RANGES, dict.options.budget)}
            />
          </Field>

          <Field
            label={labels.area}
            htmlFor="areaSqm"
            error={errors.areaSqm}
            optional
            optionalLabel={dict.form.optional}
          >
            <TextInput
              id="areaSqm"
              name="areaSqm"
              type="number"
              inputMode="numeric"
              min={1}
              dir="ltr"
              placeholder={hints.area}
              error={errors.areaSqm}
            />
          </Field>

          <Field label={labels.contactPref} error={errors.contactPref}>
            <RadioGroup
              name="contactPref"
              defaultValue="WHATSAPP"
              error={errors.contactPref}
              options={optionsFrom(
                CONTACT_PREFERENCES,
                dict.options.contactPref,
              )}
            />
          </Field>

          <Field
            label={labels.notes}
            htmlFor="notes"
            error={errors.notes}
            optional
            optionalLabel={dict.form.optional}
            className="sm:col-span-2"
          >
            <TextArea
              id="notes"
              name="notes"
              rows={4}
              placeholder={hints.notes}
              error={errors.notes}
            />
          </Field>
        </div>

        <div className="mt-9 flex flex-col gap-5">
          <TurnstileWidget
            siteKey={TURNSTILE_SITE_KEY}
            locale={locale}
            action={TURNSTILE_ACTIONS.buyer}
            resetKey={attempt}
            labels={{
              loading: dict.form.challengeLoading,
              error: dict.form.challengeError,
              retry: dict.form.challengeRetry,
            }}
            onVerifiedChange={handleTurnstileChange}
          />
          <SubmitButton
            label={dict.actions.send}
            pendingLabel={dict.actions.sending}
            disabled={!turnstileVerified}
          />
        </div>
      </form>
    </div>
  );
}
