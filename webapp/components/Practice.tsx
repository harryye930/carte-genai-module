"use client";

/* The practice tool: the header with its three tabs, the current screen, the log beside it, and the
   Back and Next buttons. Everything a student writes is kept in their own browser. With the instructor
   dashboard on, a copy goes to the server too, and a step opens only once the instructor opens it. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { firstScreenOf, progressText, SCREENS, SECTIONS, type ScreenKey } from "@/lib/flow";
import { LOG_HINT, LOG_LATER, LOG_TITLE, logBoxes, ready } from "@/lib/log";
import { EMPTY, type Answers, type State } from "@/lib/state";
import { AskAfter, AskBefore } from "./Ask";
import { Done, OwnAfter, OwnBefore } from "./Own";
import { ReviewAfter, ReviewBefore } from "./Review";
import { Art, Now, PracticeProvider, S, Work, type ArtName } from "./ui";

const STORAGE_KEY = "ask-review-own-practice-v5";
const ID_KEY = "ask-review-own-id";

function load(key: string): State {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && typeof saved.step === "number" && saved.a && saved.step < SCREENS.length) return saved;
  } catch { /* storage unavailable: start fresh */ }
  return EMPTY;
}

function browserId(): string {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    return "anon-" + Math.random().toString(36).slice(2);
  }
}

function Start({ present }: { present: boolean }) {
  const [address, setAddress] = useState("");
  useEffect(() => { setAddress(window.location.host + window.location.pathname); }, []);
  return (
    <>
      <div className="head">
        <h1>{S.title}</h1>
        <div className="row"><Art name="you-laptop" height={170} /><Art name="agent" height={170} /></div>
      </div>
      <p className="lead">{S.intro}</p>
      <div className="moves">
        {(S.activities as { name: string; before: string; after: string }[]).map((activity, i) => (
          <div key={activity.name} className="move">
            <Art name={("icon-" + activity.name.toLowerCase()) as ArtName} height={84} />
            <p className="muted small">{"Activity " + (i + 1)}</p>
            <h3>{activity.name}</h3>
            <p><Work task="current" fn={false} />{": " + activity.before}</p>
            <p><Work task="next" fn={false} />{": " + activity.after}</p>
          </div>
        ))}
      </div>
      <h2>How to read each screen</h2>
      <div className="key">
        <p className="key-head">Which work. The top of each screen says which one you are on.</p>
        <div className="sheet current"><p className="sheet-title"><Art name="sheet-current" height={34} /><Work task="current" /></p><p>Before each lesson. Imagine you are working on it right now, and do whatever you usually would.</p></div>
        <div className="sheet next"><p className="sheet-title"><Art name="sheet-next" height={34} /><Work task="next" /></p><p>After each lesson. Practise what you just learned, on new work. Your log is about this one.</p></div>
        <p className="key-head">Who</p>
        <div className="scene"><div><p className="label">You</p><p>What is happening to you, and what you wrote.</p></div></div>
        <div className="reply-body"><p className="who">The AI</p><p>What the AI or the agent says to you.</p>
          {/* Written on the AI's reply, as it is on the Ask screens. */}
          <p className="pen-note"><span className="pen-words"><span className="pen-label">In red pen</span><span className="pen-mark">Our note on what kind of reply it was</span></span></p>
          <p className="pen-note green"><span className="pen-words"><span className="pen-label">In green pen</span><span className="pen-mark">The same note, when it asks you a question</span></span></p>
        </div>
        <p className="key-head">What to do</p>
        <div className="turn"><Art name="sign-laptop" height={36} /><div><p className="label">Your turn</p><p>Something for you to do.</p></div></div>
        <div className="turn"><Art name="sign-think" height={36} /><div><p className="label">Think about it</p><p>Nothing to write. Just think.</p></div></div>
        <div className="compare current"><p className="compare-label">For comparison</p><p>Earlier work, or an example from the lesson. Only to look at: open it if you want.</p></div>
      </div>
      {present ? <p className="lead">Open this page on your laptop:</p> : null}
      {present ? <p className="big">{address}</p> : null}
    </>
  );
}

const SCREEN_VIEWS: Record<Exclude<ScreenKey, "start">, () => ReactNode> = {
  "ask-before": AskBefore,
  "ask-after": AskAfter,
  "review-before": ReviewBefore,
  "review-after": ReviewAfter,
  "own-before": OwnBefore,
  "own-after": OwnAfter,
};

/* A step the instructor has not opened yet. */
/* A padlock, beside anything a student cannot open yet. It only repeats what the words say, so screen readers skip it. */
function LockIcon() {
  return (
    <svg className="lock-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M5 7.5V5a3 3 0 0 1 6 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor" />
    </svg>
  );
}

function Locked() {
  return (
    <div className="not-open">
      <h2><LockIcon />Not open yet</h2>
      <p className="lead">Your facilitator will open this step when the class gets to it. It will appear here by itself.</p>
    </div>
  );
}

const WAIT = "Not open yet. Your facilitator will open it when the class gets there.";
/* Under a Next or Start button whose step is not open yet, before anyone presses it. */
const NEXT_LOCKED = "The next step is not open yet. Your facilitator will open it when the class gets there.";
const FIRST_LOCKED = "The first activity is not open yet. Your facilitator will open it when the class gets there.";

/* Sends where the student is, and their answers if given, for the instructor dashboard. */
function sendProgress(body: { id: string; step: number; answers?: Answers }) {
  fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => { /* the next change or check-in tries again */ });
}

/* user: the signed-in UTORid when sign-in is on, otherwise null. Each student's work is kept under their
   own name in the browser, so two students taking turns on one laptop never see each other's.
   classroom: with the instructor dashboard on, the class and the steps open in it, otherwise null. Work is
   kept per class, so a new class starts everyone afresh. */
export default function Practice({ live, present, user, classroom }: { live: boolean; present: boolean; user: string | null; classroom: { id: string; open: ScreenKey[] } | null }) {
  const [room, setRoom] = useState(classroom);
  const storageKey = STORAGE_KEY + (present ? "-present" : "") + (user ? "-" + user : "") + (room ? "-" + room.id : "");
  // The projector view belongs to the facilitator: never locked, never sent.
  const inClass = Boolean(classroom) && !present;
  /* null until the browser's saved state has been read, so the server and the browser draw the same first page. */
  const [state, setState] = useState<State | null>(null);
  const [id, setId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setState(load(storageKey));
    setId(browserId());
  }, [storageKey]);

  useEffect(() => {
    if (!state) return;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* carry on without saving */ }
  }, [state, storageKey]);

  useEffect(() => {
    document.body.classList.toggle("present", present);
  }, [present]);

  /* Which steps are open: asked every five seconds, so a step the instructor opens appears by itself. */
  useEffect(() => {
    if (!inClass) return;
    const poll = () => {
      fetch("/api/class", { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { id?: string; open?: ScreenKey[] } | null) => {
          if (!data || !data.id || !Array.isArray(data.open)) return;
          const next = { id: data.id, open: data.open };
          setRoom((current) => (current && current.id === next.id && current.open.join() === next.open.join() ? current : next));
        })
        .catch(() => { /* keep what was open; try again next time */ });
    };
    const timer = setInterval(poll, 5000);
    return () => clearInterval(timer);
  }, [inClass]);

  /* The student's step and answers go to the server shortly after they change, and the step alone every
     minute, so the dashboard knows who is still here. */
  const sentAnswers = useRef("");
  const stepNow = useRef(0);
  useEffect(() => {
    if (!inClass || !state || !id) return;
    stepNow.current = state.step;
    const answers = JSON.stringify(state.a);
    const timer = setTimeout(() => {
      const changed = answers !== sentAnswers.current;
      sentAnswers.current = answers;
      sendProgress({ id, step: state.step, answers: changed ? state.a : undefined });
    }, 1500);
    return () => clearTimeout(timer);
  }, [inClass, state, id]);
  useEffect(() => {
    if (!inClass || !id) return;
    const timer = setInterval(() => sendProgress({ id, step: stepNow.current }), 60_000);
    return () => clearInterval(timer);
  }, [inClass, id]);

  const set = useCallback((patch: Partial<Answers>) => {
    setError("");
    setState((current) => (current ? { ...current, a: { ...current.a, ...patch } } : current));
  }, []);

  const step = state ? state.step : 0;
  const a = useMemo(() => (state ? state.a : {}), [state]);
  const screen = SCREENS[step];

  const isOpen = (index: number) => !inClass || !room || index === 0 || room.open.includes(SCREENS[index].key);
  const lockedHere = !isOpen(step);
  const nextLocked = step < SCREENS.length - 1 && !isOpen(step + 1);
  /* For the stop-and-look-up box: only the dashboard knows when the facilitator opens the next step. */
  const nextStep = inClass && room && step < SCREENS.length - 1 ? (nextLocked ? "locked" as const : "open" as const) : null;
  const context = useMemo(() => ({ a, set, live, present, id, nextStep }), [a, set, live, present, id, nextStep]);

  const goTo = (index: number) => {
    if (!isOpen(index)) { setError(WAIT); return; }
    setError("");
    setState((current) => (current ? { ...current, step: Math.max(0, Math.min(SCREENS.length - 1, index)) } : current));
    window.scrollTo(0, 0);
  };
  const next = () => {
    const ok = ready(screen.key, a);
    if (ok !== true) { setError(ok); return; }
    goTo(step + 1);
  };
  /* On the last screen: check the three lines are written, then show the congratulations in its place. */
  const finish = () => {
    const ok = ready(screen.key, a);
    if (ok !== true) { setError(ok); return; }
    setError("");
    set({ finished: true });
    window.scrollTo(0, 0);
  };
  const restart = () => {
    if (!window.confirm("Clear everything you have written and start again?")) return;
    setError("");
    setState(EMPTY);
  };

  const View = screen.key === "start" ? null : SCREEN_VIEWS[screen.key];
  const last = step === SCREENS.length - 1;
  const finished = last && Boolean(a.finished);
  const pace = present ? (finished ? { now: S.done.pace as string } : (S.pace as { now: string; min?: number }[])[step]) : null;

  return (
    <PracticeProvider value={context}>
      <header className="top">
        <div className="top-inner">
          <p className="brand">Ask, Review, Own</p>
          {/* The names along the top jump to the start of each activity, so the room can be told "open Review". */}
          <ol className="sections" aria-label="Progress">
            {SECTIONS.map((name, i) => (
              <li key={name}>
                <button type="button" className={"tab" + (i === screen.section ? " on" : "") + (isOpen(firstScreenOf(i)) ? "" : " locked")} aria-current={i === screen.section ? "step" : undefined} aria-disabled={!isOpen(firstScreenOf(i)) || undefined} aria-label={isOpen(firstScreenOf(i)) ? undefined : name + ", not open yet"} title={isOpen(firstScreenOf(i)) ? undefined : "Not open yet"} onClick={() => goTo(firstScreenOf(i))}>{isOpen(firstScreenOf(i)) ? null : <LockIcon />}{name}</button>
              </li>
            ))}
          </ol>
          <button type="button" className="quiet" onClick={restart}>Start over</button>
          {user && !present ? <a className="quiet" href="/api/auth/logout" aria-label={"Sign out " + user} title={"Signed in as " + user}>Sign out</a> : null}
        </div>
      </header>

      <div className="layout">
        <main aria-live="polite">
          {state ? (
            <>
              {finished ? null : <Now habit={SECTIONS[screen.section]} task={screen.task} />}
              {lockedHere ? <Locked /> : finished ? <Done /> : View ? <View /> : <Start present={present} />}
              <div>
                <div className="nav">
                  {finished
                    ? <button type="button" onClick={() => { set({ finished: false }); window.scrollTo(0, 0); }}>Back</button>
                    : step > 0 ? <button type="button" onClick={() => goTo(step - 1)}>Back</button> : <span />}
                  <span className="muted small">{step === 0 || finished ? "" : progressText(step)}</span>
                  {lockedHere || finished ? <span /> : last ? <button type="button" className="primary" onClick={finish}>Finish</button> : nextLocked ? (
                    // Pressing it still checks this step first, then says the next one is not open.
                    <button type="button" className="primary waiting" aria-disabled="true" aria-label={(step === 0 ? "Start" : "Next") + ", not open yet"} onClick={next}>
                      <LockIcon />{step === 0 ? "Start" : "Next"}
                    </button>
                  ) : <button type="button" className="primary" onClick={next}>{step === 0 ? "Start" : "Next"}</button>}
                </div>
                {nextLocked && !lockedHere && !error ? <p className="wait-note">{step === 0 ? FIRST_LOCKED : NEXT_LOCKED}</p> : null}
                <p className={"error" + (error === WAIT ? " wait" : "")} role="alert">{error}</p>
              </div>
            </>
          ) : null}
        </main>
        {/* The log is about the next assignment only. On a screen about your current assignment it is folded away,
            so the two pieces of work are never on screen together. */}
        <aside className={"log" + (screen.task === "current" ? " later" : "")} aria-label="My log">
          <h2>{LOG_TITLE}</h2>
          {screen.task === "current" ? <p className="log-hint">{LOG_LATER}</p> : (
            <>
              <p className="log-for sheet-title"><Art name="sheet-next" height={30} /><Work task="next" /></p>
              <p className="log-hint">{LOG_HINT}</p>
              <div>
                {logBoxes(a).map((box) => (
                  <div key={box.title} className={"box" + (box.lines.length ? "" : " empty") + (box.section === screen.section && screen.task === "next" ? " now" : "")}>
                    <h3>{box.title}</h3>
                    {box.lines.length ? box.lines.map((line, i) => <p key={i} className={box.clamp ? "clamp" : undefined}>{line}</p>) : <p>{box.hint}</p>}
                  </div>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>

      {pace ? (
        <div className="pace">
          <span className="pace-step">{step === 0 ? SECTIONS[0] : finished ? "Finished" : SECTIONS[screen.section] + ", " + progressText(step).toLowerCase()}</span>
          <span className="pace-now">{pace.now}</span>
          {pace.min ? <span className="pace-time">{pace.min + " min"}</span> : null}
        </div>
      ) : null}
    </PracticeProvider>
  );
}
