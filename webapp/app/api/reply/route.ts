/* POST /api/reply  { prompt, id }
   Streams Claude's reply to a student's prompt as lines of JSON:
     {"t":"delta","text":"..."}   a piece of the reply, as it is written
     {"t":"done","gaveCode":true,"asked":false}
     {"t":"error","code":"refused"}
   Errors before the reply starts (no key, a limit reached) come back as a normal JSON error. */
import { aiMode, describeReply, Failure, MAX_PROMPT_CHARS, streamReply, toFailure } from "@/lib/claude";
import { countedId, readRequest, spend } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (aiMode() === "off") throw new Failure(503, "not_configured");
    const { prompt, id } = await readRequest(request, MAX_PROMPT_CHARS);
    await spend(countedId(request, id));

    const encoder = new TextEncoder();
    const line = (data: object) => encoder.encode(JSON.stringify(data) + "\n");
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        let text = "";
        try {
          for await (const piece of streamReply(prompt)) {
            text += piece;
            controller.enqueue(line({ t: "delta", text: piece }));
          }
          controller.enqueue(line({ t: "done", ...describeReply(text) }));
        } catch (error) {
          controller.enqueue(line({ t: "error", code: toFailure(error).code }));
        }
        controller.close();
      },
    });
    return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (error) {
    const failure = toFailure(error);
    return Response.json({ error: failure.code }, { status: failure.status });
  }
}
