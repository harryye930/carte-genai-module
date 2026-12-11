"use client";

/* Small pieces shared by the screens, and the context that gives every screen the student's answers. */
import Image from "next/image";
import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";
import SCENARIO from "@/scenario";
import type { Answers, TextKey } from "@/lib/state";

export const S = SCENARIO;

export type PracticeContext = {
  a: Answers;
  set: (patch: Partial<Answers>) => void;
  live: boolean; // Ask gets real replies from Claude
  present: boolean; // shown on the projector
  id: string; // a random id for this browser, used only to count calls
  /* With the instructor dashboard on, whether the facilitator has opened the step after this one yet;
     null without the dashboard, or on the last step, when the tool cannot know. */
  nextStep: "locked" | "open" | null;
};

const Context = createContext<PracticeContext | null>(null);
export const PracticeProvider = Context.Provider;

export function usePractice(): PracticeContext {
  const value = useContext(Context);
  if (!value) throw new Error("usePractice must be used inside the practice tool");
  return value;
}

/* The hand-drawn characters from the slide deck. The files are copied from the deck's art folder
   by module/part1-lecture/slides/art/make_art.py, so the tool and the slides show the same drawings. */
export type ArtName =
  | "you-laptop" | "you-asked" | "you-note" | "you-cheer"
  | "agent" | "agent-done" | "agent-code" | "agent-ask" | "agent-stack"
  | "icon-ask" | "icon-review" | "icon-own"
  | "sign-laptop" | "sign-think"
  | "b-note" | "sheet-current" | "sheet-next";

/* A drawing. It only decorates what the text already says, so screen readers skip it. */
export function Art({ name, height }: { name: ArtName; height: number }) {
  const width = Math.round(name.startsWith("icon-") || name.startsWith("sign-") || name.startsWith("sheet-") ? height : height * 0.7);
  return <Image className="art" src={"/art/" + name + ".png"} alt="" aria-hidden width={width} height={height} loading="eager" />;
}

/* Every screen sets apart these kinds of thing, each with its own look and label, so they never run together:
   - which piece of work it is on (Now, Work): the current assignment in blue, the next in green, each with its
     hand-drawn sheet from the slides (no bars and no badges);
   - the situation (Head): what is happening to you, on a blue-grey panel with you drawn beside it;
   - the work (Exercise): the assignment itself, and nothing about you: its handout, printed on a sheet of paper;
   - what the AI or the agent says (the reply bubbles in Ask and Review): violet, next to the robot;
   - what kind of reply the AI gave (pen.tsx): written on the reply by hand, in red pen, or green when it asks a question;
   - your turn (Turn): yellow with the laptop sign, as on the slides; "think about it" has a thinking sign;
   - for comparison (ForComparison): earlier work or an example from the lesson, only to look at. It is shut
     until opened, dashed, and says which piece of work it comes from.
   Your own earlier work on the same piece of work (Mine) is a soft panel in the blue-grey of the situation.
   Nothing is marked by a coloured bar down its side: a block is set apart by a soft tint of its own colour. */

/* The name of a piece of work, in its colour. Coloured words, not a badge, as on the slides. */
export function Work({ task, fn = true, lower }: { task: Task; fn?: boolean; lower?: boolean }) {
  const t = S[task];
  const name = lower ? t.name.charAt(0).toLowerCase() + t.name.slice(1) : t.name;
  return <span className={"work " + task}>{name}{fn ? <>{": "}<code>{t.fn}</code></> : null}</span>;
}

/* The top of every screen: the habit and when it is, then the piece of work the screen is on, beside its sheet. */
export function Now({ habit, task }: { habit: string; task?: Task }) {
  if (!task) return <p className="kicker">{habit}</p>;
  return (
    <div className={"now-bar " + task}>
      <Art name={("sheet-" + task) as ArtName} height={64} />
      <div>
        <p className="kicker">{habit + ", " + S[task].when}</p>
        <p className="now-work"><span className="muted">You are working on </span><Work task={task} /></p>
      </div>
    </div>
  );
}

/* Something to look at, not to act on: the student's work from before the lesson, or an example from the
   lesson. It is shut until opened, and its label says which piece of work it comes from. */
export function ForComparison({ task, title, example, art, children }: {
  task: Task; title: string; example?: boolean; art?: ArtName; children: ReactNode;
}) {
  return (
    <details className={"compare " + task}>
      <summary>
        <span className="compare-label"><Art name={("sheet-" + task) as ArtName} height={26} /><span>{(example ? "An example from the earlier lesson, on " : "For comparison, from ")}<Work task={task} fn={false} lower /></span></span>
        <span className="compare-title">{title}</span>
      </summary>
      <div className="compare-body">
        {art ? <Art name={art} height={120} /> : null}
        <div className="compare-text">{children}</div>
      </div>
    </details>
  );
}

/* The situation: the screen's title, anything else about what is happening, and a character beside it. */
export function Head({ title, art, children }: { title: string; art?: ArtName; children?: ReactNode }) {
  return (
    <section className="scene" aria-label="The situation">
      <div className="scene-text">
        <p className="label">The situation</p>
        <h1>{title}</h1>
        {children}
      </div>
      {art ? <Art name={art} height={170} /> : null}
    </section>
  );
}

/* Something for the student to do, or (think) only to think about. */
export function Turn({ think, children }: { think?: boolean; children: ReactNode }) {
  return (
    <section className={"turn" + (think ? " think" : "")} aria-label={think ? "Think about it" : "Your turn"}>
      <Art name={think ? "sign-think" : "sign-laptop"} height={58} />
      <div className="turn-body">
        <p className="label">{think ? "Think about it" : "Your turn"}</p>
        {children}
      </div>
    </section>
  );
}

/* Something the student made earlier, such as their code so far or the note they wrote. */
export function Mine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mine">
      <p className="label">{label}</p>
      {children}
    </div>
  );
}

/* Code the agent wrote, labelled so it is never mistaken for the student's. */
export function AgentCode({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="agent-code">
      <p className="label">{label}</p>
      {children}
    </div>
  );
}

/* Where the room stops and looks up. With the dashboard on it follows the facilitator: yellow while the next
   step is still locked, then green, saying to go on, once they open it. Without the dashboard, the tool
   cannot tell, so it stays yellow and says the facilitator will tell them. */
export function Pause() {
  const { nextStep } = usePractice();
  const text = nextStep === "locked" ? S.pauseLocked : nextStep === "open" ? S.pauseOpen : S.pause;
  return <p className={"pause" + (nextStep === "open" ? " go" : "")}>{text}</p>;
}

/* Something, and beside it a question mark that opens a short note about it: what a part of the prompt
   is for in Ask, what a line should say in Own. The note shows on hover and on keyboard focus, and a click or
   a tap keeps it open until the next click or tap anywhere else; Escape puts it away. The question mark is a
   control of its own, so pressing it never does what the thing beside it does. */
export function HintRow({ name, hint, children }: { name: string; hint: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [hushed, setHushed] = useState(false);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-hint='" + id + "']")) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, id]);
  return (
    <div data-hint={id} className={"chip-row" + (open ? " open" : "") + (hushed ? " hushed" : "")}>
      {children}
      <button type="button" className="recap-button" aria-label={"What is this: " + name + "?"} aria-expanded={open} aria-describedby={id}
        onClick={() => { setHushed(false); setOpen(!open); }}
        onBlur={() => { setOpen(false); setHushed(false); }}
        onKeyDown={(event) => { if (event.key === "Escape") { setOpen(false); setHushed(true); } }}>?</button>
      <span id={id} role="tooltip" className="recap">{hint}</span>
    </div>
  );
}

/* A text box bound to one of the student's answers. With `hint`, a question mark beside the label opens a
   short note on what to write (HintRow). */
export function Field({ name, label, hint, rows = 4, single, placeholder, onChange }: {
  name: TextKey; label: string; hint?: string; rows?: number; single?: boolean; placeholder?: string; onChange?: (value: string) => void;
}) {
  const { a, set } = usePractice();
  const id = useId();
  const value = a[name] || "";
  const change = (next: string) => {
    set({ [name]: next });
    if (onChange) onChange(next);
  };
  const box = single
    ? <input id={hint ? id : undefined} type="text" autoComplete="off" placeholder={placeholder} value={value} onChange={(event) => change(event.target.value)} />
    : <textarea id={hint ? id : undefined} rows={rows} placeholder={placeholder} value={value} onChange={(event) => change(event.target.value)} />;
  /* A button may not sit inside a label, so with a question mark the label and the box are side by side. */
  if (hint) {
    return (
      <div className="field">
        <HintRow name={label} hint={hint}><label htmlFor={id}>{label}</label></HintRow>
        {box}
      </div>
    );
  }
  return <label className="field">{label}{box}</label>;
}

export type Task = "current" | "next";

/* The current or the next assignment, as the course hands it out: a printed sheet of paper with a folded
   corner, in a book typeface, with its own heading, what to write, the rules, and the line about AI at
   its foot. Nothing on it is about the student: who they are and what they are doing is the situation
   (Head), in the panel above. Its heading is in the assignment's colour, beside its hand-drawn sheet.
   With `fold` it is shut until opened, for screens where the student has already read it twice. */
const HANDOUT = "Assignment handout";
export function Exercise({ task, fold }: { task: Task; fold?: boolean }) {
  const t = S[task];
  const top = (
    <>
      <span className="sheet-kicker">{HANDOUT}</span>
      <span className="sheet-title"><Art name={("sheet-" + task) as ArtName} height={38} />{t.handout.heading}</span>
    </>
  );
  /* A call such as quiz_average(scores) is set as code, as a handout would. */
  const body = (
    <div className="sheet-body">
      <p>{(t.handout.task as string).split(/(\w+\([\w, ]*\))/).map((piece, i) => (i % 2 ? <code key={i}>{piece}</code> : piece))}</p>
      <ul>{t.rules.map((rule: string) => <li key={rule}>{rule}</li>)}</ul>
      <p className="sheet-policy">{t.policy}</p>
    </div>
  );
  if (fold) return <details className={"sheet " + task}><summary>{top}<span className="sheet-open">Open the handout</span></summary>{body}</details>;
  return <section className={"sheet " + task} aria-label={HANDOUT}><h3>{top}</h3>{body}</section>;
}

/* Numbered lines of code. With onPick, each line is a button. `flaws` are drawn in red, `changed` in teal
   (the lines a fix changed), and `missed` is the line a student clicked when it was not a flaw. */
export function CodeLines({ lines, picked, missed, flaws = [], changed = [], onPick }: {
  lines: string[]; picked?: number | null; missed?: number | null; flaws?: number[]; changed?: number[]; onPick?: (index: number) => void;
}) {
  return (
    <div className="code">
      {lines.map((text, i) => {
        const cls = "ln" + (picked === i ? " picked" : "") + (missed === i ? " missed" : "") + (flaws.includes(i) ? " flaw" : "") + (changed.includes(i) ? " added" : "");
        const inner = <><span className="no">{i + 1}</span><span>{text}</span></>;
        return onPick
          ? <button key={i} type="button" className={cls} aria-pressed={picked === i} onClick={() => onPick(i)}>{inner}</button>
          : <div key={i} className={cls}>{inner}</div>;
      })}
    </div>
  );
}

/* A short Python session: what was typed, and what came back, with a note in red on the surprising lines. */
export function Session({ steps }: { steps: { input: string; output?: string; mark?: string }[] }) {
  return (
    <div className="card session">
      {steps.map((step, i) => (
        <div key={i}>
          <p className="in">{step.input}</p>
          {step.output ? <p>{step.output}{step.mark ? <span className="note">{"← " + step.mark}</span> : null}</p> : null}
        </div>
      ))}
    </div>
  );
}

/* A list of choices where one can be selected. */
export function Choices({ options, value, onChange, disabled }: {
  options: string[]; value: number | undefined; onChange: (index: number) => void; disabled?: boolean;
}) {
  return (
    <div>
      {options.map((option, i) => (
        <button key={option} type="button" className={"choice" + (value === i ? " on" : "")} aria-pressed={value === i} disabled={disabled} onClick={() => onChange(i)}>
          {option}
        </button>
      ))}
    </div>
  );
}

export function CopyButton({ text, label, className }: { text: () => string; label: string; className?: string }) {
  const [shown, setShown] = useState(label);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setShown("Copied");
    } catch {
      setShown("Select and copy by hand");
    }
    setTimeout(() => setShown(label), 1500);
  };
  return <button type="button" className={className} onClick={copy}>{shown}</button>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={"card" + (className ? " " + className : "")}>{children}</div>;
}
