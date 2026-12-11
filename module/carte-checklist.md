# What CARTE asks for, and where it is

For the programme's organizers, and for anyone preparing a delivery. Each requirement from the module template, and where this repository meets it.

## Required

| Requirement | Where it is met |
|---|---|
| **Self-contained session materials** | The slide deck, [lecture.pptx](part1-lecture/slides/lecture.pptx), 40 slides with speaker notes. The [answer sheet](part1-lecture/answer-sheet.md), and the [runnable code](part1-lecture/code/README.md) the slides show. The [practice tool](../webapp/README.md) for the six tasks in the lecture, open source and run by whoever teaches. The [tutorial handout](part2-tutorial/handout.md). Nothing needs research participation, and nothing is on a locked platform: the tool runs without an API key, and without a key nothing leaves the student's browser. |
| **Facilitator notes** | The [facilitator script](part1-lecture/facilitator-script.md): every slide, with what to say, what to ask the room, what to listen for, where students get stuck and what to cut. The same text is in each slide's speaker notes. The [tutorial's facilitator notes](part2-tutorial/facilitator-notes.md), with a sample record. A checklist for before the session is in [Teaching the session](README.md#before-the-session). |
| **90-minute plan and 50-minute cut** | The [session plan](session-plan-90min.md): a lecture (0:00 to 0:45) and a tutorial (0:45 to 1:19), then the close, minute by minute. The 50-minute version keeps the lecture and the close and leaves out the tutorial, with four one-minute cuts to the lecture: [The 50-minute version](session-plan-90min.md#the-50-minute-version-in-outline). |
| **Survey buffer** | 4 minutes at the start and 5 at the end of both versions, 9 in all, on the clock in the session plan and the facilitator script. The survey is the programme's own: nothing in the deck or the tool asks or links to it. If the programme wants 7 minutes in all, take one from each and give them to the tutorial. |
| **Compliant AI tool setup and fallback** | Two tools, neither needing a new account. **The practice tool** is a custom web app: no login, or U of T's Weblogin with UTORid if whoever hosts it turns sign-in on. Live replies from Claude are optional and capped: each student may make 12 calls and use 15,000 tokens a session, at most about 6 US cents with the default model (Claude Sonnet 5.5) at its list price; a typical student uses less than half. A spend limit on the API key's workspace is the hard stop. Without a key, or when a call fails or a student reaches the cap, it shows illustrated replies and the activity carries on. **Microsoft Copilot Chat,** which U of T provides, signed in with students' U of T accounts, for the tutorial. The fallbacks, down to paper, are in [AI tools and the fallback](README.md#ai-tools-and-the-fallback). |

## Optional

### Target skills for the survey

[survey-skills.md](survey-skills.md) suggests three questions, one per habit, rated for how important students find each, with the reasons for importance over confidence. If the survey takes only two skills, it says which two to keep.

### Facilitator background

**Who can teach it:** a PhD student or postdoc in computer science who has been a TA or instructor for a first-year programming course, and is comfortable running discussion in a large lecture room. Experience with AI coding tools helps but is not needed, and no research background is. We will nominate facilitators to the programme by email.

What they need to know:

- **Python at first-year level, fluently.** Reading a short function and its tests; why changing a list inside a function changes it for the caller (the flaw in the lecture's first piece of code); why a function's checks run in order (the flaw in the second).
- **Unit tests,** enough to say what a test checks and what it does not.
- **The three habits,** from the session plan and the facilitator script, read once through with the deck open beside them.
- **PowerPoint,** or anything that opens a `.pptx` and shows speaker notes and build animations.
- **Microsoft Copilot Chat** with a U of T account, tried once on the tutorial's sample task.
- **The practice tool,** used from a student's side: open it, go through the six tasks. Running or hosting it is a separate job, for someone comfortable deploying a Next.js app ([Put it online for a class](../webapp/README.md#put-it-online-for-a-class)); the facilitator does not need to.
- **The host course's AI policy,** to answer "are we allowed to use this on our assignments?"

### Suggested courses

Students need to read a short Python function and its tests. The session fits best once they have written and tested functions of their own:

- **First year, second half of term:** CSC108 and CSC148 (St. George), CSC108H5 and CSC148H5 (Mississauga), CSCA08 and CSCA48 (Scarborough), or CSC110 and CSC111.
- **Second year:** CSC207 (St. George), CSC207H5 (Mississauga) or CSCB07 (Scarborough), where code review and testing are already on the syllabus and AI coding agents are most likely to be in use.

The first deliveries are planned for 1 and 9 March 2027.

### Privacy and research flags

**Kept out of this repository** (listed in `.gitignore`, so they stay on the author's machine): the design notes (`design/`), reference material (`reference/`), a working to-do list, and the script that builds the deck (`build_lecture.js`). Nothing in them is needed to teach: the deck is edited in PowerPoint.

**Research.** The lessons are derived from our group's ongoing research on how students prompt AI, review its code and disclose its use. No task, code or wording comes from that research, and the session collects nothing for it. If a host course's students are taking part in a related study, deliver the session after its data collection ends.

**What the practice tool keeps.** With the instructor dashboard on, it keeps what each student types, by UTORid if sign-in is on, until someone deletes it ([Privacy](../webapp/README.md#privacy)). This is for running the class, not for research. Delete each class's data after the session, and check with U of T before using the dashboard with sign-in on.
