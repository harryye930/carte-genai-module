"use client";

/* The two Ask screens. Before the lesson, on your current assignment, the student sends the prompt they would
   usually send and sees what it gets. After the lesson, on the next assignment, they write a prompt
   that asks for help that teaches them, send it, and compare the reply with the first one.
   What a prompt gets is shown as a chat: the student's message, then the AI's reply as it was written,
   prose and code together. What kind of reply it was is written on it by hand, in red pen, or in green
   pen when it asks the student a question (pen.tsx).
   With a key on the server, the replies and the check of the six parts come from Claude.
   Without one, the replies are illustrations chosen by keywords in the student's prompt. */
import { Children, createContext, Fragment, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Markdown from "react-markdown";
import { isWholeFunction, partsFor, replyKind, type ReplyKind } from "@/lib/parts";
import { has, type PartId, type Parts, type StoredCheck, type StoredReply } from "@/lib/state";
import { PenLoop, PenNote, PenSide, PenUnder } from "./pen";
import { Art, Card, CodeLines, Exercise, Field, ForComparison, Head, Mine, Pause, S, Turn, usePractice, type ArtName, type Task } from "./ui";

type SentKey = "sent1" | "sent2";
const PARTS = S.ask.parts as { id: PartId; name: string; recap: string; example: string }[];
const L = S.ask.live;
const K = L.check;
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

async function fetchCheck(prompt: string, id: string): Promise<{ parts: Parts; notes: Partial<Record<PartId, string>> }> {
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

/* The checking phase on the next assignment. With live AI, Claude reads the prompt for the six parts when the
   student presses Check, never on a keystroke, and says something about each. The latest check is kept even
   after the prompt changes, so its advice stays on screen while the student acts on it; `current` says
   whether it is for the text now in the box. If a check does not arrive, the six parts fall back to the
   guess from keywords (`keywords`), as they are when there is no live AI at all. */
function useLiveCheck() {
  const { a, set, live, id } = usePractice();
  const prompt = (a.prompt2 || "").trim();
  const stored: StoredCheck | undefined = a.check2;
  const forThis = Boolean(stored && stored.forPrompt === prompt);
  const [waitingFor, setWaitingFor] = useState<string | null>(null);
  const started = useRef<string | null>(null);

  const run = () => {
    if (!live || !prompt || forThis || started.current === prompt) return;
    started.current = prompt;
    setWaitingFor(prompt);
    fetchCheck(prompt, id)
      .then((check) => set({ check2: { ...check, forPrompt: prompt }, over2: {} }), () => set({ check2: { forPrompt: prompt, failed: true } }))
      .finally(() => setWaitingFor(null));
  };

  const keywords = !live || Boolean(stored && stored.failed);
  return {
    run,
    keywords,
    waiting: waitingFor !== null,
    last: !keywords && stored && stored.parts ? stored : null,
    current: !keywords && forThis && Boolean(stored && stored.parts),
    failed: live && Boolean(stored && stored.failed),
    canAsk: live && Boolean(prompt) && !forThis && waitingFor === null,
  };
}

/* ---------- pieces ---------- */

function Bars({ count, label }: { count: number; label: string }) {
  return (
    <div className="bars" aria-label={label}>
      {Array.from({ length: count }, (_, i) => <div key={i} className="bar" style={{ width: BAR_WIDTHS[i % BAR_WIDTHS.length] + "%" }} />)}
    </div>
  );
}

/* ---------- the chat, and the pen on it ---------- */

/* What the AI says, as its message in the chat: the robot, then a violet bubble that opens with its name.
   `asks`: the reply asks the student a question, so the pen on it is green, not red. */
function Bubble({ art, who, asks, children }: { art: ArtName; who: string; asks?: boolean; children: ReactNode }) {
  return (
    <div className={"reply" + (asks ? " asks" : "")}>
      <Art name={art} height={130} />
      <div className="reply-body">
        <p className="who">{who}</p>
        {children}
      </div>
    </div>
  );
}

/* The pen's note on a reply. The tick is for the kind of reply the lesson teaches students to ask for, so
   it is drawn only on the next assignment: before the lesson, the pen says what a reply is and no more. */
function Note({ label, mark, good, asks, task }: { label: string; mark?: string; good?: boolean; asks?: boolean; task: Task }) {
  return <PenNote label={label} mark={mark} tick={Boolean(good) && task === "next"} spoken={asks ? S.ask.chat.noteGreen : S.ask.chat.note} />;
}

function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (node && typeof node === "object" && "props" in node) return plainText((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

/* A line under every sentence that ends in a question mark. A sentence can run through bold or code. */
function underlineQuestions(children: ReactNode): ReactNode {
  const out: ReactNode[] = [];
  let sentence: ReactNode[] = [];
  const close = (question: boolean) => {
    if (sentence.length) out.push(question ? <PenUnder key={out.length}>{sentence}</PenUnder> : <Fragment key={out.length}>{sentence}</Fragment>);
    sentence = [];
  };
  Children.toArray(children).forEach((node) => {
    if (typeof node !== "string") { sentence.push(node); return; }
    for (const chunk of node.match(/[\s\S]*?[.!?]+["'”)*_]*(?:\s+|$)|[\s\S]+$/g) || []) {
      const words = chunk.trimEnd();
      sentence.push(words);
      if (/[.!?]["'”)*_]*$/.test(words)) {
        close(/\?["'”)*_]*$/.test(words));
        if (words.length < chunk.length) out.push(chunk.slice(words.length));
      } else if (words.length < chunk.length) sentence.push(chunk.slice(words.length));
    }
  });
  close(false);
  return out;
}

/* A ring round each of these words where they come in a sentence. */
function ringWords(text: string, words: string[]): ReactNode {
  if (!words.length) return text;
  const pattern = new RegExp("(" + words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")");
  return text.split(pattern).map((piece, i) => (i % 2 ? <PenLoop key={i} inline>{piece}</PenLoop> : piece));
}

/* Code in a reply is always shown, as the AI wrote it. A block that is a whole function is the answer
   handed over: once the reply is finished, the pen goes round it, and the note is written under the first one. */
function HandedCode({ text, marked, note }: { text: string; marked: boolean; note?: ReactNode }) {
  const code = <pre className="snippet">{text.replace(/\s+$/, "")}</pre>;
  return marked ? <><PenLoop>{code}</PenLoop>{note}</> : code;
}

/* What the pen does to a finished live reply. Shared through a context, so that the pieces Markdown is
   drawn with stay the same from one keystroke to the next and the marks are not drawn again. */
const Marking = createContext<{ firstFunction: string | null; note: ReactNode } | null>(null);

function firstWholeFunction(text: string): string | null {
  for (const block of text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) if (isWholeFunction(block[1])) return block[1].trim();
  return null;
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const marking = useContext(Marking);
  const text = plainText(children);
  return isWholeFunction(text) ? <HandedCode text={text} marked={Boolean(marking)} note={marking && marking.firstFunction === text.trim() ? marking.note : null} /> : <pre className="snippet">{text.replace(/\s+$/, "")}</pre>;
}
function QuestionParagraph({ children }: { children?: ReactNode }) { return <p>{underlineQuestions(children)}</p>; }
function QuestionItem({ children }: { children?: ReactNode }) { return <li>{underlineQuestions(children)}</li>; }
const AS_WRITTEN = { pre: CodeBlock };
const QUESTIONS_UNDERLINED = { pre: CodeBlock, p: QuestionParagraph, li: QuestionItem };

/* A real reply from Claude, with its Markdown shown properly. While it is being written it is shown as it
   comes. Once it is finished the pen marks it, by what kind of reply it turned out to be:
   - it handed over a whole function: a loop round the function, with the note under it;
   - it asked a question: a line under each question, and the note at the end;
   - it explained: a bracket down the side of all of it, and the note at the end. */
function LiveReplyText({ text, kind, note }: { text: string; kind?: "gave" | "asked" | "told"; note?: ReactNode }) {
  const body = <div className="md"><Markdown components={kind === "asked" ? QUESTIONS_UNDERLINED : AS_WRITTEN}>{text}</Markdown></div>;
  if (!kind) return body;
  const firstFunction = kind === "gave" ? firstWholeFunction(text) : null;
  return (
    <Marking.Provider value={{ firstFunction, note }}>
      {kind === "told" ? <PenSide>{body}</PenSide> : body}
      {firstFunction ? null : note}
    </Marking.Provider>
  );
}

/* One of the hand-written illustrations, marked by the pen in the same way. What it says about the task
   comes from that task. */
function IllustratedReply({ kind, task }: { kind: ReplyKind; task: Task }) {
  const r = S.ask.replies[kind] as { label: string; mark?: string; lines: string[]; skeleton?: number; after?: string };
  const about = S[task].replies as Record<string, string | string[]>;
  const shown = kind === "code" && Array.isArray(about.code) ? about.code : null;
  const question = kind === "wrongPlace" || kind === "tutorJargon" || kind === "tutorPlain" ? (about[kind] as string) : null;
  const after = kind === "code" ? (about.done as string) : r.after;
  const agent: ArtName = kind === "code" ? "agent-code" : kind === "lecture" ? "agent" : "agent-ask";
  const asks = kind !== "code" && kind !== "lecture"; // every other illustration asks the student a question
  const note = <Note label={r.label} mark={r.mark} good={kind === "tutorPlain"} asks={asks} task={task} />;
  const body = (
    <>
      {r.lines.map((line) => <p key={line}>{kind === "noContext" ? underlineQuestions(line) : line}</p>)}
      {shown ? <HandedCode text={shown.join("\n")} marked note={note} /> : null}
      {r.skeleton && !shown ? <Bars count={r.skeleton} label="A long block of explanation" /> : null}
      {question ? <p className="lead">{kind === "tutorJargon" ? ringWords(question, (about.jargon as string[]) || []) : <PenUnder>{question}</PenUnder>}</p> : null}
      {after ? <p>{after}</p> : null}
    </>
  );
  return (
    <Bubble art={agent} who={S.ask.chat.ai} asks={asks}>
      {kind === "lecture" ? <PenSide><div className="md">{body}</div></PenSide> : body}
      {shown ? null : note}
    </Bubble>
  );
}

/* The exchange as a chat: the student's own prompt as their message, then the AI's reply, live if it can
   be and otherwise the illustration, with the pen's marks on it. */
function Reply({ sentKey, storeKey, task }: { sentKey: SentKey; storeKey: "reply1" | "reply2"; task: Task }) {
  const { a } = usePractice();
  const result = useLiveReply(sentKey, storeKey);
  let reply: ReactNode;
  if (result.state === "writing") {
    reply = <Bubble art="agent" who={L.who}>{result.text ? <LiveReplyText text={result.text} /> : <p className="muted">{L.waiting}</p>}</Bubble>;
  } else if (result.state === "done") {
    const kind = result.reply.gaveCode ? "gave" : result.reply.asked ? "asked" : "told";
    reply = (
      <Bubble art={kind === "gave" ? "agent-code" : kind === "asked" ? "agent-ask" : "agent"} who={L.who} asks={kind === "asked"}>
        <LiveReplyText text={result.reply.text || ""} kind={kind} note={<Note label={L.labels[kind]} mark={kind === "gave" ? L.handed : undefined} good={kind === "asked"} asks={kind === "asked"} task={task} />} />
      </Bubble>
    );
  } else {
    reply = <IllustratedReply kind={replyKind(partsFor(a, sentKey))} task={task} />;
  }
  return (
    <div className="chat">
      <div className="said">
        <p className="label">{S.ask.chat.you}</p>
        <p className="quote-text">{(a[sentKey] || "").trim()}</p>
      </div>
      {result.state === "failed" ? <p className="muted small">{L.failed}</p> : null}
      {reply}
    </div>
  );
}

/* The six parts of the next assignment's prompt.
   - Once Claude has checked the prompt (`check`): each part is marked found or not, with what Claude said about
     it underneath: what in the prompt does the job, or what is missing and a sentence to add. A part is
     not a button here: the check is the judge.
   - Before the first check (no `check`, not `keywords`): the six names, unmarked.
   - From keywords (`keywords`: no live AI, or the check did not arrive): each part is marked by a guess,
     which a student can click to correct.
   Beside each part is a question mark: a reminder of what the part is for and why the AI needs it, for a student
   who has forgotten since the lesson. It is a control of its own, so pressing it never ticks the part. It
   shows on hover and on keyboard focus, and a click or a tap keeps it open until the next click or tap
   anywhere else; Escape puts it away. What it says is never a sentence to copy (see `recap` in scenario.js). */
function Chips({ check, keywords }: { check: StoredCheck | null; keywords: boolean }) {
  const { a, set } = usePractice();
  const guessed = partsFor(a, "prompt2");
  const [open, setOpen] = useState<PartId | null>(null);
  const [hushed, setHushed] = useState<PartId | null>(null);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-recap='" + open + "']")) setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  return (
    <div className={"chips" + (check ? " checked" : "")}>
      {PARTS.map((part) => {
        const found = keywords ? guessed[part.id] : check ? Boolean(check.parts && check.parts[part.id]) : null;
        const name = <><span className="mark">{found === null ? "" : found ? "✓" : "–"}</span><span>{part.name}</span></>;
        const look = "chip " + (found === null ? "unmarked" : found ? "yes" : "no");
        const note = check && check.notes ? check.notes[part.id] : null;
        return (
          <div key={part.id} className="chip-item">
            <div data-recap={part.id} className={"chip-row" + (open === part.id ? " open" : "") + (hushed === part.id ? " hushed" : "")}>
              {keywords ? (
                <button type="button" className={look} aria-pressed={Boolean(found)} title="Click if we got this wrong"
                  onClick={() => set({ over2: { ...(a.over2 || {}), [part.id]: !found } })}>{name}</button>
              ) : <span className={look}>{name}{found === null ? null : <span className="sr-only">{found ? ", found" : ", not found"}</span>}</span>}
              <button type="button" className="recap-button" aria-label={"What is this part: " + part.name + "?"} aria-expanded={open === part.id} aria-describedby={"recap-" + part.id}
                onClick={() => { setHushed(null); setOpen(open === part.id ? null : part.id); }}
                onBlur={() => { setOpen(null); setHushed(null); }}
                onKeyDown={(event) => { if (event.key === "Escape") { setOpen(null); setHushed(part.id); } }}>?</button>
              <span id={"recap-" + part.id} role="tooltip" className="recap">{part.recap}</span>
            </div>
            {note ? <p className={"chip-note " + (found ? "yes" : "no")}>{note}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

/* Send, or send again once the prompt has changed. `locked`: the prompt has to be checked first. */
function SendButton({ promptKey, sentKey, locked }: { promptKey: "prompt1" | "prompt2"; sentKey: SentKey; locked?: boolean }) {
  const { a, set } = usePractice();
  const text = (a[promptKey] || "").trim();
  const sent = a[sentKey];
  return (
    <button type="button" className={locked ? undefined : "primary"} disabled={locked || !text || text === sent} onClick={() => set({ [sentKey]: text })}>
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
      <Head title="It is due tonight, and you have an AI." art="you-laptop">
        <p className="lead">{S.current.about}</p>
      </Head>
      <Exercise task="current" />
      <Turn>
        <Field name="prompt1" label="Type exactly what you would send the AI" rows={4} placeholder="Whatever you would type the night it is due" />
        <div className="row"><SendButton promptKey="prompt1" sentKey="sent1" /></div>
      </Turn>
      {has(a, "sent1") ? (
        <>
          <h2>{live ? L.heading : S.ask.chat.heading}</h2>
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
  /* How many parts are found: by Claude's latest check, or by keywords when that is all there is. */
  const found = check.last && check.last.parts ? check.last.parts : partsFor(a, "prompt2");
  const count = PARTS.filter((part) => found[part.id]).length;
  /* With live AI the prompt in the box has to be checked before it is sent, whatever the check finds. */
  const unchecked = !check.keywords && !check.current;
  const edited = Boolean(check.last) && !check.current;
  const status = check.keywords ? S.ask.keywords.replace("{n}", String(count))
    : check.waiting ? K.checking
    : !check.last ? K.intro
    : edited ? K.found.replace("{n}", String(count)) + " " + K.stale
    : count === PARTS.length ? K.all
    : K.found.replace("{n}", String(count)) + " " + K.some;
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
        <Card className={"parts" + (edited ? " edited" : "")}>
          {check.failed ? <p className="small muted">{K.failed}</p> : null}
          <p className={check.last && !check.waiting ? "parts-status" : "small muted"} aria-live="polite">{status}</p>
          <Chips check={check.last} keywords={check.keywords} />
        </Card>
        {/* The lesson's example is about your current assignment, so it is marked as an example from it, not as the next assignment. */}
        <ForComparison task="current" example title={S.ask.remind}>
          {PARTS.map((part) => <p key={part.id}><strong>{part.name + ": "}</strong>{part.example}</p>)}
        </ForComparison>
        {/* Check, then Send: the next thing to press is the teal one. */}
        <div className="row">
          {check.keywords && !check.failed ? null : (
            <button type="button" className={unchecked ? "primary" : undefined} disabled={!check.canAsk} onClick={check.run}>{check.waiting ? "Checking…" : check.last || check.failed ? K.again : K.button}</button>
          )}
          <SendButton promptKey="prompt2" sentKey="sent2" locked={unchecked} />
          {unchecked && !check.waiting && has(a, "prompt2") && !edited ? <span className="small muted">{K.first}</span> : null}
        </div>
      </Turn>
      {has(a, "sent2") ? (
        <>
          <h2>{live ? L.heading : S.ask.chat.heading}</h2>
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
