"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/ar";
import type { Locale } from "@/lib/i18n";
import {
  CITIES,
  DEED_TYPES,
  PROPERTY_AGES,
  PROPERTY_TYPES,
  SUBMITTER_ROLES,
} from "@/lib/options";
import { submitSellerSubmission } from "@/app/actions/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import {
  Checkbox,
  Field,
  RadioGroup,
  Select,
  TextArea,
  TextInput,
} from "./Fields";
import { FileDrop } from "./FileDrop";
import { SubmitButton } from "./SubmitButton";
import { TurnstileWidget } from "./TurnstileWidget";
import { ErrorNotice, SuccessPanel } from "./SuccessPanel";
import { Icon } from "@/components/ui/Icon";
import { TURNSTILE_SITE_KEY } from "@/content/site";
import { TURNSTILE_ACTIONS } from "@/lib/turnstile-config";

export function SellerForm({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(
    submitSellerSubmission,
    initialFormState,
  );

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
  const labels = dict.sell.fields;
  const hints = dict.sell.placeholders;

  const optionsFrom = <T extends string>(
    values: readonly T[],
    source: Record<T, string>,
  ) => values.map((value) => ({ value, label: source[value] }));

  if (state.status === "success" && !dismissed) {
    return <SuccessPanel dict={dict} onReset={() => setDismissed(true)} />;
  }

  return (
    <div className="rounded-card border border-line bg-white p-6 shadow-soft sm:p-10">
      <h2 className="text-xl font-bold text-navy-900">{dict.sell.formTitle}</h2>

      {/* The company verifies the ØµÙƒ over WhatsApp, so nothing is required here. */}
      <p className="mt-4 flex gap-3 rounded-xl bg-sea-100 p-4 text-sm leading-relaxed text-sea-700">
        <Icon name="shield" className="h-5 w-5 shrink-0" />
        <span>{dict.sell.documentsNote}</span>
      </p>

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
            label={labels.submitterRole}
            error={errors.submitterRole}
            optional
            optionalLabel={dict.form.optional}
            className="sm:col-span-2"
          >
            <RadioGroup
              name="submitterRole"
              defaultValue="OWNER"
              error={errors.submitterRole}
              options={optionsFrom(SUBMITTER_ROLES, dict.options.submitterRole)}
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

          <Field
            label={labels.deedType}
            error={errors.deedType}
            optional
            optionalLabel={dict.form.optional}
          >
            <RadioGroup
              name="deedType"
              error={errors.deedType}
              options={optionsFrom(DEED_TYPES, dict.options.deedType)}
            />
          </Field>

          <Field
            label={labels.city}
            htmlFor="city"
            error={errors.city}
            optional
            optionalLabel={dict.form.optional}
          >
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

          <Field
            label={labels.propertyAge}
            htmlFor="propertyAge"
            error={errors.propertyAge}
            optional
            optionalLabel={dict.form.optional}
          >
            <Select
              id="propertyAge"
              name="propertyAge"
              placeholder={dict.form.selectPlaceholder}
              error={errors.propertyAge}
              options={optionsFrom(PROPERTY_AGES, dict.options.propertyAge)}
            />
          </Field>

          <Field
            label={labels.price}
            htmlFor="askingPrice"
            error={errors.askingPrice}
            optional
            optionalLabel={dict.form.optional}
          >
            <TextInput
              id="askingPrice"
              name="askingPrice"
              type="number"
              inputMode="numeric"
              min={1}
              dir="ltr"
              placeholder={hints.price}
              error={errors.askingPrice}
            />
          </Field>

          <div className="flex items-end pb-3">
            <Checkbox name="negotiable" label={labels.negotiable} />
          </div>

          <Field
            label={labels.description}
            htmlFor="description"
            error={errors.description}
            optional
            optionalLabel={dict.form.optional}
            className="sm:col-span-2"
          >
            <TextArea
              id="description"
              name="description"
              rows={4}
              placeholder={hints.description}
              error={errors.description}
            />
          </Field>

          <Field
            label={labels.files}
            error={errors.files}
            className="sm:col-span-2"
          >
            <FileDrop name="fileKeys" dict={dict} error={errors.files} />
          </Field>
        </div>

        <div className="mt-9 flex flex-col gap-5">
          <TurnstileWidget
            siteKey={TURNSTILE_SITE_KEY}
            locale={locale}
            action={TURNSTILE_ACTIONS.seller}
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
