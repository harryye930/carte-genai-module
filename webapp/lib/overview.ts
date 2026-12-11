/* The dashboard's counts, worked out in the instructor's browser from the students' records: who is on
   each step now, who has finished it, what they chose, and what they wrote. Nothing here is stored. */
import SCENARIO from "@/scenario";
import { SCREENS, SECTIONS, type ScreenKey } from "./flow";
import { ready } from "./log";
import { detect, partsFor } from "./parts";
import { has, type Answers, type PartId, type StoredReply } from "./state";
import type { StudentRecord } from "./store";

/* A student counts as here if the page has checked in within this long. It checks in every minute. */
export const HERE_MS = 2 * 60 * 1000;

export type Bar = { label: string; count: number; right?: boolean };
export type Chart = { title: string; total: number; bars: Bar[] };
export type Entry = { who: string; lines: { label: string; text: string }[] };
/* A headline number for a step's tile: "27 of 39 got the whole code handed over". */
export type Stat = { count: number; total: number; text: string };
export type StepView = {
  key: ScreenKey;
  index: number;
  habit: string;
  when: string; // before or after the lesson
  work: string; // which assignment
  here: number;
  done: number;
  stats: Stat[];
  charts: Chart[];
  entries: Entry[];
};
export type Totals = { joined: number; here: number; calls: number; tokensIn: number; tokensOut: number };

const PARTS = SCENARIO.ask.parts as { id: PartId; name: string }[];
const BEFORE = SCENARIO.review.before as { code: string[]; flawLines: number[]; handIn: string };
const AFTER = SCENARIO.review.after as { code: string[]; flawLines: number[]; decisions: string[]; predict: { options: { text: string; correct?: boolean }[] } };
const STEMS = SCENARIO.own.stems as { id: string; label: string }[];

export function who(record: StudentRecord): string {
  return record.utorid || "Browser " + record.key.slice(2, 8);
}

/* Counts each value; `order` puts known answers first, in their own order, even at zero. */
function tally(title: string, values: (string | null)[], order: string[] = [], right: (label: string) => boolean = () => false): Chart {
  const counts = new Map<string, number>(order.map((label) => [label, 0]));
  let total = 0;
  for (const value of values) {
    if (value === null) continue;
    counts.set(value, (counts.get(value) || 0) + 1);
    total += 1;
  }
  const bars = [...counts.entries()].map(([label, count]) => ({ label, count, right: right(label) || undefined }));
  const known = bars.filter((bar) => order.includes(bar.label));
  const others = bars.filter((bar) => !order.includes(bar.label)).sort((x, y) => y.count - x.count);
  return { title, total, bars: [...known, ...others] };
}

function replyKind(reply: StoredReply | undefined): string | null {
  if (!reply) return null;
  if (reply.failed || !reply.text) return "No live reply: shown an illustration";
  if (reply.gaveCode) return "Handed over the whole code";
  if (reply.asked) return "Asked them a question";
  return "Explained";
}
const REPLY_KINDS = ["Handed over the whole code", "Asked them a question", "Explained", "No live reply: shown an illustration"];

/* What Claude's check said was missing from the prompt a student sent, if it was that prompt it checked. */
function checkLine(a: Answers): { label: string; text: string }[] {
  const check = a.check2;
  if (!check || !check.parts || check.forPrompt !== (a.sent2 || "").trim()) return [];
  const missing = PARTS.filter((part) => !check.parts![part.id]);
  return [{ label: "Check", text: missing.length ? missing.map((part) => part.name + ": " + (check.notes?.[part.id] || "not found")).join("\n") : "All six parts found." }];
}

/* For each of the six parts, how many prompts have it. */
function partsChart(title: string, prompts: Record<PartId, boolean>[]): Chart {
  return { title, total: prompts.length, bars: PARTS.map((part) => ({ label: part.name, count: prompts.filter((found) => found[part.id]).length })) };
}

function lineLabel(code: string[], index: number): string {
  return "Line " + (index + 1) + ": " + (code[index] || "").trim();
}

function chartsFor(key: ScreenKey, students: StudentRecord[]): { charts: Chart[]; entries: Entry[] } {
  const all = students.map((record) => ({ record, a: record.answers || {} }));
  switch (key) {
    case "ask-before": {
      const sent = all.filter(({ a }) => has(a, "sent1"));
      return {
        charts: [
          tally("What the AI did with their prompt", sent.map(({ a }) => replyKind(a.reply1)), REPLY_KINDS),
          partsChart("What their prompts had (a keyword guess)", sent.map(({ a }) => detect(a.sent1))),
        ],
        entries: sent.map(({ record, a }) => ({ who: who(record), lines: [{ label: "Prompt", text: a.sent1 || "" }, { label: "Reply", text: a.reply1?.text || "(illustration)" }] })),
      };
    }
    case "ask-after": {
      const sent = all.filter(({ a }) => has(a, "sent2"));
      return {
        charts: [
          partsChart("What their prompts had", sent.map(({ a }) => partsFor(a, "sent2"))),
          tally("What the AI did with their prompt", sent.map(({ a }) => replyKind(a.reply2)), REPLY_KINDS),
        ],
        entries: sent.map(({ record, a }) => ({
          who: who(record),
          lines: [{ label: "Prompt", text: a.sent2 || "" }, { label: "Reply", text: a.reply2?.text || "(illustration)" }, ...checkLine(a)],
        })),
      };
    }
    case "review-before": {
      const picked = all.map(({ a }) => (typeof a.beforePick !== "number" ? null : a.beforePick < 0 ? BEFORE.handIn : lineLabel(BEFORE.code, a.beforePick)));
      const right = BEFORE.flawLines.map((line) => lineLabel(BEFORE.code, line));
      return { charts: [tally("Hand it in, or change a line", picked, [BEFORE.handIn, ...right], (label) => right.includes(label))], entries: [] };
    }
    case "review-after": {
      const options = AFTER.predict.options;
      const firstGuess = all.map(({ a }) => (typeof a.firstPrediction === "number" ? options[a.firstPrediction]?.text ?? null : null));
      const found = all.map(({ a }) => (typeof a.line !== "number" ? null : AFTER.flawLines.includes(a.line) ? "Clicked a line with the mistake" : "Clicked another line"));
      const decided = all.map(({ a }) => (typeof a.decision === "number" ? AFTER.decisions[a.decision] ?? null : null));
      return {
        charts: [
          tally("The check they chose first", firstGuess, options.map((option) => option.text), (label) => Boolean(options.find((option) => option.text === label)?.correct)),
          tally("Found the mistake", found, ["Clicked a line with the mistake", "Clicked another line"], (label) => label === "Clicked a line with the mistake"),
          tally("What they decided to do with the code", decided, AFTER.decisions),
        ],
        entries: [],
      };
    }
    case "own-before": {
      const wrote = all.filter(({ a }) => has(a, "note1"));
      return { charts: [], entries: wrote.map(({ record, a }) => ({ who: who(record), lines: [{ label: "Note", text: a.note1 || "" }] })) };
    }
    case "own-after": {
      const filled = STEMS.map((stem) => ({ label: stem.label, count: all.filter(({ a }) => has(a, ("own_" + stem.id) as "own_used")).length }));
      const wrote = all.filter(({ a }) => STEMS.some((stem) => has(a, ("own_" + stem.id) as "own_used")));
      return {
        charts: [{ title: "Lines written", total: wrote.length, bars: filled }],
        entries: wrote.map(({ record, a }) => ({ who: who(record), lines: STEMS.map((stem) => ({ label: stem.label, text: ((a as Record<string, string | undefined>)["own_" + stem.id] || "").trim() })).filter((line) => line.text) })),
      };
    }
    default:
      return { charts: [], entries: [] };
  }
}

/* The one or two numbers that say most about a step, shown on its tile beside its button. */
function headlines(key: ScreenKey, students: StudentRecord[]): Stat[] {
  const all = students.map((record) => record.answers || {});
  const count = (list: typeof all, test: (a: (typeof all)[number]) => boolean) => list.filter(test).length;
  switch (key) {
    case "ask-before": {
      const sent = all.filter((a) => has(a, "sent1"));
      return [{ count: count(sent, (a) => Boolean(a.reply1?.gaveCode)), total: sent.length, text: "got the whole code handed over" }];
    }
    case "ask-after": {
      const sent = all.filter((a) => has(a, "sent2"));
      return [{ count: count(sent, (a) => { const found = partsFor(a, "sent2"); return PARTS.every((part) => found[part.id]); }), total: sent.length, text: "prompts had all six parts" }];
    }
    case "review-before": {
      const picked = all.filter((a) => typeof a.beforePick === "number");
      return [
        { count: count(picked, (a) => a.beforePick === -1), total: picked.length, text: "handed the code in as it was" },
        { count: count(picked, (a) => BEFORE.flawLines.includes(a.beforePick as number)), total: picked.length, text: "clicked the line with the mistake" },
      ];
    }
    case "review-after": {
      const guessed = all.filter((a) => typeof a.firstPrediction === "number");
      const clicked = all.filter((a) => typeof a.line === "number");
      return [
        { count: count(guessed, (a) => Boolean(AFTER.predict.options[a.firstPrediction as number]?.correct)), total: guessed.length, text: "chose a check that could catch it, first time" },
        { count: count(clicked, (a) => AFTER.flawLines.includes(a.line as number)), total: clicked.length, text: "found the mistake" },
      ];
    }
    case "own-before": {
      // Out of the students who have reached this step.
      const reached = students.filter((record) => record.step >= SCREENS.findIndex((screen) => screen.key === key)).map((record) => record.answers || {});
      return [{ count: count(reached, (a) => has(a, "note1")), total: reached.length, text: "wrote their usual note" }];
    }
    case "own-after": {
      const reached = students.filter((record) => record.step >= SCREENS.findIndex((screen) => screen.key === key)).map((record) => record.answers || {});
      return [{ count: count(reached, (a) => STEMS.every((stem) => has(a, ("own_" + stem.id) as "own_used"))), total: reached.length, text: "wrote all three lines" }];
    }
    default:
      return [];
  }
}

/* Finished a step: what the tool asks for before Next. The last step has no Next, so it is finished when all three lines are written. */
function finished(key: ScreenKey, record: StudentRecord): boolean {
  const a = record.answers || {};
  if (key === "start") return false;
  if (key === "own-after") return STEMS.every((stem) => has(a, ("own_" + stem.id) as "own_used"));
  return ready(key, a) === true;
}

export function stepViews(students: StudentRecord[], now: number): StepView[] {
  return SCREENS.map((screen, index) => {
    const { charts, entries } = chartsFor(screen.key, students);
    return {
      key: screen.key,
      index,
      habit: SECTIONS[screen.section],
      when: screen.task === "current" ? "Before the lesson" : screen.task === "next" ? "After the lesson" : "",
      work: screen.task === "current" ? SCENARIO.current.title : screen.task === "next" ? SCENARIO.next.title : "",
      here: students.filter((record) => record.step === index && now - record.lastSeen < HERE_MS).length,
      done: students.filter((record) => finished(screen.key, record)).length,
      stats: headlines(screen.key, students),
      charts,
      entries,
    };
  });
}

export function totals(students: StudentRecord[], now: number): Totals {
  const sum = (pick: (record: StudentRecord) => number) => students.reduce((total, record) => total + (pick(record) || 0), 0);
  const tokensIn = sum((record) => record.tokensIn);
  const tokensOut = sum((record) => record.tokensOut);
  return {
    joined: students.length,
    here: students.filter((record) => now - record.lastSeen < HERE_MS).length,
    calls: sum((record) => record.calls),
    tokensIn,
    tokensOut,
  };
}
