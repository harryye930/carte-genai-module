"use client";

/* The instructor dashboard. It asks the server every few seconds for the students whose record changed,
   keeps them all here, and works out the counts in this browser (lib/overview.ts).

   - Steps: open or lock each step for every student. Students see the change within seconds.
   - Live AI: on or off, the calls and tokens used, the cost so far, and the two caps.
   - Answers: for each step, what students chose and what they wrote. */
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { stepViews, totals, type Chart, type StepView } from "@/lib/overview";
import type { ClassInfo, StudentRecord } from "@/lib/store";

const REFRESH_MS = 4000;

type Setup = { store: "firestore" | "memory"; sso: boolean; ai: "live" | "mock" | "off" };
type Data = { now: number; class: ClassInfo; students: StudentRecord[]; tokensUsed: number; setup: Setup };

const number = (value: number) => Math.round(value).toLocaleString("en-CA");

export default function Instructor({ signedIn }: { signedIn: boolean }) {
  return signedIn ? <Dashboard /> : <Login />;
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
      <h1>Instructor dashboard</h1>
      <form onSubmit={submit}>
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus />
        <button type="submit" className="primary" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="error" role="alert">{error}</p>
    </main>
  );
}

function Dashboard() {
  const [cls, setCls] = useState<ClassInfo | null>(null);
  const [records, setRecords] = useState<Map<string, StudentRecord>>(new Map());
  const [now, setNow] = useState(0);
  const [tokensUsed, setTokensUsed] = useState(0);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [error, setError] = useState("");
  const since = useRef(0);
  const classId = useRef("");

  const load = useCallback(async () => {
    const response = await fetch("/api/instructor/data?since=" + since.current, { cache: "no-store" }).catch(() => null);
    if (response && response.status === 401) { window.location.reload(); return; }
    if (!response || !response.ok) { setError("Could not reach the server. Trying again…"); return; }
    const data: Data = await response.json();
    if (data.class.id !== classId.current && since.current !== 0) {
      // Another dashboard started a new class: read it from the start.
      since.current = 0;
      classId.current = data.class.id;
      setRecords(new Map());
      return load();
    }
    classId.current = data.class.id;
    setError("");
    setRecords((old) => {
      const next = new Map(old);
      for (const record of data.students) next.set(record.key, record);
      return next;
    });
    setCls(data.class);
    setNow(data.now);
    setTokensUsed(data.tokensUsed);
    setSetup(data.setup);
    since.current = data.now;
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const change = async (body: Record<string, unknown>): Promise<boolean> => {
    const response = await fetch("/api/instructor/class", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (response && response.status === 401) { window.location.reload(); return false; }
    if (!response || !response.ok) { setError("That did not save. Try again."); return false; }
    const data = (await response.json()) as { class: ClassInfo };
    setCls(data.class);
    if (data.class.id !== classId.current) {
      since.current = 0;
      classId.current = data.class.id;
      setRecords(new Map());
      load();
    }
    return true;
  };

  const newClass = () => {
    const name = window.prompt("Name of the new class, for example CSC111, 1 March:");
    if (!name || !name.trim()) return;
    if (!window.confirm("Start \"" + name.trim() + "\"? Every student starts afresh, every step but Start is locked, and the AI limits start again. The current class's data is kept.")) return;
    change({ action: "new", name: name.trim() });
  };
  const signOut = async () => {
    await fetch("/api/instructor/logout", { method: "POST" }).catch(() => null);
    window.location.reload();
  };

  const students = useMemo(() => [...records.values()], [records]);
  const views = useMemo(() => stepViews(students, now), [students, now]);
  const sums = useMemo(() => totals(students, now), [students, now]);

  if (!cls || !setup) return <main className="dash"><h1>Instructor dashboard</h1><p className="lead">{error || "Loading…"}</p></main>;

  return (
    <main className="dash">
      <header className="dash-top">
        <div>
          <p className="label">Instructor dashboard</p>
          <h1>{cls.name}</h1>
          <p className="muted small">{"Started " + new Date(cls.createdAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <div className="dash-actions">
          <button type="button" onClick={newClass}>Start a new class</button>
          <a className="dash-button" href="/api/instructor/export" download>Download the data</a>
          <button type="button" className="quiet" onClick={signOut}>Sign out</button>
        </div>
      </header>

      {setup.store === "memory" ? <p className="dash-note">Kept in this server&apos;s memory only: it is lost when the server restarts, and not shared between servers. Set up Firebase before teaching with it.</p> : null}
      {setup.ai === "off" ? <p className="dash-note">No API key is set, so Ask shows illustrations and there is no live AI to manage.</p> : null}
      <p className="error" role="alert">{error}</p>

      <div className="dash-figures">
        <Figure value={number(sums.here)} label="here now" />
        <Figure value={number(sums.joined)} label="joined this class" />
        <Figure value={number(sums.calls)} label="AI calls" />
        <Figure value={"$" + sums.dollars.toFixed(2)} label="spent on AI (US, estimated)" />
      </div>

      <section>
        <h2>Steps</h2>
        <p className="muted">Students can open a step only once it is open here. Opening or locking one changes every screen within a few seconds.</p>
        <table className="dash-steps">
          <thead>
            <tr><th scope="col">Step</th><th scope="col">Here now</th><th scope="col">Finished</th><th scope="col">For students</th></tr>
          </thead>
          <tbody>
            {views.map((view) => <StepRow key={view.key} view={view} open={view.key === "start" || cls.open.includes(view.key)} onToggle={(open) => change({ action: "open", step: view.key, open })} />)}
          </tbody>
        </table>
      </section>

      <AiPanel cls={cls} tokensUsed={tokensUsed} calls={sums.calls} mode={setup.ai} change={change} />

      <section>
        <h2>Answers</h2>
        <div className="dash-cards">
          {views.filter((view) => view.charts.length || view.entries.length).map((view) => <AnswerCard key={view.key} view={view} />)}
        </div>
      </section>
    </main>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="dash-figure">
      <p className="dash-figure-value">{value}</p>
      <p className="muted">{label}</p>
    </div>
  );
}

function stepName(view: StepView): string {
  return view.key === "start" ? "Start page" : view.habit + ": " + view.when.toLowerCase();
}

function StepRow({ view, open, onToggle }: { view: StepView; open: boolean; onToggle: (open: boolean) => void }) {
  return (
    <tr className={open ? "" : "shut"}>
      <th scope="row">
        <span className="dash-step-name">{stepName(view)}</span>
        {view.work ? <span className="muted small">{view.work}</span> : null}
      </th>
      <td>{view.here}</td>
      <td>{view.key === "start" ? "" : view.done}</td>
      <td>
        {view.key === "start" ? <span className="muted">Always open</span> : (
          <button type="button" className={open ? "dash-open" : "primary"} aria-pressed={open} onClick={() => onToggle(!open)}>
            {open ? "Open: lock it" : "Locked: open it"}
          </button>
        )}
      </td>
    </tr>
  );
}

function AiPanel({ cls, tokensUsed, calls, mode, change }: { cls: ClassInfo; tokensUsed: number; calls: number; mode: Setup["ai"]; change: (body: Record<string, unknown>) => Promise<boolean> }) {
  const [perStudent, setPerStudent] = useState(String(cls.perStudent));
  const [budget, setBudget] = useState(String(cls.tokenBudget));
  useEffect(() => { setPerStudent(String(cls.perStudent)); setBudget(String(cls.tokenBudget)); }, [cls.id, cls.perStudent, cls.tokenBudget]);
  const share = cls.tokenBudget ? Math.min(100, (100 * tokensUsed) / cls.tokenBudget) : 100;
  const save = (event: FormEvent) => {
    event.preventDefault();
    change({ action: "settings", perStudent: Number(perStudent), tokenBudget: Number(budget) });
  };
  return (
    <section>
      <h2>Live AI</h2>
      {mode === "mock" ? <p className="muted small dash-mock">Canned replies (MOCK_AI): the tokens are estimates, and nothing is spent.</p> : null}
      <div className="dash-ai">
        <p>
          {"Live replies in Ask are "}<strong>{cls.ai ? "on" : "off"}</strong>{". "}
          <button type="button" onClick={() => change({ action: "settings", ai: !cls.ai })}>{cls.ai ? "Turn them off" : "Turn them on"}</button>
        </p>
        <p className="muted small">Off, students see the illustrated replies instead. Nothing else changes.</p>
        <div className="dash-meter" role="img" aria-label={number(tokensUsed) + " of " + number(cls.tokenBudget) + " tokens used"} title={number(tokensUsed) + " of " + number(cls.tokenBudget) + " tokens"}>
          <span style={{ width: share + "%" }} />
        </div>
        <p>{number(tokensUsed) + " of " + number(cls.tokenBudget) + " tokens used, in " + number(calls) + " calls. At the budget, live replies stop for the class."}</p>
        <form className="dash-caps" onSubmit={save}>
          <label>Calls per student <input type="number" min={0} max={1000} value={perStudent} onChange={(event) => setPerStudent(event.target.value)} /></label>
          <label>Token budget for the class <input type="number" min={0} step={100000} value={budget} onChange={(event) => setBudget(event.target.value)} /></label>
          <button type="submit">Save</button>
        </form>
      </div>
    </section>
  );
}

function AnswerCard({ view }: { view: StepView }) {
  return (
    <article className="dash-card">
      <h3>{stepName(view)}</h3>
      <p className="muted small">{view.work}</p>
      {view.charts.map((chart) => <ChartView key={chart.title} chart={chart} />)}
      {view.entries.length ? (
        <details>
          <summary>{"What they wrote (" + view.entries.length + ")"}</summary>
          <ol className="dash-entries">
            {view.entries.map((entry, i) => (
              <li key={entry.who + i}>
                <p className="dash-who">{entry.who}</p>
                {entry.lines.map((line) => <p key={line.label}><span className="muted">{line.label + ": "}</span>{line.text}</p>)}
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </article>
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
