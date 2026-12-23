import {
  type TurnstileAction,
  TURNSTILE_FIELD,
} from "@/lib/turnstile-config";

export { TURNSTILE_FIELD };

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;
const VERIFY_TIMEOUT_MS = 10_000;

type TurnstileResult = {
  success?: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
};

type TurnstileConfig = {
  secret: string;
  hostnames: Set<string>;
};

async function getConfig(): Promise<TurnstileConfig | null> {
  let secret: string | undefined;
  let hostnameList: string | undefined;
  let contextAvailable = false;

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    contextAvailable = true;
    const bindings = env as {
      TURNSTILE_SECRET_KEY?: string;
      TURNSTILE_HOSTNAMES?: string;
    };
    secret = bindings.TURNSTILE_SECRET_KEY;
    hostnameList = bindings.TURNSTILE_HOSTNAMES;
  } catch {
    // next dev has no Cloudflare context; use its local process environment.
  }

  secret ??= process.env.TURNSTILE_SECRET_KEY;
  hostnameList ??= process.env.TURNSTILE_HOSTNAMES;
  const hostnames = new Set(
    (hostnameList ?? "")
      .split(",")
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean),
  );

  if (!secret || hostnames.size === 0) {
    console.error(
      "[turnstile] TURNSTILE_SECRET_KEY or TURNSTILE_HOSTNAMES is missing; rejecting submission.",
      {
        contextAvailable,
        secretConfigured: Boolean(secret),
        hostnamesConfigured: hostnames.size > 0,
      },
    );
    return null;
  }

  return { secret, hostnames };
}

export function isAcceptedTurnstileResult(
  result: TurnstileResult,
  expectedAction: TurnstileAction,
  expectedHostnames: ReadonlySet<string>,
): boolean {
  return (
    result.success === true &&
    result.action === expectedAction &&
    typeof result.hostname === "string" &&
    expectedHostnames.has(result.hostname.toLowerCase())
  );
}

/**
 * Validates a single-use Turnstile token and binds it to this form and site.
 * Missing configuration, malformed responses, and network failures fail closed.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  expectedAction: TurnstileAction,
  remoteIp?: string | null,
): Promise<boolean> {
  if (!token || token.length > MAX_TOKEN_LENGTH) {
    console.warn("[turnstile] rejected before siteverify: missing or oversized token");
    return false;
  }

  const config = await getConfig();
  if (!config) return false;

  const body = new URLSearchParams({
    secret: config.secret,
    response: token,
  });
  if (remoteIp) body.set("remoteip", remoteIp);

  try {
    const response = await fetch(SITEVERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error("[turnstile] siteverify returned", response.status);
      return false;
    }

    const result = (await response.json()) as TurnstileResult;
    const accepted = isAcceptedTurnstileResult(
      result,
      expectedAction,
      config.hostnames,
    );
    if (!accepted) {
      console.warn("[turnstile] rejected", {
        errors: result["error-codes"] ?? [],
        actionMatches: result.action === expectedAction,
        hostnameAllowed:
          typeof result.hostname === "string" &&
          config.hostnames.has(result.hostname.toLowerCase()),
      });
    }
    return accepted;
  } catch (error) {
    console.error("[turnstile] verification failed", error);
    return false;
  }
}
