/* What a student has typed and chosen. It lives in their browser only (localStorage). */

export type PartId = "difficulty" | "context" | "role" | "level" | "protocol" | "guardrail";
export type Parts = Record<PartId, boolean>;

/* A live reply from Claude, kept so that Back and Next do not ask again for the same prompt. */
export type StoredReply = { forPrompt: string; text?: string; gaveCode?: boolean; asked?: boolean; failed?: boolean };
export type StoredCheck = { forPrompt: string; parts?: Parts; tip?: string; failed?: boolean };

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
};

/* The answers that are plain text typed into a field. */
export type TextKey = "prompt1" | "prompt2" | "note1" | "own_used" | "own_changed" | "own_decision";

export type State = { step: number; a: Answers };

export const EMPTY: State = { step: 0, a: {} };

export function has(a: Answers, key: TextKey | "sent1" | "sent2"): boolean {
  const value = a[key];
  return typeof value === "string" && value.trim().length > 0;
}
