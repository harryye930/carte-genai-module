/* POST /api/progress  { id, step, answers? }
   Saves where a student is and, when they have changed, their answers, for the instructor dashboard.
   The page sends it when something changes, and every minute so the dashboard knows who is still here.
   Does nothing when the dashboard is off. */
import { classroomOn, currentClass, studentFrom } from "@/lib/classroom";
import { Failure, toFailure } from "@/lib/claude";
import { SCREENS } from "@/lib/flow";
import { ANSWER_KEYS, type Answers } from "@/lib/state";
import { store } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 100_000;

/* Only the known answer fields, and only if the whole is a reasonable size. */
function cleanAnswers(value: unknown): Answers | undefined {
  if (value === undefined) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Failure(400, "bad_request");
  if (JSON.stringify(value).length > MAX_BYTES) throw new Failure(413, "too_long");
  const source = value as Record<string, unknown>;
  return Object.fromEntries(ANSWER_KEYS.filter((key) => source[key] !== undefined).map((key) => [key, source[key]])) as Answers;
}

export async function POST(request: Request) {
  try {
    if (!classroomOn()) return new Response(null, { status: 204 });
    let body: { id?: unknown; step?: unknown; answers?: unknown };
    try { body = await request.json(); } catch { throw new Failure(400, "bad_request"); }
    const student = studentFrom(request, body.id);
    const step = Number(body.step);
    if (!Number.isInteger(step) || step < 0 || step >= SCREENS.length) throw new Failure(400, "bad_request");
    const current = await currentClass();
    await store().saveProgress(current.id, student, step, cleanAnswers(body.answers));
    return Response.json({ id: current.id, open: current.open }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
