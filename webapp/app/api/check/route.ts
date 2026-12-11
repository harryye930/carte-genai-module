/* POST /api/check  { prompt, id }
   Returns which of the six parts the prompt has, and a sentence about each: { parts, notes }. The call is recorded. */
import { aiMode, checkPrompt, Failure, MAX_PROMPT_CHARS, toFailure } from "@/lib/claude";
import { readRequest, record, spend } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (aiMode() === "off") throw new Failure(503, "not_configured");
    const { prompt, id } = await readRequest(request, MAX_PROMPT_CHARS);
    const spent = await spend(request, id);
    try {
      const { parts, notes, usage } = await checkPrompt(prompt);
      await record(spent, usage, { kind: "check", prompt, parts, notes, outcome: "ok" });
      return Response.json({ parts, notes }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      await record(spent, null, { kind: "check", prompt, outcome: toFailure(error).code });
      throw error;
    }
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
