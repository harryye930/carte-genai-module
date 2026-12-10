/* Server only. Caps on calls to Claude, and the record of each call.

   Before a call: the session must have live AI on, and the student must be under both of their limits: their
   number of calls and their tokens. A student at either limit gets the illustrated replies; the rest of the
   class carries on. The counts are kept in the store (lib/store.ts), by session: with the control room on,
   the session the instructor started; otherwise the day.

   After a call: its tokens are added to the student. With the dashboard on, the call itself is kept too:
   what was sent, what came back. The dashboard shows the totals and can change the caps.

   Set a spend limit on the API key's workspace in the Anthropic Console as well. That is the hard stop. */
import { Failure } from "./claude";
import { classroomOn, currentClass, studentFrom } from "./classroom";
import { store, type CallRecord, type Student, type Usage } from "./store";

export type Spent = { classId: string; student: Student };

/* Checks the caps and counts one call. Throws a Failure when a cap is reached. */
export async function spend(request: Request, browserId: string): Promise<Spent> {
  const student = studentFrom(request, browserId);
  const current = await currentClass();
  if (!current.ai) throw new Failure(503, "ai_off");
  await store().takeCall(current.id, student, { calls: current.perStudent, tokens: current.tokensPerStudent });
  return { classId: current.id, student };
}

/* Adds a finished call's tokens to the student and, with the dashboard on, keeps the call. Never throws:
   a reply the student already has is not taken back because it could not be recorded. */
export async function record(spent: Spent, usage: Usage | null, call: Omit<CallRecord, "tokensIn" | "tokensOut">): Promise<void> {
  const used = usage || { input: 0, output: 0 };
  try {
    await store().recordCall(spent.classId, spent.student, used, classroomOn() ? { ...call, tokensIn: used.input, tokensOut: used.output } : null);
  } catch (error) {
    console.error("Could not record a call:", error instanceof Error ? error.message : typeof error);
  }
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
