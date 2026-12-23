/* eslint-disable @typescript-eslint/no-require-imports -- Small CommonJS loader for application TS. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function loadTypeScript(file, mocks = {}, cache = new Map()) {
  const absolute = path.resolve(root, file);
  if (cache.has(absolute)) return cache.get(absolute).exports;
  const mod = { exports: {} };
  cache.set(absolute, mod);
  const localRequire = (name) => {
    if (name in mocks) return mocks[name];
    if (name.startsWith("@/")) {
      return loadTypeScript(name.slice(2) + ".ts", mocks, cache);
    }
    return require(name);
  };
  const code = ts.transpileModule(fs.readFileSync(absolute, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  new Function("require", "module", "exports", code)(
    localRequire,
    mod,
    mod.exports,
  );
  return mod.exports;
}

test("Turnstile accepts only the configured action and hostname", async () => {
  const calls = [];
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    calls.push({ url, options });
    return new Response(
      JSON.stringify({
        success: true,
        action: "buyer_inquiry",
        hostname: "ASB-AQAR.COM",
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  };

  const turnstile = loadTypeScript("lib/turnstile.ts", {
    "@opennextjs/cloudflare": {
      getCloudflareContext: async () => ({
        env: {
          TURNSTILE_SECRET_KEY: "test-secret",
          TURNSTILE_HOSTNAMES: "asb-aqar.com,www.asb-aqar.com",
        },
      }),
    },
  });

  try {
    assert.equal(
      await turnstile.verifyTurnstile(
        "fresh-token",
        "buyer_inquiry",
        "203.0.113.4",
      ),
      true,
    );
    assert.equal(calls.length, 1);
    assert.equal(
      calls[0].url,
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    );
    assert.equal(calls[0].options.body.get("response"), "fresh-token");
    assert.equal(calls[0].options.body.get("remoteip"), "203.0.113.4");
    assert.equal(
      calls[0].options.headers["Content-Type"],
      "application/x-www-form-urlencoded",
    );

    assert.equal(
      turnstile.isAcceptedTurnstileResult(
        { success: true, action: "seller_submission", hostname: "asb-aqar.com" },
        "buyer_inquiry",
        new Set(["asb-aqar.com"]),
      ),
      false,
    );
    assert.equal(
      turnstile.isAcceptedTurnstileResult(
        { success: true, action: "buyer_inquiry", hostname: "attacker.test" },
        "buyer_inquiry",
        new Set(["asb-aqar.com"]),
      ),
      false,
    );
    assert.equal(
      await turnstile.verifyTurnstile("x".repeat(2049), "buyer_inquiry"),
      false,
    );
    assert.equal(calls.length, 1);
  } finally {
    global.fetch = originalFetch;
  }
});

test("an empty Worker secret fails closed with secret-safe diagnostics", async () => {
  const originalFetch = global.fetch;
  const originalError = console.error;
  const logs = [];
  let fetchCalled = false;
  global.fetch = async () => {
    fetchCalled = true;
    throw new Error("An unconfigured verifier must not call Siteverify");
  };
  console.error = (...args) => logs.push(args);
  const turnstile = loadTypeScript("lib/turnstile.ts", {
    "@opennextjs/cloudflare": {
      getCloudflareContext: async () => ({
        env: {
          TURNSTILE_SECRET_KEY: "",
          TURNSTILE_HOSTNAMES: "asb-aqar.com",
        },
      }),
    },
  });
  try {
    assert.equal(await turnstile.verifyTurnstile("fresh-token", "buyer_inquiry"), false);
    assert.equal(fetchCalled, false);
    assert.deepEqual(logs[0][1], {
      contextAvailable: true,
      secretConfigured: false,
      hostnamesConfigured: true,
    });
    assert.equal(JSON.stringify(logs).includes("fresh-token"), false);
  } finally {
    global.fetch = originalFetch;
    console.error = originalError;
  }
});

test("configured verification still rejects invalid or replayed tokens", async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => new Response(JSON.stringify({
    success: false,
    "error-codes": ["timeout-or-duplicate"],
  }), { headers: { "content-type": "application/json" } });
  const turnstile = loadTypeScript("lib/turnstile.ts", {
    "@opennextjs/cloudflare": {
      getCloudflareContext: async () => ({
        env: {
          TURNSTILE_SECRET_KEY: "test-secret",
          TURNSTILE_HOSTNAMES: "asb-aqar.com",
        },
      }),
    },
  });
  try {
    assert.equal(await turnstile.verifyTurnstile("spent-token", "buyer_inquiry"), false);
  } finally {
    global.fetch = originalFetch;
  }
});
