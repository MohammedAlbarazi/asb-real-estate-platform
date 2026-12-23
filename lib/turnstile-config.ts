/** Values shared by the public widget and server-side verification. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

export const TURNSTILE_ACTIONS = {
  buyer: "buyer_inquiry",
  seller: "seller_submission",
} as const;

export type TurnstileAction =
  (typeof TURNSTILE_ACTIONS)[keyof typeof TURNSTILE_ACTIONS];
