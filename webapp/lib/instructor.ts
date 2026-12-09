/* Server only. The instructor's sign-in to the dashboard: one shared password, INSTRUCTOR_PASSWORD.
   A correct password gets a signed cookie for 12 hours. Changing the password signs everyone out,
   because the cookie's key comes from it (and from SSO_SESSION_SECRET when that is set). */
import { createHash, timingSafeEqual } from "node:crypto";
import { Failure } from "./claude";
import { classroomOn } from "./classroom";
import { seal, unseal } from "./session";

export const INSTRUCTOR_COOKIE = "aro_instructor";
export const INSTRUCTOR_SECONDS = 12 * 3600;
const MIN_PASSWORD = 12;

function key(): string {
  return createHash("sha256").update("instructor:" + (process.env.INSTRUCTOR_PASSWORD || "") + ":" + (process.env.SSO_SESSION_SECRET || "")).digest("base64url");
}

/* Why the dashboard cannot be used, or null when it can. */
export function dashboardProblem(): string | null {
  if (!classroomOn()) return "The instructor dashboard is off. Set INSTRUCTOR_PASSWORD to turn it on.";
  if ((process.env.INSTRUCTOR_PASSWORD || "").length < MIN_PASSWORD) return "INSTRUCTOR_PASSWORD must be at least " + MIN_PASSWORD + " characters.";
  return null;
}

export function passwordMatches(given: unknown): boolean {
  if (typeof given !== "string" || dashboardProblem()) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(given), digest(process.env.INSTRUCTOR_PASSWORD || ""));
}

export function instructorCookie(): string {
  return seal({ i: 1, exp: Math.floor(Date.now() / 1000) + INSTRUCTOR_SECONDS }, key());
}

function cookieValue(request: Request): string | undefined {
  const header = request.headers.get("cookie") || "";
  const found = header.split(/;\s*/).find((part) => part.startsWith(INSTRUCTOR_COOKIE + "="));
  return found ? decodeURIComponent(found.slice(INSTRUCTOR_COOKIE.length + 1)) : undefined;
}

export function isInstructor(value: string | undefined): boolean {
  if (dashboardProblem()) return false;
  const data = unseal<{ i?: number; exp?: number }>(value, key());
  return Boolean(data && data.i === 1 && typeof data.exp === "number" && data.exp > Date.now() / 1000);
}

/* Throws unless the request comes from a signed-in instructor. */
export function requireInstructor(request: Request): void {
  if (dashboardProblem()) throw new Failure(404, "dashboard_off");
  if (!isInstructor(cookieValue(request))) throw new Failure(401, "instructor_signed_out");
}
