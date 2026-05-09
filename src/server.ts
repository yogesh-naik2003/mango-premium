import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

type RazorpayOrderRequest = {
  amount: number;
  receipt?: string;
  notes?: Record<string, string>;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function jsonResponse(payload: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(payload), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...init?.headers,
    },
  });
}

function getEnvValue(env: unknown, name: string): string | undefined {
  if (env && typeof env === "object" && name in env) {
    const value = (env as Record<string, unknown>)[name];
    return typeof value === "string" ? value : undefined;
  }

  if (typeof process !== "undefined") {
    return process.env[name];
  }

  return undefined;
}

function basicAuth(username: string, password: string): string {
  const token = `${username}:${password}`;
  if (typeof btoa === "function") {
    return btoa(token);
  }
  return Buffer.from(token).toString("base64");
}

function isValidOrderPayload(payload: unknown): payload is RazorpayOrderRequest {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  return (
    Number.isInteger(fields.amount) &&
    fields.amount > 0 &&
    fields.amount <= 50000000 &&
    (fields.receipt === undefined || typeof fields.receipt === "string") &&
    (fields.notes === undefined ||
      (typeof fields.notes === "object" && fields.notes !== null && !Array.isArray(fields.notes)))
  );
}

async function handleRazorpayOrder(request: Request, env: unknown): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, { status: 405 });
  }

  const keyId = getEnvValue(env, "RAZORPAY_KEY_ID");
  const keySecret = getEnvValue(env, "RAZORPAY_KEY_SECRET");
  if (!keyId || !keySecret) {
    return jsonResponse({ error: "Razorpay test credentials are not configured" }, { status: 500 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!isValidOrderPayload(payload)) {
    return jsonResponse({ error: "Invalid order payload" }, { status: 400 });
  }

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      authorization: `Basic ${basicAuth(keyId, keySecret)}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      amount: payload.amount,
      currency: "INR",
      receipt: payload.receipt?.slice(0, 40),
      notes: payload.notes,
    }),
  });

  const responsePayload = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  if (!response.ok || !responsePayload || typeof responsePayload.id !== "string") {
    return jsonResponse({ error: "Unable to create Razorpay order" }, { status: 502 });
  }

  return jsonResponse({
    keyId,
    orderId: responsePayload.id,
    amount: responsePayload.amount,
    currency: responsePayload.currency,
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse();
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/api/razorpay/orders") {
        return await handleRazorpayOrder(request, env);
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return brandedErrorResponse();
    }
  },
};
