"use client";

/* The two Own screens. Before the lesson, on your current assignment: the note the student would usually write.
   After it, on the next assignment: three lines written from the log, and the log to keep. No model is called. */
import { logText } from "@/lib/log";
import type { TextKey } from "@/lib/state";
import { CopyButton, Exercise, Field, ForComparison, Head, Mine, Pause, S, Turn, usePractice } from "./ui";

const STEMS = S.own.stems as { id: string; label: string; example: string; hint?: string; help: string }[];
const RECAP = S.own.recap as { ask: string; agent: string; found: string; shown: string; decided: string[] };
const AFTER = S.review.after as { flawLines: number[] };

export function OwnBefore() {
  return (
    <>
      <Head title="Hand in your current assignment" art="you-note">
        <p className="lead">{S.own.before}</p>
      </Head>
      {/* The handout asks for this note in its last line. Students have read it twice by now, so it is folded. */}
      <Exercise task="current" fold />
      <Turn>
        <Field name="note1" label="Write your AI-use note as if you just finished writing this homework" rows={3} />
      </Turn>
      <Pause />
    </>
  );
}

export function OwnAfter() {
  const { a } = usePractice();
  return (
    <>
      <Head title="Hand in your next assignment" art="you-cheer">
        <p className="lead">{S.own.after}</p>
      </Head>
      <Exercise task="next" fold />
      <Turn>
        <p className="lead">{S.own.now}</p>
        {/* What happened, right above the lines that say it: the disclosure is written from it. */}
        <Mine label={S.own.recapLabel}><Recap /></Mine>
        {STEMS.map((stem) => <Field key={stem.id} name={("own_" + stem.id) as TextKey} label={stem.label + (stem.hint ? " (" + stem.hint + ")" : "")} hint={stem.help} rows={2} />)}
        {/* Both are about your current assignment, one click away and marked with it, so they are not mistaken for the next assignment. */}
        <ForComparison task="current" example title={S.own.example} art="b-note">
          {STEMS.map((stem) => <p key={stem.id}><strong>{stem.label + ": "}</strong>{stem.example}</p>)}
        </ForComparison>
        {a.note1 ? <ForComparison task="current" title={S.own.earlier}><p className="quote-text">{a.note1}</p></ForComparison> : null}
      </Turn>
      {/* Why telling your part from the AI's matters. Only to think about: nothing is written or checked. */}
      <Turn think>
        {(S.own.reflect as string[]).map((question) => <p key={question} className="lead">{question}</p>)}
      </Turn>
      <Turn>
        <h2>Keep your log</h2>
        <p>{S.own.keepLog}</p>
        <div className="row"><CopyButton className="primary" label="Copy my log" text={() => logText(a)} /></div>
      </Turn>
    </>
  );
}

/* How the student got here on the next assignment, from their own answers in Ask and Review. */
function Recap() {
  const { a } = usePractice();
  const picked = typeof a.line === "number";
  const lines = [
    a.sent2 ? RECAP.ask : null,
    RECAP.agent,
    picked ? (AFTER.flawLines.includes(a.line!) ? RECAP.found : RECAP.shown) : null,
    typeof a.decision === "number" ? RECAP.decided[a.decision] : null,
  ].filter((line): line is string => Boolean(line));
  return <ul className="story">{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
}
