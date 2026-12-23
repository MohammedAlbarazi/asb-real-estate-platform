/**
 * Form state shapes and their initial values.
 *
 * These live outside the action files on purpose: a `"use server"` module may
 * only export async functions, so a plain constant exported from one is a build
 * error.
 */

export type FormState = {
  status: "idle" | "success" | "error";
  /** Keyed by input name; empty when the failure wasn't field-specific. */
  errors: Record<string, string>;
  /**
   * A message about the submission as a whole rather than any one field —
   * throttling, for instance. Shown in place of the generic error copy.
   */
  notice?: string;
};

export const initialFormState: FormState = { status: "idle", errors: {} };

export type LoginState = { error: "none" | "invalid" | "rate" };

/** Admin property editor. Same shape as FormState, named for clarity at use. */
export type PropertyFormState = FormState;

export const initialPropertyFormState: PropertyFormState = {
  status: "idle",
  errors: {},
};

export const initialLoginState: LoginState = { error: "none" };
