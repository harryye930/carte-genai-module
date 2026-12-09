/* Server only. The class: which steps are open, its AI settings, and who a request is from.

   The instructor dashboard is on when INSTRUCTOR_PASSWORD is set. Then there is one active class at a
   time, started from the dashboard; students can open only the steps the instructor has opened; and each
   student's step, answers and calls to Claude are kept in the store (lib/store.ts).

   With the dashboard off, every step is open, nothing a student writes is kept, and the limits on calls
   to Claude count by day, as a class of their own. */
import { Failure } from "./claude";
import { SCREENS, type ScreenKey } from "./flow";
import { sessionFrom, ssoEnabled } from "./session";
import { store, type ClassInfo, type ClassSettings, type Student } from "./store";

export const ALL_STEPS: ScreenKey[] = SCREENS.map((screen) => screen.key);
const CACHE_MS = 3000; // how long a server reuses what it last read about the class

export const MIN_PASSWORD = 8;

/* On only with a password the dashboard accepts. A password that is set but too short leaves the tool as it
   is with the dashboard off, every step open, rather than locking students out of steps nobody can open. */
export function classroomOn(): boolean {
  return (process.env.INSTRUCTOR_PASSWORD || "").length >= MIN_PASSWORD;
}

export function defaultSettings(): ClassSettings {
  return {
    open: ["start"],
    ai: true,
    perStudent: Number(process.env.AI_MAX_CALLS_PER_STUDENT || 12),
    tokenBudget: Number(process.env.AI_TOKEN_BUDGET || 2_000_000),
  };
}

let cached: { at: number; value: ClassInfo } | null = null;

/* The class students are in now. Read at most every few seconds per server, so a room polling for
   which steps are open costs the store almost nothing. */
export async function currentClass(fresh = false): Promise<ClassInfo> {
  if (!classroomOn()) {
    const day = new Date().toISOString().slice(0, 10);
    return { id: "day-" + day, name: day, createdAt: 0, ...defaultSettings(), open: ALL_STEPS };
  }
  if (!fresh && cached && Date.now() - cached.at < CACHE_MS) return cached.value;
  const value = (await store().activeClass()) || (await store().startClass(new Date().toISOString().slice(0, 10), defaultSettings()));
  cached = { at: Date.now(), value };
  return value;
}

/* After the instructor changes the class, so this server does not wait for the cache. Others catch up within seconds. */
export function forgetClass(): void {
  cached = null;
}

/* Who a request is from: the signed-in UTORid when sign-in is on, otherwise the random id the browser sent. */
export function studentFrom(request: Request, browserId: unknown): Student {
  if (ssoEnabled()) {
    const utorid = sessionFrom(request);
    if (!utorid) throw new Failure(401, "signed_out");
    return { key: utorid, utorid };
  }
  if (typeof browserId !== "string" || !/^[a-z0-9-]{4,64}$/i.test(browserId)) throw new Failure(400, "bad_request");
  return { key: "b-" + browserId, utorid: null };
}

let tokenCache: { classId: string; at: number; value: number } | null = null;

/* Tokens the class has used, read at most every 10 seconds per server. */
export async function tokensUsed(classId: string): Promise<number> {
  if (tokenCache && tokenCache.classId === classId && Date.now() - tokenCache.at < 10_000) return tokenCache.value;
  const value = await store().tokensUsed(classId);
  tokenCache = { classId, at: Date.now(), value };
  return value;
}
