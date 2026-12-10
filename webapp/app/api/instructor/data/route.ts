/* GET /api/instructor/data?since=<ms>
   For the dashboard: the class, and the students whose record changed since `since` (all of them when
   it is 0). The dashboard keeps the rest from earlier answers and works out the counts itself, so each
   refresh reads only what changed. `now` is the time to send as `since` next time. */
import { firestoreConfigured, store } from "@/lib/store";
import { currentClass, tokensUsed } from "@/lib/classroom";
import { aiMode, MODEL, toFailure } from "@/lib/claude";
import { priceFor } from "@/lib/pricing";
import { requireInstructor } from "@/lib/instructor";
import { ssoEnabled } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OVERLAP_MS = 5000; // reads a little before `since`, so a write in flight is not missed

export async function GET(request: Request) {
  try {
    requireInstructor(request);
    const since = Number(new URL(request.url).searchParams.get("since") || 0);
    const now = Date.now();
    const current = await currentClass(true);
    const students = await store().students(current.id, since > 0 ? since - OVERLAP_MS : 0);
    return Response.json({
      now,
      class: current,
      students,
      tokensUsed: await tokensUsed(current.id),
      setup: { store: firestoreConfigured() ? "firestore" : "memory", sso: ssoEnabled(), ai: aiMode(), model: MODEL, price: priceFor(MODEL) },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
