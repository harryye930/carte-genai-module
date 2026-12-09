/* Server only. Sign-in with UTORid: whether it is switched on, and the cookie that says who is signed in.

   Sign-in is off unless SSO_IDP_SSO_URL is set. Off, the tool works as it always has: no login, and the
   per-student limit counts by a random id kept in the browser. On, every page and call needs a signed-in
   student, the limit counts by UTORid, and the SAML exchange with Weblogin is in lib/saml.ts.

   The cookie holds the UTORid and an expiry, signed with SSO_SESSION_SECRET so it cannot be forged.
   Nothing else about the student is kept: no name, no email, and nothing on the server. */
import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "aro_session";
const SESSION_SECONDS = Math.round(Number(process.env.SSO_SESSION_HOURS || 12) * 3600);

export function ssoEnabled(): boolean {
  return Boolean(process.env.SSO_IDP_SSO_URL);
}

/* What is missing for sign-in to work, by setting name. Empty when it is set up. */
export function ssoProblems(): string[] {
  const problems: string[] = [];
  if (!process.env.SSO_IDP_CERT) problems.push("SSO_IDP_CERT is not set");
  if ((process.env.SSO_SESSION_SECRET || "").length < 32) problems.push("SSO_SESSION_SECRET is missing or shorter than 32 characters");
  return problems;
}

/* The page students see when sign-in is switched on but not set up. Details go to the server log. */
export function notSetUp(problems: string[]): Response {
  console.error("UTORid sign-in is switched on but not set up: " + problems.join("; "));
  return new Response("UTORid sign-in is not set up correctly. Tell your instructor.", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export function mac(text: string): string {
  return createHmac("sha256", process.env.SSO_SESSION_SECRET || "").update(text).digest("base64url");
}

export function macMatches(text: string, given: string): boolean {
  const expected = Buffer.from(mac(text));
  const actual = Buffer.from(given);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/* A signed value: the data, a dot, and its signature. */
export function seal(data: object): string {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  return payload + "." + mac(payload);
}

export function unseal<T>(value: string | undefined): T | null {
  if (!value || !process.env.SSO_SESSION_SECRET) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || !macMatches(payload, signature)) return null;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T; } catch { return null; }
}

export function newSession(utorid: string): { value: string; maxAge: number } {
  return { value: seal({ u: utorid, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }), maxAge: SESSION_SECONDS };
}

/* The signed-in UTORid, or null if the cookie is missing, forged or expired. */
export function readSession(value: string | undefined): string | null {
  const data = unseal<{ u?: unknown; exp?: unknown }>(value);
  if (!data || typeof data.u !== "string" || typeof data.exp !== "number") return null;
  return data.exp > Date.now() / 1000 ? data.u : null;
}

/* The signed-in UTORid from a request's cookies. */
export function sessionFrom(request: Request): string | null {
  const header = request.headers.get("cookie") || "";
  const found = header.split(/;\s*/).find((part) => part.startsWith(SESSION_COOKIE + "="));
  return readSession(found ? decodeURIComponent(found.slice(SESSION_COOKIE.length + 1)) : undefined);
}

/* What the per-student limit counts by: the UTORid, hashed, so the store of counts never holds it. */
export function limitId(utorid: string): string {
  return "u-" + mac("limit:" + utorid).slice(0, 32);
}

/* Only a path on this site, never another site, so a sign-in link cannot send a student elsewhere. */
export function safePath(value: unknown): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/";
}
