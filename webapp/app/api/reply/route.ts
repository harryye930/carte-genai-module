/* POST /api/reply  { prompt, id }
   Streams Claude's reply to a student's prompt as lines of JSON:
     {"t":"delta","text":"..."}   a piece of the reply, as it is written
     {"t":"done","gaveCode":true,"asked":false}
     {"t":"error","code":"refused"}
   Errors before the reply starts (no key, a limit reached) come back as a normal JSON error.
   Once it has finished, the call is recorded (lib/limits.ts). */
import { aiMode, describeReply, Failure, MAX_PROMPT_CHARS, streamReply, toFailure } from "@/lib/claude";
import { readRequest, record, spend } from "@/lib/limits";
import type { Usage } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (aiMode() === "off") throw new Failure(503, "not_configured");
    const { prompt, id } = await readRequest(request, MAX_PROMPT_CHARS);
    const spent = await spend(request, id);

    const encoder = new TextEncoder();
    const line = (data: object) => encoder.encode(JSON.stringify(data) + "\n");
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        let text = "";
        let usage: Usage | null = null;
        try {
          for await (const piece of streamReply(prompt, (used) => { usage = used; })) {
            text += piece;
            controller.enqueue(line({ t: "delta", text: piece }));
          }
          const described = describeReply(text);
          controller.enqueue(line({ t: "done", ...described }));
          await record(spent, usage, { kind: "reply", prompt, reply: text, ...described, outcome: "ok" });
        } catch (error) {
          const failure = toFailure(error);
          controller.enqueue(line({ t: "error", code: failure.code }));
          await record(spent, usage, { kind: "reply", prompt, reply: text || undefined, outcome: failure.code });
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
