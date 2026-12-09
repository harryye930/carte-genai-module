# Practice tool

A supplementary page for the first half of the session. It holds the six required tasks, two for each habit, and nothing else. The teaching, the questions and the discussion happen in the room, from the slide deck in `module/part1-lecture/slides/`.

It is a Next.js app. The Ask activity can get its replies from Claude through Anthropic's official SDK.

Each habit has two tasks. The one before its lesson uses the current assignment (`quiz_average`) and is private: students meet the problem on their own screen. The one after the lesson uses the next assignment (`letter_grade`): new work, where they use what they were taught.

| Habit | Before the lesson: the current assignment | After the lesson: the next assignment |
|---|---|---|
| Ask | Sends the prompt they would usually send and reads the reply; a function it hands over is shown in full, in red | Reads where they are stuck and their code so far (both given, since it is a scenario), writes a prompt with the six parts, copying in the assignment and the code themselves, sends it, then compares the reply with the one from before the lesson, without writing anything |
| Review | Reads the agent's report and code, then hands it in or clicks the line they would change | Predicts what the code should do, with a hint and one more try; only then sees the code, clicks the line that does not match, sees the fix and decides what to do with the code |
| Own | Writes their usual AI-use note | Writes three lines from their log, then copies the log |

A log beside the tasks keeps what the student did on the next assignment: the prompt they sent, what they expected and found, and their three lines. What they did on the current assignment stays on their screen and is not logged.

- No login and no account for students.
- Designed for laptop screens.
- It is set in the student's own coursework: the current assignment and the next assignment, both allowing AI. The job from the lecture's opening does not appear in it.
- It contains no survey. The programme's survey is run and collected separately.

## Run it

Install the packages once:

```bash
npm install --prefix webapp
```

Start it:

```bash
npm run dev --prefix webapp
```

Open `http://localhost:8765`. Without an API key it works fully and shows illustrated replies in Ask.

### Turn on live replies from Claude

1. Copy the template:

```bash
cp webapp/.env.example webapp/.env.local
```

2. Open `webapp/.env.local` and put your Anthropic API key after `ANTHROPIC_API_KEY=`.

3. Start the app again. The start page now tells students that their Ask prompts go to an AI model.

The key is read on the server only. It is never sent to the browser, and `.env.local` is not served and is listed in `.gitignore`.

To try the live path with canned replies, no key and no API calls:

```bash
npm run dev:mock --prefix webapp
```

That one runs on `http://localhost:8766`.

## Put it online for a class

The app runs anywhere that runs Next.js. On Vercel:

1. Import the repository and set the project's root directory to `webapp`.
2. In the project's environment variables, add `ANTHROPIC_API_KEY`.
3. Add an Upstash Redis store from the Vercel Marketplace, which sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. The limits below are then kept in that store. Without it they are counted in memory, which does not hold on serverless hosting where each request may run on a different instance.
4. Set a monthly spend limit on the key's workspace in the Anthropic Console. That is the hard stop if anything else fails.
5. Put the site's address on the activity slides by setting `TOOL_ADDRESS` when building the deck.

Another instructor can deploy their own copy with their own key in the same way.

## What live AI does, and what it does not

| | Without a key | With a key |
|---|---|---|
| What students get in Ask | Illustrated replies, chosen by keywords in their prompt | A real reply from Claude to each prompt they write, appearing as it is written, and a real check of the six parts |
| What leaves the browser | Nothing | The two prompts a student writes in Ask |
| Cost | None | A few cents per student (see below) |

- **The model is Claude Sonnet 5.5** (`claude-sonnet-5-5`), at low effort. Change it with `AI_MODEL`.
- **The reply is honest.** The model is told only that it is a general assistant in a chat window, and it sees only what the student typed. It is not told about the lesson, so a direct ask gets a direct answer. A student who leaves out the exercise gets a reply that has to ask for it.
- **Code in a reply is always shown.** A block that writes out a whole function is the answer handed over, so it is marked in red as "The whole answer, written for you". Shorter code, such as a tutor showing the form of one check, is shown as it is. Only a whole function makes the assignmentel "It handed you the code solution".
- **The reply's Markdown is shown properly** (bold, lists), using `react-markdown`.
- **The label on a reply** ("It handed you the code solution", "It asked you a question", "It gave you an explanation") is worked out from the reply's text: code first, otherwise whether it contains a question.
- **The check of the six parts** is a separate call, made only for the prompt for the next assignment and only when the student presses Check my prompt. It returns which parts are present and one short tip. Students can still correct it by clicking a part. The prompt for the current assignment is not checked: the parts have not been taught yet.
- **There is no fixed question.** Real replies differ, so the task ends by asking each student to compare their own two replies. It is a reflection: nothing is written or sent.
- **If a call fails or a limit is reached**, the tool says so and shows the illustration instead. The activity never stops.
- **If the model declines a request**, the API retries it on the model Anthropic recommends (server-side fallback, a beta feature). If that also declines, the student sees the illustration.
- **Review and Own never call the model.** The agent's code is fixed text on purpose, so every student reviews the same code with the same flaw.

### Limits and cost

| Setting | Default | What it limits |
|---|---|---|
| `AI_MAX_CALLS_PER_STUDENT` | 12 | Calls from one browser in a day. The two Ask tasks use 3 to 5. |
| `AI_MAX_CALLS_TOTAL` | 3000 | Calls from everyone in a day. |

Prompts longer than 2,000 characters are refused.

Measured on 3 December 2026 over 22 real calls: a reply used 125 to 370 tokens in and 190 to 265 out, and a check used about 800 to 1,030 in and 85 to 100 out. At Claude Sonnet 5.5's list price (2 and 10 US dollars per million tokens) each call costs about 0.3 cents. A student makes 3 to 5 calls (two replies, and one to three checks), so about 1.2 cents per student and about 4 US dollars for a class of 300. The app writes one line per call to its log with the token counts, never the prompt, so the cost of a session can be added up.

**Check the key's rate limit before a class.** If 200 students press Send in the same minute, that is about 200 requests in that minute. A key on a low usage tier allows far fewer, and the calls over the limit fall back to illustrations. Look up the limit for Claude Sonnet 5.5 on the key's workspace in the Anthropic Console, and ask for a higher one if needed.

### Privacy

- With a key, the two prompts a student writes in Ask are sent to Anthropic's API to get the reply and the check. Nothing else is sent: not the prediction, the note or the log.
- The app keeps no copy of any prompt and does not write prompts to its log.
- A random identifier is stored in the browser so the per-student limit can be counted. It is not linked to a name or a login.
- Tell students not to type personal details. The start page says so.

## How it looks

The tool is styled to match the slide deck, so students see one thing, not two.

- **The same page:** white, large plain type (Calibri where it is installed), the deck's teal for labels and for what is right, its red for the flaw, grey for secondary text.
- **The same characters:** the grey student and the violet agent from the slides. The agent stands beside every AI reply, holding a page when it handed over code and raising a question when it asked one. Each habit's picture from its section slide appears on the start page.
- **Each piece of work has a colour:** the current assignment is blue and the next assignment green. Each also has a hand-drawn sheet of paper in its colour, the same drawing as on the slides. Every screen opens with that sheet beside a line naming the habit, when it is (before or after the lesson) and the piece of work it is on, in its colour; the assignment's own sheet, the comparison boxes and the log carry the same drawing. No bars and no badges. The log is about the next assignment only, so on a screen about the current assignment it is folded away. The slide deck uses the same two colours: a slide about one of the assignments names it at the top right, with its sheet, and slide 7 introduces both.
- **Each kind of thing has its own look and label,** so a screen never runs together. The start page has a key.
  - *The situation* (what is happening to you): a blue-grey panel, with "you" drawn beside it.
  - *The work* (the current or the next assignment): a white sheet of paper.
  - *What the AI or the agent says*: a violet speech bubble beside the robot. The agent's code has a violet label.
  - *Your own earlier work on the same piece of work* (your code so far): a soft blue-grey panel, the colour of "you".
  - *Your turn*: a pale yellow box with the slides' laptop sign. Everything the student types, chooses or presses is in one.
  - *Think about it*: the same yellow with a thinking sign, for a question to think about and not write down.
  - *For comparison* or *An example from the lesson*: anything on a screen that is not the work the screen is on, and not for the student to act on. It is shut until opened, with a dashed edge in the colour of the work it comes from, and its label names that work. On the next assignment these are the reply and the note from before the lesson, the lesson's example prompt and Student B's three lines (with Student B drawn beside them), all from the current assignment.
- **No bars, pills, badges or soft shadows.** Nothing is marked by a coloured rule down its side. A block that needs setting apart gets a soft tint of its own colour instead: blue-grey for your own work, violet for the agent's code, teal for what it should do and for a right answer, orange for a hint, red for the answer you were handed; the fix has a thin teal outline. A kind of reply is said in coloured words, and the six parts are a plain checklist.
- **The yellow bar** that says stop is solid marker yellow, so it stands out from the pale yellow of a turn.
- There is no dark mode: the slides are white, and so is the tool.

To change a drawing, edit `make_art.py` in the deck's art folder and run it. It redraws the pictures and copies the ones the tool uses.

## How it fits the lecture

- **Yellow bar.** At the end of each task the tool shows "Stop here and look up", so students return to the room.
- **Tabs.** Ask, Review and Own along the top jump to the start of each activity, so the facilitator can say "open Review".
- **Where students are.** Each screen shows its activity and the piece of work at the top ("Review: your next assignment") and "Step 1 of 2" at the foot. There are no other screen names.
- **The order in Review.** The task on the current assignment shows the agent's code at once. The task on the next assignment shows it only after the student's prediction has been checked.

Add `?present` to the address to show the tool itself on the projector: larger type, the address for students to open, and a bar saying what to do on each screen.

## Files

| File | What it holds |
|---|---|
| `scenario.js` | All the content: the current assignment and the next assignment, what to ask for instead of the answer, the six parts of the prompt, the agent's code for both, the prediction, the statement stems, and the time of each screen (`pace`). The app, the slide deck's build script and the cross-check all read this one file. |
| `lib/flow.ts` | The order of the screens |
| `lib/claude.ts` | Everything that talks to Claude: the model, what it is told, the two calls. Server only. |
| `lib/limits.ts` | The per-student and class limits. Server only. |
| `lib/parts.ts` | The keyword check of the six parts, and which illustration goes with which prompt |
| `lib/log.ts` | The student's log, and when a screen counts as finished |
| `lib/state.ts` | What is kept in the student's browser |
| `app/page.tsx`, `app/layout.tsx`, `app/globals.css` | The page, its shell and the styles |
| `public/art/` | The hand-drawn characters, copied from the slide deck's art folder by `module/part1-lecture/slides/art/make_art.py` |
| `app/api/reply/route.ts`, `app/api/check/route.ts` | The two routes the browser calls for a live reply and a live check |
| `components/Practice.tsx` | The frame: tabs, the current screen, the log, Back and Next |
| `components/Ask.tsx`, `Review.tsx`, `Own.tsx` | The screens of each activity |
| `components/ui.tsx` | Small shared pieces |
| `.env.example` | A template for `.env.local`, which holds the API key and is never shared |

To teach a different task, edit `scenario.js`, then rebuild the deck.

## What has and has not been tested

- Every screen has been run in a browser in both modes: without a key (illustrations) and with canned replies standing in for Claude.
- **With a real key, on 3 December 2026:** seven typical student prompts were sent twice, and the Ask screens were run end to end in a browser. A direct ask got code in about 2.5 seconds, with the first words in under a second. The six-part example prompt got one guiding question. The check marked the right parts. That run led to four fixes: the assignmentel for tutoring replies, Markdown shown properly, code inside sentences hidden, and a stricter test for "What you have".
- **Not tested: a whole class at once.** One person's calls say nothing about rate limits under load.
- **The Upstash store for limits has not been run**, because it needs an account. The in-memory limits have.

## Not built yet

- The second-half game.
