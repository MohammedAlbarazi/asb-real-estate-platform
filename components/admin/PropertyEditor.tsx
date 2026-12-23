"use client";

import { useActionState } from "react";
import { updateProperty } from "@/app/actions/properties";
import { adminDict } from "@/content/dictionaries/admin";
import { ar } from "@/content/dictionaries/ar";
import { CITIES, PRICE_UNITS, PROPERTY_TYPES } from "@/lib/options";
import { initialPropertyFormState } from "@/lib/form-state";
import type { PropertyFormState } from "@/lib/form-state";
import { Field, Select, TextArea, TextInput } from "@/components/forms/Fields";
import { SubmitButton } from "@/components/forms/SubmitButton";

const f = adminDict.properties.form;

const typeOptions = PROPERTY_TYPES.map((value) => ({
  value,
  label: ar.options.propertyType[value],
}));

const cityOptions = CITIES.map((value) => ({
  value,
  label: ar.options.city[value],
}));

const unitOptions = PRICE_UNITS.map((value) => ({
  value,
  label: value === "PER_SQM" ? f.pricePerSqm : f.priceTotal,
}));

export type EditableProperty = {
  id: string;
  title: string | null;
  location: string | null;
  description: string | null;
  propertyType: string | null;
  city: string | null;
  areaSqm: number | null;
  priceAmount: number | null;
  priceUnit: string | null;
};

export function PropertyEditor({ property }: { property: EditableProperty }) {
  const [state, formAction] = useActionState<PropertyFormState, FormData>(
    updateProperty,
    initialPropertyFormState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="id" value={property.id} />

      {state.status === "success" ? (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
        >
          {f.saved}
        </p>
      ) : state.status === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {f.invalid}
        </p>
      ) : null}

      <Field
        label={f.fieldTitle}
        htmlFor="title"
        error={state.errors.title}
        optional
        optionalLabel={f.optional}
      >
        <TextInput
          id="title"
          name="title"
          defaultValue={property.title ?? ""}
          error={state.errors.title}
          maxLength={200}
        />
      </Field>

      <Field
        label={f.fieldLocation}
        htmlFor="location"
        error={state.errors.location}
        optional
        optionalLabel={f.optional}
      >
        <TextInput
          id="location"
          name="location"
          defaultValue={property.location ?? ""}
          error={state.errors.location}
          maxLength={300}
        />
      </Field>

      <Field
        label={f.fieldDescription}
        htmlFor="description"
        error={state.errors.description}
        hint={f.descriptionHint}
        optional
        optionalLabel={f.optional}
      >
        <TextArea
          id="description"
          name="description"
          rows={8}
          defaultValue={property.description ?? ""}
          error={state.errors.description}
          maxLength={5000}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label={f.fieldType}
          htmlFor="propertyType"
          error={state.errors.propertyType}
          optional
          optionalLabel={f.optional}
        >
          <Select
            id="propertyType"
            name="propertyType"
            placeholder={f.selectPlaceholder}
            options={typeOptions}
            defaultValue={property.propertyType ?? ""}
            error={state.errors.propertyType}
          />
        </Field>

        <Field
          label={f.fieldCity}
          htmlFor="city"
          error={state.errors.city}
          optional
          optionalLabel={f.optional}
        >
          <Select
            id="city"
            name="city"
            placeholder={f.selectPlaceholder}
            options={cityOptions}
            defaultValue={property.city ?? ""}
            error={state.errors.city}
          />
        </Field>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Field
          label={f.fieldArea}
          htmlFor="areaSqm"
          error={state.errors.areaSqm}
          optional
          optionalLabel={f.optional}
        >
          <TextInput
            id="areaSqm"
            name="areaSqm"
            inputMode="numeric"
            dir="ltr"
            defaultValue={property.areaSqm ?? ""}
            error={state.errors.areaSqm}
          />
        </Field>

        <Field
          label={f.fieldPrice}
          htmlFor="priceAmount"
          error={state.errors.priceAmount}
          hint={f.priceHint}
          optional
          optionalLabel={f.optional}
        >
          <TextInput
            id="priceAmount"
            name="priceAmount"
            inputMode="numeric"
            dir="ltr"
            defaultValue={property.priceAmount ?? ""}
            error={state.errors.priceAmount}
          />
        </Field>

        <Field
          label={f.fieldPriceUnit}
          htmlFor="priceUnit"
          error={state.errors.priceUnit}
          optional
          optionalLabel={f.optional}
        >
          <Select
            id="priceUnit"
            name="priceUnit"
            placeholder={f.selectPlaceholder}
            options={unitOptions}
            defaultValue={property.priceUnit ?? ""}
            error={state.errors.priceUnit}
          />
        </Field>
      </div>

      <div className="pt-2">
        <SubmitButton label={f.save} pendingLabel={f.saving} />
      </div>
    </form>
  );
}
