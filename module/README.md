# If an Agent Can Write Your Code, What Is Left for You to Learn?

Start here if you are delivering this session.

A 90-minute guest session for first- and second-year computing students. Students learn three habits for working with AI coding agents: **Ask** (a direct ask gets you the answer and teaches you nothing, so ask for something that builds what you know), **Review** (say what the code should do before you see it, then read it against that) and **Own** (say what the AI did, what you checked and what you stand behind, because that is how your own work gets counted). The first 45 minutes also runs alone as a 50-minute lecture.

## How it is taught

It is a lecture in an active classroom. The slides carry the teaching; the room answers questions, votes by show of hands, talks in pairs and hears volunteers.

It uses two settings and keeps them apart. The opening is a job a few years from now, where an agent writes code faster and better than the new graduate does, and a manager asks what the graduate adds. The lecture then moves to this term, and everything students practise is set in their own coursework: an assignment, handing it in, a TA. The ending follows two students from their current assignment to their first job, and the closing question is the manager's again. For each habit, students turn to a laptop twice for a short required task in a practice tool: once before the lesson, on the current assignment, privately, to see how they work now; and once after it, on their next assignment, to use what they were taught on new work. The tool is supplementary: it holds those six tasks and nothing else.

## What you and the students need

| | Needs |
|---|---|
| Students | A laptop with a browser, one between two is fine, and something to write on. First-year Python: functions, lists, reading a short test. No account, no install. |
| Facilitator | A laptop on the projector, with PowerPoint or anything that opens a `.pptx`. Comfortable reading Python and explaining why changing a list inside a function changes it for the caller. No experience with AI tools is assumed. |
| Host instructor | To permit AI use for this class, and to tell students to bring a laptop. |

## The materials

| File | What it is | Who uses it |
|---|---|---|
| `session-plan-90min.md` | The whole session: timing, both halves, the 50-minute version | Facilitator, first read |
| `part1-lecture/slides/lecture.pptx` | **The slide deck for the first half, and the ending.** 39 slides in large type, with hand-drawn characters (you, the agent, the manager and two students) carrying the story. Wherever students have to do something themselves, a yellow box with a round sign says what and for how long. Each slide's speaker notes say what to say, what to ask the room and what to listen for. | Facilitator, during delivery |
| `part1-lecture/facilitator-script.md` | The same content as the speaker notes, as a readable script, plus where students get stuck and what to cut | Facilitator, to prepare |
| `part1-lecture/answer-sheet.md` | The answers for both pieces of work: the flaws, the fixes, the prediction key, strong and weak notes, sources | Facilitator |
| `../webapp/` | The practice tool for the six required tasks, two per habit | Students |
| `part1-lecture/code/` | The code the slides and the tool show, runnable, with a check script | Facilitator, to verify |
| `survey-skills.md` | Our two suggested skills for the programme's survey | The programme |

## How the pieces line up

| Clock | Segment | Slides | In the room | Practice tool | Goes in the student's log |
|---|---|---|---|---|---|
| 0:00 | Programme survey | | The programme's link | | |
| 0:04 | Hook | 1–7 | The job story; write and share an answer; the three moves; where you learn them (the timeline, back from the job to now); back to this term; the two assignments, current and next | | |
| 0:10 | Ask | 8–17 | What came back, privately; what to ask for instead of the answer; the six-part prompt; the next assignment; comparing the two replies | Ask, 2 steps: the current assignment, then the next assignment | The prompt I sent |
| 0:23 | Review | 18–25 | The agent's code shown at once, handed in or not, privately; the facilitator runs it; expect, compare, spot, act; then the next assignment, predicting before the code is shown; what students found | Review, 2 steps: the current assignment, then the next assignment | What I expected, and what I found |
| 0:36 | Own | 26–32 | The usual note, privately; two students, one sentence; using AI, or building on it; the three lines and what they do for the student; a volunteer reads | Own, 2 steps: the current assignment, then the next assignment and copy the log | My three lines |
| 0:44 | Bridge | 33 | The three moves, from now on | | |
| 0:45 | The game | Not built yet | Groups play four years | Not built yet | |
| 1:16 | Debrief and close | 34–39 | The two students from Own, drawn as figures and followed along a timeline from this week to their first job, with the room guessing each next stop; back to the job: answer the opening question again; "When …, I will …" | | |
| 1:25 | Programme survey | | The programme's link | | |

## Where each thing is decided

To change something, change it in the place named here, rebuild, and run the check. Everything else follows.

| What | Decided in |
|---|---|
| The current assignment, the next assignment, what to ask for instead of the answer, the six parts of the prompt, the agent's code for both, the prediction, the three stems | `../webapp/scenario.js`. The deck reads these from the same file when it is built. |
| The slides, what to say, what to ask the room, how long each slide takes | `part1-lecture/slides/build_lecture.js`. Building it writes `lecture.pptx` and `facilitator-script.md`. |
| The answers | `part1-lecture/answer-sheet.md` |
| The shape of the whole session and the 50-minute version | `session-plan-90min.md` |
| The survey | The programme. We only suggest two skills, in `survey-skills.md` |

To rebuild the deck and the script (needs Node and the `pptxgenjs` package). The pictures are PNG files in `part1-lecture/slides/art/`; to change a drawing, edit and run `art/make_art.py` (needs Python with Pillow), then rebuild:

```bash
node module/part1-lecture/slides/build_lecture.js
```

To check that the deck, the tool, the code and these documents still agree:

```bash
python3 module/part1-lecture/code/check_materials.py
```

You can also edit `lecture.pptx` directly in PowerPoint. If you do, the next rebuild will overwrite your edits, so make lasting changes in `build_lecture.js`.

## AI tools and the fallback

- **Students need no AI account.** The practice tool has no login. It is a Next.js app that someone has to run or host, and it works in one of two ways:
  - **Without an API key.** Nothing leaves the browser, and the AI replies in Ask are illustrations chosen by keywords in the student's prompt.
  - **With an Anthropic API key** set on the server. Each student's two Ask prompts go to Claude (Sonnet 5.5) for a real reply and a check of the six parts. Calls are capped per student and for the class, and the tool falls back to the illustrations if a call fails. Setup, hosting, cost and privacy are in `../webapp/README.md`.
- **Review and Own never use a live model.** The agent's work is fixed text so that every student reviews the same code.
- **If the live AI fails or runs out:** the tool says so and shows the illustration. The activity carries on.
- **If the site is down:** there is no offline copy of the tool.
- **If the wifi or the tool fails:** the lecture still runs from the slides, which show both pieces of work, the `quiz_average` code and what `letter_grade` should give. Students write their prompts, prediction and three lines on paper; show the `letter_grade` code from the answer sheet once they have predicted.

## Status

| Piece | State |
|---|---|
| First half: deck, script, answer sheet, code, practice tool | Written, built and checked. Not yet piloted with students. |
| Second half: the game | Designed (`../design/game-design.md`). Not written or built. |
| 50-minute version | Outlined in the session plan. Uses the first half as is. |
