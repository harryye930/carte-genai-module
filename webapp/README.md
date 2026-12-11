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
| Open steps as the class reaches them, and see what students did | [Instructor dashboard](#instructor-dashboard) |
| Let only U of T students in | [Sign-in with UTORid](#sign-in-with-utorid) |
| Run it with your own accounts, taking over from someone else | [Taking it over](#taking-it-over) |
| Look up a setting | [All settings](#all-settings) |
| Know what it costs, and what is sent where | [Limits and cost](#limits-and-cost) and [Privacy](#privacy) |
| Show it on the projector, or send students to a step | [How it fits the lecture](#how-it-fits-the-lecture) |
| Change what it says or shows | [Changing the content](#changing-the-content) |
| Find a piece of the code | [Files](#files) |

## What students do

Each habit has two tasks. The one before its lesson uses the current assignment (`quiz_average`) and is private: students meet the problem on their own screen. The one after the lesson uses the next assignment (`letter_grade`): new work, where they use what they were taught.

| Habit | Before the lesson: the current assignment | After the lesson: the next assignment |
|---|---|---|
| Ask | Sends the prompt they would usually send and reads the reply, shown as a chat; a function it hands over is shown in full, with a loop round it in red pen | Reads where they are stuck and their code so far (both given, since it is a scenario), writes a prompt with the six parts, copying in the assignment and the code themselves, sends it, then compares the reply with the one from before the lesson, without writing anything |
| Review | Reads the agent's report and code, then hands it in or clicks the line they would change | Predicts what the code should do, with a hint and one more try; only then sees the code, clicks the line that does not match, decides what to do with the code, and then sees one way to fix it |
| Own | Writes their usual AI-use note | Writes three lines from their log, copies the log and presses Finish, which shows a congratulations screen with the three moments to take away |

A log beside the tasks keeps what the student did on the next assignment: the prompt they sent, what they expected and found, and their three lines. What they did on the current assignment stays on their screen and is not logged.

- No login and no account for students, unless UTORid sign-in is switched on (see [Sign-in with UTORid](#sign-in-with-utorid)).
- Designed for laptop screens.
- It is set in the student's own coursework: the current assignment and the next assignment, both allowing AI. The job from the lecture's opening does not appear in it.
- It contains no survey. The programme's survey is run and collected separately.

### What it looks like

<table>
<tr>
<td width="50%" valign="top"><img src="docs/screenshots/student-start.png" alt="The start page: the three activities, each with its task before and after the lesson, and the log on the right"><br><sub>The start page. Each activity has a task before its lesson (blue: the current assignment) and one after (green: the next assignment).</sub></td>
<td width="50%" valign="top"><img src="docs/screenshots/student-ask-before.png" alt="Ask before the lesson: the student's direct prompt as a chat message, and the AI's reply handing over the whole function, which has a loop round it in red pen and a handwritten note: It handed you the code solution"><br><sub>Ask, before the lesson. A direct ask gets the whole answer; the red pen circles it and says so.</sub></td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top"><img src="docs/screenshots/student-review-after.png" alt="Review after the lesson: the student picks the check they would add before seeing the agent's code, and is told why it could catch a mistake"><br><sub>Review, after the lesson. Before the code is shown, the student picks the check they would add. The log on the right fills in as they go.</sub></td>
<td width="50%" valign="top"><img src="docs/screenshots/student-own-after.png" alt="Own after the lesson: the student writes three lines, with their log of what they did on the right"><br><sub>Own, after the lesson. Three lines on what the AI did and what the student built on it, written from the log beside them.</sub></td>
</tr>
</table>

## Run it on your laptop

Needs Node.js (a current LTS version). Run these from the repository root. Install the packages once:

```bash
npm install --prefix webapp
```

Start it:

```bash
npm run dev --prefix webapp
```

Open `http://localhost:8765`. Without an API key it runs with illustrated replies in Ask, the fallback. For a class, we recommend live replies: see the next section.

### Turn on live replies from Claude (recommended)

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
3. Set up Firebase and add `FIREBASE_SERVICE_ACCOUNT` and `FIREBASE_DATABASE_ID` (see [Where the data is kept](#where-the-data-is-kept)). The limits, and with the dashboard on everything students do, are then kept in Firestore. Without it they are counted in memory, which does not hold on serverless hosting where each request may run on a different instance.
4. To steer the class from the [instructor dashboard](#instructor-dashboard), add `INSTRUCTOR_PASSWORD`.
5. Set a monthly spend limit on the key's workspace in the Anthropic Console. That is the hard stop if anything else fails.
6. Type the site's address on slide 11 of the deck, in place of "Your facilitator will show the address of the practice tool."
7. Before each class, check the key's rate limit against the size of the class (see [Limits and cost](#limits-and-cost)), and open the address on a laptop other than your own.

Another instructor can deploy their own copy with their own key in the same way.

## Instructor dashboard

Off unless `INSTRUCTOR_PASSWORD` is set to at least 8 characters. A shorter one leaves it off, every step open, and `/instructor` says why. On, `/instructor` is a control room for the session in front of you, signed in with that password:

- **A tile for each step,** for each habit before and after its lesson. Its **Open** button sits beside how many students are on it now, how many have finished it, and the one or two numbers that say most about it: "26 of 38 got the whole code handed over", "19 of 26 found the mistake". **Answers**, under the tile, folds out the bar charts and everything students wrote, with their UTORid when sign-in is on.
- **Steps open when the class gets to them, and stay open.** A session starts with only the Start page open. Opening a step shows it on every student's screen within a few seconds, without a reload. It cannot be locked again, so slower students can still finish it. On the students' side, a locked step shows a padlock in the tabs; while the step after the one they are on is locked, Next (or Start) is grey with a padlock, with a line under it saying the facilitator will open it. Both change by themselves when you open the step.
- **Live AI in one row:** its On or Off button beside the tokens the class has used, the dollars spent, and how many students have reached their limit. Under it, each student's limits, the token limit in US dollars too: "Each student: up to 15,000 tokens (about $0.06) and 12 calls". **Limits** folds out both, and as you type a new token limit shows its dollars per student and for everyone who has joined. Dollars are worked out at the list price of the model in `AI_MODEL` (see [Limits and cost](#limits-and-cost)).
- **A live dot** beside everything live: the connection (red, with no dot, if it drops), each open step, and live AI when it is on.
- **New session**, at the foot, before each delivery: every step locks again, every student starts afresh and the AI limits reset. The previous session's answers stay in the database; **Download the data** first if you want a copy.

![The control room: how many students are here and have joined; a row for Ask, Review and Own, each with two tiles, before and after the lesson. Open tiles show a live dot, how many students are on the step and have finished it, and their headline numbers; locked tiles show an Open button. Live AI at the foot, with its Turn off button beside the calls, the cost and the tokens.](docs/screenshots/dashboard.png)

<sub>The control room in the middle of a session: Ask and Review are open, Own is still locked.</sub>

<table>
<tr>
<td width="50%" valign="top"><img src="docs/screenshots/dashboard-answers.png" alt="The tile for Review after the lesson with its Answers open: bar charts of the check students chose first, whether they found the mistake, and what they decided to do with the code"><br><sub>A tile with its Answers open. The right answers are marked in words.</sub></td>
<td width="50%" valign="top"><img src="docs/screenshots/student-locked.png" alt="A student's screen on a step that is not open yet: the tab is greyed and a panel says the facilitator will open it"><br><sub>What a student sees on a step that is still locked. It opens by itself when you open it.</sub></td>
</tr>
</table>

The projector view (`?present`) is never locked and never counted. The control room refreshes every 4 seconds, and the students' pages ask which steps are open every 5.

One password is shared by everyone who runs the class. A wrong password waits a second before it is refused; a right one lasts 12 hours on that browser; changing the password signs everyone out. With UTORid sign-in on, the control room also needs a UTORid sign-in.

### Where the data is kept

In Firestore, Google's Firebase database, used only from the app's own server. Its rules (`firestore.rules`) give browsers no access at all. Without Firebase the data is kept in the server's memory: fine for trying it on a laptop, but lost when the server restarts and not shared between the instances of serverless hosting. The dashboard warns when that is the case.

This module's own copy is set up: Firebase project `carte-genai-module`, Firestore database `practice`, in Toronto (`northamerica-northeast2`), with the rules deployed. `practice` is the live database, used by the site on Vercel. To set up another:

```bash
firebase projects:create <project-id>
firebase firestore:databases:create practice --location northamerica-northeast2 --project <project-id>
```

Create the database first. Then, from `webapp/`, deploy the rules. `firebase.json` names the database `practice`: if yours has another name, change it there before deploying. Deploying the rules for a database that does not exist yet creates it in a US region, and a database's region cannot be changed afterwards.

```bash
firebase deploy --only firestore:rules --project <project-id>
```

Give the app access:

- **On your laptop:** sign in once with `gcloud auth application-default login`, then set `FIREBASE_PROJECT_ID`, `FIREBASE_DATABASE_ID` and, if gcloud attached another project of yours for billing, `GOOGLE_CLOUD_QUOTA_PROJECT`. `webapp/.env.example` has the lines. Pointed at `practice`, your laptop shares the live database and the live class: do not develop while a class is running, and start a new session from the control room before teaching. Leave Firebase off and the data stays in memory instead; a separate database for development needs the Blaze plan.
- **On hosting:** in the Firebase console, Project settings, Service accounts, generate a new private key. Paste the whole JSON file into `FIREBASE_SERVICE_ACCOUNT`, set `FIREBASE_DATABASE_ID=practice`, and keep the file itself out of the repository.

**Before a class, move the project to the Blaze plan** (pay as you go) and set a budget alert. The free plan allows 50,000 reads and 20,000 writes a day. Each student's page writes when their work changes and checks in once a minute, about 100 to 200 writes in a session, so a class of 300 goes past the free limit. On Blaze such a class costs well under a dollar.

### Try it on your laptop

```bash
INSTRUCTOR_PASSWORD=choose-a-long-password npm run dev:class --prefix webapp
```

That starts the tool with the dashboard on, canned AI replies and the data in memory, on `http://localhost:8769`. The dashboard is at `http://localhost:8769/instructor`. It always keeps its data in memory, even when `webapp/.env.local` has Firebase settings, so trying things never touches a real database; so does `npm run screenshots`. `npm run dev` uses `.env.local` as it is.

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

## Taking it over

Everything that ties the tool to one person's accounts is a setting, not code, so someone taking over can run it with their own: their own Anthropic key, Firebase project, Vercel project and password. Nothing in the code names a project or a database.

**1. Get the code.** The repository is private: ask to be added on GitHub as a collaborator, or for a copy.

**2. Choose where the data goes.**

- *A new Firebase project of your own.* Create the project and a Firestore database, in Toronto for U of T student data, then deploy the rules: see [Where the data is kept](#where-the-data-is-kept), and do it in that order. Generate a service account key for it (Firebase console, Project settings, Service accounts). The new database starts empty: earlier classes stay in the old project, so download any you want to keep from the dashboard ("Download the data") before the handover.
- *Or the existing project.* Its owner adds you as a member in the Firebase console, and you generate your own service account key. The data stays where it is.

**3. Host it.** On Vercel: import the repository, set the project's Root Directory to `webapp`, and set:

| Setting | Yours |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key, with a spend limit on its workspace |
| `INSTRUCTOR_PASSWORD` | A new password of at least 8 characters, for whoever runs the class |
| `FIREBASE_SERVICE_ACCOUNT` | Your service account key: the whole JSON file. It names the project, so `FIREBASE_PROJECT_ID` is not needed. |
| `FIREBASE_DATABASE_ID` | Your database's name. Leave it out if it is `(default)`. |

Variables take effect at the next deployment, so redeploy after setting them. With the Vercel command line, `vercel link` connects your copy of the repository to your Vercel project, and `vercel env add <NAME> --environment production` sets each one.

**4. UTORid sign-in, if you use it.** U of T registers the app for one web address. A copy at a new address needs registering again, or the old registration moved to it: see [What U of T has to do](#what-u-of-t-has-to-do). Your copy also needs its own `SSO_SESSION_SECRET` and key pair.

**5. On your laptop.** Sign in to gcloud with your own account (`gcloud auth application-default login`) and set `FIREBASE_PROJECT_ID`, `FIREBASE_DATABASE_ID` and `GOOGLE_CLOUD_QUOTA_PROJECT` to your project, as in [Where the data is kept](#where-the-data-is-kept). With the live database, keep development and classes apart in time.

**6. Before your first class,** move your Firebase project to the Blaze plan with a budget alert, and go through [Before the session](../module/README.md#before-the-session).

## All settings

Set these in `webapp/.env.local` on your own machine, or in the hosting service's environment variables. `webapp/.env.example` is a template with all of them.

| Setting | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | Not set | Turns on live replies from Claude in Ask. Without it, Ask shows illustrated replies. |
| `AI_MODEL` | `claude-sonnet-5-5` | The model that replies and checks the six parts |
| `AI_MAX_CALLS_PER_STUDENT`, `AI_MAX_TOKENS_PER_STUDENT` | 12 and 15,000 | Each student's limits on calls to Claude in a new session: see [Limits and cost](#limits-and-cost). The control room can change them for its session. |
| `INSTRUCTOR_PASSWORD` | Not set | Turns on the [instructor dashboard](#instructor-dashboard). At least 8 characters. |
| `FIREBASE_SERVICE_ACCOUNT` | Not set | A service account's JSON key, for hosting: keeps the data in Firestore. See [Where the data is kept](#where-the-data-is-kept). |
| `FIREBASE_PROJECT_ID` | Not set | On a laptop, instead of the key: the project, reached with `gcloud auth application-default login` |
| `FIREBASE_DATABASE_ID` | `(default)` | The Firestore database. This module's is `practice`. |
| `MOCK_AI` | Not set | `1` gives canned replies with no API calls. `npm run dev:mock` sets it. |
| `SSO_...` | Not set | UTORid sign-in: see the table in [Sign-in with UTORid](#sign-in-with-utorid) |

## What live AI does, and what it does not

| | Without a key (the fallback) | With a key (recommended) |
|---|---|---|
| What students get in Ask | Illustrated replies, chosen by keywords in their prompt | A real reply from Claude to each prompt they write, appearing as it is written, and a checking phase before the second prompt is sent: Claude reads it for the six parts and says, part by part, what is there and what to add |
| What leaves the browser | Nothing | The two prompts a student writes in Ask |
| Cost | None | A few cents per student (see below) |

- **The model is Claude Sonnet 5.5** (`claude-sonnet-5-5`), at low effort. Change it with `AI_MODEL`.
- **The reply is honest.** The model is told only that it is a general assistant in a chat window, and it sees only what the student typed. It is not told about the lesson, so a direct ask gets a direct answer. A student who leaves out the exercise gets a reply that has to ask for it.
- **The exchange is shown as a chat:** the student's prompt as their message, then Claude's reply as Claude wrote it, prose and code together. While the reply is being written it is shown as it comes.
- **Code in a reply is always shown.** A block that writes out a whole function is the answer handed over, so once the reply is finished the red pen draws a loop round it and writes "The whole answer, written for you". Shorter code, such as a tutor showing the form of one check, is shown as it is. Only a whole function gets the note "It handed you the code solution".
- **The reply's Markdown is shown properly** (bold, lists), using `react-markdown`.
- **The note on a reply** ("It handed you the code solution", "It asked you a question", "It gave you an explanation") is worked out from the reply's text: code first, otherwise whether it contains a question. It is written on the reply by hand, in red pen, with a mark that fits: a loop round each whole function, a line under each question, or a bracket down the side of an explanation. On the next assignment a reply that asked a question gets a tick; before the lesson the pen says what a reply is and never ticks it.
- **The check of the six parts is a phase of its own,** as in the prompting tutorial this habit comes from. It is made only for the prompt for the next assignment, and only when the student presses Check my prompt, never on a keystroke. Claude is told the student's situation (the assignment, their code so far, where they are stuck) and judges each part on its own, leniently. Each part comes back found or not, with a sentence: what in the prompt does the job, or what is missing and a sentence the student could add. Send opens once the prompt in the box has been checked, whatever the check found; changing the prompt shuts Send until it is checked again, and the last check stays on screen to work from. The rubric is on the server (`CHECK_SYSTEM` in `lib/claude.ts`) and is never sent by the browser. If a check does not arrive (live AI turned off, a limit reached, an error), the six parts fall back to the guess from keywords, which a student can correct by clicking a part, and Send opens. The question mark beside each part is separate from both checks: it shows a fixed reminder from `scenario.js` (`recap`), worded so that it is not a sentence to copy and so that pasting it into the prompt ticks nothing. The prompt for the current assignment is not checked: the parts have not been taught yet.
- **There is no fixed question.** Real replies differ, so the task ends by asking each student to compare their own two replies. It is a reflection: nothing is written or sent.
- **If a call fails or a limit is reached**, the tool says so and shows the illustration instead. The activity never stops.
- **If the model declines a request**, the API retries it on the model Anthropic recommends (server-side fallback, a beta feature). If that also declines, the student sees the illustration.
- **Review and Own never call the model.** The agent's code is fixed text on purpose, so every student reviews the same code with the same flaw.

### Limits and cost

| Setting | Default | What it limits |
|---|---|---|
| `AI_MAX_CALLS_PER_STUDENT` | 12 | Calls from one student in a session: one browser, or with sign-in on, one UTORid. The two Ask tasks use 4 to 7: two or three replies, and a check each time the second prompt is revised. |
| `AI_MAX_TOKENS_PER_STUDENT` | 15,000 | Tokens one student may use in a session, input and output together. A student uses about 6,500 in the two Ask tasks (two replies and three checks), so this is a little over twice that, or about seven checks. 15,000 tokens is about 6 US cents on Claude Sonnet 5.5, so a class of 300 costs at most about 17 US dollars, and about 8 at the usual use. |

A student who reaches either limit gets the illustrated replies; the rest of the class carries on. There is no limit for the class as a whole beyond each student's: the spend limit on the key's workspace in the Anthropic Console is the hard stop.

With the control room on, a session is the one the instructor started, and the control room can change both limits and turn live replies off. With it off, the limits count by day.

Prompts longer than 2,000 characters are refused.

Measured on 3 December 2026 over 22 real calls: a reply used 125 to 370 tokens in and 190 to 265 out, and a check used about 800 to 1,030 in and 85 to 100 out. Since 10 December 2026 the check is told the student's situation and writes a sentence for each part, so it uses more: over 6 real calls that day, 1,390 to 1,560 tokens in and 330 to 395 out, in 3 to 5 seconds. At Claude Sonnet 5.5's list price (2 and 10 US dollars per million tokens) a reply costs about 0.3 cents and a check about 0.7. A student makes 4 to 7 calls (two or three replies, and two to four checks), so about 2.6 cents per student and about 8 US dollars for a class of 300. These are estimates from a handful of calls, not from a class. The app writes one line per call to its log with the token counts, never the prompt. It also adds each call's tokens to the student's record, and the control room shows the total and its cost.

**Dollars in the control room** come from `lib/pricing.ts`: the list price of each current model, in US dollars per million tokens, as Anthropic published it on 3 November 2026. The model is the one in `AI_MODEL`, so changing the model changes the dollars. What has been spent uses the tokens actually counted in and out. The token limit per student counts input and output together, so its dollars assume a split: this session's own once it has calls, and before that about 78% input and 22% output, as measured on 3 December 2026. For a model not in the table, the control room shows tokens only. Check the table against [Anthropic's pricing page](https://platform.claude.com/docs/en/about-claude/pricing) when changing the model.

**Check the key's rate limit before a class.** If 200 students press Send in the same minute, that is about 200 requests in that minute. A key on a low usage tier allows far fewer, and the calls over the limit fall back to illustrations. Look up the limit for Claude Sonnet 5.5 on the key's workspace in the Anthropic Console, and ask for a higher one if needed.

### Privacy

- With a key, the two prompts a student writes in Ask are sent to Anthropic's API to get the reply and the check. Nothing else is sent: not the prediction, the note or the log.
- **With the dashboard off**, the app keeps no copy of anything a student writes. It keeps a count of each student's calls and tokens for the day, under a random identifier stored in their browser, or under their UTORid with sign-in on.
- **With the dashboard on**, the app keeps, for each class: each student's UTORid (with sign-in on; otherwise the random identifier), the step they are on and when they were last seen, everything they type and choose in all six tasks, the before-lesson tasks included, and every prompt sent to Claude with its reply and token counts. It is kept in Firestore, in Toronto, until someone deletes it: nothing deletes it by itself. Anyone with the instructor password can see it and download it, and so can the members of the Firebase project. To delete a class's data, delete its document under `classes` in the Firebase console.
- The student's pages say nothing about what is kept. U of T's rules on collecting personal information may require telling students: check with U of T before using the dashboard with sign-in on.
- With UTORid sign-in on, Weblogin tells the app the student's UTORid and nothing else the app keeps. It is held in a signed cookie in the student's browser for the length of the sign-in.
- The server's log never holds a prompt or a UTORid: one line per call, with its token counts.

## How it fits the lecture

- **Yellow bar.** At the end of each task the tool shows "Stop here and look up", so students return to the room.
- **Tabs.** Ask, Review and Own along the top jump to the start of each activity, so the facilitator can say "open Review".
- **Where students are.** Each screen shows its activity and the piece of work at the top ("Review: your next assignment") and "Step 1 of 2" at the foot. There are no other screen names.
- **The order in Review.** The task on the current assignment shows the agent's code at once. The task on the next assignment shows it only after the student's prediction has been checked.

Add `?present` to the address to show the tool itself on the projector: larger type, the address for students to open, and a bar saying what to do on each screen.

![The projector view: larger type, and a dark bar at the foot saying which step this is, what students do now, and for how long](docs/screenshots/projector.png)

## How it looks

The tool is styled to match the slide deck, so students see one thing, not two.

- **The same page:** white, large plain type (Calibri where it is installed), the deck's teal for labels and for what is right, its red for the flaw, grey for secondary text.
- **The same characters:** the grey student and the violet agent from the slides. The agent stands beside every AI reply, holding a page when it handed over code and raising a question when it asked one. Each habit's picture from its section slide appears on the start page.
- **Each piece of work has a colour:** the current assignment is blue and the next assignment green. Each also has a hand-drawn sheet of paper in its colour, the same drawing as on the slides. Every screen opens with that sheet beside a line naming the habit, when it is (before or after the lesson) and the piece of work it is on, in its colour; the assignment's own sheet, the comparison boxes and the log carry the same drawing. No bars and no badges. The log is about the next assignment only, so on a screen about the current assignment it is folded away. The slide deck uses the same two colours: a slide about one of the assignments names it at the top right, with its sheet, and slide 7 introduces both.
- **Each kind of thing has its own look and label,** so a screen never runs together. The start page has a key.
  - *The situation* (what is happening to you): a blue-grey panel, with "you" drawn beside it.
  - *The work* (the current or the next assignment): its handout, and nothing about the student. A printed sheet of paper with a folded corner, set in a book typeface where everything round it is sans-serif, headed "Assignment handout" with the assignment's own title in its colour; then what to write, the rules, and the line about AI at its foot. It is open on the Ask and Review screens, and folded on the Own screens, where students have read it twice.
  - *What the AI or the agent says*: a violet speech bubble beside the robot. The agent's code has a violet label. In Ask the exchange is a chat: the student's prompt in a blue-grey bubble on the right, then the AI's reply.
  - *What kind of reply the AI gave*, in Ask: written on the reply by hand, in red pen, the way a TA marks a page, not as a heading above it. A loop goes round a whole function that was handed over, a line under a question, a ring round words pitched too high, a bracket down the side of a long explanation; a short note in handwriting says what kind of reply it was. The handwriting is Kalam, a Google font that Next.js fetches when the app is built and serves from the app itself.
  - *Your own earlier work on the same piece of work* (your code so far): a soft blue-grey panel, the colour of "you".
  - *Your turn*: a pale yellow box with the slides' laptop sign. Everything the student types, chooses or presses is in one.
  - *Think about it*: the same yellow with a thinking sign, for a question to think about and not write down.
  - *For comparison* or *An example from the lesson*: anything on a screen that is not the work the screen is on, and not for the student to act on. It is shut until opened, with a dashed edge in the colour of the work it comes from, and its label names that work. On the next assignment these are the reply and the note from before the lesson, the lesson's example prompt and Student B's three lines (with Student B drawn beside them), all from the current assignment.
- **No bars, pills, badges or soft shadows.** Nothing is marked by a coloured rule down its side. A block that needs setting apart gets a soft tint of its own colour instead: blue-grey for your own work, violet for the agent's code, teal for what it should do and for a right answer, orange for a hint; the fix has a thin teal outline. A kind of reply is said by the red pen, and the six parts are a plain checklist, each with a small question mark that opens a one-line reminder of what the part is for.
- **The yellow bar** that says stop is solid marker yellow, so it stands out from the pale yellow of a turn.
- There is no dark mode: the slides are white, and so is the tool.

## Changing the content

Everything the tool says and shows about the two assignments is in `scenario.js`: the assignments, what to ask for instead of the answer, the six parts of the prompt, the agent's code, the prediction, the statement stems, and how long each screen takes. To teach a different task, edit it, then make the same changes on the slides and in the module's code, as [Changing the materials](../module/README.md#changing-the-materials) says.

To change a drawing, edit `make_art.py` in the deck's art folder (`module/part1-lecture/slides/art/`) and run it. It redraws the pictures and copies the ones the tool uses into `public/art/`.

## Files

| File | What it holds |
|---|---|
| `scenario.js` | All the content: the current assignment and the next assignment (each with its `handout`), what to ask for instead of the answer, the six parts of the prompt, each kind of reply and the red pen's note on it, the agent's code for both, the prediction, the statement stems, and the time of each screen (`pace`). The app reads it, and the check compares it with the slides and the code. |
| `lib/flow.ts` | The order of the screens |
| `lib/claude.ts` | Everything that talks to Claude: the model, what it is told, the two calls. Server only. |
| `lib/limits.ts` | The caps on calls to Claude, and the record of each call. Server only. |
| `lib/pricing.ts` | The list price of each current Claude model, which the control room uses to show tokens in dollars |
| `lib/store.ts` | Where the class's data is kept: Firestore, or memory. What is kept, document by document. Server only. |
| `lib/classroom.ts` | The current class, which steps are open, and who a request is from. Server only. |
| `lib/instructor.ts` | The dashboard's password and its cookie. Server only. |
| `lib/overview.ts` | The dashboard's counts and charts, worked out in the instructor's browser |
| `app/instructor/page.tsx`, `components/Instructor.tsx` | The dashboard |
| `app/api/class/route.ts`, `app/api/progress/route.ts` | Which steps are open, and the student's progress, for the students' pages |
| `app/api/instructor/` | The dashboard's routes: sign-in, its data, changes to the class, and the download |
| `firebase.json`, `firestore.rules` | The Firestore rules, which give browsers no access, and the database they apply to |
| `lib/parts.ts` | The keyword guess at the six parts, used without live AI and when a check does not arrive, and which illustration goes with which prompt |
| `lib/log.ts` | The student's log, and when a screen counts as finished |
| `lib/state.ts` | What is kept in the student's browser |
| `app/page.tsx`, `app/layout.tsx`, `app/globals.css` | The page, its shell and the styles |
| `public/art/` | The hand-drawn characters, copied from the slide deck's art folder by `module/part1-lecture/slides/art/make_art.py` |
| `app/api/reply/route.ts`, `app/api/check/route.ts` | The two routes the browser calls for a live reply and a live check |
| `components/Practice.tsx` | The frame: tabs, the current screen, the log, Back and Next |
| `components/Ask.tsx`, `Review.tsx`, `Own.tsx` | The screens of each activity |
| `components/ui.tsx` | Small shared pieces, among them the situation panel and the assignment handout |
| `components/pen.tsx` | The red pen on an AI reply in Ask: the loop, the underline, the ring, the bracket and the handwritten note, each drawn to fit what it marks |
| `.env.example` | A template for `.env.local`, which holds the API key and is never shared |
| `proxy.ts` | With sign-in on, sends anyone not signed in to Weblogin, before any page or call |
| `lib/session.ts` | Whether sign-in is on, and the signed cookie that says who is signed in. Server only. |
| `lib/saml.ts` | The SAML exchange with Weblogin. Server only. |
| `app/api/auth/` | Sign-in (`login`), where Weblogin sends students back (`acs`), sign-out (`logout`), and the app's SAML metadata (`metadata`) |
| `app/signed-out/page.tsx` | The page after Sign out |
| `scripts/dev-sso.mjs` | The stand-in for Weblogin, for `npm run dev:sso` |
| `docs/screenshots/` | The screenshots in this README and in `module/README.md`. `npm run screenshots` (`scripts/screenshots.mjs`) makes them again from a sample class of made-up students, with canned AI replies and nothing sent anywhere: run it after changing a screen. It uses the Chrome installed on the machine. |

## What has and has not been tested

- Every screen has been run in a browser in both modes: without a key (illustrations) and with canned replies standing in for Claude.
- **With a real key, on 3 December 2026:** seven typical student prompts were sent twice, and the Ask screens were run end to end in a browser. A direct ask got code in about 2.5 seconds, with the first words in under a second. The six-part example prompt got one guiding question. The check marked the right parts. That run led to four fixes: the label for tutoring replies, Markdown shown properly, code inside sentences hidden, and a stricter test for "What you have".
- **Not tested: a whole class at once.** One person's calls say nothing about rate limits under load.
- **The instructor dashboard, on 9 December 2026, with the data in memory:** sign-in (a wrong password refused after a second, a forged cookie refused, sign-out); a new session starting with only Start open; opening a step, which reached a student's open page in the browser within 8 seconds without a reload, and a request to lock it again refused; a locked tab greyed and refused; progress from 27 students, unknown fields dropped and oversized answers refused; each refresh returning only the students who changed; the calls-per-student cap, live replies off, and the token budget, each refusing calls; the tokens recorded on the student; the download holding every prompt and reply; a new session starting empty. The control room's tiles, headline numbers and charts were checked in a browser against sample answers.
- **The same checks against Firestore, on 9 December 2026** (project `carte-genai-module`, database `practice`), all passing; and, in an earlier test project, three more: a refresh read only the one student who changed; answers a student cleared were gone from the stored record; and five calls sent at once against a cap of 2 got exactly 2 answers. The test data was deleted afterwards. Not tested: a whole class at once, or hosting with a service account key.
- **UTORid sign-in, on 9 December 2026, against the stand-in only:** a full sign-in in a browser and with scripts; the same answer posted twice, from another browser, and altered, all refused; a forged or missing cookie refused on the page and on both calls to Claude; the limit reached by UTORid even with new browser ids; Sign out; Weblogin signing the response, the assertion or both, with and without encryption; and sign-in off, unchanged. **Not tested against the real Weblogin**, which needs the app registered first. The first sign-in there may need `SSO_ID_ATTRIBUTE` or the signing settings adjusted to what U of T sends.
