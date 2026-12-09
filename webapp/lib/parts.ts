/* Which of the six parts a prompt has, and which illustrated reply goes with it.
   Used in the browser, and by the server for its canned replies when MOCK_AI is set. */
import SCENARIO from "@/scenario";
import type { Answers, PartId, Parts } from "./state";

const PART_LIST = SCENARIO.ask.parts as { id: PartId; name: string; example: string; pattern: string }[];

/* A guess from keywords. It is instant and needs no server, and it is sometimes wrong. */
export function detect(text: string | undefined): Parts {
  const found = {} as Parts;
  PART_LIST.forEach((part) => { found[part.id] = new RegExp(part.pattern, "i").test(text || ""); });
  return found;
}

/* On the next assignment the student has some code of their own, and "what you have" means the
   assignment and that code. The keyword check asks for the code; the assignment's name is in it. */
const OWN_CODE = new RegExp(SCENARIO.next.codePattern, "i");
export function detectNext(text: string | undefined): Parts {
  const found = detect(text);
  found.context = found.context && OWN_CODE.test(text || "");
  return found;
}

/* The parts of a prompt. The prompt for your current assignment (sent1) is judged by keywords only: its parts
   are never shown, because the six parts have not been taught yet. For the next assignment's prompt,
   Claude's check wins if there is one for exactly this text, and what the student corrected by
   clicking a part wins over both. The clicks belong to the text in the box, so they count for the
   prompt that was sent only while the box still holds it. */
export function partsFor(a: Answers, promptKey: "sent1" | "prompt2" | "sent2"): Parts {
  const text = (a[promptKey] || "").trim();
  if (promptKey === "sent1") return detect(text);
  const found = detectNext(text);
  const checked = a.check2;
  if (checked && checked.parts && checked.forPrompt === text) {
    PART_LIST.forEach((part) => { found[part.id] = Boolean(checked.parts![part.id]); });
  }
  if (text === (a.prompt2 || "").trim()) {
    const over = a.over2 || {};
    (Object.keys(over) as PartId[]).forEach((id) => { found[id] = Boolean(over[id]); });
  }
  return found;
}

export type ReplyKind = "code" | "lecture" | "noContext" | "wrongPlace" | "tutorJargon" | "tutorPlain";

/* The illustrated reply for a prompt with these parts. The first gap in this order decides. */
export function replyKind(parts: Parts): ReplyKind {
  if (!parts.guardrail) return "code";
  if (!parts.protocol) return "lecture";
  if (!parts.context) return "noContext";
  if (!parts.difficulty) return "wrongPlace";
  return parts.level ? "tutorPlain" : "tutorJargon";
}

/* Code that defines a whole function: the answer handed over, not the form of one step. */
export function isWholeFunction(code: string): boolean {
  return /^\s*def \w+\s*\(/m.test(code);
}

/* What kind of reply a real one was, from its text. It handed over the code only if it wrote out a
   whole function; a tutor showing the form of one check has not. */
export function describeReply(text: string): { gaveCode: boolean; asked: boolean } {
  const gaveCode = isWholeFunction(text);
  /* A tutoring reply often follows its question with "Tell me your thinking", so a question
     anywhere counts, as long as the reply did not also hand over code. */
  const asked = !gaveCode && /\?(\s|$|["'”)*_])/.test(text);
  return { gaveCode, asked };
}
