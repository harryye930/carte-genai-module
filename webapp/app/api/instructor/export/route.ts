/* GET /api/instructor/export
   Everything kept for the current class, as one JSON file: the class, every student's record and every
   call to Claude. */
import { currentClass } from "@/lib/classroom";
import { toFailure } from "@/lib/claude";
import { requireInstructor } from "@/lib/instructor";
import { store } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    requireInstructor(request);
    const current = await currentClass(true);
    const data = { exported: new Date().toISOString(), class: current, students: await store().students(current.id, 0), calls: await store().calls(current.id) };
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": "attachment; filename=\"class-" + current.id + ".json\"",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
