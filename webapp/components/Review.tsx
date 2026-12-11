"use client";

/* The two Review screens. Nothing here calls a model: the agent's work is fixed text, so that every
   student reviews the same code.
   - Before the lesson, on your current assignment, the agent's code is shown at once, the way coding tools
     usually show it, and the student decides whether to hand it in.
   - After the lesson, on the next assignment, the order is checkpoint-before-reveal: the agent's
     report (no code), the checkpoint (say what it should do, be checked), and only then the code.
     Checkpoint must never show the code: Reveal is drawn only once the prediction has been checked. */
import { AgentCode, Art, Card, Choices, CodeLines, Exercise, Head, Pause, S, Session, Turn, usePractice } from "./ui";

const B = S.review.before;
const A = S.review.after;
type Option = { text: string; correct?: boolean; hint?: string };
const OPTIONS = A.predict.options as Option[];
const RIGHT = OPTIONS.find((option) => option.correct)!;
const CHANGED = (A.fix as string[]).map((line, i) => (line !== A.code[i] ? i : -1)).filter((i) => i >= 0);

/* What the student asked the agent for, and what it reported, as a chat: the student on the right,
   the agent in a violet bubble on the left. On the next assignment the agent's test file is one click away. */
function AgentReport({ request, run, summary, tests, testFile }: { request: string; run: string[]; summary: string; tests?: string[]; testFile?: string }) {
  return (
    <div className="chat">
      <div className="said">
        <p className="label">You asked the agent</p>
        <p>{request}</p>
      </div>
      <div className="reply">
        <Art name="agent-done" height={130} />
        <div className="reply-body">
          <p className="who">The agent</p>
          <div className="run">
            {run.map((line) => <p key={line} className={/passed/.test(line) ? "" : "muted"}>{line}</p>)}
          </div>
          <p>{summary}</p>
          {tests ? (
            <details className="tests">
              <summary>{"Open its tests: " + testFile}</summary>
              <AgentCode label={testFile || "Its tests"}><CodeLines lines={tests} /></AgentCode>
            </details>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* Before the lesson: the report and the code together. Hand it in, or click the line you would change. */
export function ReviewBefore() {
  const { a, set } = usePractice();
  const pick = a.beforePick;
  return (
    <>
      <Head title="You asked the agent to write quiz_average. It says it is done." art="you-laptop" />
      {/* The assignment first, then the conversation with the agent: students judge the code against it, not from memory. */}
      <Exercise task="current" />
      <AgentReport request={B.request} run={B.run} summary={B.summary} />
      <Turn>
        <p className="lead">{B.question}</p>
        <AgentCode label="The agent's code">
          <CodeLines lines={B.code} picked={typeof pick === "number" && pick >= 0 ? pick : null} onPick={(index) => set({ beforePick: index })} />
        </AgentCode>
        <div className="row">
          <button type="button" className={"choice" + (pick === -1 ? " on" : "")} aria-pressed={pick === -1} onClick={() => set({ beforePick: -1 })}>{B.handIn}</button>
        </div>
      </Turn>
      {typeof pick === "number" ? (
        <>
          <p className="lead">{(pick === -1 ? B.chosen.handIn : B.chosen.line.replace("{n}", String(pick + 1))) + " " + B.chosen.next}</p>
          <Pause />
        </>
      ) : null}
    </>
  );
}

/* After the lesson: the next assignment. The report, then the checkpoint, then the code. */
export function ReviewAfter() {
  const { a } = usePractice();
  return (
    <>
      <Head title="You asked the agent to write letter_grade. It says it is done." art="you-laptop" />
      {/* The assignment first, then the conversation with the agent, then the prediction. */}
      <Exercise task="next" />
      <AgentReport request={A.request} run={A.run} summary={A.summary} tests={A.tests} testFile={A.testFile} />
      <Checkpoint />
      {a.checked ? <Reveal /> : null}
    </>
  );
}

/* Say what it should do, get a hint and one more try, then an answer that fits the assignment. No code. */
function Checkpoint() {
  const { a, set } = usePractice();
  const chosen = typeof a.prediction === "number";
  const attempts = a.attempts || 0;
  const done = Boolean(a.checked);
  const last = attempts > 0 && typeof a.lastChecked === "number" ? OPTIONS[a.lastChecked] : null;

  const check = () => {
    if (typeof a.prediction !== "number") return;
    const next = attempts + 1;
    set({
      attempts: next,
      lastChecked: a.prediction,
      firstPrediction: typeof a.firstPrediction === "number" ? a.firstPrediction : a.prediction,
      checked: Boolean(OPTIONS[a.prediction].correct) || next >= 2,
    });
  };

  return (
    <Turn>
      <h2>Before you see the code: which check would you add?</h2>
      <p className="lead">{A.predict.question}</p>
      {/* No A to D in front of the choices: the choices themselves are about grade letters. */}
      <Choices options={OPTIONS.map((option) => option.text)} value={a.prediction} disabled={done} onChange={(index) => set({ prediction: index })} />
      {last && last.correct ? <Card className="feedback good"><p className="tag good">Yes!</p><p>{A.predict.reference}</p></Card> : null}
      {last && !last.correct && !done ? <Card className="feedback warn"><p className="tag warn">Not quite</p><p>{last.hint}</p><p className="small muted">One more try.</p></Card> : null}
      {last && !last.correct && done ? <Card className="feedback warn"><p className="tag warn">Not quite</p><p>{"The one to add: " + RIGHT.text + "."}</p><p className="small muted">{A.predict.reference}</p></Card> : null}
      {!done && chosen ? <div className="row"><button type="button" onClick={check}>{attempts ? "Check again" : "Check"}</button></div> : null}
    </Turn>
  );
}

/* The code, read against what it should do, which stays on screen. Then what was wrong, a decision, and only then one way to fix it. */
function Reveal() {
  const { a, set } = usePractice();
  if (!a.shown) {
    return <Turn><div className="row"><button type="button" className="primary" onClick={() => set({ shown: true })}>Show me the code</button></div></Turn>;
  }
  const picked = typeof a.line === "number";
  const found = picked && A.flawLines.includes(a.line!);
  return (
    <>
      <Turn>
        <h2>Now read the agent&apos;s code</h2>
        <div className="card expect">
          <p className="muted small">What it should do</p>
          <p className="lead">{RIGHT.text}</p>
        </div>
        <p>{A.lookPrompt}</p>
        <AgentCode label="The agent's code">
          {picked
            ? <CodeLines lines={A.code} picked={found ? a.line : null} flaws={A.flawLines} missed={found ? null : a.line} />
            : <CodeLines lines={A.code} onPick={(index) => set({ line: index })} />}
        </AgentCode>
      </Turn>
      {picked ? (
        <>
          <Card className={"feedback " + (found ? "good" : "warn")}>
            <p className={"tag " + (found ? "good" : "warn")}>{found ? "You found it." : "Not that line. The mistake starts on line " + (A.flawLines[0] + 1) + "."}</p>
            <p>{A.found}</p>
            <Session steps={A.session} />
          </Card>
          {/* The decision comes before the fix: with a fix already on screen, there is nothing left to decide. */}
          <Turn>
            <p className="lead">{A.decisionQuestion}</p>
            <Choices options={A.decisions} value={a.decision} onChange={(index) => set({ decision: index })} />
          </Turn>
          {typeof a.decision === "number" ? (
            <>
              <div className="fix">
                <p className="label">One way to fix it</p>
                <CodeLines lines={A.fix} changed={CHANGED} />
              </div>
              <Pause />
            </>
          ) : null}
        </>
      ) : null}
    </>
  );
}
