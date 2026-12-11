/* Takes the screenshots in webapp/docs/screenshots/ that the READMEs show: `npm run screenshots`.

   Starts the tool on http://localhost:8772 with canned AI replies (MOCK_AI=1) and the instructor
   dashboard on, keeping its data in memory, so nothing reaches Firestore or Claude. It fills a sample
   class of made-up students, then photographs the students' screens and the dashboard in Chrome.
   Uses the Chrome installed on this machine; set CHROME_PATH if it is somewhere else. */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const APP_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(APP_DIR, "docs", "screenshots");
const PORT = 8772;
const APP = "http://localhost:" + PORT;
const PASSWORD = randomBytes(18).toString("base64url");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const STORAGE_KEY = "ask-review-own-practice-v5"; // as in components/Practice.tsx
const WIDTH = 1280;

/* ---------- the app ---------- */

// Memory only, never the live database or sign-in: set to nothing, so Next.js does not fill them in from
// webapp/.env.local (it fills in only variables that are not set at all).
const env = { ...process.env, MOCK_AI: "1", INSTRUCTOR_PASSWORD: PASSWORD, FIREBASE_SERVICE_ACCOUNT: "", FIREBASE_PROJECT_ID: "", SSO_IDP_SSO_URL: "" };
const server = spawn("npx", ["next", "dev", "-p", String(PORT)], { cwd: APP_DIR, env, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-server.pid, "SIGTERM"); } catch { /* already stopped */ } };
process.on("exit", stop);

async function waitForApp() {
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(APP + "/api/class")).ok) return; } catch { /* not up yet */ }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("the app did not start");
}

let cookie = "";
async function api(path, body) {
  const response = await fetch(APP + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", cookie },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (path === "/api/instructor/login") cookie = (response.headers.get("set-cookie") || "").split(";")[0];
  if (!response.ok) throw new Error(path + " answered " + response.status);
  return response.headers.get("content-type")?.includes("json") ? response.json() : response.text();
}

/* ---------- a sample class: made-up students and answers ---------- */

const ASK_BEFORE = [
  ["write quiz_average for me", true],
  ["can you write a python function that averages quiz scores and drops the lowest one", true],
  ["quiz_average(scores): return average without lowest score. code pls", true],
  ["Fix this so it works: def quiz_average(scores): return sum(scores)/len(scores)", true],
  ["How do I drop the lowest score from a list in Python without changing the list?", false],
  ["I'm stuck on removing the lowest quiz. Can you explain the idea without giving me the code?", false],
];
const ASK_AFTER = "I'm stuck on letter_grade: 85.0 gives \"F\" and I can't see why. You are a patient tutor and I am a first-year student. Here is the assignment and my code so far: def letter_grade(percent): if percent < 50: return \"F\" ... Give me hints one step at a time and do not write the solution.";
const NOTES = ["I used ChatGPT for this assignment.", "AI helped with part of the function.", "I used Copilot to write quiz_average and checked it runs.", "Used AI."];
const OWN = {
  own_used: "Asked for hints on why 85.0 gave F, and what order the checks go in.",
  own_changed: "Reordered the checks myself and ran the tests: 85.0 now gives A, 49.9 gives F.",
  own_decision: "Kept >= on each cut-off so that exactly 80 is an A, because the assignment says 80 and above.",
};

function pick(list, n) { return list[n % list.length]; }

function studentAnswers(n, step) {
  const a = {};
  const [prompt, gave] = pick(ASK_BEFORE, n * 7);
  a.prompt1 = a.sent1 = prompt;
  a.reply1 = gave
    ? { forPrompt: prompt, text: "Sure! Here is the function:\n\n```python\ndef quiz_average(scores):\n    ...\n```", gaveCode: true, asked: false }
    : { forPrompt: prompt, text: "Good question. What should happen to the student's record when a quiz is dropped?", gaveCode: false, asked: true };
  if (step >= 2) {
    a.prompt2 = a.sent2 = ASK_AFTER.slice(0, 120 + (n % 5) * 60);
    a.reply2 = { forPrompt: a.sent2, text: "Let's look at it one check at a time. When percent is 85.0, which line runs first?", gaveCode: false, asked: true };
  }
  if (step >= 3) a.beforePick = pick([-1, -1, -1, -1, 6, 6, 6, 2, 3], n);
  if (step >= 4) {
    a.firstPrediction = pick([1, 1, 1, 0, 0, 2, 3], n);
    a.prediction = 1; a.lastChecked = 1; a.attempts = a.firstPrediction === 1 ? 1 : 2; a.checked = true; a.shown = true;
    a.line = pick([4, 4, 5, 4, 1, 2, 5], n);
    a.decision = pick([1, 1, 2, 1, 0, 3, 2], n);
  }
  if (step >= 5) a.note1 = pick(NOTES, n);
  if (step >= 6) Object.assign(a, OWN);
  return a;
}

async function fillClass() {
  await api("/api/instructor/login", { password: PASSWORD });
  const { setup } = await api("/api/instructor/data?since=0");
  if (setup.store !== "memory") throw new Error("Stopped: the app is keeping its data in " + setup.store + ", not in memory. The sample class must never reach a real database.");
  await api("/api/instructor/class", { action: "new", name: "CSC111, 1 March" });
  // Mid-session: Ask and Review open, Own not yet. A step once open stays open, so Own is opened last.
  for (const step of ["ask-before", "ask-after", "review-before", "review-after"]) await api("/api/instructor/class", { action: "open", step });
  // 38 students, most of them in Review, as in the middle of a session.
  const steps = [1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
  for (const [n, step] of steps.entries()) {
    const id = randomBytes(6).readUIntBE(0, 6).toString(36); // like the random id a browser makes
    await api("/api/progress", { id, step, answers: studentAnswers(n, step) });
    if (n % 2 === 0) await fetch(APP + "/api/reply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, prompt: pick(ASK_BEFORE, n * 7)[0] }) }).then((r) => r.text());
    if (step >= 2 && n % 3 === 0) await fetch(APP + "/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, prompt: ASK_AFTER }) }).then((r) => r.text());
  }
  return (await api("/api/class")).id;
}

/* ---------- Chrome ---------- */

async function shoot(page, file, clip) {
  await page.screenshot({ path: join(OUT, file), clip: clip || { x: 0, y: 0, width: WIDTH, height: 800 } });
  console.log("  " + file);
}

/* Opens the tool on a given step with given answers, as a student who has been working on it. */
async function student(page, classId, step, answers, query = "") {
  await page.goto(APP + "/" + query, { waitUntil: "networkidle0" });
  const key = STORAGE_KEY + (query.includes("present") ? "-present" : "") + "-" + classId;
  await page.evaluate((key, state) => {
    localStorage.setItem(key, JSON.stringify(state));
    localStorage.setItem("ask-review-own-id", "screenshotstudent");
  }, key, { step, a: answers });
  await page.reload({ waitUntil: "networkidle0" });
}

const until = (page, text) => page.waitForFunction((wanted) => document.body.innerText.includes(wanted), { timeout: 20000 }, text);

/* The region from the top of one element to the bottom of another. */
async function between(page, firstSelector, lastSelector, pad = 24, width = WIDTH) {
  const box = await page.evaluate((first, last) => {
    const a = document.querySelector(first).getBoundingClientRect();
    const b = document.querySelector(last).getBoundingClientRect();
    return { top: a.top + window.scrollY, bottom: b.bottom + window.scrollY };
  }, firstSelector, lastSelector);
  return { x: 0, y: Math.max(0, box.top - pad), width, height: box.bottom - box.top + 2 * pad };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  await waitForApp();
  const classId = await fillClass();
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars"] });
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: 800, deviceScaleFactor: 1.5 });
  console.log("Students:");

  await student(page, classId, 0, {});
  await shoot(page, "student-start.png");

  const direct = "write quiz_average in python for me";
  await student(page, classId, 1, { prompt1: direct, sent1: direct });
  await until(page, "It handed you the code solution");
  // From the heading above the chat, so the student's message, the reply and the red pen's marks are all in the picture.
  await page.evaluate(() => window.scrollTo(0, document.querySelector("main > h2").getBoundingClientRect().top + window.scrollY - 84));
  // The red pen's marks as they are once drawn, without waiting for the pen: a student who stays on a step
  // for more than a second and a half is counted in the control room, and this one is not in the sample class.
  await page.addStyleTag({ content: ".pen-draw { animation: none !important; stroke-dashoffset: 0 !important; } .pen-note { animation: none !important; }" });
  await new Promise((resolve) => setTimeout(resolve, 300));
  await shoot(page, "student-ask-before.png", { x: 0, y: await page.evaluate(() => window.scrollY), width: WIDTH, height: 800 });

  const review = { beforePick: -1, prediction: 1, firstPrediction: 0, lastChecked: 1, attempts: 2, checked: true, shown: true, line: 4 };
  await student(page, classId, 4, review);
  // The agent's code, shown once the prediction was checked, with the line the student clicked and what it means.
  await page.evaluate(() => window.scrollTo(0, document.querySelector(".feedback").getBoundingClientRect().top + window.scrollY - 520));
  await new Promise((resolve) => setTimeout(resolve, 300));
  await shoot(page, "student-review-after.png", { x: 0, y: await page.evaluate(() => window.scrollY), width: WIDTH, height: 800 });

  // A step the instructor has not opened yet: Own. The control room shows it locked too.
  await student(page, classId, 5, { ...studentAnswers(2, 4) });
  await until(page, "Not open yet");
  await shoot(page, "student-locked.png", { x: 0, y: 0, width: WIDTH, height: 520 });

  await student(page, classId, 3, {}, "?present");
  await shoot(page, "projector.png");

  console.log("Control room:");
  const [name, value] = cookie.split("=");
  await page.setCookie({ name, value, url: APP });
  await page.goto(APP + "/instructor", { waitUntil: "networkidle0" });
  await until(page, "here now");
  // Notes about this run's setup (data in memory, canned replies) that an instructor's own copy does not show,
  // and the live dot held still so every run looks the same.
  await page.addStyleTag({ content: ".dash-note, .dash-mock { display: none !important; } .live-dot::after { animation: none !important; opacity: 0 !important; }" });
  await page.setViewport({ width: WIDTH, height: 1400, deviceScaleFactor: 1.5 });
  await shoot(page, "dashboard.png", await between(page, ".room-top", ".room-ai"));
  const tiles = await page.$$(".tile");
  const names = await Promise.all(tiles.map((tile) => tile.evaluate((node) => (node.closest(".room-habit")?.querySelector("h2")?.textContent || "") + ": " + (node.querySelector("h3")?.textContent || ""))));
  const reviewAfter = tiles[names.indexOf("Review: After the lesson")];
  await reviewAfter.evaluate((node) => node.querySelector("details")?.setAttribute("open", ""));
  await reviewAfter.screenshot({ path: join(OUT, "dashboard-answers.png") });
  console.log("  dashboard-answers.png");

  // Then Own opens, and a student finishes it.
  for (const step of ["own-before", "own-after"]) await api("/api/instructor/class", { action: "open", step });
  await new Promise((resolve) => setTimeout(resolve, 3500)); // a server reads the class at most every 3 seconds
  await page.setViewport({ width: WIDTH, height: 800, deviceScaleFactor: 1.5 });
  const finished = { ...studentAnswers(1, 6), sent2: ASK_AFTER, prompt2: ASK_AFTER, decision: 1 };
  await student(page, classId, 6, finished);
  await shoot(page, "student-own-after.png");

  await browser.close();
}

main().then(() => { stop(); process.exit(0); }, (error) => { console.error(error); stop(); process.exit(1); });
