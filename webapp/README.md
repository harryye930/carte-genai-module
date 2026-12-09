# Practice tool

A supplementary page for the first half of the session. It holds the six required tasks, two for each habit, and nothing else. The teaching, the questions and the discussion happen in the room, from the [slide deck](../module/part1-lecture/slides/lecture.pptx).

It is a Next.js app. The Ask activity can get its replies from Claude through Anthropic's official SDK.

For the layout of the whole repository, see [the repository overview](../README.md). To teach the session this tool goes with, start at [module/README.md](../module/README.md).

## Find your way

| If you want to | Read |
|---|---|
| Know what students do in the tool | [What students do](#what-students-do) |
| Try it on your own laptop | [Run it on your laptop](#run-it-on-your-laptop) |
| Give students real replies from Claude | [Turn on live replies from Claude](#turn-on-live-replies-from-claude) |
| Put it online for a class | [Put it online for a class](#put-it-online-for-a-class) |
| Let only U of T students in | [Sign-in with UTORid](#sign-in-with-utorid) |
| Look up a setting | [All settings](#all-settings) |
| Know what it costs, and what is sent where | [Limits and cost](#limits-and-cost) and [Privacy](#privacy) |
| Show it on the projector, or send students to a step | [How it fits the lecture](#how-it-fits-the-lecture) |
| Change what it says or shows | [Changing the content](#changing-the-content) |
| Find a piece of the code | [Files](#files) |

## What students do

Each habit has two tasks. The one before its lesson uses the current assignment (`quiz_average`) and is private: students meet the problem on their own screen. The one after the lesson uses the next assignment (`letter_grade`): new work, where they use what they were taught.

| Habit | Before the lesson: the current assignment | After the lesson: the next assignment |
|---|---|---|
| Ask | Sends the prompt they would usually send and reads the reply; a function it hands over is shown in full, in red | Reads where they are stuck and their code so far (both given, since it is a scenario), writes a prompt with the six parts, copying in the assignment and the code themselves, sends it, then compares the reply with the one from before the lesson, without writing anything |
| Review | Reads the agent's report and code, then hands it in or clicks the line they would change | Predicts what the code should do, with a hint and one more try; only then sees the code, clicks the line that does not match, sees the fix and decides what to do with the code |
| Own | Writes their usual AI-use note | Writes three lines from their log, then copies the log |

A log beside the tasks keeps what the student did on the next assignment: the prompt they sent, what they expected and found, and their three lines. What they did on the current assignment stays on their screen and is not logged.

- No login and no account for students, unless UTORid sign-in is switched on (see [Sign-in with UTORid](#sign-in-with-utorid)).
- Designed for laptop screens.
- It is set in the student's own coursework: the current assignment and the next assignment, both allowing AI. The job from the lecture's opening does not appear in it.
- It contains no survey. The programme's survey is run and collected separately.

## Run it on your laptop

Needs Node.js (a current LTS version). Run these from the repository root. Install the packages once:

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
5. Type the site's address on slide 10 of the deck, in place of "Your facilitator will show the address of the practice tool."
6. Before each class, check the key's rate limit against the size of the class (see [Limits and cost](#limits-and-cost)), and open the address on a laptop other than your own.

Another instructor can deploy their own copy with their own key in the same way.

## Sign-in with UTORid

Off unless it is set up. When it is on, a student who opens the tool is sent to U of T's Weblogin, signs in with their UTORid (and any second factor Weblogin asks for), and comes back to the tool. Every page and every call to Claude then needs that sign-in, so only U of T people can use the tool and spend the key.

What it changes for students:

- **The per-student limit counts by UTORid**, not by browser, so opening a new browser does not reset it.
- **Each student's work is kept under their UTORid** in the browser, so two students taking turns on one laptop never see each other's.
- **A Sign out link** sits at the top right. Weblogin keeps its own sign-in until the browser is closed, so on a shared laptop students should quit the browser when they leave.
- **The start page says** that they signed in with their UTORid and what it is used for.

It uses SAML, the protocol Weblogin offers (it is a Shibboleth identity provider). The app checks that each answer from Weblogin is signed with Weblogin's certificate, is meant for this app, is recent, and answers a sign-in that the same browser started.

### What U of T has to do

The app has to be registered with Weblogin before anyone can sign in. Only U of T's identity team can do that. Write to utorauth@utoronto.ca, which opens a ticket. Before writing:

1. Deploy the app at its final address with only these set: `SSO_PUBLIC_URL` (the address, for example `https://practice.example.utoronto.ca`) and, so Weblogin can encrypt what it sends, `SSO_SP_KEY` and `SSO_SP_CERT`. Make the key pair once:

```bash
openssl req -x509 -newkey rsa:3072 -nodes -days 3650 -subj "/CN=ask-review-own-practice" -keyout sp-key.pem -out sp-cert.pem
```

   Paste each file's whole contents into its variable. Keep `sp-key.pem` secret and out of the repository.

2. Open `https://<your address>/api/auth/metadata`. That is the app's SAML metadata. Send its address in the ticket.

3. Ask them:
   - to release the UTORid to the app. The app expects it in eduPersonPrincipalName, as `utorid@utoronto.ca`. If they send it in another attribute, set `SSO_ID_ATTRIBUTE` to that attribute's name.
   - for Weblogin's SSO address (HTTP-Redirect binding), its entityID and its signing certificate. These are in Weblogin's own metadata.
   - whether Weblogin signs the whole response or only the assertion. The default here is the whole response, which is Shibboleth's default.
   - for the address that signs a person out of Weblogin, if there is one.

Then switch it on by setting the rest:

| Setting | What it is |
|---|---|
| `SSO_IDP_SSO_URL` | Weblogin's SSO address. Setting it switches sign-in on. |
| `SSO_IDP_CERT` | Weblogin's signing certificate |
| `SSO_IDP_ENTITY_ID` | Weblogin's entityID. Optional; when set, answers from anyone else are refused. |
| `SSO_SESSION_SECRET` | A random string of at least 32 characters that signs the sign-in cookie. Make one with `openssl rand -base64 48`. |
| `SSO_PUBLIC_URL` | The app's address, as registered |
| `SSO_SP_KEY`, `SSO_SP_CERT` | The app's key pair, from step 1 |
| `SSO_ID_ATTRIBUTE` | Optional. The attribute that carries the UTORid. Default eduPersonPrincipalName (`urn:oid:1.3.6.1.4.1.5923.1.1.1.6`). Anything after an @ is dropped. |
| `SSO_IDP_LOGOUT_URL` | Optional. Where Sign out sends the student after signing them out of the tool. Without it they see a page telling them to quit the browser. |
| `SSO_WANT_RESPONSE_SIGNED`, `SSO_WANT_ASSERTIONS_SIGNED` | Optional. If Weblogin signs only the assertion, set the first to `0` and the second to `1`. |
| `SSO_SESSION_HOURS` | Optional. How long a sign-in lasts. Default 12. |
| `SSO_FORCE_AUTHN` | Optional. `1` makes Weblogin ask for the password at every sign-in, even if the browser is already signed in. |

If sign-in is switched on but `SSO_IDP_CERT` or `SSO_SESSION_SECRET` is missing, the tool refuses everyone and says so, rather than letting anyone in. The server log says which setting is missing.

### Try it without U of T

```bash
npm run dev:sso --prefix webapp
```

This starts a stand-in for Weblogin on `http://localhost:8767` and the tool, with sign-in on, on `http://localhost:8768`. The stand-in asks for a UTORid and no password, and answers the way Shibboleth does by default: the response signed and the assertion encrypted. Ask uses canned replies, so no API key is used. `MOCK_IDP_SIGN=assertion` or `both`, and `MOCK_IDP_ENCRYPT=0`, try Weblogin's other likely settings. Its test keys are made in `webapp/.mock-idp/`, which is not committed.

## All settings

Set these in `webapp/.env.local` on your own machine, or in the hosting service's environment variables. `webapp/.env.example` is a template with all of them.

| Setting | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | Not set | Turns on live replies from Claude in Ask. Without it, Ask shows illustrated replies. |
| `AI_MODEL` | `claude-sonnet-5-5` | The model that replies and checks the six parts |
| `AI_MAX_CALLS_PER_STUDENT`, `AI_MAX_CALLS_TOTAL` | 12 and 3000 | The daily caps on calls to Claude: see [Limits and cost](#limits-and-cost) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Not set | A store that keeps the caps on serverless hosting. Without it they are counted in memory. |
| `MOCK_AI` | Not set | `1` gives canned replies with no API calls. `npm run dev:mock` sets it. |
| `SSO_...` | Not set | UTORid sign-in: see the table in [Sign-in with UTORid](#sign-in-with-utorid) |

## What live AI does, and what it does not

| | Without a key | With a key |
|---|---|---|
| What students get in Ask | Illustrated replies, chosen by keywords in their prompt | A real reply from Claude to each prompt they write, appearing as it is written, and a real check of the six parts |
| What leaves the browser | Nothing | The two prompts a student writes in Ask |
| Cost | None | A few cents per student (see below) |

- **The model is Claude Sonnet 5.5** (`claude-sonnet-5-5`), at low effort. Change it with `AI_MODEL`.
- **The reply is honest.** The model is told only that it is a general assistant in a chat window, and it sees only what the student typed. It is not told about the lesson, so a direct ask gets a direct answer. A student who leaves out the exercise gets a reply that has to ask for it.
- **Code in a reply is always shown.** A block that writes out a whole function is the answer handed over, so it is marked in red as "The whole answer, written for you". Shorter code, such as a tutor showing the form of one check, is shown as it is. Only a whole function makes the label "It handed you the code solution".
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
| `AI_MAX_CALLS_PER_STUDENT` | 12 | Calls from one student in a day: one browser, or with sign-in on, one UTORid. The two Ask tasks use 3 to 5. |
| `AI_MAX_CALLS_TOTAL` | 3000 | Calls from everyone in a day. |

Prompts longer than 2,000 characters are refused.

Measured on 3 December 2026 over 22 real calls: a reply used 125 to 370 tokens in and 190 to 265 out, and a check used about 800 to 1,030 in and 85 to 100 out. At Claude Sonnet 5.5's list price (2 and 10 US dollars per million tokens) each call costs about 0.3 cents. A student makes 3 to 5 calls (two replies, and one to three checks), so about 1.2 cents per student and about 4 US dollars for a class of 300. The app writes one line per call to its log with the token counts, never the prompt, so the cost of a session can be added up.

**Check the key's rate limit before a class.** If 200 students press Send in the same minute, that is about 200 requests in that minute. A key on a low usage tier allows far fewer, and the calls over the limit fall back to illustrations. Look up the limit for Claude Sonnet 5.5 on the key's workspace in the Anthropic Console, and ask for a higher one if needed.

### Privacy

- With a key, the two prompts a student writes in Ask are sent to Anthropic's API to get the reply and the check. Nothing else is sent: not the prediction, the note or the log.
- The app keeps no copy of any prompt and does not write prompts to its log.
- Without sign-in, a random identifier is stored in the browser so the per-student limit can be counted. It is not linked to a name or a login.
- With UTORid sign-in on, Weblogin tells the app the student's UTORid and nothing else the app keeps. It is held in a signed cookie in the student's browser for the length of the sign-in. The limits store holds only a scrambled form of it, with a count, for a day. It is never written to the log and never kept with anything the student writes.
- Tell students not to type personal details. The start page says so.

## How it fits the lecture

- **Yellow bar.** At the end of each task the tool shows "Stop here and look up", so students return to the room.
- **Tabs.** Ask, Review and Own along the top jump to the start of each activity, so the facilitator can say "open Review".
- **Where students are.** Each screen shows its activity and the piece of work at the top ("Review: your next assignment") and "Step 1 of 2" at the foot. There are no other screen names.
- **The order in Review.** The task on the current assignment shows the agent's code at once. The task on the next assignment shows it only after the student's prediction has been checked.

Add `?present` to the address to show the tool itself on the projector: larger type, the address for students to open, and a bar saying what to do on each screen.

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

## Changing the content

Everything the tool says and shows about the two assignments is in `scenario.js`: the assignments, what to ask for instead of the answer, the six parts of the prompt, the agent's code, the prediction, the statement stems, and how long each screen takes. To teach a different task, edit it, then make the same changes on the slides and in the module's code, as [Changing the materials](../module/README.md#changing-the-materials) says, and run the check.

To change a drawing, edit `make_art.py` in the deck's art folder (`module/part1-lecture/slides/art/`) and run it. It redraws the pictures and copies the ones the tool uses into `public/art/`.

## Files

| File | What it holds |
|---|---|
| `scenario.js` | All the content: the current assignment and the next assignment, what to ask for instead of the answer, the six parts of the prompt, the agent's code for both, the prediction, the statement stems, and the time of each screen (`pace`). The app reads it, and the check compares it with the slides and the code. |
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
| `proxy.ts` | With sign-in on, sends anyone not signed in to Weblogin, before any page or call |
| `lib/session.ts` | Whether sign-in is on, and the signed cookie that says who is signed in. Server only. |
| `lib/saml.ts` | The SAML exchange with Weblogin. Server only. |
| `app/api/auth/` | Sign-in (`login`), where Weblogin sends students back (`acs`), sign-out (`logout`), and the app's SAML metadata (`metadata`) |
| `app/signed-out/page.tsx` | The page after Sign out |
| `scripts/dev-sso.mjs` | The stand-in for Weblogin, for `npm run dev:sso` |

## What has and has not been tested

- Every screen has been run in a browser in both modes: without a key (illustrations) and with canned replies standing in for Claude.
- **With a real key, on 3 December 2026:** seven typical student prompts were sent twice, and the Ask screens were run end to end in a browser. A direct ask got code in about 2.5 seconds, with the first words in under a second. The six-part example prompt got one guiding question. The check marked the right parts. That run led to four fixes: the label for tutoring replies, Markdown shown properly, code inside sentences hidden, and a stricter test for "What you have".
- **Not tested: a whole class at once.** One person's calls say nothing about rate limits under load.
- **The Upstash store for limits has not been run**, because it needs an account. The in-memory limits have.
- **UTORid sign-in, on 9 December 2026, against the stand-in only:** a full sign-in in a browser and with scripts; the same answer posted twice, from another browser, and altered, all refused; a forged or missing cookie refused on the page and on both calls to Claude; the limit reached by UTORid even with new browser ids; Sign out; Weblogin signing the response, the assertion or both, with and without encryption; and sign-in off, unchanged. **Not tested against the real Weblogin**, which needs the app registered first. The first sign-in there may need `SSO_ID_ATTRIBUTE` or the signing settings adjusted to what U of T sends.

## Not built yet

- The second-half game.
