/* What a student has typed and chosen. It lives in their browser (localStorage), and when the instructor
   dashboard is on, a copy is saved on the server for the class (lib/store.ts). */

export type PartId = "difficulty" | "context" | "role" | "level" | "protocol" | "guardrail";
export type Parts = Record<PartId, boolean>;

/* A live reply from Claude, kept so that Back and Next do not ask again for the same prompt. */
export type StoredReply = { forPrompt: string; text?: string; gaveCode?: boolean; asked?: boolean; failed?: boolean };
/* Claude's check of the six parts: which it found, and what it said about each (`notes`). */
export type StoredCheck = { forPrompt: string; parts?: Parts; notes?: Partial<Record<PartId, string>>; failed?: boolean };

export type Answers = {
  // Ask. prompt1 is for your current assignment, prompt2 for the next assignment. sent1 and sent2 are the
  // prompts as they were when the student pressed Send: the reply is for that text.
  prompt1?: string;
  prompt2?: string;
  sent1?: string;
  sent2?: string;
  over2?: Partial<Parts>;
  reply1?: StoredReply;
  reply2?: StoredReply;
  check2?: StoredCheck;
  // Review. beforePick is the line the student would change in this week's code, or -1 to hand it in.
  beforePick?: number;
  prediction?: number;
  firstPrediction?: number;
  attempts?: number;
  lastChecked?: number;
  checked?: boolean;
  shown?: boolean;
  line?: number;
  decision?: number;
  // Own
  note1?: string;
  own_used?: string;
  own_changed?: string;
  own_decision?: string;
  // The student pressed Finish on the last screen, and sees the congratulations in its place.
  finished?: boolean;
};

/* Every key of Answers. The server keeps only these when a student's answers are saved. */
export const ANSWER_KEYS: (keyof Answers)[] = [
  "prompt1", "prompt2", "sent1", "sent2", "over2", "reply1", "reply2", "check2",
  "beforePick", "prediction", "firstPrediction", "attempts", "lastChecked", "checked", "shown", "line", "decision",
  "note1", "own_used", "own_changed", "own_decision", "finished",
];

/* The answers that are plain text typed into a field. */
export type TextKey = "prompt1" | "prompt2" | "note1" | "own_used" | "own_changed" | "own_decision";

export type State = { step: number; a: Answers };

export const EMPTY: State = { step: 0, a: {} };

export function has(a: Answers, key: TextKey | "sent1" | "sent2"): boolean {
  const value = a[key];
  return typeof value === "string" && value.trim().length > 0;
}
