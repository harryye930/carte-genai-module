"use client";

/* The practice tool: the header with its three tabs, the current screen, the log beside it, and the
   Back and Next buttons. Everything a student writes is kept in their own browser. */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { firstScreenOf, progressText, SCREENS, SECTIONS, type ScreenKey } from "@/lib/flow";
import { LOG_HINT, LOG_LATER, LOG_TITLE, logBoxes, ready } from "@/lib/log";
import { EMPTY, type Answers, type State } from "@/lib/state";
import { AskAfter, AskBefore } from "./Ask";
import { OwnAfter, OwnBefore } from "./Own";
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

function Start({ live, present, user }: { live: boolean; present: boolean; user: string | null }) {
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
        <div className="reply-body"><p className="who">The AI</p><p>What the AI or the agent says to you.</p></div>
        <p className="key-head">What to do</p>
        <div className="turn"><Art name="sign-laptop" height={36} /><div><p className="label">Your turn</p><p>Something for you to do.</p></div></div>
        <div className="turn"><Art name="sign-think" height={36} /><div><p className="label">Think about it</p><p>Nothing to write. Just think.</p></div></div>
        <div className="compare current"><p className="compare-label">For comparison</p><p>Earlier work, or an example from the lesson. Only to look at: open it if you want.</p></div>
      </div>
      {present ? <p className="lead">Open this page on your laptop:</p> : null}
      {present ? <p className="big">{address}</p> : null}
      <p className="muted small">{live ? S.ask.live.privacy : "Nothing you type leaves your browser."}</p>
      {user ? <p className="muted small">You signed in with your UTORid. The tool uses it only to keep you signed in and to count your AI replies. It is never kept with anything you write.</p> : null}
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

/* user: the signed-in UTORid when sign-in is on, otherwise null. Each student's work is kept under their
   own name in the browser, so two students taking turns on one laptop never see each other's. */
export default function Practice({ live, present, user }: { live: boolean; present: boolean; user: string | null }) {
  const storageKey = STORAGE_KEY + (present ? "-present" : "") + (user ? "-" + user : "");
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

  const set = useCallback((patch: Partial<Answers>) => {
    setError("");
    setState((current) => (current ? { ...current, a: { ...current.a, ...patch } } : current));
  }, []);

  const step = state ? state.step : 0;
  const a = useMemo(() => (state ? state.a : {}), [state]);
  const screen = SCREENS[step];
  const context = useMemo(() => ({ a, set, live, present, id }), [a, set, live, present, id]);

  const goTo = (index: number) => {
    setError("");
    setState((current) => (current ? { ...current, step: Math.max(0, Math.min(SCREENS.length - 1, index)) } : current));
    window.scrollTo(0, 0);
  };
  const next = () => {
    const ok = ready(screen.key, a);
    if (ok !== true) { setError(ok); return; }
    goTo(step + 1);
  };
  const restart = () => {
    if (!window.confirm("Clear everything you have written and start again?")) return;
    setError("");
    setState(EMPTY);
  };

  const View = screen.key === "start" ? null : SCREEN_VIEWS[screen.key];
  const last = step === SCREENS.length - 1;
  const pace = present ? (S.pace as { now: string; min?: number }[])[step] : null;

  return (
    <PracticeProvider value={context}>
      <header className="top">
        <div className="top-inner">
          <p className="brand">Ask, Review, Own</p>
          {/* The names along the top jump to the start of each activity, so the room can be told "open Review". */}
          <ol className="sections" aria-label="Progress">
            {SECTIONS.map((name, i) => (
              <li key={name}>
                <button type="button" className={"tab" + (i === screen.section ? " on" : "")} aria-current={i === screen.section ? "step" : undefined} onClick={() => goTo(firstScreenOf(i))}>{name}</button>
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
              <Now habit={SECTIONS[screen.section]} task={screen.task} />
              {View ? <View /> : <Start live={live} present={present} user={user} />}
              <div>
                <div className="nav">
                  {step > 0 ? <button type="button" onClick={() => goTo(step - 1)}>Back</button> : <span />}
                  <span className="muted small">{step === 0 ? "" : progressText(step)}</span>
                  {last ? <span /> : <button type="button" className="primary" onClick={next}>{step === 0 ? "Start" : "Next"}</button>}
                </div>
                <p className="error" role="alert">{error}</p>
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
          <span className="pace-step">{step === 0 ? SECTIONS[0] : SECTIONS[screen.section] + ", " + progressText(step).toLowerCase()}</span>
          <span className="pace-now">{pace.now}</span>
          {pace.min ? <span className="pace-time">{pace.min + " min"}</span> : null}
        </div>
      ) : null}
    </PracticeProvider>
  );
}
