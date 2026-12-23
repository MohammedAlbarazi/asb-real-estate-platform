"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import {
  TURNSTILE_FIELD,
  type TurnstileAction,
} from "@/lib/turnstile-config";

type TurnstileOptions = {
  sitekey: string;
  language: string;
  action: TurnstileAction;
  appearance: "always";
  size: "flexible";
  "response-field": false;
  callback: (token: string) => void;
  "error-callback": (code: string) => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "unsupported-callback": () => void;
};

type TurnstileApi = {
  render: (element: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Status = "loading" | "verified" | "error";

/** Renders Turnstile and owns the exact token submitted with the form. */
export function TurnstileWidget({
  siteKey,
  locale,
  action,
  resetKey = 0,
  labels,
  onVerifiedChange,
}: {
  siteKey: string;
  locale: Locale;
  action: TurnstileAction;
  resetKey?: number;
  labels: { loading: string; error: string; retry: string };
  onVerifiedChange: (verified: boolean) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(
    () => typeof window !== "undefined" && Boolean(window.turnstile),
  );
  const [status, setStatus] = useState<Status>("loading");
  const [token, setToken] = useState("");

  const updateToken = useCallback(
    (nextToken: string) => {
      setToken(nextToken);
      setStatus(nextToken ? "verified" : "loading");
      onVerifiedChange(Boolean(nextToken));
    },
    [onVerifiedChange],
  );

  const markError = useCallback(() => {
    setToken("");
    setStatus("error");
    onVerifiedChange(false);
  }, [onVerifiedChange]);

  useEffect(() => {
    if (!scriptReady || !container.current || !window.turnstile) return;
    if (widgetId.current) return;

    const api = window.turnstile;
    try {
      widgetId.current = api.render(container.current, {
        sitekey: siteKey,
        language: locale === "ar" ? "ar" : "en",
        action,
        appearance: "always",
        size: "flexible",
        "response-field": false,
        callback: updateToken,
        "error-callback": () => markError(),
        "expired-callback": () => {
          updateToken("");
          if (widgetId.current) api.reset(widgetId.current);
        },
        "timeout-callback": () => {
          updateToken("");
          if (widgetId.current) api.reset(widgetId.current);
        },
        "unsupported-callback": markError,
      });
    } catch {
      queueMicrotask(markError);
    }

    const id = widgetId.current;
    return () => {
      widgetId.current = null;
      if (!id) return;
      try {
        api.remove(id);
      } catch {
        // The widget was already removed by navigation or a script reload.
      }
    };
  }, [action, locale, markError, scriptReady, siteKey, updateToken]);

  useEffect(() => {
    if (resetKey === 0) return;
    queueMicrotask(() => updateToken(""));
    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    }
  }, [resetKey, updateToken]);

  const retry = () => {
    updateToken("");
    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    } else {
      setScriptReady(Boolean(window.turnstile));
    }
  };

  return (
    <div className="space-y-2">
      <Script
        src={SCRIPT_SRC}
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={markError}
      />
      <input type="hidden" name={TURNSTILE_FIELD} value={token} />
      <div ref={container} className="min-h-[65px] w-full max-w-[300px]" />
      <p className="text-sm text-slate-600" aria-live="polite">
        {status === "loading" ? labels.loading : null}
        {status === "error" ? (
          <>
            {labels.error}{" "}
            <button
              type="button"
              onClick={retry}
              className="font-semibold text-navy-900 underline underline-offset-2"
            >
              {labels.retry}
            </button>
          </>
        ) : null}
      </p>
    </div>
  );
}
