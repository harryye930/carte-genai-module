/* The student's log: three boxes that fill in as they work on the next assignment, and that they
   copy at the end. The tasks on your current assignment are not logged: they are where students meet the
   problem, and what they did there stays on their own screen.
   Also the rule for whether a screen is finished and the student may move on. */
import SCENARIO from "@/scenario";
import type { ScreenKey } from "./flow";
import { has, type Answers, type TextKey } from "./state";

const AFTER = SCENARIO.review.after;
const OPTIONS = AFTER.predict.options as { text: string; correct?: boolean }[];
const RIGHT = OPTIONS.find((option) => option.correct)!;
const STEMS = SCENARIO.own.stems as { id: string; label: string }[];

/* `clamp` shortens a long box in the side panel. The copied log always has all of it. */
export type LogBox = { title: string; lines: string[]; hint: string; section: number; clamp?: boolean };

export const LOG_TITLE = "My log";
export const LOG_HINT = "What came from you on it, after each lesson. You will need it in Own.";
/* On a screen about your current assignment, the log is folded away and says only this. */
export const LOG_LATER = "It starts after the lesson. Nothing from your current assignment goes in it: that stays on your screen.";

export function logBoxes(a: Answers): LogBox[] {
  const firstGuess = typeof a.firstPrediction === "number" ? OPTIONS[a.firstPrediction] : null;
  const review: string[] = [];
  if (firstGuess) review.push("Before seeing the code I chose to check: " + firstGuess.text + ".");
  if (firstGuess && a.checked && !firstGuess.correct) review.push("A check that could catch a mistake: " + RIGHT.text + ".");
  if (typeof a.line === "number") {
    review.push(AFTER.flawLines.includes(a.line)
      ? "I found the mistake on line " + (a.line + 1) + ": " + AFTER.result + "."
      : "I clicked line " + (a.line + 1) + ". The mistake was on line " + (AFTER.flawLines[0] + 1) + ": " + AFTER.result + ".");
  }
  if (typeof a.decision === "number") review.push("I decided to " + AFTER.decisions[a.decision].charAt(0).toLowerCase() + AFTER.decisions[a.decision].slice(1) + ".");
  const statement = STEMS.filter((stem) => has(a, ("own_" + stem.id) as TextKey)).map((stem) => stem.label + ": " + (a[("own_" + stem.id) as TextKey] || "").trim());
  return [
    { title: "1. The prompt I sent", lines: has(a, "sent2") ? [(a.sent2 || "").trim()] : [], hint: "You write it in Ask.", section: 1, clamp: true },
    { title: "2. What I expected, and what I found", lines: review, hint: "You write it in Review.", section: 2 },
    { title: "3. My three lines", lines: statement, hint: "You write them in Own.", section: 3 },
  ];
}

export function logText(a: Answers): string {
  return SCENARIO.next.title + "\n\n" + logBoxes(a).map((box) => box.title + "\n" + (box.lines.length ? box.lines.join("\n") : "(empty)")).join("\n\n");
}

/* true if the student may leave this screen, otherwise what to tell them. */
export function ready(key: ScreenKey, a: Answers): true | string {
  switch (key) {
    case "ask-before": return has(a, "sent1") || "Type the prompt you would usually send, then press Send.";
    case "ask-after": return has(a, "sent2") || "Write your prompt, then press Send.";
    case "review-before": return typeof a.beforePick === "number" || "Press Hand it in, or click the line you would change.";
    case "review-after":
      if (!a.checked) return "Choose the check you would add, then press Check.";
      if (!a.shown || typeof a.line !== "number") return "Show the code and click a line, even if you are not sure.";
      return typeof a.decision === "number" || "Choose what you would do with the agent's code.";
    case "own-before": return has(a, "note1") || "Write the note you would usually write.";
    case "own-after": return (has(a, "own_used") && has(a, "own_changed") && has(a, "own_decision")) || "Write your three lines, then press Finish.";
    default: return true;
  }
}
