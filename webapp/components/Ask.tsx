"use client";

/* The two Ask screens. Before the lesson, on your current assignment, the student sends the prompt they would
   usually send and sees what it gets. After the lesson, on the next assignment, they write a prompt
   that asks for help that teaches them, send it, and compare the reply with the first one.
   With a key on the server, the replies and the check of the six parts come from Claude.
   Without one, the replies are illustrations chosen by keywords in the student's prompt. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import Markdown from "react-markdown";
import { isWholeFunction, partsFor, replyKind, type ReplyKind } from "@/lib/parts";
import { has, type PartId, type Parts, type StoredCheck, type StoredReply } from "@/lib/state";
import { Art, Card, CodeLines, CopyButton, Exercise, Field, ForComparison, Head, Mine, Pause, S, Turn, usePractice, type ArtName, type Task } from "./ui";

type SentKey = "sent1" | "sent2";
const PARTS = S.ask.parts as { id: PartId; name: string; example: string }[];
const L = S.ask.live;
const BAR_WIDTHS = [92, 78, 85, 60, 88, 70, 81, 45];

/* ---------- talking to the server ---------- */

async function fetchReply(prompt: string, id: string, onText: (text: string) => void): Promise<{ text: string; gaveCode: boolean; asked: boolean }> {
  const response = await fetch("/api/reply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, id }) });
  if (!response.ok || !response.body) throw new Error("unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line) as { t: string; text?: string; gaveCode?: boolean; asked?: boolean };
      if (event.t === "delta") { text += event.text || ""; onText(text); }
      else if (event.t === "done") return { text, gaveCode: Boolean(event.gaveCode), asked: Boolean(event.asked) };
      else throw new Error("unavailable");
    }
  }
  throw new Error("unavailable");
}

async function fetchCheck(prompt: string, id: string): Promise<{ parts: Parts; tip: string }> {
  const response = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, id }) });
  if (!response.ok) throw new Error("unavailable");
  return response.json();
}

/* Ask for a reply once for each prompt the student sends, and keep it so that Back and Next do not ask again. */
function useLiveReply(sentKey: SentKey, storeKey: "reply1" | "reply2") {
  const { a, set, live, id } = usePractice();
  const prompt = (a[sentKey] || "").trim();
  const stored: StoredReply | undefined = a[storeKey];
  const settled = Boolean(stored && stored.forPrompt === prompt);
  const [partial, setPartial] = useState<string | null>(null);
  const started = useRef<string | null>(null);

  useEffect(() => {
    if (!live || !prompt || settled || started.current === prompt) return;
    started.current = prompt;
    setPartial("");
    fetchReply(prompt, id, setPartial)
      .then((reply) => set({ [storeKey]: { ...reply, forPrompt: prompt } }), () => set({ [storeKey]: { forPrompt: prompt, failed: true } }))
      .finally(() => setPartial(null));
  }, [live, prompt, settled, id, set, storeKey]);

  if (!live || !prompt) return { state: "off" as const };
  if (settled && stored!.text) return { state: "done" as const, reply: stored! };
  if (settled) return { state: "failed" as const };
  return { state: "writing" as const, text: partial || "" };
}

/* Claude's check of the six parts in the next assignment's prompt, when the student asks for it. */
function useLiveCheck() {
  const { a, set, live, id } = usePractice();
  const prompt = (a.prompt2 || "").trim();
  const stored: StoredCheck | undefined = a.check2;
  const settled = Boolean(stored && stored.forPrompt === prompt);
  const [waitingFor, setWaitingFor] = useState<string | null>(null);
  const started = useRef<string | null>(null);

  const run = () => {
    if (!live || !prompt || settled || started.current === prompt) return;
    started.current = prompt;
    setWaitingFor(prompt);
    fetchCheck(prompt, id)
      .then((check) => set({ check2: { ...check, forPrompt: prompt } }), () => set({ check2: { forPrompt: prompt, failed: true } }))
      .finally(() => setWaitingFor(null));
  };

  return { run, waiting: waitingFor === prompt && !settled, checked: settled && stored!.parts ? stored! : null, canAsk: live && Boolean(prompt) && !settled };
}

/* ---------- pieces ---------- */

function Bars({ count, label }: { count: number; label: string }) {
  return (
    <div className="bars" aria-label={label}>
      {Array.from({ length: count }, (_, i) => <div key={i} className="bar" style={{ width: BAR_WIDTHS[i % BAR_WIDTHS.length] + "%" }} />)}
    </div>
  );
}

/* One of the hand-written illustrations. What it says about the task comes from that task. */
function IllustratedReply({ kind, task }: { kind: ReplyKind; task: Task }) {
  const r = S.ask.replies[kind] as { label: string; lines: string[]; skeleton?: number; after?: string };
  const about = S[task].replies as Record<string, string | string[]>;
  const shown = kind === "code" && Array.isArray(about.code) ? about.code : null;
  const question = kind === "wrongPlace" || kind === "tutorJargon" || kind === "tutorPlain" ? about[kind] : null;
  const after = kind === "code" ? about.done : r.after;
  const tone = kind === "tutorPlain" ? "good" : kind === "code" || kind === "lecture" ? "bad" : "warn";
  const agent: ArtName = kind === "code" ? "agent-code" : kind === "lecture" ? "agent" : "agent-ask";
  return (
    <div className="reply">
      <Art name={agent} height={130} />
      <div className="reply-body">
        <p><span className="who">AI reply (illustration): </span><span className={"tag " + tone}>{r.label}</span></p>
        {r.lines.map((line) => <p key={line}>{line}</p>)}
        {shown ? <HandedCode text={shown.join("\n")} /> : null}
        {r.skeleton && !shown ? <Bars count={r.skeleton} label="A long block of explanation" /> : null}
        {question ? <p className="lead">{question as string}</p> : null}
        {after ? <p>{after as string}</p> : null}
      </div>
    </div>
  );
}

/* A real reply from Claude, with its Markdown shown properly. Code in a reply is always shown.
   A block that is a whole function is the answer handed over, so it is marked in red; anything shorter,
   such as the form of one check in a tutor's reply, is shown as it is. */
function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (node && typeof node === "object" && "props" in node) return plainText((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

/* The answer the student was handed, in full, marked in red. */
function HandedCode({ text }: { text: string }) {
  return (
    <div className="handed">
      <p className="handed-label">{L.handed}</p>
      <pre>{text.replace(/\s+$/, "")}</pre>
    </div>
  );
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const text = plainText(children);
  return isWholeFunction(text) ? <HandedCode text={text} /> : <pre className="snippet">{text.replace(/\s+$/, "")}</pre>;
}

function LiveReplyText({ text }: { text: string }) {
  return (
    <div className="md">
      <Markdown components={{ pre: CodeBlock }}>{text}</Markdown>
    </div>
  );
}

/* The reply to a prompt the student sent: live if it can be, otherwise the illustration. */
function Reply({ sentKey, storeKey, task }: { sentKey: SentKey; storeKey: "reply1" | "reply2"; task: Task }) {
  const { a } = usePractice();
  const result = useLiveReply(sentKey, storeKey);
  if (result.state === "writing") {
    return (
      <div className="reply">
        <Art name="agent" height={130} />
        <div className="reply-body">
          <p><span className="who">{L.who}</span></p>
          {result.text ? <LiveReplyText text={result.text} /> : <p className="muted">{L.waiting}</p>}
        </div>
      </div>
    );
  }
  if (result.state === "done") {
    const kind = result.reply.gaveCode ? "gave" : result.reply.asked ? "asked" : "told";
    const tone = kind === "asked" ? "good" : kind === "gave" ? "bad" : "warn";
    return (
      <div className="reply">
        <Art name={kind === "gave" ? "agent-code" : kind === "asked" ? "agent-ask" : "agent"} height={130} />
        <div className="reply-body">
          <p><span className="who">{L.who + ": "}</span><span className={"tag " + tone}>{L.labels[kind]}</span></p>
          <LiveReplyText text={result.reply.text || ""} />
        </div>
      </div>
    );
  }
  return (
    <div className="stack">
      {result.state === "failed" ? <p className="muted small">{L.failed}</p> : null}
      <IllustratedReply kind={replyKind(partsFor(a, sentKey))} task={task} />
    </div>
  );
}

/* The six parts of the next assignment's prompt, each marked found or not. A student can click one to correct it. */
function Chips() {
  const { a, set } = usePractice();
  const found = partsFor(a, "prompt2");
  return (
    <div className="chips">
      {PARTS.map((part) => (
        <button key={part.id} type="button" className={"chip " + (found[part.id] ? "yes" : "no")} aria-pressed={found[part.id]} title="Click if we got this wrong"
          onClick={() => set({ over2: { ...(a.over2 || {}), [part.id]: !found[part.id] } })}>
          <span className="mark">{found[part.id] ? "✓" : "–"}</span><span>{part.name}</span>
        </button>
      ))}
    </div>
  );
}

/* Send, or send again once the prompt has changed. */
function SendButton({ promptKey, sentKey }: { promptKey: "prompt1" | "prompt2"; sentKey: SentKey }) {
  const { a, set } = usePractice();
  const text = (a[promptKey] || "").trim();
  const sent = a[sentKey];
  return (
    <button type="button" className="primary" disabled={!text || text === sent} onClick={() => set({ [sentKey]: text })}>
      {sent ? (text === sent ? "Sent" : "Send again") : "Send"}
    </button>
  );
}

/* ---------- the screens ---------- */

/* Before the lesson: your current assignment, and whatever the student would usually send. No parts, no advice. */
export function AskBefore() {
  const { a, live } = usePractice();
  return (
    <>
      <Head title="It is due tonight, and you have an AI." art="you-laptop" />
      <Exercise task="current" />
      <Turn>
        <Field name="prompt1" label="Type exactly what you would send the AI" rows={4} placeholder="Whatever you would type the night it is due" />
        <div className="row"><SendButton promptKey="prompt1" sentKey="sent1" /></div>
      </Turn>
      {has(a, "sent1") ? (
        <>
          <h2>{live ? "What your prompt got" : "What a prompt like yours usually gets"}</h2>
          <Reply sentKey="sent1" storeKey="reply1" task="current" />
          <Turn think><p className="lead">{S.ask.think}</p></Turn>
          <Pause />
        </>
      ) : null}
    </>
  );
}

/* After the lesson: the next assignment, where the student is stuck on it and their code so far (a scenario,
   so both are given), a prompt with the six parts, the reply, and a comparison with the reply they got before
   the lesson, which they make for themselves and do not write down. Nothing pastes the assignment or the
   code into the prompt: giving the AI what you have is part of the habit. */
export function AskAfter() {
  const { a, set, live } = usePractice();
  const check = useLiveCheck();
  const found = partsFor(a, "prompt2");
  const count = PARTS.filter((part) => found[part.id]).length;
  const tutoring = replyKind(partsFor(a, "sent2")) === "tutorPlain";
  /* The nudge to send again: with live AI, when the reply handed over a whole function; otherwise when
     the illustration is not the tutor's. */
  const second = a.reply2 && a.reply2.forPrompt === (a.sent2 || "").trim() ? a.reply2 : null;
  const sendAgain = live ? Boolean(second && second.gaveCode) : !tutoring;
  const C = S.ask.compare;
  return (
    <>
      <Head title="You have started your next assignment, and you are stuck." art="you-asked">
        <p className="lead"><strong>Where you are stuck: </strong>{S.next.stuck}</p>
      </Head>
      <Exercise task="next" />
      <Mine label="Your code so far, for letter_grade">
        <CodeLines lines={S.next.code} />
      </Mine>
      <Turn>
        <Field name="prompt2" label="Write the prompt you would send. Ask for help that teaches you, and give it what you have." rows={8} placeholder="Start with where you are stuck. Copy in the assignment and your code." onChange={() => set({ over2: {} })} />
        <Card>
          <p className="small muted">{count + " of " + PARTS.length + " parts found. Click one if we got it wrong."}</p>
          <Chips />
          {check.checked && check.checked.tip ? <p>{check.checked.tip}</p> : null}
          {check.waiting ? <p className="muted small">{L.checking}</p> : null}
          {/* Live: Claude reads the prompt when the student asks it to, not on every keystroke. */}
          {check.canAsk && !check.waiting ? <button type="button" onClick={check.run}>{L.checkButton}</button> : null}
        </Card>
        {/* The lesson's example is about your current assignment, so it is marked as an example from it, not as the next assignment. */}
        <ForComparison task="current" example title={S.ask.remind}>
          {PARTS.map((part) => <p key={part.id}><strong>{part.name + ": "}</strong>{part.example}</p>)}
        </ForComparison>
        <div className="row">
          <SendButton promptKey="prompt2" sentKey="sent2" />
          <CopyButton className="quiet" label="Copy my prompt" text={() => a.prompt2 || ""} />
        </div>
      </Turn>
      {has(a, "sent2") ? (
        <>
          <h2>{live ? "What your prompt got" : tutoring ? "It tutors you, where you are stuck" : "Closer. Here is what yours would get"}</h2>
          <Reply sentKey="sent2" storeKey="reply2" task="next" />
          <Turn think>
            <p className="lead">{C.question}</p>
            <ForComparison task="current" title={C.show}>
              <Reply sentKey="sent1" storeKey="reply1" task="current" />
            </ForComparison>
            {sendAgain ? <p>{C.same}</p> : null}
          </Turn>
          <Pause />
        </>
      ) : null}
    </>
  );
}
