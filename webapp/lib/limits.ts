/* Server only. Caps on how many calls to Claude one student, and the whole class, can make.
   A student is their UTORid when sign-in is switched on (lib/session.ts), and otherwise their browser.

   Counting needs a place to keep the counts:
   - With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, counts are kept in Upstash Redis.
     Use this on serverless hosting such as Vercel, where each request may run on a different instance.
   - Otherwise counts are kept in memory. That holds on one machine (your laptop, one Node server)
     and resets when the process restarts.

   Set a spend limit on the API key's workspace in the Anthropic Console as well. That is the hard stop. */
import { Failure } from "./claude";
import { limitId, sessionFrom, ssoEnabled } from "./session";

const PER_STUDENT = Number(process.env.AI_MAX_CALLS_PER_STUDENT || 12);
const TOTAL = Number(process.env.AI_MAX_CALLS_TOTAL || 3000);
const WINDOW_SECONDS = 24 * 60 * 60;

const memory = { perStudent: new Map<string, number>(), total: 0 };

function useRedis(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

/* Who a call is counted against: the signed-in student, or with sign-in off, the id the browser sent.
   Throws when sign-in is on and the call carries no valid sign-in. */
export function countedId(request: Request, browserId: string): string {
  if (!ssoEnabled()) return browserId;
  const utorid = sessionFrom(request);
  if (!utorid) throw new Failure(401, "signed_out");
  return limitId(utorid);
}

/* Counts one call for this student. Throws a Failure when a cap is reached. */
export async function spend(id: string): Promise<void> {
  if (useRedis()) {
    const { Redis } = await import("@upstash/redis");
    const redis = Redis.fromEnv();
    const day = new Date().toISOString().slice(0, 10);
    const studentKey = "aro:" + day + ":student:" + id;
    const totalKey = "aro:" + day + ":total";
    const used = await redis.incr(studentKey);
    if (used === 1) await redis.expire(studentKey, WINDOW_SECONDS);
    if (used > PER_STUDENT) throw new Failure(429, "student_limit");
    const all = await redis.incr(totalKey);
    if (all === 1) await redis.expire(totalKey, WINDOW_SECONDS);
    if (all > TOTAL) throw new Failure(429, "class_limit");
    return;
  }
  const used = memory.perStudent.get(id) || 0;
  if (used >= PER_STUDENT) throw new Failure(429, "student_limit");
  if (memory.total >= TOTAL) throw new Failure(429, "class_limit");
  memory.perStudent.set(id, used + 1);
  memory.total += 1;
}

/* Reads and checks the body of a request to /api/reply or /api/check. */
export async function readRequest(request: Request, maxChars: number): Promise<{ prompt: string; id: string }> {
  let body: unknown;
  try { body = await request.json(); } catch { throw new Failure(400, "bad_request"); }
  const data = (body || {}) as { prompt?: unknown; id?: unknown };
  const prompt = typeof data.prompt === "string" ? data.prompt.trim() : "";
  const id = typeof data.id === "string" && data.id.length <= 64 ? data.id : "";
  if (!prompt || !id) throw new Failure(400, "bad_request");
  if (prompt.length > maxChars) throw new Failure(413, "too_long");
  return { prompt, id };
}
