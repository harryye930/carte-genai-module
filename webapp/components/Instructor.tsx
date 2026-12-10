"use client";

/* The instructor's control room for the session in front of them. It asks the server every few seconds for
   the students whose record changed, keeps them all here, and works out the numbers in this browser
   (lib/overview.ts).

   - Each of the six steps is a tile: its Open button beside who is on it, who has finished it, and the one
     or two numbers that say most about it. Its answers fold away under the tile. A step once open stays
     open, so slower students can finish it: an open tile has no button.
   - Live AI is one row: its On or Off button beside the calls, the cost and the token budget.
   - New session, at the foot, clears the room for the next delivery. */
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { stepViews, totals, type Chart, type StepView, type Totals } from "@/lib/overview";
import { dollarsFor, dollarsSpent, type Price } from "@/lib/pricing";
import type { ClassInfo, StudentRecord } from "@/lib/store";

const REFRESH_MS = 4000;
const HABITS = ["Ask", "Review", "Own"];

type Setup = { store: "firestore" | "memory"; sso: boolean; ai: "live" | "mock" | "off"; model: string; price: Price | null };
type Data = { now: number; class: ClassInfo; students: StudentRecord[]; setup: Setup };
type Change = (body: Record<string, unknown>) => Promise<boolean>;

const number = (value: number) => Math.round(value).toLocaleString("en-CA");
/* Dollars: cents under a hundred, whole dollars above. */
const usd = (value: number) => "$" + (value < 100 ? value.toFixed(2) : Math.round(value).toLocaleString("en-CA"));

/* A pulsing dot beside whatever is live right now: the connection, an open step, live AI. Always beside
   words that say the same, so it never carries meaning by colour alone. */
function LiveDot() {
  return <span className="live-dot" aria-hidden="true" />;
}

export default function Instructor({ signedIn }: { signedIn: boolean }) {
  return signedIn ? <ControlRoom /> : <Login />;
}

function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/instructor/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    setBusy(false);
    if (response && response.ok) { window.location.reload(); return; }
    setError(response && response.status === 401 ? "That password is not right." : "Could not reach the server. Try again.");
  };
  return (
    <main className="dash dash-login">
      <h1>Control room</h1>
      <form onSubmit={submit}>
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus />
        <button type="submit" className="primary" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="error" role="alert">{error}</p>
    </main>
  );
}

function ControlRoom() {
  const [session, setSession] = useState<ClassInfo | null>(null);
  const [records, setRecords] = useState<Map<string, StudentRecord>>(new Map());
  const [now, setNow] = useState(0);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [error, setError] = useState("");
  const [heardAt, setHeardAt] = useState(0);
  const [clock, setClock] = useState(0);
  const since = useRef(0);
  const sessionId = useRef("");

  const load = useCallback(async () => {
    const response = await fetch("/api/instructor/data?since=" + since.current, { cache: "no-store" }).catch(() => null);
    if (response && response.status === 401) { window.location.reload(); return; }
    if (!response || !response.ok) { setError("Connection lost. Trying again…"); return; }
    const data: Data = await response.json();
    if (data.class.id !== sessionId.current && since.current !== 0) {
      // A new session was started from another browser: read it from the start.
      since.current = 0;
      sessionId.current = data.class.id;
      setRecords(new Map());
      return load();
    }
    sessionId.current = data.class.id;
    setError("");
    setRecords((old) => {
      const next = new Map(old);
      for (const record of data.students) next.set(record.key, record);
      return next;
    });
    setSession(data.class);
    setNow(data.now);
    setSetup(data.setup);
    setHeardAt(Date.now());
    since.current = data.now;
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    const tick = setInterval(() => setClock(Date.now()), 1000);
    return () => { clearInterval(timer); clearInterval(tick); };
  }, [load]);

  const change: Change = async (body) => {
    const response = await fetch("/api/instructor/class", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (response && response.status === 401) { window.location.reload(); return false; }
    if (!response || !response.ok) { setError("That did not save. Try again."); return false; }
    const data = (await response.json()) as { class: ClassInfo };
    setSession(data.class);
    if (data.class.id !== sessionId.current) {
      since.current = 0;
      sessionId.current = data.class.id;
      setRecords(new Map());
      load();
    }
    return true;
  };

  const newSession = () => {
    if (!window.confirm("Start a new session? Every step locks again, every student starts afresh and the AI limits reset. This session's answers stay in the database: download them first if you want a copy.")) return;
    change({ action: "new", name: new Date().toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }) });
  };
  const signOut = async () => {
    await fetch("/api/instructor/logout", { method: "POST" }).catch(() => null);
    window.location.reload();
  };

  const students = useMemo(() => [...records.values()], [records]);
  const views = useMemo(() => stepViews(students, now), [students, now]);
  const sums = useMemo(() => totals(students, now), [students, now]);

  if (!session || !setup) return <main className="dash"><h1>Control room</h1><p className="lead">{error || "Loading…"}</p></main>;
  const ago = Math.max(0, Math.round(((clock || heardAt) - heardAt) / 1000));

  return (
    <main className="dash room">
      <header className="room-top">
        <div>
          <p className="label">Control room</p>
          <h1>Ask, Review, Own</h1>
          <p className={"room-pulse" + (error ? " lost" : "")} role="status">{error ? error : <><LiveDot />{ago < 2 ? "Live: just updated" : "Live: updated " + ago + " seconds ago"}</>}</p>
        </div>
        <div className="room-figures">
          <p><span className="room-big">{number(sums.here)}</span> here now</p>
          <p><span className="room-big">{number(sums.joined)}</span> joined</p>
        </div>
        <div className="dash-actions">
          <a className="dash-button" href="/api/instructor/export" download>Download the data</a>
          <button type="button" className="quiet" onClick={signOut}>Sign out</button>
        </div>
      </header>

      {setup.store === "memory" ? <p className="dash-note">Kept in this server&apos;s memory only: it is lost when the server restarts, and not shared between servers. Set up Firebase before teaching with it.</p> : null}

      <section className="room-habits" aria-label="Steps">
        {HABITS.map((habit) => (
          <div className="room-habit" key={habit}>
            <h2>{habit}</h2>
            {views.filter((view) => view.habit === habit).map((view) => (
              <Tile key={view.key} view={view} joined={sums.joined} open={session.open.includes(view.key)} onOpen={() => {
                if (window.confirm("Open " + view.habit + ", " + view.when.toLowerCase() + ", for every student? It stays open for the rest of the session.")) change({ action: "open", step: view.key });
              }} />
            ))}
          </div>
        ))}
      </section>

      <AiRow session={session} students={students} sums={sums} setup={setup} change={change} />

      <footer className="room-foot">
        <p className="muted small">{"This session started " + new Date(session.createdAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }) + " Before the next delivery, start a new one."}</p>
        <button type="button" onClick={newSession}>New session</button>
      </footer>
    </main>
  );
}

/* One step: its Open button (until it is open), who is on it and who has finished, and its headline numbers. */
function Tile({ view, joined, open, onOpen }: { view: StepView; joined: number; open: boolean; onOpen: () => void }) {
  const share = joined ? Math.min(100, (100 * view.done) / joined) : 0;
  const answered = view.stats.some((stat) => stat.total > 0); // until someone has answered, the tile says so
  return (
    <article className={"tile" + (open ? " open" : "")}>
      <div className="tile-head">
        <div>
          <h3>{view.when}</h3>
          <p className="muted small">{view.work}</p>
        </div>
        {open ? null : (
          <button type="button" className="primary" aria-label={"Open " + view.habit + ", " + view.when.toLowerCase()} onClick={onOpen}>Open</button>
        )}
      </div>
      <p className={"tile-state" + (open ? " on" : "")}>{open ? <><LiveDot />Open to students</> : "Locked"}</p>
      <div className="tile-numbers">
        <p><span className="room-big">{view.here}</span> here now</p>
        <p><span className="room-big">{view.done}</span> finished</p>
      </div>
      <div className="room-meter" role="img" aria-label={view.done + " of " + joined + " students finished"} title={view.done + " of " + joined + " finished"}><span style={{ width: share + "%" }} /></div>
      {answered
        ? view.stats.map((stat) => <p key={stat.text} className="tile-stat"><strong>{stat.count + " of " + stat.total}</strong>{" " + stat.text}</p>)
        : <p className="tile-stat muted">No answers yet</p>}
      {answered && (view.charts.length || view.entries.length) ? (
        <details className="tile-more">
          <summary>Answers</summary>
          {view.charts.map((chart) => <ChartView key={chart.title} chart={chart} />)}
          {view.entries.length ? (
            <ol className="dash-entries">
              {view.entries.map((entry, i) => (
                <li key={entry.who + i}>
                  <p className="dash-who">{entry.who}</p>
                  {entry.lines.map((line) => <p key={line.label}><span className="muted">{line.label + ": "}</span>{line.text}</p>)}
                </li>
              ))}
            </ol>
          ) : null}
        </details>
      ) : null}
    </article>
  );
}

/* Live AI in one row: its button beside what the class has used so far and how many students have reached a
   limit. Under it, each student's limits, the token limit in dollars too: at the list price of the model in
   use (lib/pricing.ts), split between input and output as this session's calls are, or as a typical
   session's are before there are any. A student at either limit gets the illustrated replies; the rest of
   the class carries on. Limits folds out both, to change them. */
function AiRow({ session, students, sums, setup, change }: { session: ClassInfo; students: StudentRecord[]; sums: Totals; setup: Setup; change: Change }) {
  const mode = setup.ai;
  const price = setup.price;
  const [perStudent, setPerStudent] = useState(String(session.perStudent));
  const [tokens, setTokens] = useState(String(session.tokensPerStudent));
  useEffect(() => { setPerStudent(String(session.perStudent)); setTokens(String(session.tokensPerStudent)); }, [session.id, session.perStudent, session.tokensPerStudent]);
  const used = sums.tokensIn + sums.tokensOut;
  const inputShare = used > 0 ? sums.tokensIn / used : undefined;
  const spent = price ? dollarsSpent(sums.tokensIn, sums.tokensOut, price) : null;
  const dollars = (count: number) => (price ? usd(dollarsFor(count, price, inputShare)) : "");
  const atLimit = students.filter((record) => record.calls >= session.perStudent || record.tokensIn + record.tokensOut >= session.tokensPerStudent).length;
  const typed = Number(tokens);
  const save = (event: FormEvent) => {
    event.preventDefault();
    change({ action: "settings", perStudent: Number(perStudent), tokensPerStudent: Number(tokens) });
  };
  if (mode === "off") {
    return (
      <section className="room-ai">
        <h2>Live AI</h2>
        <p className="muted">No API key is set, so Ask shows illustrated replies and there is nothing to control.</p>
      </section>
    );
  }
  return (
    <section className="room-ai">
      <div className="room-ai-row">
        <h2>Live AI</h2>
        <p className={"tile-state" + (session.ai ? " on" : "")}>{session.ai ? <><LiveDot />On</> : "Off: illustrations"}</p>
        <button type="button" className={session.ai ? "tile-lock" : "primary"} aria-pressed={session.ai} onClick={() => change({ action: "settings", ai: !session.ai })}>{session.ai ? "Turn off" : "Turn on"}</button>
        <p><span className="room-big">{number(used)}</span> tokens used by the class</p>
        <p><span className="room-big">{spent === null ? "?" : usd(spent)}</span> spent</p>
        <p><span className="room-big">{atLimit}</span> {atLimit === 1 ? "student" : "students"} at their limit</p>
      </div>
      <p className="room-limit">
        <strong>{"Each student: up to " + number(session.tokensPerStudent) + " tokens"}</strong>
        {price ? " (about " + dollars(session.tokensPerStudent) + " at " + price.name + "'s prices)" : " (no price known for " + setup.model + ")"}
        {" and " + session.perStudent + " calls. A student who reaches either gets the illustrated replies; the rest of the class carries on."}
      </p>
      {mode === "mock" ? <p className="muted small dash-mock">Canned replies (MOCK_AI): the tokens are estimates, and nothing is spent.</p> : null}
      <details className="tile-more">
        <summary>Limits</summary>
        <form className="dash-caps" onSubmit={save}>
          <label>Tokens per student <input type="number" min={0} step={1000} value={tokens} onChange={(event) => setTokens(event.target.value)} /></label>
          <label>Calls per student <input type="number" min={0} max={1000} value={perStudent} onChange={(event) => setPerStudent(event.target.value)} /></label>
          <p className="room-estimate">
            {price && Number.isFinite(typed) && typed >= 0
              ? "About " + dollars(typed) + " a student" + (sums.joined ? ", at most " + dollars(typed * sums.joined) + " for the " + sums.joined + " who have joined" : "")
              : ""}
          </p>
          <button type="submit">Save</button>
        </form>
      </details>
    </section>
  );
}

/* One horizontal bar per answer, longest scaled to the full width. The count and share are printed at
   the end of each bar; the right answer is marked in words, not by colour alone. */
function ChartView({ chart }: { chart: Chart }) {
  const max = Math.max(1, ...chart.bars.map((bar) => bar.count));
  return (
    <figure className="dash-chart">
      <figcaption>{chart.title}<span className="muted">{" (" + chart.total + (chart.total === 1 ? " student)" : " students)")}</span></figcaption>
      {chart.bars.map((bar) => {
        const share = chart.total ? Math.round((100 * bar.count) / chart.total) : 0;
        const value = bar.count + (chart.total ? " (" + share + "%)" : "");
        return (
          <div key={bar.label} className="dash-bar" title={bar.label + ": " + value}>
            <span className="dash-bar-label">{bar.label}{bar.right ? <strong className="dash-right"> (right)</strong> : null}</span>
            <span className="dash-bar-track"><span className="dash-bar-fill" style={{ width: (100 * bar.count) / max + "%" }} /></span>
            <span className="dash-bar-value">{value}</span>
          </div>
        );
      })}
    </figure>
  );
}
