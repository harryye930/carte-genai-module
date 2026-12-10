/* POST /api/instructor/class
   Changes the class:
     { action: "open", step }                               opens one step for everyone. It stays open: a step is
                                                            never locked again, so slower students can finish it.
     { action: "settings", ai?, perStudent?, tokensPerStudent? }  live AI on or off, and each student's limits
     { action: "new", name }                                 starts a new session, with every step but Start locked
   Returns the class as it now is. */
import { currentClass, defaultSettings, forgetClass } from "@/lib/classroom";
import { Failure, toFailure } from "@/lib/claude";
import { SCREENS, type ScreenKey } from "@/lib/flow";
import { requireInstructor } from "@/lib/instructor";
import { store, type ClassSettings } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STEPS = SCREENS.map((screen) => screen.key);

function count(value: unknown, max: number): number | undefined {
  if (value === undefined) return undefined;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > max) throw new Failure(400, "bad_request");
  return number;
}

export async function POST(request: Request) {
  try {
    requireInstructor(request);
    let body: Record<string, unknown>;
    try { body = await request.json(); } catch { throw new Failure(400, "bad_request"); }
    const current = await currentClass(true);

    if (body.action === "open") {
      const step = body.step as ScreenKey;
      if (!STEPS.includes(step) || step === "start") throw new Failure(400, "bad_request");
      if (body.open === false) throw new Failure(400, "cannot_lock");
      const open = new Set(current.open);
      open.add(step);
      await store().updateClass(current.id, { open: STEPS.filter((key) => open.has(key)) });
    } else if (body.action === "settings") {
      const patch: Partial<ClassSettings> = {};
      if (body.ai !== undefined) {
        if (typeof body.ai !== "boolean") throw new Failure(400, "bad_request");
        patch.ai = body.ai;
      }
      const perStudent = count(body.perStudent, 1000);
      const tokensPerStudent = count(body.tokensPerStudent, 10_000_000);
      if (perStudent !== undefined) patch.perStudent = perStudent;
      if (tokensPerStudent !== undefined) patch.tokensPerStudent = tokensPerStudent;
      await store().updateClass(current.id, patch);
    } else if (body.action === "new") {
      const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
      if (!name) throw new Failure(400, "bad_request");
      await store().startClass(name, defaultSettings());
    } else {
      throw new Failure(400, "bad_request");
    }

    forgetClass();
    return Response.json({ class: await currentClass(true) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
