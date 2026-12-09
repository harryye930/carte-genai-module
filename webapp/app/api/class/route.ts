/* GET /api/class
   Which steps students may open now: { id, open }. The page asks every few seconds, so a step the
   instructor opens appears on every screen without a reload. */
import { currentClass } from "@/lib/classroom";
import { toFailure } from "@/lib/claude";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const current = await currentClass();
    return Response.json({ id: current.id, open: current.open }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
