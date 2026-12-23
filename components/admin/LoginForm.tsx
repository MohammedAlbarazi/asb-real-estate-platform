"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/admin";
import { initialLoginState, type LoginState } from "@/lib/form-state";
import { adminDict } from "@/content/dictionaries/admin";
import { Field, TextInput } from "@/components/forms/Fields";
import { SubmitButton } from "@/components/forms/SubmitButton";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState<LoginState, FormData>(
    login,
    initialLoginState,
  );

  const message =
    state.error === "invalid"
      ? adminDict.login.invalid
      : state.error === "rate"
        ? adminDict.login.rateLimited
        : null;

  return (
    <form action={formAction} className="mt-7 flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />

      {message ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {message}
        </p>
      ) : null}

      <Field label={adminDict.login.username} htmlFor="username">
        <TextInput
          id="username"
          name="username"
          autoComplete="username"
          dir="ltr"
          required
        />
      </Field>

      <Field label={adminDict.login.password} htmlFor="password">
        <TextInput
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          required
        />
      </Field>

      <div className="mt-2">
        <SubmitButton
          label={adminDict.login.submit}
          pendingLabel={adminDict.login.submitting}
        />
      </div>
    </form>
  );
}
