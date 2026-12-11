# Teaching the session

**If an Agent Can Write Your Code, What Is Left for You to Learn?** Start here if you are delivering this session. For the layout of the whole repository, see [the repository overview](../README.md).

A 90-minute guest session for first- and second-year computing students. Students learn three habits for working with AI coding agents: **Ask** (a direct ask gets you the answer and teaches you nothing, so ask for something that builds what you know), **Review** (say what the code should do before you see it, then read it against that) and **Own** (say what the AI did, what you checked and changed, and one decision you made, as a way to see what you built on the AI's work and what is yours). The first half is a lecture with a practice tool; the second half is a tutorial in which pairs design something open-ended with AI and record each moment as it comes up. The lecture also runs alone as a 50-minute class.

On this page:

- [How it is taught](#how-it-is-taught)
- [What you and the students need](#what-you-and-the-students-need)
- [The materials, in the order to read them](#the-materials-in-the-order-to-read-them)
- [Before the session](#before-the-session)
- [How the pieces line up](#how-the-pieces-line-up): the clock, the slides and the tool, side by side
- [AI tools and the fallback](#ai-tools-and-the-fallback): what to do if the wifi, the tool or the AI fails
- [What CARTE asks for](carte-checklist.md): each requirement, and where it is met
- [Changing the materials](#changing-the-materials)

## How it is taught

It is a lecture in an active classroom. The slides carry the teaching; the room answers questions, votes by show of hands, talks in pairs and hears volunteers.

It starts from what students can already do. Students think critically every day: they look up a hint and not the whole solution, they turn a laptop on before they pay for it. With a coding agent it is easy to choose not to, so the session does not teach critical thinking as a skill students lack. It teaches three moments to notice when working with AI, and a question to ask yourself at each. The research behind this, and behind how each habit is taught, is in the session plan under [What the research says, and what the session does](session-plan-90min.md#what-the-research-says-and-what-the-session-does).

It uses two settings and keeps them apart. The opening is a job a few years from now, where an agent writes code faster and better than the new graduate does, and a manager asks what the graduate adds. The lecture then moves to this term, and everything students practise is set in their own coursework: an assignment, handing it in, a TA. The ending follows two students from their current assignment to their first job, and the closing question is the manager's again. For each habit, students turn to a laptop twice for a short required task in a practice tool: once before the lesson, on the current assignment, privately, to see how they work now; and once after it, on their next assignment, to use what they were taught on new work. The tool is supplementary: it holds those six tasks and nothing else.

<table>
<tr>
<td width="50%" valign="top"><img src="../webapp/docs/screenshots/student-ask-before.png" alt="A student's screen in the practice tool: the prompt they would usually send, and the AI's reply handing over the whole function"><br><sub>What students see: Ask, before the lesson. A direct ask gets the whole answer.</sub></td>
<td width="50%" valign="top"><img src="../webapp/docs/screenshots/dashboard.png" alt="The control room: how many students are here, and a tile for each step with its Open button beside how many students are on it, how many have finished, and its headline numbers"><br><sub>What you see, if you use the control room: who is where, and a button to open each step when the class reaches it.</sub></td>
</tr>
</table>

More of both, and how to set them up: [What students do](../webapp/README.md#what-students-do) and [Instructor dashboard](../webapp/README.md#instructor-dashboard).

## What you and the students need

| | Needs |
|---|---|
| Students | A laptop with a browser, one between two is fine, and something to write on. First-year Python: functions, lists, reading a short test. No new account and no install: for the tutorial, Microsoft Copilot Chat with their U of T account, and for the practice tool, nothing, or their UTORid if it is set up with sign-in. |
| Facilitator | A laptop on the projector, with PowerPoint or anything that opens a `.pptx`. Comfortable reading Python and explaining why changing a list inside a function changes it for the caller. Has used Copilot Chat once, on the tutorial's sample task. The full list is in [What CARTE asks for](carte-checklist.md#facilitator-background). |
| Host instructor | To permit AI use for this class, and to tell students to bring a laptop. |

## The materials, in the order to read them

| | File | What it is | Who uses it |
|---|---|---|---|
| 1 | [session-plan-90min.md](session-plan-90min.md) | The whole session: timing, both halves, the 50-minute version | Facilitator, first read |
| 2 | [part1-lecture/slides/lecture.pptx](part1-lecture/slides/lecture.pptx) | **The slide deck for the first half, and the ending.** 40 slides in large type, with hand-drawn characters (you, the agent, the manager and two students) carrying the story. Wherever students have to do something themselves, a yellow box with a round sign says what and for how long. Each slide's speaker notes say what to say, what to ask the room and what to listen for, and on some slides why it is taught that way. | Facilitator, during delivery |
| 3 | [part1-lecture/facilitator-script.md](part1-lecture/facilitator-script.md) | The same content as the speaker notes, as a readable script, plus where students get stuck and what to cut | Facilitator, to prepare |
| 4 | [part1-lecture/answer-sheet.md](part1-lecture/answer-sheet.md) | The answers for both pieces of work: the flaws, the fixes, the prediction key, strong and weak notes, and the sources, including the research on teaching critical thinking | Facilitator |
| 5 | [../webapp/](../webapp/README.md) | The practice tool for the six required tasks, two per habit. Its README says how to run it and put it online. | Students; whoever hosts it |
| 6 | [part1-lecture/code/](part1-lecture/code/README.md) | The code the slides and the tool show, runnable, with the check script | Facilitator, to verify |
| 7 | [part2-tutorial/handout.md](part2-tutorial/handout.md) | **The tutorial handout.** The open-ended task (a late policy for the gradebook), the record of one of each moment, and the reflection paragraph | Students, one each |
| 8 | [part2-tutorial/facilitator-notes.md](part2-tutorial/facilitator-notes.md) | The tutorial step by step: timing, what to ask while walking the room, where students get stuck, other scenarios, and a sample record | Facilitator |
| 9 | [survey-template.md](survey-template.md) | Our three suggested questions for the programme's survey | The programme |
| 10 | [carte-checklist.md](carte-checklist.md) | What CARTE asks for and where each is met; facilitator background; suggested courses; privacy and research flags | The programme; whoever prepares a delivery |

## Before the session

- [ ] Read the session plan, then go through the deck with the facilitator script beside it.
- [ ] Get the practice tool running at an address students can reach: [Put it online for a class](../webapp/README.md#put-it-online-for-a-class). Decide whether Ask gets live replies from Claude, which needs an API key, whether students sign in with their UTORid, and whether you steer the class from the [instructor dashboard](../webapp/README.md#instructor-dashboard).
- [ ] With the control room: open `/instructor` before the session and press **New session**. During the session, open each step as the class reaches it: the slide that sends students to the tool is the moment to open its step. A step stays open once opened, so slower students can finish it.
- [ ] Type the tool's address on slide 11, in place of "Your facilitator will show the address of the practice tool."
- [ ] Open that address on a laptop other than your own and go through the start page and the first Ask step.
- [ ] With live replies: check the key's spend limit and rate limit against the size of the class ([Limits and cost](../webapp/README.md#limits-and-cost)).
- [ ] Ask the host instructor to permit AI use for this class, to tell students to bring a laptop, and to have them sign in to Microsoft Copilot Chat with their U of T account beforehand.
- [ ] Print the tutorial handout, one per student, and try its sample task yourself with Copilot Chat.
- [ ] Get the programme's survey link, for the start and the end.
- [ ] Have the answer sheet at hand, and know the paper fallback below in case the wifi or the tool fails.

## How the pieces line up

The 90-minute session. Slide numbers are the deck's. In the tool, each activity has two steps, shown as "Step 1 of 2" at the foot of the screen.

| Clock | Segment | Slides | In the room | Practice tool | Goes in the student's log |
|---|---|---|---|---|---|
| 0:00 | Programme survey | | The programme's link | | |
| 0:04 | Hook | 1–8 | The job story; write and share an answer; the three moves; you already do all three, and why it is easy not to with an agent; where they become habits (the timeline, back from the job to now); back to this term; the two assignments, current and next | | |
| 0:11 | Ask | 9–18 | What came back, privately; what to ask for instead of the answer; the six-part prompt; the next assignment; comparing the two replies | Ask, 2 steps: the current assignment, then the next assignment | The prompt I sent |
| 0:24 | Review | 19–26 | The agent's code shown at once, handed in or not, privately; the facilitator runs it; expect, compare, spot, act; then the next assignment, predicting before the code is shown; what students found | Review, 2 steps: the current assignment, then the next assignment | What I expected, and what I found |
| 0:36 | Own | 27–33 | The usual note, privately; two students, one sentence; using AI, or building on it; the three lines and what they do for the student; a volunteer reads | Own, 2 steps: the current assignment, then the next assignment, copy the log and press Finish | My three lines |
| 0:44 | Bridge | 34 | The three moves, each with its moment, from now on | | |
| 0:45 | Tutorial | Handout | In pairs: design a late policy, build it with Copilot Chat, record at least one of each moment; then a one-paragraph reflection, and two read out | | |
| 1:19 | Close | 35–40 | The two students from Own, drawn as figures and followed along a timeline from this week to their first job, with the room guessing each next stop; back to the job: answer the opening question again; "When …, I will …" | | |
| 1:25 | Programme survey | | The programme's link | | |

## AI tools and the fallback

- **Two AI tools, both without a new account.** The practice tool, below, for the six tasks in the lecture; and Microsoft Copilot Chat, which U of T provides, signed in with students' U of T accounts, for the tutorial.
- **The practice tool needs no AI account.** It has no login unless whoever hosts it switches on UTORid sign-in through U of T's Weblogin; students then sign in once with their UTORid. How to set that up is in [Sign-in with UTORid](../webapp/README.md#sign-in-with-utorid). The tool is a Next.js app that someone has to run or host, and it works in one of two ways:
  - **Without an API key.** Nothing leaves the browser, and the AI replies in Ask are illustrations chosen by keywords in the student's prompt.
  - **With an Anthropic API key** set on the server. Each student's two Ask prompts go to Claude (Sonnet 5.5) for a real reply and a check of the six parts. Calls are capped per student and for the class, and the tool falls back to the illustrations if a call fails. Setup, hosting, cost and privacy are in [the practice tool's README](../webapp/README.md).
- **Review and Own never use a live model.** The agent's work is fixed text so that every student reviews the same code.
- **If the live AI fails or runs out:** the tool says so and shows the illustration. The activity carries on.
- **If the site is down:** there is no offline copy of the tool.
- **If Copilot Chat is not available in the tutorial:** pairs share with a pair that has it, or work without AI and record where they would have used it, what they would have asked, and what they decided the code should do. The record works either way.
- **If the wifi or the tool fails:** the lecture still runs from the slides, which show both pieces of work, the `quiz_average` code and what `letter_grade` should give. Students write their prompts, prediction and three lines on paper; show the `letter_grade` code from the answer sheet once they have predicted.

## Changing the materials

The deck, the practice tool, the code and the documents are separate files that repeat the same assignments, code and timings. Change the file named here, make the same change in the others listed, then run the check: it tells you anything you missed.

| To change | Edit | Then also change |
|---|---|---|
| The current or the next assignment, what to ask for instead of the answer, the six parts of the prompt, the agent's code, the prediction, the three stems | [../webapp/scenario.js](../webapp/scenario.js), which is what the tool shows | The same text on the slides in `lecture.pptx`. If the code changed, the files in [part1-lecture/code/](part1-lecture/code/README.md) and the answer sheet. |
| What a slide shows, or what to say on it | `part1-lecture/slides/lecture.pptx`, in PowerPoint. What to say, and on some slides why it is taught that way, is in each slide's speaker notes. | The same words in `facilitator-script.md`. If you add, remove or move a slide, or change its minutes, `outline.json` (below). |
| The answers | [part1-lecture/answer-sheet.md](part1-lecture/answer-sheet.md) | |
| Timings, the shape of the session, the 50-minute version | [session-plan-90min.md](session-plan-90min.md) | The table above, and `outline.json` if a slide's clock or minutes change |
| A drawing | `part1-lecture/slides/art/make_art.py`, then run it (needs Python with Pillow). It redraws the PNG files beside it and copies the ones the tool uses into `../webapp/public/art/`. | The picture on the slide: replace it in PowerPoint. |
| The tutorial's task, record or reflection | [part2-tutorial/handout.md](part2-tutorial/handout.md) | [part2-tutorial/facilitator-notes.md](part2-tutorial/facilitator-notes.md), and the timing in the session plan |
| The survey | Nothing here: the programme runs it. We only suggest three questions, in [survey-template.md](survey-template.md). | |

`part1-lecture/slides/outline.json` lists the slides in order, one entry each: its title and section, whether it is an Activity or Discuss slide, whether it has the yellow box, its clock and minutes, which steps of the tool it sends students to and which assignment it is on, and how many clicks it builds in. The check reads the deck through it, so keep it in step with the deck.

To check that the deck, the tool, the code and these documents still agree (needs Python 3 with `pytest`, and Node):

```bash
python3 module/part1-lecture/code/check_materials.py
```

It ends with "Everything agrees." or lists what is out of step.
