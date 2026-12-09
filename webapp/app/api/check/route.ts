/* POST /api/check  { prompt, id }
   Returns which of the six parts the prompt has, and one short tip: { parts, tip }. */
import { aiMode, checkPrompt, Failure, MAX_PROMPT_CHARS, toFailure } from "@/lib/claude";
import { countedId, readRequest, spend } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (aiMode() === "off") throw new Failure(503, "not_configured");
    const { prompt, id } = await readRequest(request, MAX_PROMPT_CHARS);
    await spend(countedId(request, id));
    return Response.json(await checkPrompt(prompt), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
