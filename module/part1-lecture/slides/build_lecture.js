/* Builds the first-half lecture from one source:
 *   lecture.pptx              the slide deck, with speaker notes
 *   ../facilitator-script.md  the same content as a readable script
 *   outline.json              slide numbers, clocks and tool screens, for check_materials.py
 *
 * Run:  node module/part1-lecture/slides/build_lecture.js
 * Needs Node and the pptxgenjs package (npm install -g pptxgenjs).
 *
 * Anything the practice tool also shows (the current assignment, the next assignment, the six parts of the prompt, the code, the
 * prediction, the three stems) is read from webapp/scenario.js, so the slides and the tool cannot disagree.
 *
 * Slide design: white slides, large type, no boxes but one. Each slide is what the instructor is
 * talking about at that moment and nothing else. Whenever students have to do something themselves,
 * what they do is in a yellow box with a round sign: a laptop for the practice tool (Activity), a
 * page and pencil for paper and a neighbour (Discuss). Its first line says how long they have.
 * A slide where the instructor only asks the room has the word Discuss above its title instead.
 * Pictures carry the story. There are five hand-drawn characters: "you" (grey, in the opening),
 * the agent (a violet robot), the manager (navy, who asks the question in a speech bubble at the
 * start and the end), and Students A and B (orange and teal, from Own to the ending, where
 * a timeline grows one stop per slide). Each habit has its own picture on its section slide.
 * Slides that students have to read closely (the assignment, the code, the prompt) stay text only.
 * The pictures are PNG files in art/, drawn by art/make_art.py.
 * Slides say what to do in plain words. Neither the slides nor the practice tool show screen names.
 * The notes and the script say where students are as "Ask, step 1 of 2", which is what the
 * foot of the tool's screen shows. The `tool` field of a slide holds internal keys from scenario.js.
 *
 * Each habit has two tasks in the tool. The one before its lesson uses the current assignment and is private:
 * students meet the problem on their own screen, and nobody asks them what they typed, chose or wrote.
 * The one after the lesson uses the next assignment, so that students practise the habit on new work.
 *
 * Review before the lesson shows the agent's quiz_average code straight away, as coding tools do.
 * Review after it follows checkpoint-before-reveal on letter_grade: the agent finishes, its code is NOT
 * shown, students say what a correct version should do and are checked on it, and only then see the
 * code and read it against that. No slide before "What you found" may show the letter_grade code.
 *
 * Two settings, kept apart. The job (a ticket, an agent, a manager) is the opening and the
 * closing question only. Everything students practise is set in their own coursework: an
 * assignment, handing it in, a TA. The slide "Back to this term" is where the lecture changes over.
 */
const fs = require("fs");
const path = require("path");

function load(name) {
  try { return require(name); } catch (e) {
    const root = require("child_process").execSync("npm root -g").toString().trim();
    return require(path.join(root, name));
  }
}
const pptxgen = load("pptxgenjs");

const HERE = __dirname;
const ROOT = path.resolve(HERE, "../../..");
global.window = {};
require(path.join(ROOT, "webapp/scenario.js"));
const S = global.window.SCENARIO;

/* Set TOOL_ADDRESS when building to print the practice tool's address on the first activity slide. */
const TOOL_ADDRESS = process.env.TOOL_ADDRESS || "";

/* ---------- look ---------- */

const INK = "1A1A1A", GREY = "5F6368", QUIET = "9AA0A6", WHITE = "FFFFFF";
const TEAL = "0F6E6E", ORANGE = "A8530A", RED = "B3261E";
const LABEL_COLOR = { Activity: TEAL, Discuss: ORANGE };
const PERSON = { A: "C2571F", B: TEAL }; // the two students' colours, as used for their names
const MONO = "Courier New";
const TASK_FILL = "FFF4C9", TASK_EDGE = "F5C518"; // the yellow box: the marker yellow of the drawings, lighter
const WORK = { current: "2B5D9B", next: "3D7A1F" }; // the two assignments, as in the practice tool: blue for the current one, green for the next

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };
pres.title = "If an agent can write your code, what is left for you to learn?";
pres.subject = "Ask, Review, Own: the lecture";

const NUMBER = { x: 12.1, y: 6.95, w: 0.7, h: 0.3, fontSize: 12, color: QUIET, align: "right" };
pres.defineSlideMaster({
  title: "TITLE", background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 2.4, fontSize: 48, bold: true, color: INK, align: "left", valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.6, w: 11.7, h: 0.8, fontSize: 26, color: GREY, align: "left", valign: "top", margin: 0 }, text: "" } }
  ]
});
pres.defineSlideMaster({
  title: "SECTION", background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 11.7, h: 1.5, fontSize: 72, bold: true, color: INK, align: "left", valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.8, w: 11.7, h: 1.6, fontSize: 30, color: GREY, align: "left", valign: "top", margin: 0 }, text: "" } }
  ],
  slideNumber: NUMBER
});
pres.defineSlideMaster({
  title: "QUESTION", background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.6, w: 11.7, h: 2.7, fontSize: 50, bold: true, color: INK, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.6, w: 11.7, h: 1.8, fontSize: 28, color: GREY, align: "left", valign: "top", margin: 0 }, text: "" } }
  ],
  slideNumber: NUMBER
});
pres.defineSlideMaster({
  title: "SPEECH", background: { color: WHITE },
  objects: [
    { image: { x: 2.9, y: 0.75, w: 9.8, h: 9.8 * 330 / 1000, path: path.join(HERE, "art", "bubble.png"), altText: "A speech bubble." } },
    { placeholder: { options: { name: "title", type: "title", x: 3.8, y: 1.0, w: 8.6, h: 2.3, fontSize: 46, bold: true, color: INK, align: "center", valign: "middle", margin: 0 }, text: "" } }
  ],
  slideNumber: NUMBER
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.75, w: 12.1, h: 0.9, fontSize: 38, bold: true, color: INK, align: "left", valign: "middle", margin: 0 }, text: "" } }
  ],
  slideNumber: NUMBER
});

/* ---------- drawing helpers: text only ---------- */

function text(slide, content, x, y, w, h, opts) {
  slide.addText(content, Object.assign({ x, y, w, h, margin: 0, isTextBox: true, valign: "top", fontSize: 26, color: INK }, opts || {}));
}

/* Above the title, on a slide where the instructor asks the room and students do nothing else. */
function label(slide, mode, time, layout) {
  const left = layout === "CONTENT" ? 0.6 : 0.8, top = layout === "CONTENT" ? 0.35 : 1.05;
  text(slide, time ? mode + ", " + time : mode, left, top, 8, 0.4, { fontSize: 20, bold: true, color: LABEL_COLOR[mode] });
}

/* The yellow box: what students do now, in order. It is on every slide where they do something themselves,
   and it is the only box in the deck. The round sign says where: a laptop for the practice tool, a page and
   pencil for paper and a neighbour. Its first line is the label and the time. `body` is a list of steps;
   a step is a string or an array of runs. */
function task(slide, spec, body, x, y, w, h, opts) {
  opts = opts || {};
  spec.boxed = true;
  const where = spec.mode === "Activity" ? "laptop" : "paper";
  const step = opts.step ? "Step " + opts.step + " " : ""; // on a Discuss slide the box can come on a click, after the question
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.14, fill: { color: TASK_FILL }, line: { color: TASK_EDGE, width: 2.5 }, objectName: step + "What to do now" });
  const sign = Math.min(1.0, h - 0.3);
  slide.addImage(Object.assign({ path: path.join(ART, "sign-" + where + ".png"), x: x + 0.22, y: y + (h - sign) / 2, w: sign, h: sign, altText: where === "laptop" ? "A laptop sign: do this in the practice tool." : "A page and pencil sign: do this on paper." }, step ? { objectName: step + "sign" } : {}));
  const left = x + 0.22 + sign + 0.3, width = x + w - left - 0.2;
  text(slide, spec.mode + (spec.time ? ", " + spec.time : ""), left, y + 0.14, width, 0.42, Object.assign({ fontSize: 22, bold: true, color: LABEL_COLOR[spec.mode] }, step ? { objectName: step + "label" } : {}));
  const size = opts.size || 24;
  const numbered = (step, i) => (body.length > 1 ? [{ text: (i + 1) + ".  ", options: { color: GREY } }] : []).concat(typeof step === "string" ? [{ text: step }] : step);
  lines(slide, body.map(numbered), left, y + 0.6, width, h - 0.7, Object.assign({ fontSize: size, paraSpaceAfter: opts.gap || 8 }, step ? { objectName: step + "steps" } : {}));
}

/* Top right of a slide about one of the two assignments: its hand-drawn sheet, and its name in its colour,
   as at the top of the practice tool's screen. The text box leaves room to spare: PowerPoint sets these
   fonts wider than the preview does. */
function workMark(slide, which) {
  const color = WORK[which], sheet = 0.72, right = 12.73 - sheet; // the name ends where the sheet begins, flush with the margin
  text(slide, [{ text: S[which].name + ": ", options: { bold: true, color } }, { text: S[which].fn, options: { bold: true, color, fontFace: MONO } }], 5.0, 0.25, right - 0.08 - 5.0, 0.46, { fontSize: 18, valign: "middle", align: "right" });
  slide.addImage({ path: path.join(ART, "sheet-" + which + ".png"), x: right, y: 0.12, w: sheet, h: sheet, altText: "A sheet of paper in " + (which === "current" ? "blue" : "green") + ": " + S[which].name.toLowerCase() + ".", objectName: "Which assignment" });
}

/* Bottom left of every slide: which of the three habits we are in. */
function progress(slide, section) {
  const runs = [];
  ["Ask", "Review", "Own"].forEach((name, i) => {
    if (i) runs.push({ text: "      ", options: { color: QUIET } });
    runs.push({ text: name, options: name === section ? { color: TEAL, bold: true } : { color: QUIET } });
  });
  text(slide, runs, 0.6, 6.93, 6, 0.35, { fontSize: 13, valign: "middle" });
}

/* Paragraphs, one per item. An item is a string or an array of runs. */
function lines(slide, items, x, y, w, h, opts) {
  opts = opts || {};
  const runs = [];
  items.forEach((item, i) => {
    const parts = typeof item === "string" ? [{ text: item }] : item;
    parts.forEach((part, j) => runs.push({ text: part.text, options: Object.assign({}, part.options || {}, { breakLine: j === parts.length - 1 && i < items.length - 1 }) }));
  });
  text(slide, runs, x, y, w, h, Object.assign({ fontSize: 28, paraSpaceAfter: 14 }, opts));
}

/* A plain two-column list: a short name on the left, what it means on the right. */
function rows(slide, list, x, y, nameW, w, rowH, opts) {
  opts = opts || {};
  list.forEach((row, i) => {
    const top = y + i * rowH;
    const step = opts.byClick ? { objectName: "Step " + (i + 1) + " row" } : {}; // with byClick, one row per click
    text(slide, row[0], x, top, nameW - 0.3, rowH, Object.assign({ fontSize: opts.nameSize || 26, bold: true, color: row[2] || TEAL }, step));
    text(slide, row[1], x + nameW, top, w - nameW, rowH, Object.assign({ fontSize: opts.size || 26 }, step));
  });
}

/* Code as plain monospace text, large enough to read from the back. */
function code(slide, source, x, y, w, opts) {
  opts = opts || {};
  const size = opts.size || 22;
  const runs = [];
  source.forEach((line, i) => {
    const color = opts.red === i ? RED : INK;
    if (opts.numbers !== false) runs.push({ text: String(i + 1 + (opts.offset || 0)).padStart(2, " ") + "   ", options: { color: QUIET } });
    runs.push({ text: line, options: { color, bold: opts.red === i, breakLine: i < source.length - 1 } });
  });
  const h = source.length * (size * 1.4 / 72) + 0.1;
  text(slide, runs, x, y, w, h, Object.assign({ fontFace: MONO, fontSize: size, lineSpacingMultiple: 1.15 }, opts.objectName ? { objectName: opts.objectName } : {}));
  return h;
}

/* ---------- pictures ---------- */

const ART = path.join(HERE, "art");
function picture(slide, name, x, y, h, alt, objectName) {
  const square = name.startsWith("icon-");
  slide.addImage(Object.assign({ path: path.join(ART, name + ".png"), x, y, w: square ? h : h * 420 / 600, h, altText: alt }, objectName ? { objectName } : {}));
}

/* One student: the drawing, their name in their colour, and a line or two about them. */
function person(slide, who, art, alt, caption, left, opts) {
  opts = opts || {};
  const h = opts.h || 3.0, top = opts.top || 1.75, textLeft = left + h * 0.7 + 0.25;
  const name = (part) => (opts.step ? { objectName: "Step " + opts.step + " Student " + who + " " + part } : {});
  picture(slide, art, left, top, h, alt, name("drawing").objectName);
  text(slide, "Student " + who, textLeft, top + 0.2, 3.7, 0.5, Object.assign({ fontSize: 24, bold: true, color: PERSON[who] }, name("name")));
  lines(slide, caption, textLeft, top + 0.8, opts.w || 3.7, h - 0.8, Object.assign({ fontSize: opts.size || 26, paraSpaceAfter: 8 }, name("caption")));
}

/* The timeline along the bottom of the ending slides. `reached` is the stop the story has got to, from 1.
   With `reached` 0 it is the bare line, as the opening first shows it, before anyone is on it. */
const STOPS = ["This week", "Midterm", "Project", "Interview", "First job"];
const TIMELINE = { left: 1.4, top: 4.8, w: 10.5 };
const stopCentre = (i) => TIMELINE.left + (100 + i * 252) / 1210 * TIMELINE.w;
function timeline(slide, reached, step) {
  const { left, top, w } = TIMELINE, h = w * 206 / 1210;
  const name = (part) => (step ? { objectName: "Step " + step + " timeline " + part } : {});
  slide.addImage(Object.assign({ path: path.join(ART, "timeline-" + reached + ".png"), x: left, y: top, w, h, altText: reached ? "A timeline with five stops: " + STOPS.join(", ") + ". Student B's line climbs from stop to stop and Student A's stays level. The lines are drawn as far as " + STOPS[reached - 1] + "." : "A timeline with five stops: " + STOPS.join(", ") + "." }, name("line")));
  if (reached) text(slide, "What each can do without the AI", left, top - 0.05, 5, 0.3, Object.assign({ fontSize: 14, color: GREY }, name("caption")));
  STOPS.forEach((stop, i) => {
    text(slide, stop, stopCentre(i) - 1.0, top + h - 0.02, 2.0, 0.35, Object.assign({ fontSize: 16, align: "center", bold: reached ? i === reached - 1 : true, color: !reached || i < reached ? INK : GREY }, name("stop " + (i + 1))));
  });
}

/* Pictures for slides that have no drawing code of their own, by section and title: [file, x, y, height, description]. */
const PLACED = {
  "Opening/If an agent can write your code, what is left for you to learn?": [["you-laptop", 9.3, 4.3, 2.8, "A student with a laptop."], ["agent", 11.2, 4.3, 2.8, "A small robot: the coding agent."]],
  "Ask/Ask": [["icon-ask", 9.9, 0.8, 2.7, "A speech bubble with a question mark."]],
  "Review/Review": [["icon-review", 9.9, 0.8, 2.7, "A magnifying glass over a page of code, with one line in red."]],
  "Own/Own": [["icon-own", 9.9, 0.8, 2.7, "A signed page with a tick."]],
  "Review/The code, the tests, the summary. All three came from the agent.": [["agent-stack", 10.6, 3.9, 2.9, "The agent, holding its code, its tests and its summary."]]
};

/* ---------- the lecture ---------- */

const partById = Object.fromEntries(S.ask.parts.map((part) => [part.id, part]));

/* Each habit: what the job needs a person for (slide 4), and the one question a student asks themselves (slide 4
   and the habit's section slide). One wording, so the two places cannot drift apart. */
const HABIT = {
  Ask: { need: "Someone has to understand the problem.", when: "When you ask AI for help", question: "Do I want the answer, or to understand it?" },
  Review: { need: "Someone has to know what correct looks like.", when: "When AI's code comes back", question: "What should this code do?" },
  Own: { need: "Someone has to answer for the result.", when: "When you hand it in", question: "What part of this is mine?" }
};
const habitSub = (name) => HABIT[name].when + ", ask yourself:\n" + HABIT[name].question[0].toLowerCase() + HABIT[name].question.slice(1);
const RB = S.review.before, RA = S.review.after;
const RB_FIX = RB.fix.filter((line, i) => line !== RB.code[i]); // the lines the fix changes
const RA_RIGHT = RA.predict.options.find((option) => option.correct);

const SLIDES = [
  {
    section: "Opening", layout: "TITLE", title: pres.title, display: "If an agent can write your code,\nwhat is left for you to learn?", sub: "Ask, review, own:\nthree habits for working with AI coding agents", min: 0,
    on: "The title.",
    say: ["Before this slide the programme runs its own survey from its own link (4 minutes). It is not part of this deck or the practice tool.", "Leave this up while students open their laptops."]
  },
  {
    section: "Opening", layout: "CONTENT", title: "Your first job", min: 1,
    clicks: ["9:02, a task comes in", "9:06, the agent is done", "9:07, you approve it", "That is the whole job now"],
    on: "A comic strip in three panels, one per click: 9:02, a task comes in and you hand it to the agent; 9:06, the agent is done and its tests pass; 9:07, you approve it. A fourth click: That is the whole job now.",
    say: ["Tell it as a story about them, a few years from now: \"You finished your degree, and you got the job.\" The slide starts empty. Click once for each panel.",
      "Click. \"9:02. A task comes in, and you hand it to the AI agent.\"",
      "Click. \"9:06. It is done, and its tests pass. On your own, that would have taken you until lunch.\" Do not soften this: on a task this size the agent is faster than you, and it usually writes better code than you would. That is already true.",
      "Click. \"9:07. You approve it, and take the next task.\"",
      "Click. \"That is the whole job now.\" Pause. \"If all you do is pass the task along and approve what comes back, what are you for?\"",
      "End with: \"One afternoon your manager asks you a question.\""],
    draw(slide) {
      const panels = [
        ["9:02", "you-laptop", "You, at your desk with a laptop.", "A task comes in. You hand it to the agent."],
        ["9:06", "agent-done", "The agent, finished already, with a tick.", "Done. Its tests pass."],
        ["9:07", "you-bored", "You, with nothing left to do.", "You approve it. Next task."]
      ];
      panels.forEach(([time, art, alt, caption], i) => {
        const left = 0.6 + i * 4.15, w = 3.75, step = "Step " + (i + 1) + " ";
        text(slide, time, left, 1.9, w, 0.6, { fontSize: 36, bold: true, color: GREY, align: "center", objectName: step + "time" });
        picture(slide, art, left + (w - 2.5 * 0.7) / 2, 2.55, 2.5, alt, step + "drawing");
        text(slide, caption, left, 5.1, w, 0.75, { fontSize: 22, align: "center", objectName: step + "caption" });
        if (i < 2) text(slide, "\u2192", left + w, 3.5, 0.4, 0.6, { fontSize: 34, color: QUIET, align: "center", objectName: "Step " + (i + 2) + " arrow" });
      });
      text(slide, "That is the whole job now.", 0.6, 6.0, 12.1, 0.6, { fontSize: 30, bold: true, align: "center", objectName: "Step 4 punchline" });
    }
  },
  {
    section: "Opening", layout: "SPEECH", mode: "Discuss", time: "2 min", title: "What do you do that the agent does not?", display: "What do you do\nthat the agent does not?", clicks: ["what to do: write, then tell a neighbour"],
    min: 2,
    on: "Your manager, asking the question in a speech bubble, and a yellow box with what to do: write, then tell a neighbour.",
    students: "Write an answer on paper or in their notes (1 minute). Tell the person next to them (1 minute). Not on the laptop.",
    say: ["Read the bubble aloud as the manager: \"So, what do you do that the agent does not?\"", "\"Keep what you wrote. You will need it at the end.\""],
    ask: [["Who will read theirs out?", "Take one or two: the question comes back at the end, so there is no need for more. Do not correct any. If someone says \"nothing\", thank them. Common answers: check its work, understand what the customer wants, take the blame. Remember them for the close."]],
    draw(slide, spec) {
      text(slide, "One afternoon, your manager asks you:", 0.6, 0.3, 8.0, 0.4, { fontSize: 20, color: GREY });
      picture(slide, "manager", 0.7, 3.0, 3.75, "Your manager, in a navy jacket and tie, holding a mug and asking the question in the bubble.");
      task(slide, spec, ["Write your answer on paper.", "Tell the person next to you."], 3.4, 4.5, 7.3, 1.85, { size: 26, gap: 10, step: 1 });
      picture(slide, "you-asked", 10.85, 4.2, 2.6, "You, scratching your head, with question marks.", "Step 1 you");
    }
  },
  {
    section: "Opening", layout: "CONTENT", title: "What the job still needs you for", min: 1,
    on: "Three things the job still needs a person for, one per click, each with a short name and the question that goes with it.",
    clicks: ["Ask: someone has to understand the problem", "Review: someone has to know what correct looks like", "Own: someone has to answer for the result"],
    say: ["\"If all you do is pass the task along, nothing in that step needs you. Three things still do.\" Click for each, and read its black line.", "\"That is what the job pays for. We will call them ask, review and own.\" Then point at the grey lines: \"Each comes with one question you ask yourself. You will meet each question again today.\""],
    draw(slide) {
      const habits = [["Ask", HABIT.Ask.need, HABIT.Ask.question], ["Review", HABIT.Review.need, HABIT.Review.question], ["Own", HABIT.Own.need, HABIT.Own.question]];
      habits.forEach((habit, i) => {
        const top = 2.05 + i * 1.5;
        text(slide, habit[0], 0.6, top, 2.3, 1.2, { fontSize: 40, bold: true, color: TEAL, objectName: "Step " + (i + 1) + " " + habit[0] });
        text(slide, [{ text: habit[1], options: { fontSize: 28, breakLine: true } }, { text: "Ask yourself: " + habit[2][0].toLowerCase() + habit[2].slice(1), options: { fontSize: 22, color: GREY } }], 3.0, top + 0.05, 7.4, 1.3, { objectName: "Step " + (i + 1) + " what it needs" });
      });
      picture(slide, "agent-shrug", 10.6, 2.4, 3.4, "The agent, shrugging.");
    }
  },
  {
    section: "Opening", layout: "CONTENT", title: "Where do you learn these three?", min: 1,
    clicks: ["the job from the story, at the far end", "you, at this week: You are here", "the two lines"],
    on: "The interlude from the job back to now: a timeline from this week to your first job. One click each: the job from the story, at the far end; you, at this week; then two lines: nobody learns these on their first day at work, you build them on the way.",
    say: ["\"Where do you learn these three?\" Run a hand along the line: \"This is the next few years: midterms, projects, interviews.\"",
      "Click. \"The job from the story is out here, at the end of the line, a few years away.\"",
      "Click. \"You are here.\"",
      "Click. \"Nobody learns these on their first day at work. You build them on the way. And you already have the tool for it: every time you use AI on your coursework, you either practise these three or you skip them.\"",
      "Keep it short. The ending comes back to this line and follows two students along it."],
    draw(slide) {
      timeline(slide, 0);
      const base = TIMELINE.top + 1.45; // the drawings stand on the line
      picture(slide, "you-bored", stopCentre(4) - 1.65, base - 2.3, 2.3, "You at your first job, from the story.", "Step 1 you at the job");
      picture(slide, "agent-done", stopCentre(4) + 0.04, base - 2.3, 2.3, "The agent at your first job, finished already.", "Step 1 the agent at the job");
      picture(slide, "you-laptop", stopCentre(0) - 0.8, base - 2.3, 2.3, "You, now, with a laptop.", "Step 2 you now");
      text(slide, "You are here", stopCentre(0) + 0.95, base - 1.5, 2.6, 0.5, { fontSize: 26, bold: true, color: TEAL, objectName: "Step 2 you are here" });
      lines(slide, ["Nobody learns these on their first day at work.", [{ text: "You build them on the way: every time you use AI on your coursework.", options: { bold: true } }]], 0.6, 1.9, 12.1, 1.3, { fontSize: 28, paraSpaceAfter: 10, objectName: "Step 3 the point" });
    }
  },
  {
    section: "Opening", layout: "CONTENT", title: "Back to this term", min: 0, clicks: ["so that is where you practise", "for the rest of today"],
    when: "About 20 seconds, inside the minute of the slide before",
    on: "Where the lecture leaves the job and moves to the students' own coursework.",
    say: ["\"AI is already on your labs and assignments, so that is where you practise. We leave the job here, and come back to it at the end.\"", "Make the change of setting obvious. Everything from here to the last slide is about coursework, not about work."],
    ask: [["Hands up: who used an AI tool on coursework in the last week?", "Usually most of the room. No discussion needed. The point is that the place to practise is already here."]],
    draw(slide) {
      text(slide, "AI tools are already on your labs and assignments.", 0.6, 2.05, 8.1, 1.1, { fontSize: 30 });
      text(slide, "So that is where you practise these three.", 0.6, 3.35, 8.1, 0.6, { fontSize: 30, objectName: "Step 1 so practise there" });
      picture(slide, "you-laptop", 8.9, 1.9, 3.1, "You as a student, with a laptop.");
      picture(slide, "agent", 10.95, 1.9, 3.1, "The agent, beside you.");
      text(slide, "For the rest of today you are a student, with two assignments and an AI.", 0.6, 5.45, 11.9, 0.9, { fontSize: 26, color: GREY, objectName: "Step 2 for the rest of today" });
    }
  },
  {
    section: "Opening", layout: "CONTENT", title: "Today you work on two assignments", clicks: ["your current assignment", "the lesson", "your next assignment", "three times, and the colours"],
    min: 1,
    on: "The two assignments and the order they come in for each habit: the current assignment before the lesson, the lesson, the next assignment after it. Blue and green, as in the practice tool.",
    say: ["\"Today you work on two assignments, and each habit goes in the same order.\" Click for each column, left to right.",
      "\"First, your current assignment, quiz_average. Before each lesson, imagine you are working on it right now and do whatever you usually would. It is private: nobody will see it, and nobody will ask.\"",
      "\"Then the lesson: what to do instead, and why it is worth it to you.\"",
      "\"Then your next assignment, letter_grade. You practise what you just learned, on new work.\"",
      "\"Three times: for Ask, for Review and for Own. Blue is always your current assignment, green always your next. The top of each slide says which one we are on, and so does the top of the practice tool.\""],
    draw(slide) {
      const columns = [
        { color: WORK.current, sheet: "current", head: S.current.name, fn: S.current.fn, when: "Before each lesson", body: "Imagine you are working on it right now. Do whatever you usually would. Nobody will see it." },
        { color: TEAL, head: "The lesson", when: "In the room", body: "What to do instead, and why it is worth it to you." },
        { color: WORK.next, sheet: "next", head: S.next.name, fn: S.next.fn, when: "After each lesson", body: "Practise what you just learned, on new work." }
      ];
      /* The two assignments get the wide columns, each under its sheet; the lesson sits between them, under
         the three habits' pictures. */
      const left = [0.6, 5.2, 8.75], width = [3.95, 2.75, 3.95];
      columns.forEach((c, i) => {
        const x = left[i], w = width[i], top = 1.85, step = "Step " + (i + 1) + " ";
        if (c.sheet) slide.addImage({ path: path.join(ART, "sheet-" + c.sheet + ".png"), x: x - 0.05, y: top, w: 0.75, h: 0.75, altText: "A sheet of paper in " + (c.sheet === "current" ? "blue" : "green") + ".", objectName: step + "sheet" });
        else ["ask", "review", "own"].forEach((name, j) => picture(slide, "icon-" + name, x + j * 0.68, top + 0.06, 0.62, "The picture for " + name + ".", step + "icon " + name));
        text(slide, c.head, x, top + 0.82, w, 0.45, { fontSize: 24, bold: true, color: c.color, objectName: step + "head" });
        if (c.fn) text(slide, c.fn, x, top + 1.25, w, 0.4, { fontSize: 21, bold: true, color: c.color, fontFace: MONO, objectName: step + "function" });
        text(slide, c.when, x, top + 1.68, w, 0.35, { fontSize: 18, color: GREY, objectName: step + "when" });
        text(slide, c.body, x, top + 2.05, w, 1.3, { fontSize: 20, objectName: step + "what" });
        if (i < 2) text(slide, "\u2192", x + w, top + 1.0, left[i + 1] - x - w, 0.6, { fontSize: 34, color: QUIET, align: "center", objectName: "Step " + (i + 2) + " arrow" });
      });
      text(slide, "Three times: for Ask, for Review and for Own.", 0.6, 5.3, 12.0, 0.5, { fontSize: 26, bold: true, objectName: "Step 4 three times" });
      text(slide, [{ text: "Blue", options: { bold: true, color: WORK.current } }, { text: " is always your current assignment, " }, { text: "green", options: { bold: true, color: WORK.next } }, { text: " your next. The top of each slide, and of the practice tool, says which one you are on." }], 0.6, 5.9, 12.1, 0.8, { fontSize: 22, color: GREY, objectName: "Step 4 the colours" });
    }
  },

  { section: "Ask", layout: "SECTION", title: "Ask", sub: habitSub("Ask"), min: 0, on: "Section title.", say: ["\"First habit. Laptops open.\""] },
  {
    section: "Ask", layout: "CONTENT", work: "current", workTitle: true, title: "Your current assignment", clicks: ["the average, lowest left out", "one quiz or none", "the record keeps every score", "AI is allowed; say how you used it"],
    min: 1,
    on: "The current assignment, which every task before a lesson uses, and its rule about AI.",
    say: ["Read the exercise aloud, one click per rule. Every task before a lesson today uses this assignment, so make sure everyone has understood the third bullet: the record keeps every score.", "Point at the last line: AI is allowed on this assignment, and they have to say how they used it. That line comes back in Own.", "Point at the blue title: \"This is the current assignment from the last slide. Every task before a lesson uses it.\""],
    draw(slide) {
      text(slide, S.current.intro, 0.6, 1.95, 12.0, 1.1, { fontSize: 28 });
      [3.2, 4.22, 4.83].forEach((top, i) => text(slide, [{ text: S.current.rules[i], options: { bullet: true } }], 0.6, top, 12.0, 0.85, { fontSize: 25, objectName: "Step " + (i + 1) + " rule" }));
      text(slide, S.current.policy, 0.6, 6.0, 12.0, 0.5, { fontSize: 22, color: GREY, objectName: "Step 4 the rule about AI" });
    }
  },
  {
    section: "Ask", layout: "CONTENT", work: "current", mode: "Activity", time: "2 min", title: "Activity 1: what would you send?", min: 2, tool: ["Ask 1"],
    on: "Three steps for the laptop, and a line saying that nobody will see what they type.",
    students: "Open the practice tool and press Start. Type exactly the prompt they would send for this assignment, press Send and read the reply. If it hands them code, the whole function is on their screen, marked in red. The tool then asks them to think, privately, about whether they learned anything from the reply, and whether they could now write quiz_average with the AI closed. Stop at the yellow bar.",
    say: ["\"You have this assignment, it is due tonight, and you have an AI. Type what you would really type. Nobody will see it and nobody will ask you to read it out.\"", "Mean that. The tasks before each lesson are private, so that students show their real habit rather than the one that looks good in front of the room. Do not ask anyone to share their prompt.", "Do not tell them where they are stuck or what to ask for.", "If the reply hands over the function, it is shown in full and marked in red, so students see the whole answer they were handed. With live AI the reply is Claude's real answer to what they typed; without it, an illustration.", "If the class did a prompting lab in an earlier course: \"Some of you have practised this. Let us see what stuck.\""],
    draw(slide, spec) {
      task(slide, spec, ["Open the practice tool and press Start.", "Type exactly the prompt you would send for this assignment. Press Send.", "Read the reply on your own. Then look up."], 0.6, 1.95, 12.1, 3.0, { size: 27, gap: 12 });
      text(slide, "Nobody will see what you type.", 0.6, 5.2, 12.0, 0.5, { fontSize: 26, bold: true });
      text(slide, TOOL_ADDRESS ? "Practice tool: " + TOOL_ADDRESS : "Your facilitator will show the address of the practice tool.", 0.6, 5.85, 12.0, 0.5, { fontSize: 22, color: GREY });
    }
  },
  {
    section: "Ask", layout: "CONTENT", work: "current", mode: "Discuss", title: "What came back?", clicks: ["the question each student answers to themselves"],
    min: 1,
    on: "Ask for the answer, get the answer. Then a question each student answers to themselves.",
    say: ["\"None of this is the AI misbehaving. If you asked for the answer, it gave you the answer.\"", "Do not ask whose screen shows code, and do not ask anyone to read out a prompt. Each student can see what theirs got."],
    ask: [
      ["Was anyone surprised by what came back?", "No. Everyone knew a direct ask would get the code. Say so: \"You could have told me what would come back before you pressed Send.\""],
      ["What do you know now that you did not know two minutes ago? Answer it to yourself.", "Take no answers. Let the silence sit for a few seconds. The honest answer is usually \"nothing\", and each student can see that for themselves."]
    ],
    draw(slide) {
      lines(slide, ["If you asked for the answer,", "you got the answer."], 0.6, 2.1, 8.8, 1.8, { fontSize: 34, paraSpaceAfter: 10 });
      text(slide, "What do you know now that you did not know two minutes ago?", 0.6, 4.6, 9.0, 1.4, { fontSize: 32, bold: true, objectName: "Step 1 the question" });
      picture(slide, "agent-code", 10.0, 1.8, 3.5, "The agent, handing you a page of code.");
    }
  },
  {
    section: "Ask", layout: "CONTENT", title: "Does it matter how you ask?", clicks: ["the plain chatbot, while practising: better", "the plain chatbot, on the test: 17% lower", "the tutor, while practising: even better", "the tutor, on the test: about the same", "same AI, set up differently"],
    min: 1,
    on: "One study: how two groups did while practising with an AI, and on a test afterwards without it, each compared with students who never had AI.",
    say: ["\"About a thousand high-school students practised maths. Some had a plain chatbot, some had the same chatbot set up as a tutor, and some had no AI. Then everyone took the same test, with no AI.\"", "\"With the plain chatbot, most students just asked it for the answers. They did better while practising, and then scored 17% lower on the test than students who never had AI.\"", "\"The tutor version gave hints, not answers. Those students did even better while practising, and on the test they did about as well as students with no AI.\"", "\"Same AI underneath. What it was set up to do made the difference. Asked for answers, it cost them. Set up to tutor, it did not.\"", "Be accurate if asked: the tutor did not raise test scores above having no AI; it removed the harm. While practising, the plain chatbot group scored 48% higher on practice problems and the tutor group 127% higher."],
    draw(slide) {
      text(slide, "About 1,000 high-school students practised maths, some with an AI and some without. Then everyone took the same test, with no AI.", 0.6, 1.9, 12.1, 0.85, { fontSize: 22 });
      text(slide, "While practising", 6.1, 2.95, 2.8, 0.4, { fontSize: 18, color: GREY });
      text(slide, "On the test, with no AI", 9.1, 2.95, 3.6, 0.4, { fontSize: 18, color: GREY });
      const groups = [
        ["agent-code", "A chatbot that hands over answers.", "A plain chatbot", "Most students asked it for the answers.", "Better", [{ text: "17% lower", options: { fontSize: 40, bold: true, color: RED, breakLine: true } }, { text: "than students with no AI", options: { fontSize: 18, color: GREY } }]],
        ["agent-ask", "A chatbot that asks a question back.", "The same chatbot, set up as a tutor", "It gave hints, not answers.", "Even better", [{ text: "About the same", options: { fontSize: 30, bold: true, color: TEAL, breakLine: true } }, { text: "as students with no AI", options: { fontSize: 18, color: GREY } }]]
      ];
      groups.forEach((g, i) => {
        const top = 3.4 + i * 1.35;
        const practising = "Step " + (i * 2 + 1) + " ", test = "Step " + (i * 2 + 2) + " ";
        picture(slide, g[0], 0.6, top - 0.1, 1.3, g[1], practising + "drawing");
        text(slide, [{ text: g[2], options: { bold: true, breakLine: true } }, { text: g[3], options: { fontSize: 18, color: GREY } }], 1.65, top, 4.3, 1.2, { fontSize: 24, objectName: practising + "group" });
        text(slide, g[4], 6.1, top, 2.8, 0.6, { fontSize: 28, bold: true, objectName: practising + "while practising" });
        text(slide, g[5], 9.1, top - 0.05, 3.6, 1.2, { objectName: test + "on the test" });
      });
      text(slide, "Same AI underneath. What it was set up to do made the difference.", 0.6, 6.2, 12.1, 0.5, { fontSize: 24, bold: true, objectName: "Step 5 what it means" });
    }
  },
  {
    section: "Ask", layout: "CONTENT", title: "Ask for help that teaches you, not for the answer", clicks: ["what to ask for, beside each", "then give it what you have"],
    min: 1,
    on: "Five places a student gets stuck, each with something to ask for instead of the answer.",
    say: ["\"You can expect what a direct ask gets you. So before you send it, decide what you want back. Not the answer: something that builds what you know, so that next time you do not need to ask.\"", "\"What that is depends on where you are stuck. Each of these leaves the thinking with you.\"", "\"And give it what you have: the exercise, your code so far, what happened when you ran it.\" Most students already do this part."],
    ask: [["Which line would you be on, for an assignment like this one?", "Take a few answers from volunteers. They will differ, and that is fine: each student asks for the help on their own line. Nobody is told where they are stuck."]],
    draw(slide) {
      text(slide, "Where you are stuck", 0.6, 1.9, 5.6, 0.4, { fontSize: 18, color: GREY });
      text(slide, "Ask for this instead", 6.5, 1.9, 6.2, 0.4, { fontSize: 18, color: GREY, objectName: "Step 1 heading" });
      S.ask.stuck.forEach((row, i) => {
        const top = 2.45 + i * 0.72;
        text(slide, row.where, 0.6, top, 5.7, 0.7, { fontSize: 24, bold: true });
        text(slide, row.help, 6.5, top, 6.3, 0.7, { fontSize: 24, objectName: "Step 1 help " + (i + 1) });
      });
      text(slide, "Then give it what you have: the exercise, your code so far, what happened when you ran it.", 0.6, 6.15, 12.1, 0.5, { fontSize: 20, color: GREY, objectName: "Step 2 give it what you have" });
    }
  },
  {
    section: "Ask", layout: "CONTENT", work: "current", title: "A prompt that gets you a tutor", clicks: ["where you are stuck", "what you have", "who the AI should be", "who you are", "the help you want", "what it must not give you"],
    min: 1,
    on: "One whole prompt for your current assignment, in six parts, each named on the left. It is one student's, who cannot plan the steps.",
    say: ["Click for each part and read it aloud: together, top to bottom, they are one prompt. \"This is one student's, for your current assignment. They are on the second line of the last slide. In a minute you write one for different work.\"", "\"The first two you mostly do already. The three that are almost always missing are who it should be, who you are, and what it must not give you. The last is the first one people drop.\""],
    ask: [["Why \"one question at a time\"?", "Otherwise it asks five questions and then answers them itself."]],
    draw(slide) {
      const heights = { difficulty: 0.95, context: 0.6, role: 0.6, level: 0.95, protocol: 0.95, guardrail: 0.6 };
      let top = 1.95;
      S.ask.parts.forEach((part, i) => {
        text(slide, part.name, 0.6, top, 3.9, heights[part.id], { fontSize: 21, bold: true, color: TEAL, objectName: "Step " + (i + 1) + " name" });
        text(slide, part.example, 4.6, top, 8.1, heights[part.id], { fontSize: 22, objectName: "Step " + (i + 1) + " example" });
        top += heights[part.id] + 0.05;
      });
    }
  },
  {
    section: "Ask", layout: "CONTENT", work: "next", workTitle: true, title: "Your next assignment", min: 1,
    on: "The next assignment, which every task after a lesson uses: Ask now, then Review and Own.",
    say: ["\"Now the same habit on new work. This is your next assignment.\" Read it aloud.", "\"Every task after a lesson today uses it. You ask for help on it now. In Review you check the agent's version of it. In Own you say how you used AI on it.\"", "Nobody has tried it yet, so for Ask the next slide says where you are stuck on it.", "\"That is how you will meet these habits after today: on the next piece of work, with nobody setting the pace.\"", "Read the first rule at an even pace. Do not stress \"or more\": the Review task depends on students noticing it themselves."],
    draw(slide) {
      text(slide, S.next.intro, 0.6, 1.95, 12.0, 1.1, { fontSize: 28 });
      lines(slide, S.next.rules.map((rule) => [{ text: rule, options: { bullet: true } }]), 0.6, 3.2, 12.0, 2.6, { fontSize: 25, paraSpaceAfter: 14 });
      text(slide, S.next.policy, 0.6, 6.0, 12.0, 0.5, { fontSize: 22, color: GREY });
    }
  },
  {
    section: "Ask", layout: "CONTENT", work: "next", mode: "Activity", time: "4 min", title: "Activity 1: ask for help on your next assignment", min: 4, tool: ["Ask 2"],
    on: "Where you are stuck on the next assignment, your code so far, and three steps for the laptop.",
    students: "Read where they are stuck on the next assignment and the three lines of code they have so far. Write the prompt they would send, copying in the assignment and the code themselves, until the tool finds all six parts. Send it and read the reply. Then open the reply they got before the lesson, on your current assignment, and compare the two for themselves. Nothing to write. The prompt they sent goes into their log.",
    say: ["\"You have started your next assignment, and you are stuck. The slide says where, and shows the code you have so far. Write the prompt you would send.\"", "The sticking point and the code are given because this is a scenario: nobody in the room has tried letter_grade yet. It is the second line of the table of where you are stuck, so the help that fits is guiding questions, one step at a time.", "\"Give it what you have: the assignment and your code. Nothing does that for you, so copy them in.\" A prompt without the code does not count as having \"What you have\".", "The tool finds the parts by keyword and will sometimes miss one. With live AI, students press Check my prompt and Claude reads it instead, with one short tip. Either way they can click a part to correct it.", "Code in a reply is shown. A tutor may show the form of one check, and that is fine; only a whole function handed over is marked in red.", "The tool ends the task with a question to think about, not to write: what is different between this reply and the one before the lesson? The reply from before is one click away. If the two look alike, the tool tells them to add what is missing and send again."],
    draw(slide, spec) {
      text(slide, [{ text: "Where you are stuck:  ", options: { color: GREY } }, { text: S.next.stuck }], 0.6, 1.8, 10.4, 1.05, { fontSize: 20 });
      text(slide, "Your code so far", 0.6, 2.98, 6.0, 0.35, { fontSize: 16, color: GREY });
      code(slide, S.next.code, 0.6, 3.3, 10.4, { size: 18 });
      picture(slide, "you-asked", 11.3, 1.45, 1.75, "You, stuck, scratching your head.");
      task(slide, spec, ["Press Next. Write your prompt, with the assignment and your code.", "Rewrite it until the tool finds all six parts. Then press Send.", "Compare the reply with the one you got before the lesson. Then look up."], 0.6, 4.6, 12.1, 2.2, { size: 21, gap: 6 });
    }
  },
  {
    section: "Ask", layout: "CONTENT", work: "next", mode: "Discuss", title: "Compare the two replies", min: 1,
    on: "The question from the end of the task: what is different between the reply before the lesson and this one?",
    say: ["\"Compare, for yourself, the reply you got on your current assignment with the one you just got.\" Do not ask about the first reply: it belongs to the task before the lesson, and stays private.", "\"Most first prompts get the answer, and then the code is the AI's. A prompt with the six parts gets a question or one step, and the code is still yours to write.\"", "\"A few minutes of practice like this changed how 431 first-years at UTM prompted, and it was still there six weeks later. It did not change their exam marks. A good prompt gets you a tutor; you still have to answer its questions.\""],
    ask: [["Two volunteers: what did your reply ask you, or leave for you to do?", "A question or one step about the cut-offs, with the checks still theirs to write. If a reply wrote the whole function, ask what the prompt was missing: usually what it must not give you."]],
    draw(slide) {
      text(slide, "“" + S.ask.compare.question + "”", 0.6, 2.0, 9.3, 2.5, { fontSize: 32 });
      text(slide, "You do not have to write it down.", 0.6, 4.75, 9.3, 0.7, { fontSize: 28, color: GREY });
      picture(slide, "agent-ask", 10.3, 1.9, 3.3, "The agent, asking you a question.");
    }
  },

  { section: "Review", layout: "SECTION", title: "Review", sub: habitSub("Review"), min: 0, on: "Section title.", say: ["\"Back to your current assignment. On an assignment this size you could write it yourself, but later ones are bigger, and an agent will write code like this for you. So you asked the agent to write quiz_average, and it has finished.\""] },
  {
    section: "Review", layout: "CONTENT", work: "current", mode: "Activity", time: "2 min", title: "Activity 2: the agent says it is done", min: 2, tool: ["Review 1"],
    on: "The agent's code for quiz_average, shown straight away the way coding tools show it, and that 4 of 4 tests pass.",
    students: "Read the agent's report and its code, the way they usually would. The assignment is at the top of the screen again, above the agent's report. Press Hand it in, or click the line they would change. The tool repeats their choice and says the facilitator is about to run the code, but not whether they were right: the next two slides show that. Nobody is asked what they chose. Stop at the yellow bar.",
    say: ["\"You asked the agent to write it. It says it is done, and its tests pass. Read it the way you usually would. Two minutes.\"", "This is how coding tools usually work: the agent finishes and shows its code straight away. The lesson after this changes the order.", "Do not ask for hands, now or later. What each student chose stays on their screen. The next two slides show them whether they were right."],
    draw(slide, spec) {
      text(slide, "You asked the agent to write quiz_average. It says 4 of 4 tests pass.", 0.6, 1.9, 9.6, 0.5, { fontSize: 22, bold: true });
      code(slide, RB.code, 0.6, 2.55, 9.6, { size: 18 });
      picture(slide, "agent-done", 10.4, 1.8, 3.0, "The agent, finished, with a tick.");
      task(slide, spec, ["Press Next. Hand it in, or click the line you would change."], 0.6, 5.65, 12.1, 1.17, { size: 24 });
    }
  },
  {
    section: "Review", layout: "CONTENT", work: "current", title: "Run it", min: 2,
    on: "A Python session, one step per click: the first call gives the right average; then Maya's record has lost the 3; a second call drops the 6 too; then her record is [9].",
    clicks: ["Maya's scores and the first call: 7.5", "her record: the 3 is gone", "the second call: 9.0", "her record: [9]"],
    say: ["If you can, run it live: open Python, paste the function and type these lines. Otherwise use the slide, one click per step, as if typing it.", "\"The average is right the first time. Now look at Maya's record.\"", "Each student knows what they chose a minute ago. Do not ask."],
    ask: [["What happens to the class averages if the instructor opens the gradebook every day?", "They creep up until every student has one quiz left."]],
    draw(slide) {
      /* One line per text box, so each step of the session can appear on its own click. The first two
         steps (Maya's scores and the first call) come together. */
      let y = 2.0;
      RB.session.forEach((step, i) => {
        const name = "Step " + Math.max(1, i) + " session " + (i + 1);
        text(slide, ">>> " + step.input, 0.6, y, 12.0, 0.46, { fontFace: MONO, fontSize: 24, objectName: name + " input" });
        y += 0.46;
        if (step.output) {
          text(slide, [{ text: step.output, options: { bold: true } }].concat(step.mark ? [{ text: "      " + step.mark, options: { color: RED, fontFace: "Calibri" } }] : []), 0.6, y, 12.0, 0.46, { fontFace: MONO, fontSize: 24, objectName: name + " output" });
          y += 0.46;
        }
      });
    }
  },
  {
    section: "Review", layout: "CONTENT", work: "current", title: "What went wrong", min: 1,
    on: "Line 7, then one click each: what it does, why the tests missed it, why reading it did not help, and the fix.",
    clicks: ["what line 7 does: Maya's record", "why the tests missed it", "why reading it did not help", "the fix"],
    say: ["\"Line 7 changes the list the gradebook handed in. Each test builds a new list, calls the function once and checks the number. None looks at the list afterwards.\"", "\"And reading it did not help much, because nothing in it looks wrong. It removes the lowest score, which is what the assignment asked for. It just removes it from the record.\""],
    draw(slide) {
      code(slide, [RB.code[RB.flawLines[0]]], 0.6, 1.95, 12.0, { size: 24, offset: RB.flawLines[0], red: 0 });
      [
        "Line 7 removes the lowest score from the list it was given. That list is Maya's record.",
        "The agent's tests only check the average, never the list, so all four pass.",
        "Read on its own, the line looks fine. It does what the assignment asked, to the wrong list."
      ].forEach((line, i) => text(slide, line, 0.6, 2.7 + i * 0.83, 12.0, 0.8, { fontSize: 24, objectName: "Step " + (i + 1) + " reason" }));
      text(slide, "The fix: work on a copy.", 0.6, 5.2, 12.0, 0.5, { fontSize: 25, bold: true, objectName: "Step 4 the fix" });
      code(slide, RB_FIX, 0.6, 5.75, 12.0, { size: 22, offset: RB.flawLines[0], objectName: "Step 4 the fixed code" });
    }
  },
  {
    section: "Review", layout: "QUESTION", work: "current", mode: "Discuss", title: "The code, the tests, the summary. All three came from the agent.", display: "The code, the tests, the summary.\nAll three came from the agent.", clicks: ["if the agent misread the task", "what were you checking against?"],
    min: 1,
    on: "The statement, why it matters, and one question each student answers to themselves.",
    say: ["\"A passing test tells you the code does what the agent thought you wanted. The agent wrote both.\""],
    ask: [
      ["Who wrote the tests?", "The agent. The code, the tests and the summary all came from the same reading of your request. If it misread you, all three agree with each other and are all wrong."],
      ["When you read quiz_average, what were you checking it against? Answer it to yourself.", "Take no answers. For most students it was \"whether it looks right\", which is not something that exists apart from the code. The next slide gives them something that does."]
    ],
    draw(slide) {
      text(slide, "If the agent misread the task, all three agree with each other, and all three are wrong.", 0.8, 4.45, 9.5, 0.95, { fontSize: 28, color: GREY, objectName: "Step 1 why it matters" });
      text(slide, "What were you checking the code against?", 0.8, 5.55, 9.5, 0.6, { fontSize: 28, bold: true, objectName: "Step 2 the question" });
    }
  },
  {
    section: "Review", layout: "CONTENT", title: "Decide what it should do before you read it", clicks: ["expect", "compare", "spot", "act", "what each would have looked like on quiz_average"],
    min: 1,
    on: "Four steps: expect, compare, spot, act, and beside each, what it would have looked like on your current assignment.",
    say: ["\"You cannot check the agent's answer against the agent's answer. You need something that existed before you saw the code, and it has to come from you. One example with its expected result is enough.\"", "Click for each step. Then click once more for the grey lines, and walk down them: this is what the four steps would have looked like on quiz_average. \"One example, Maya's, would have caught it.\"", "\"The order is the whole point. Once you have seen the code, it starts to look like what you wanted.\"", "\"The last step is a decision. Handing it in is one of the choices. It should not be the default.\""],
    draw(slide) {
      const sequence = [
        ["Expect", "Before you see the code, say what a correct version should do.", "Maya's [6, 9, 3]: average 7.5, and the 3 stays on her record."],
        ["Compare", "Read the code against what you said.", "Does anything change the record?"],
        ["Spot", "Find what does not match.", "Line 7 takes the 3 off her record."],
        ["Act", "Fix it, ask again, or throw it away. Do not accept it by default.", "Work on a copy, and add a test that checks the record."]
      ];
      text(slide, "On your current assignment", 8.3, 1.9, 4.4, 0.4, { fontSize: 18, bold: true, color: WORK.current, objectName: "Step 5 heading" });
      sequence.forEach((step, i) => {
        const top = 2.4 + i * 1.1;
        text(slide, (i + 1) + "   " + step[0], 0.6, top, 2.6, 1.0, { fontSize: 26, bold: true, color: TEAL, objectName: "Step " + (i + 1) + " name" });
        text(slide, step[1], 3.2, top, 4.8, 1.0, { fontSize: 22, objectName: "Step " + (i + 1) + " what to do" });
        text(slide, step[2], 8.3, top, 4.4, 1.0, { fontSize: 20, color: GREY, objectName: "Step 5 example " + (i + 1) });
      });
    }
  },
  {
    section: "Review", layout: "CONTENT", work: "next", mode: "Activity", time: "5 min", title: "Activity 2: check letter_grade", min: 5, tool: ["Review 2"],
    on: "The agent has written letter_grade and its four tests pass. Four steps for the laptop. The code is not on the slide.",
    students: "Read the agent's report for letter_grade, and open its test file with a click. Its code is hidden. The assignment is at the top of the screen again, above the agent's report. Choose the one check they would add, each saying what a correct letter_grade should give, and press Check: a wrong answer gets a hint and one more try. Then show the code, click the first line that does not match, read what was wrong and the fix, and decide what to do with the code.",
    say: ["\"Same habit, new work. The agent has written letter_grade for your next assignment, and its tests pass. You have not seen its code. Good. What should it do?\"", "\"Work on your own, at your own pace. Five minutes.\" Walk the room. If someone is stuck on the prediction, point them at the agent's tests: what does each one actually ask? Never point at the code.", "The tool will not show the code until the prediction has been checked, which is the order on the last slide. Do not show the code on the projector before the next slide."],
    draw(slide, spec) {
      text(slide, "You asked the agent to write letter_grade, and it says 4 of 4 tests pass. Its code is hidden until you have said what it should do.", 0.6, 1.9, 12.1, 0.9, { fontSize: 22, bold: true });
      task(slide, spec, ["Press Next. Read the agent's report, and open its tests.", "Pick the check you would add. Press Check.", "Show the code. Click the first line that does not match what you said.", "Decide what to do with the code. Then look up."], 0.6, 3.0, 12.1, 3.2, { size: 25, gap: 10 });
    }
  },
  {
    section: "Review", layout: "CONTENT", work: "next", mode: "Discuss", title: "What you found", min: 1,
    on: "The check students chose, then one click each: the line that does not match, what the code really gives, why its tests missed it, and what caught it.",
    clicks: ["the line that does not match", "what it really gives for 85.0", "why the agent's tests passed", "your check, and you cheering"],
    say: ["\"Line 5 catches every percentage of 50 or more, so 85 stops there and gets a D. The checks for C, B and A can never be reached.\"", "\"The agent's tests even tried 85. But every one of them asked only whether the grade was F, so all four pass.\"", "\"What caught it was the one check you chose before you saw the code: 85 should give an A. It names the letter.\"", "\"It is the same trap as your current assignment. There, the tests checked the average and never the record. Here, they checked F and never the letter. Passing tests only tell you about what they check.\"", "\"Compare, for yourself, how you read quiz_average and how you read this one.\" Do not ask for hands.", "\"In a study from our group, students who said what the code should do before they saw it felt far more able to decide whether to accept, change or reject it. It cost them more effort. That is the price.\"", "Be accurate if asked: the study did not test whether students caught more bugs, and it did not change how they read the code afterwards. That is why this task had them read the code against one stated thing."],
    ask: [
      ["What told you where to look in the code?", "Listen for the check: 85.0 should give an A, decided before reading. That is the habit."],
      ["What did you decide to do with it?", "Any answer except \"keep it as it is\" is reasonable. Ask one student why."]
    ],
    draw(slide) {
      text(slide, [{ text: "You chose:  ", options: { color: GREY } }, { text: RA_RIGHT.text, options: { bold: true, color: TEAL } }], 0.6, 1.9, 9.6, 0.55, { fontSize: 28 });
      code(slide, [RA.code[RA.flawLines[0]]], 0.6, 2.6, 12.0, { size: 26, offset: RA.flawLines[0], red: 0, objectName: "Step 1 the line" });
      const first = RA.session[0];
      text(slide, [{ text: ">>> " + first.input, options: { breakLine: true } }, { text: first.output, options: { bold: true } }, { text: "      " + first.mark, options: { color: RED, fontFace: "Calibri" } }], 0.6, 3.35, 12.0, 1.0, { fontFace: MONO, fontSize: 24, lineSpacingMultiple: 1.15, objectName: "Step 2 what it gives" });
      text(slide, "The agent's four tests only ever ask whether a grade is F, so all four pass.", 0.6, 4.75, 9.6, 0.9, { fontSize: 25, objectName: "Step 3 why the tests passed" });
      text(slide, "Your check names the letter. You chose it before you saw the code.", 0.6, 5.7, 9.6, 0.9, { fontSize: 25, bold: true, objectName: "Step 4 your check" });
      picture(slide, "you-cheer", 10.5, 1.8, 2.7, "You, cheering: your example caught it.", "Step 4 you cheering");
    }
  },

  { section: "Own", layout: "SECTION", title: "Own", sub: habitSub("Own"), min: 0, on: "Section title.", say: ["\"Last habit. Back to your current assignment once more: you fixed line 7, and you are handing it in.\""] },
  {
    section: "Own", layout: "CONTENT", work: "current", mode: "Activity", time: "1 min", title: "Activity 3: hand in your current assignment", min: 1, tool: ["Own 1"],
    on: "The situation, and one step for the laptop.",
    students: "Write the AI-use note they would usually write, for their current assignment. One minute. Nobody reads it but them.",
    say: ["Read the situation aloud, then let them write. Do not hint at what a good note looks like.", "\"Nobody will read this out.\""],
    draw(slide, spec) {
      text(slide, S.own.before, 0.6, 2.0, 9.4, 2.0, { fontSize: 30 });
      picture(slide, "you-note", 10.6, 1.8, 2.6, "You, about to hand in your work with a note.");
      task(slide, spec, ["Press Next. Write the note you would usually write. Then look up."], 0.6, 4.65, 12.1, 1.25, { size: 26 });
    }
  },
  {
    section: "Own", layout: "CONTENT", mode: "Discuss", title: "Two students, the same note", min: 1,
    on: "Student A, Student B, and the sentence they both wrote, one per click; then what it leaves out: what each did with what the AI gave them.",
    clicks: ["Student A", "Student B", "the note they both wrote", "what it leaves out"],
    say: ["\"Both used AI. The difference between them is what each did with what it gave them, and the note leaves exactly that out.\""],
    ask: [["Look at the note you just wrote. Does it say what you did with what the AI gave you? Answer it to yourself.", "No hands. For most students it says only that they used AI."]],
    draw(slide) {
      person(slide, "A", "a-note", "Student A, drawn in orange, holding a note.", ["Read the summary, saw the tests pass, and submitted."], 0.6, { h: 2.6, top: 1.8, size: 24, step: 1 });
      person(slide, "B", "b-note", "Student B, drawn in teal, holding the same note.", ["Predicted first, found the bug, fixed it and added a test."], 6.8, { h: 2.6, top: 1.8, size: 24, step: 2 });
      text(slide, [{ text: "Both wrote:  ", options: { color: GREY } }, { text: "“I used AI for this assignment.”", options: { bold: true } }], 0.6, 4.75, 12.0, 0.8, { fontSize: 32, objectName: "Step 3 the note" });
      text(slide, "It says nothing about what either of them did with what the AI gave them.", 0.6, 5.75, 12.0, 0.7, { fontSize: 28, color: GREY, objectName: "Step 4 what it leaves out" });
    }
  },
  {
    section: "Own", layout: "CONTENT", mode: "Discuss", title: "Using AI, or building on it", min: 1,
    on: "What A did with the agent's code, then what B did with it, one click each: A handed it in as it came; B used it as a starting point and built on it. Then what building on it gives you, with one finding from a study.",
    clicks: ["A: what came back, handed in", "B: what came back, built on", "building on it makes it yours, and it is where you learn"],
    say: ["\"Both used AI. A used what came back: it went straight in. B used it as a tool: said what it should do, checked it, fixed it and added a test.\"",
      "\"That is what Own is about. Not the note, and not who reads it: what you do with what the AI gives you. The AI is a tool. What you build on it is yours, and it is where the learning happens.\"",
      "\"We asked 94 computing students to judge cases like these. When the student had reworked what the AI wrote, they counted more of the work as the student's own, and they thought the student had learned more.\"",
      "Be accurate about the study: the effect of reworking was real and modest, and how much the AI did mattered more. Reworking also did not remove the expectation to disclose."],
    ask: [["You are B. What did you get from that hour that A did not?", "Listen for: how the record can break, how to check it, that passing tests are not enough. That is the learning, and it is B's. The note is only where B writes it down."]],
    draw(slide) {
      /* Two rows: what came back, and what each did with it. A's chain stops at once; B's goes on. */
      const rowsOf = [
        ["A", "a-note", "Student A, holding a note.", "Using it", ["The AI's code", "handed in"]],
        ["B", "b-note", "Student B, holding a note.", "Building on it", ["The AI's code", "what it should do", "checked", "fixed", "a test", "handed in"]]
      ];
      rowsOf.forEach(([who, art, alt, head, chain], i) => {
        const top = 1.85 + i * 1.65, step = "Step " + (i + 1) + " ";
        picture(slide, art, 0.6, top, 1.5, alt, step + "Student " + who);
        text(slide, [{ text: "Student " + who + ": ", options: { color: PERSON[who] } }, { text: head }], 1.85, top + 0.05, 10.8, 0.5, { fontSize: 26, bold: true, objectName: step + "head" });
        const runs = [];
        chain.forEach((link, j) => {
          if (j) runs.push({ text: "  \u2192  ", options: { color: QUIET } });
          runs.push({ text: link, options: { bold: j === 0 || j === chain.length - 1 ? false : true, color: j === 0 || j === chain.length - 1 ? GREY : PERSON[who] } });
        });
        text(slide, runs, 1.85, top + 0.62, 10.8, 0.8, { fontSize: 22, objectName: step + "chain" });
      });
      text(slide, "Building on it is what makes the work yours, and it is where you learn.", 0.6, 5.2, 12.1, 0.55, { fontSize: 26, bold: true, objectName: "Step 3 the point" });
      text(slide, "In one study, 94 computing students judged cases like these. When the student had reworked what the AI wrote, they counted more of the work as the student's own, and saw more learning in it.", 0.6, 5.8, 12.1, 0.9, { fontSize: 20, color: GREY, objectName: "Step 3 the study" });
    }
  },
  {
    section: "Own", layout: "CONTENT", work: "current", title: "Say what you did, in three lines", clicks: ["what I used AI for", "what I changed or checked", "one decision I made"],
    min: 1,
    on: "The three lines, each with an example: " + S.own.stems.map((stem) => stem.label + " (" + stem.hint + ")").join(" / "),
    say: ["\"Three lines are a way to look at what you built on what the AI gave you, while you can still do something about it, and to be able to explain it later. B's would read like this.\"", "\"The first says what the AI did for you and what you asked it. The name of the tool on its own tells a reader almost nothing.\"", "\"The second says what you changed or checked, and how: by hand, by asking the AI again, or by testing. Those count differently, so 'I reviewed it' is not enough.\"", "\"The third is one decision you made, and why. It is the part only you can explain, and the part you are most likely to be asked about.\"", "Where the three lines come from, if asked: a newer study from our group asked computing students and instructors what a disclosure should contain. Most wanted to know what the AI was used for and asked. What the student did afterwards shaped their judgments more than anything else, and how they did it mattered. Instructors used notes to ask students about their decisions, and credit followed what the student could explain. The study is under anonymous review: say it without numbers, and present the three lines as what it suggests, not as a tested effect."],
    draw(slide) {
      const heights = [1.0, 1.65, 1.0];
      let top = 2.05;
      S.own.stems.forEach((stem, i) => {
        const step = "Step " + (i + 1) + " ";
        text(slide, stem.label, 0.6, top, 4.4, 0.5, { fontSize: 24, bold: true, color: TEAL, objectName: step + "line" });
        if (stem.hint) text(slide, stem.hint, 0.6, top + 0.45, 4.4, 0.4, { fontSize: 18, color: GREY, objectName: step + "hint" });
        text(slide, stem.example, 5.1, top, 7.6, heights[i], { fontSize: 22, objectName: step + "example" });
        top += heights[i] + 0.35;
      });
    }
  },
  {
    section: "Own", layout: "CONTENT", title: "What three lines do for you", clicks: ["you see what you skipped", "you know what is yours", "you can explain it later", "it is practice for the job"],
    min: 1,
    on: "Four things the three lines do for the student: show them what they skipped, what is theirs, a decision they can explain later, and practice for the job.",
    say: ["One sentence on each. The first is the one that matters most today.", "\"Most people treat this note as paperwork, or as a confession, and keep it short for that reason. It is neither. It is where you look at what you did with the AI.\"", "If asked why students do not already do this: in the same study, what students thought ought to be disclosed did not predict whether they said they would disclose it themselves. The likely reason is fear of being penalised."],
    ask: [["Which of these four would have helped you this term?", "One or two answers. \"You see what you skipped\" is the one students do not expect."]],
    draw(slide) {
      const gains = [
        ["You see what you skipped", "If you cannot fill in the second line, you have not checked anything yet."],
        ["You know what is yours", "The second and third lines are what you built on top of the AI's work."],
        ["You can explain it later", "The third line keeps a decision you can come back to and explain."],
        ["It is practice for the job", "A code review and an interview ask for the same three things."]
      ];
      gains.forEach((gain, i) => {
        const top = 2.0 + i * 1.08;
        text(slide, gain[0], 0.6, top, 4.0, 1.0, { fontSize: 26, bold: true, color: TEAL, objectName: "Step " + (i + 1) + " gain" });
        text(slide, gain[1], 4.7, top, 5.6, 1.0, { fontSize: 23, objectName: "Step " + (i + 1) + " why" });
      });
      picture(slide, "b-interview", 10.55, 2.2, 3.4, "Student B, explaining what they did.");
    }
  },
  {
    section: "Own", layout: "CONTENT", work: "next", mode: "Activity", time: "3 min", title: "Activity 3: three lines for your next assignment", min: 3, tool: ["Own 2"],
    on: "Three steps for the laptop, and a reminder about course policy.",
    students: "Write the three lines for the next assignment, using the log on the right of their screen. Then copy the log somewhere they will find it.",
    say: ["\"Three minutes. Your log already has what you did on the next assignment: the prompt you sent, what you expected, what you found and what you decided. This is turning it into three lines.\"", "\"The note you wrote for your current assignment is one click away, under your three lines, marked in blue as your current assignment. So are Student B's lines. Compare for yourself.\"", "\"Your course's own policy decides what you may use. This is how you report it when you do.\""],
    ask: [["One volunteer: read your second line.", "Listen for one specific thing that was checked, such as 85.0 giving an A. If it says \"I reviewed the code\", ask: against what?"]],
    draw(slide, spec) {
      task(slide, spec, ["Press Next. Write three lines about your next assignment.", "Use your log. It has what you actually did.", "Copy your log before you close the page."], 0.6, 1.95, 12.1, 2.95, { size: 27, gap: 12 });
      text(slide, "Your course's policy decides what you may use. This is how you report it when you do.", 0.6, 5.3, 12.0, 1.2, { fontSize: 24, color: GREY });
    }
  },

  {
    section: "Close", layout: "CONTENT", title: "From now on", clicks: ["Ask", "Review", "Own", "next time, nobody sets the pace"],
    min: 1,
    on: "The three habits again, each as one thing to do on the next piece of work.",
    say: ["\"Today you did each of these once on new work, with me setting the pace. From your next assignment on, you do it on your own.\"", "In the 90-minute session: \"In the second half nobody sets the pace.\"", "In the 50-minute session: go straight on to the two students."],
    draw(slide) {
      rows(slide, [["Ask", "Ask for help that teaches you, not for the answer."], ["Review", "Decide what the code should do before you read it."], ["Own", "Say how you used AI, in three lines."]], 0.6, 2.0, 2.6, 12.0, 0.9, { size: 28, nameSize: 30, byClick: true });
      text(slide, "Today you did each one with someone setting the pace. Next time, nobody will.", 0.6, 5.1, 12.0, 0.9, { fontSize: 26, color: GREY, objectName: "Step 4 next time" });
    }
  },
  {
    section: "Ending", layout: "CONTENT", title: "This week: same mark, and A finishes first", clicks: ["Student A", "Student B", "the timeline"], when: "In the close, about 45 seconds", min: 0,
    on: "The two students from Own as drawings, what each does on their current assignment, and a timeline with its first stop filled in.",
    say: ["These are the two students from the Own section. \"Both use AI on every assignment.\"", "Be honest about this slide: \"This week the shortcut wins. Same mark, less time. If the story stopped here, A would be right.\"", "Point at the timeline: it is the line from the start of the lecture, now with A and B on it. It has four more stops, and the next one is a question mark."],
    ask: [
      ["Hands up: who would rather be A this week?", "Let them. Most of the room is A most weeks, and that is why the next slides matter."],
      ["Next stop: the midterm. It is on paper, with no AI. What happens to each of them?", "Take one or two guesses before you click. Students predicting the story is the point, as it was in Review."]
    ],
    draw(slide) {
      person(slide, "A", "a-week", "Student A, cheering.", ["Asks for the function.", "Hands in what comes back.", "15 minutes."], 0.7, { step: 1 });
      person(slide, "B", "b-week", "Student B, thinking.", ["Asks to be taught.", "Predicts, then reads the code.", "An hour."], 6.9, { step: 2 });
      timeline(slide, 1, 3);
    }
  },
  {
    section: "Ending", layout: "CONTENT", title: "The midterm, on paper", clicks: ["Student A", "Student B", "the timeline"], when: "In the close, about 30 seconds", min: 0,
    on: "The two students at the midterm, and the timeline at its second stop: B's line has started to climb.",
    say: ["\"This is the stop with evidence behind it: the study from earlier. Students who practised with an AI that gave them answers did worse once it was taken away.\"", "Do not promise marks. In our own study, better prompting on its own did not change exam scores. The claim is about what each student can do when the AI is not there."],
    ask: [["Next stop: a group project in second year. An agent writes part of it and the tests pass. What happens?", "One or two guesses, then click."]],
    draw(slide) {
      person(slide, "A", "a-midterm", "Student A, worried, scratching their head.", ["Has not solved a problem alone since September."], 0.7, { step: 1 });
      person(slide, "B", "b-midterm", "Student B, calm.", ["Has done the thinking every week."], 6.9, { step: 2 });
      timeline(slide, 2, 3);
    }
  },
  {
    section: "Ending", layout: "CONTENT", title: "The second-year project", clicks: ["Student A", "Student B", "the timeline"], when: "In the close, about 30 seconds", min: 0,
    on: "The two students at the project demo, and the timeline at its third stop.",
    say: ["\"You have just done this one yourselves, in Review. An agent's tests can pass while the code is wrong.\""],
    ask: [["Next stop: an internship interview. \"Walk me through your project.\" What does each of them say?", "One or two guesses, then click."]],
    draw(slide) {
      person(slide, "A", "a-project", "Student A, shocked.", ["The agent's tests pass.", "The demo fails."], 0.7, { step: 1 });
      person(slide, "B", "b-project", "Student B, pleased.", ["Wrote one example first.", "Caught the bug before the demo."], 6.9, { step: 2 });
      timeline(slide, 3, 3);
    }
  },
  {
    section: "Ending", layout: "CONTENT", title: "The internship interview", clicks: ["Student A", "Student B", "the timeline"], when: "In the close, about 30 seconds", min: 0,
    on: "The two students in an interview, and the timeline at its fourth stop. One stop is left: the first job.",
    say: ["\"The interviewer says: walk me through your project. This is Own. A's note said 'I used AI', and that is all A can say now.\"", "\"One stop left, and you know which one it is.\""],
    draw(slide) {
      person(slide, "A", "a-interview", "Student A, lost for words.", ["Cannot explain their own project."], 0.7, { step: 1 });
      person(slide, "B", "b-interview", "Student B, explaining.", ["Says what they built, what they checked, and what they did not."], 6.9, { step: 2 });
      timeline(slide, 4, 3);
    }
  },
  {
    section: "Ending", layout: "CONTENT", title: "What made the difference", when: "In the close, about 45 seconds", min: 0,
    on: "Both used AI. What each asked it for, one click each. Then the whole timeline, as far as the first job.",
    clicks: ["what A asked it for", "what B asked it for", "the whole timeline"],
    say: ["\"Nothing changed in any single week. It added up.\"", "\"B did not use less AI, and B is not more talented. B spent a little longer each week, on three things.\" Name them: B understands the problem (Ask), knows what right looks like (Review), and can answer for the result (Own). They are the three lines from the start of the lecture.", "This is a story, not data. If asked, say so, and point to the one study on the slides.", "\"The last stop is the first job. So:\" and go to the next slide."],
    draw(slide) {
      text(slide, "Both used AI every week.", 0.6, 2.05, 8.6, 0.6, { fontSize: 30 });
      text(slide, [{ text: "A", options: { bold: true, color: PERSON.A } }, { text: " asked it to do the work." }], 0.6, 2.75, 8.6, 0.6, { fontSize: 30, objectName: "Step 1 what A asked for" });
      picture(slide, "a-interview", 9.3, 1.75, 2.7, "Student A, lost for words.", "Step 1 Student A");
      text(slide, [{ text: "B", options: { bold: true, color: PERSON.B } }, { text: " asked it to make them better at the work." }], 0.6, 3.45, 8.6, 0.6, { fontSize: 30, objectName: "Step 2 what B asked for" });
      picture(slide, "b-proud", 11.1, 1.75, 2.7, "Student B, cheering.", "Step 2 Student B");
      timeline(slide, 5, 3);
    }
  },
  {
    section: "Ending", layout: "SPEECH", mode: "Discuss", time: "2 min", title: "What do you do that the agent does not?", clicks: ["what to write"], display: "What do you do\nthat the agent does not?", when: "In the close, about 2 min", min: 0,
    on: "The opening question again, from the same manager: the lecture returns to the job. A yellow box with what to write.",
    students: "Reread the answer they wrote at the start and write a new one underneath. Then write one line for their next assignment: \"When …, I will …\". On paper, not on the laptop.",
    say: ["\"Back to the job from the start.\" This slide closes the whole session, straight after the two students. In the 90-minute session that is after the game, at about 1:21.", "After it, the programme runs its own survey from its own link (5 minutes)."],
    ask: [["Read your first answer. What would you add now?", "Take two. Link them to what was said at the start."]],
    draw(slide, spec) {
      text(slide, "Back in that job, your manager asks again:", 0.6, 0.3, 8.0, 0.4, { fontSize: 20, color: GREY });
      picture(slide, "manager-ask", 0.7, 3.0, 3.75, "Your manager again, asking the question in the bubble.");
      task(slide, spec, ["Write a new answer under your first.", "Finish this for your next assignment: “When …, I will …”"], 3.4, 4.4, 7.3, 2.2, { size: 23, step: 1 });
      picture(slide, "you-answer", 10.85, 4.2, 2.6, "You, answering with confidence.", "Step 1 you");
    }
  }
];

/* ["Ask 1"] becomes "Ask, step 1 of 2": how the notes and the script name the tool's screens. */
function toolSteps(keys) {
  const name = keys[0].split(" ")[0];
  const total = S.pace.filter((entry) => entry.label.startsWith(name + " ")).length;
  const numbers = keys.map((key) => key.split(" ")[1]);
  return name + (numbers.length > 1 ? ", steps " + numbers.slice(0, -1).join(", ") + " and " + numbers[numbers.length - 1] : ", step " + numbers[0]) + " of " + total;
}

/* ---------- build the deck ---------- */

let clock = 4; // the programme's survey takes the first four minutes
const WORK_NOTE = { current: "On the current assignment (blue)", next: "On the next assignment (green)" };
const outline = [];
let lastSection = null;
SLIDES.forEach((spec, index) => {
  if (spec.section !== lastSection) { pres.addSection({ title: spec.section }); lastSection = spec.section; }
  const slide = pres.addSlide({ masterName: spec.layout, sectionTitle: spec.section });
  const title = spec.display || spec.title;
  slide.addText(spec.workTitle ? [{ text: title, options: { color: WORK[spec.work] } }] : title, { placeholder: "title" });
  if (spec.work && !spec.workTitle) workMark(slide, spec.work);
  if (spec.sub) slide.addText(spec.sub, { placeholder: "body" });
  if (spec.layout !== "TITLE" && !(spec.section === "Ending" && spec.layout === "CONTENT")) progress(slide, spec.section);
  if (spec.draw) spec.draw(slide, spec);
  if (spec.mode && !spec.boxed) label(slide, spec.mode, spec.time, spec.layout);
  (PLACED[spec.section + "/" + spec.title] || []).forEach((item) => picture(slide, item[0], item[1], item[2], item[3], item[4]));

  spec.number = index + 1;
  spec.clock = spec.min ? "0:" + String(clock).padStart(2, "0") : null;
  clock += spec.min;

  const notes = [];
  notes.push((spec.clock ? spec.clock + ", " + spec.min + " min" + (spec.mode ? ", " + spec.mode.toLowerCase() : "") : (spec.when || "No time of its own")) + (spec.work ? ". " + WORK_NOTE[spec.work] : ""));
  if (spec.clicks) notes.push("CLICKS: " + spec.clicks.map((c, i) => (i + 1) + ". " + c).join(". ") + ".");
  if (spec.tool) notes.push("PRACTICE TOOL: " + toolSteps(spec.tool));
  if (spec.students) notes.push("STUDENTS: " + spec.students);
  (spec.say || []).forEach((line) => notes.push("SAY: " + line));
  (spec.ask || []).forEach((qa) => notes.push("ASK: " + qa[0] + "\n   Listen for: " + qa[1]));
  slide.addNotes(notes.join("\n\n"));

  outline.push({ slide: spec.number, section: spec.section, title: spec.title, mode: spec.mode || null, box: !!spec.boxed, clock: spec.clock, min: spec.min, tool: spec.tool || [], work: spec.work || null, clicks: spec.clicks ? spec.clicks.length : 0 });
});

/* ---------- write the facilitator script from the same slides ---------- */

function script() {
  const out = [];
  out.push("# Part 1, the lecture: facilitator script", "");
  out.push("> Generated from `slides/build_lecture.js`. Do not edit this file by hand: change the slide definitions there and run `node module/part1-lecture/slides/build_lecture.js`. The same text is in the speaker notes of `slides/lecture.pptx`.", "");
  out.push("The first 45 minutes of the session, and the slides that close it: " + SLIDES.length + " slides, 41 minutes of teaching after the programme's 4-minute survey, plus about 5 minutes of ending.", "");
  out.push("## How the room works", "");
  out.push("The slides are the lecture. They are plain on purpose: each one shows only what you are talking about at that moment, in type large enough to read from the back. Whenever students have to do something themselves, the slide says what in a yellow box with a round sign, so nobody can miss that it is their turn:", "");
  out.push("| On the slide | What students do |", "|---|---|");
  out.push("| **Yellow box, laptop sign, Activity** | A required task in the practice tool, on their laptop. The box says how long they have and lists the steps. |");
  out.push("| **Yellow box, page and pencil sign, Discuss** | Write on paper, then talk to a neighbour. No laptop. Only the manager's question at the start and the end. |");
  out.push("| **Discuss above the title** | Answer the room: hands, a volunteer. You ask the questions in the notes. |");
  out.push("| Nothing | Nothing is asked of them. You are explaining. |", "");
  out.push("The bottom left of every slide shows which of the three habits you are in.", "");
  out.push("**Most slides build on click.** Any slide with a story, a sequence, a list or more than a line or two starts with only part of it, and each click adds the next piece, so the room reads what you are talking about and not ahead of you. The notes list what each click shows; let the room guess before you click where the notes say so. On the two manager slides, the yellow box comes on a click, after you have asked the question. The Activity slides do not build: students work from the whole yellow box. Nor do the section slides, the two assignment slides that students compare against the tool, or a slide that is one quoted question.", "");
  out.push("**Two assignments, two colours.** Students work on two assignments, introduced on slide " + SLIDES.find((s) => s.title === "Today you work on two assignments").number + ": their current assignment (quiz_average), always in blue, and their next assignment (letter_grade), always in green. Every slide about one of them names it at the top right in its colour, beside a small hand-drawn sheet of paper in that colour, and the two slides that introduce them have their titles in it. The practice tool uses the same colours and the same sheets at the top of each screen. If a student asks which one they are on, point at the top of the slide.", "");
  out.push("Pictures carry the story. Five hand-drawn characters recur: \"you\" in grey, in the opening and wherever the slide is about the student's own part; the agent, a violet robot; the manager, in navy, who asks the opening question in a speech bubble and asks it again at the end; and Students A and B, in orange and teal, who first appear in Own and whom the ending follows along a timeline that gains one stop per slide. Each habit has its own picture on its section slide. Before each click in the ending, ask the room what happens next. Slides that students have to read closely (the assignment, the code, the prompt) are text only.", "");
  const activityMin = SLIDES.filter((s) => s.mode === "Activity").reduce((sum, s) => sum + s.min, 0);
  const change = SLIDES.find((s) => s.title === "Back to this term").number;
  out.push("- **Two settings, kept apart.** The job (a ticket, an agent, a manager) is the opening, slides 2 to " + (change - 1) + ", and the closing question on slide " + SLIDES.length + ". Slide " + change + " changes over, and everything students practise after it is set in their own coursework: an assignment, handing it in, a TA. Do not bring tickets or the manager back in between.");
  const ending = SLIDES.filter((s) => s.section === "Ending");
  out.push("- **The ending is the long view.** Slides " + ending[0].number + " to " + ending[ending.length - 1].number + " close the session: the two students from Own, followed from this week to their first job, then the opening question again. They take about 5 minutes (each timeline slide is short) and sit outside the 41: in the 90-minute session they come after the game, and in the 50-minute session straight after slide " + (ending[0].number - 1) + ". The timeline is a story that makes an argument, not a finding. Only its midterm row has a study behind it.");
  out.push("- **Each habit has two tasks, one before its lesson and one after.** The task before uses their current assignment (quiz_average): students show how they work now, on work they know. The task after uses their next assignment (letter_grade): new work, where they use what they were just taught, as they will have to when nobody sets the pace. The slides say which piece of work each task uses. In the tool, every screen opens by naming the piece of work it is on, and each has its own colour: blue for the current assignment, green for the next.");
  out.push("- **The tasks before a lesson are private.** Do not ask for hands or volunteers on what students typed, chose or wrote in them, and do not ask them to show their screens. They meet the problem on their own, without having to look good in front of the room; the slides that follow show them what happened. Hands and volunteers come after the lesson.");
  out.push("- **The practice tool is supplementary.** It holds only the six required tasks. Slides labelled Activity take " + activityMin + " of the 41 minutes, including the talk around each one. Questions, discussion and the opening and closing reflections happen in the room, not on the laptop.");
  out.push("- **The AI in Ask is live or illustrated, depending on how the tool is run.** With an Anthropic API key set where the tool is hosted, each student's two prompts get a real reply from Claude, and the second gets a real check of the six parts. Without a key, the tool shows illustrated replies chosen by keywords. The tool's start page says which. The lecture is the same either way. Review and Own never use a live model.");
  out.push("- **The tool tells students when to stop.** At the end of each task it shows a yellow bar: \"Stop here and look up.\"");
  out.push("- **The tool marks what students do the way the slides do:** in yellow, with the same laptop sign, labelled \"Your turn\". A question only to think about has a thinking sign and \"Think about it\". The situation, the assignment, and what the AI says each have their own look, and the tool's start page shows a key. On a screen about the next assignment, anything from the current assignment (the reply or note from before the lesson, the lesson's example prompt, Student B's lines) is shut in a dashed box marked \"For comparison\" or \"An example from the lesson\", with the current assignment named in blue. If a student asks which work they are on, point at the top of the screen.");
  out.push("- **Review shows the agent's code at two different moments, on purpose.** Before the lesson, on the current assignment, students see the code straight away, the way coding tools show it, and decide whether to hand it in. After the lesson, on the next assignment, the code stays hidden until they have said what it should do and been checked on it. Do not show the letter_grade code before the slide \"What you found\": once students have seen the code, it shapes what they expect.");
  out.push("- **The tool shows where students are** as the activity name and the piece of work at the top of the screen, and \"Step 1 of 2\" at the foot. This script uses the same words. Students can jump to the start of an activity from the tabs at the top of the tool (Ask, Review, Own).");
  out.push("- **To show the tool on the projector**, add `?present` to its address: larger type, the address for students to open, and a bar saying what to do now.");
  out.push("- **No laptop?** Pair up, or write the three log boxes (the prompt they sent, what they expected and found, three lines) on paper.");
  out.push("- **The survey is the programme's.** It runs from the programme's own link before slide 1 and after the last slide. It is not in the deck or the tool.", "");
  out.push("## Timing", "");
  out.push("| Clock | Slide | Title | Label | Min | Practice tool |", "|---|---|---|---|---|---|");
  out.push("| 0:00 | | The programme's survey | | 4 | |");
  SLIDES.forEach((s) => { if (s.min) out.push("| " + s.clock + " | " + s.number + " | " + s.title + " | " + (s.mode || "") + " | " + s.min + " | " + (s.tool ? toolSteps(s.tool) : "") + " |"); });
  out.push("");

  let section = null;
  SLIDES.forEach((s) => {
    if (s.section !== section) { section = s.section; out.push("---", "", "## " + section, ""); }
    out.push("### Slide " + s.number + ". " + s.title, "");
    out.push((s.clock ? "**" + s.clock + ", " + s.min + " min" + (s.mode ? ", " + s.mode : "") + "**" : "**" + (s.when || "No time of its own") + "**") + (s.work ? ". " + WORK_NOTE[s.work] : "") + (s.tool ? ". Practice tool: " + toolSteps(s.tool) : ""), "");
    out.push("- **On the slide:** " + s.on);
    if (s.clicks) out.push("- **Clicks:** " + s.clicks.map((c, i) => (i + 1) + ". " + c).join(". ") + ".");
    if (s.students) out.push("- **Students:** " + s.students);
    (s.say || []).forEach((line) => out.push("- **Say:** " + line));
    (s.ask || []).forEach((qa) => out.push("- **Ask the room:** " + qa[0] + "\n  - *Listen for:* " + qa[1]));
    out.push("");
  });

  out.push("---", "", "## Where students get stuck", "");
  out.push("| What you see | What to do |", "|---|---|");
  out.push("| \"I am not stuck, I could just write it\" | Good. Then ask it to question your plan before you write it, instead of writing it for you. |");
  out.push("| Blank box at the first step of Ask | \"Type what you would type the night it is due.\" Any prompt will do. |");
  out.push("| \"Can I see what everyone else typed?\" | No. The task before each lesson is private, and stays on each student's screen. |");
  out.push("| The tool says a part is missing when it is there | They can click the part to correct it. The check is by keyword. |");
  out.push("| \"My prompt already says not to give the answer\" | Good. Does it say where you are stuck, and what kind of help you want? |");
  out.push("| \"Was I right to hand in quiz_average?\" | The two slides after the task show it. Nobody has to say what they chose. |");
  out.push("| Chose \"" + RA.predict.options[0].text + "\" | True, but the agent already tests 49.9. What does every one of its tests ask? |");
  out.push("| Chose \"" + RA.predict.options[3].text + "\" | That is the agent's own test. Would it pass if 85.0 got a D? |");
  out.push("| \"They are all true\" | Yes. Which one could fail if the code were wrong in a way the agent's tests miss? |");
  out.push("| \"Can I see the code before I predict?\" | No, and that is the point. Once you have seen it, it starts to look like what you wanted. |");
  out.push("| Wrong again after the hint | The tool then shows the check that could catch a mistake. Point at the agent's tests. |");
  out.push("| Clicked a line below line 6 of letter_grade | Follow 85.0 from the top: which check stops it first? |");
  out.push("| \"I would never write three lines for a small assignment\" | Then write one: the second. |", "");
  out.push("## If you are behind", "");
  out.push("- Skip slide " + SLIDES.find((s) => s.title.startsWith("Activity 3: hand")).number + " (the note they would usually write) and open Own on the two students. Saves a minute.");
  out.push("- Run only the first three lines of the session on \"Run it\". Saves a minute.");
  out.push("- Do not cut a task that comes after a lesson. That is where students practise.", "");
  out.push("## Before this is shared", "");
  out.push("1. **The live AI in Ask has been run with a real key by one person, not by a class.** Check the key's rate limit against the size of the class before relying on it. The illustrated replies it falls back to were written by hand and are labelled as illustrations.");
  out.push("2. **Two spoken evidence lines cite work that is not yet published:** the 431-student prompting study and \"a study from our group\" on predicting first. The task and code are original and come from neither.");
  out.push("3. **No source is printed on a slide for now.** The sources for every figure are in the answer sheet, under \"Numbers used\".");
  out.push("4. **Students in the host courses may have done a prompting lab already.** If so, Ask works as a refresher.");
  out.push("5. **Nothing here has been piloted with students.** The timings are estimates.", "");
  return out.join("\n");
}

/* ---------- click animations ----------
   pptxgenjs cannot write animations, so they are added to the finished file. On each slide, every object
   named "Step N ..." fades in on the Nth click, together with the others of the same N. */

function loadBeside(name, host) {
  try { return require(name); } catch (e) {
    const root = require("child_process").execSync("npm root -g").toString().trim();
    return require(require.resolve(name, { paths: [require.resolve(path.join(root, host))] }));
  }
}

function timingXml(groups) {
  let id = 2;
  const next = () => ++id;
  const clicks = groups.map((group) => {
    const outer = next(), inner = next();
    const effects = group.map((shape, i) => {
      const effect = next(), set = next(), fade = next();
      return '<p:par><p:cTn id="' + effect + '" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="' + (i === 0 ? "clickEffect" : "withEffect") + '"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>' +
        '<p:set><p:cBhvr><p:cTn id="' + set + '" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="' + shape.id + '"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>' +
        '<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="' + fade + '" dur="500"/><p:tgtEl><p:spTgt spid="' + shape.id + '"/></p:tgtEl></p:cBhvr></p:animEffect>' +
        '</p:childTnLst></p:cTn></p:par>';
    }).join("");
    return '<p:par><p:cTn id="' + outer + '" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="' + inner + '" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>' + effects + '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>';
  }).join("");
  const builds = groups.flat().filter((shape) => shape.text).map((shape) => '<p:bldP spid="' + shape.id + '" grpId="0"/>').join("");
  return '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>' + clicks +
    '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>' +
    (builds ? "<p:bldLst>" + builds + "</p:bldLst>" : "") + "</p:timing>";
}

async function animate(file) {
  const JSZip = loadBeside("jszip", "pptxgenjs");
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const animated = [];
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    const xml = await zip.file(name).async("string");
    const steps = {};
    for (const m of xml.matchAll(/<p:(sp|pic)>\s*<p:nv(?:Sp|Pic)Pr>\s*<p:cNvPr id="(\d+)" name="Step (\d+) [^"]*"/g)) {
      (steps[m[3]] = steps[m[3]] || []).push({ id: m[2], text: m[1] === "sp" });
    }
    const order = Object.keys(steps).map(Number).sort((a, b) => a - b);
    if (!order.length) continue;
    zip.file(name, xml.replace("</p:sld>", timingXml(order.map((n) => steps[n])) + "</p:sld>"));
    animated.push(Number(name.match(/slide(\d+)/)[1]) + ": " + order.length + " clicks");
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  return animated;
}

pres.writeFile({ fileName: path.join(HERE, "lecture.pptx") }).then(() => animate(path.join(HERE, "lecture.pptx"))).then((animated) => {
  console.log("Animated slides " + animated.join(", "));
  // Remove empty folder entries from the file; some cloud services refuse to open a deck that has them.
  try { require("child_process").execSync("zip -dq lecture.pptx '*/'", { cwd: HERE, stdio: "ignore" }); } catch (e) { /* no zip tool: the deck still opens in PowerPoint */ }
  fs.writeFileSync(path.join(HERE, "outline.json"), JSON.stringify({ teachingMinutes: clock - 4, endsAt: "0:" + clock, slides: outline }, null, 2) + "\n");
  fs.writeFileSync(path.join(HERE, "..", "facilitator-script.md"), script());
  console.log("Wrote lecture.pptx (" + SLIDES.length + " slides, " + (clock - 4) + " teaching minutes), outline.json and facilitator-script.md");
});
