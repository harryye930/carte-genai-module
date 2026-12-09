# Session plan, 90 minutes: If an Agent Can Write Your Code, What Is Left for You to Learn?

Draft 3, 7 December 2026.

> **Status.** The first half is a slide deck with speaker notes (`part1-lecture/slides/lecture.pptx`) and a matching script (`part1-lecture/facilitator-script.md`). Students do six short required tasks in the practice tool in `../webapp/`, two for each habit; everything else happens in the room. The tasks and code are original; the three studies supply the ideas and the evidence. This file is the overview. The game's wording and numbers in the second half are still placeholders.

## The session in one paragraph

Students picture their first developer job, where an agent writes the code faster and better than they can, and try to say what they add. The lecture then leaves the job and comes back to this term. The rest of the first half teaches three moves that answer the question, practised on an assignment of the kind students do every week, one for each moment in AI-assisted coursework: when you ask for help, when the code comes back, and when you hand it in. For each move students first try it their usual way on the current assignment, privately, and see what that produced; the move is named; then they use it on their next assignment. In the second half, groups steer a student character through four years of university. Each year puts one of the moves under pressure, and the last year is the job from the opening.

## Two settings, kept apart

| Setting | Where it is used | What it is for |
|---|---|---|
| The job: a ticket, an agent, a manager | The opening (slides 2 to 5), the last row of the two-students timeline and the closing question (slide 39), Year 4 of the game | The reality check. The agent already codes faster and better than a new graduate, so what does the graduate add? |
| This term: an assignment, handing it in, a TA | Slide 6 onwards, the practice tool, Years 1 to 3 of the game | Everything students practise. It is the work they will do again next week. |

Slide 6, "Back to this term", is where the lecture changes over. Slide 5 leads into it: the timeline from the ending, bare, with the job from the story at its far end and "You are here" at this week. Nobody learns these three on their first day at work; you build them on the way, every time you use AI on your coursework. Nothing students practise mentions tickets or merging.

## The three moves

| Moment | Question to ask yourself | The move | Practice |
|---|---|---|---|
| When you ask AI for help | Do I want the answer, or to understand it? | Expect that a direct ask gets the answer, and ask for something else: say where you are stuck, ask for help that builds what you know, tell the AI who it is, who you are, and what it must not give you | Ask |
| When AI's code comes back | What should this code do? | Before you see the code, say what a correct version should do; then read the code against it and decide what to do with it | Review |
| When you hand it in | What part of this is mine? | Three lines: what I used AI for, what I changed or checked, one decision I made | Own |

Slide 4 of the deck gives what the job still needs a person for, with these three questions, as the answer to the manager; the section slides for Ask, Review and Own give the moments. This table is the reference for the whole session.

## Timing at a glance

| First 45: guided, whole class | min | Second 45: the game, groups of 3 or 4 | min |
|---|---|---|---|
| Programme survey | 4 | Brief; form groups | 3 |
| Hook: the job, then back to this term | 6 | Year 1 (Ask) | 8 |
| Ask | 13 | Year 2 (Review) | 9 |
| Review | 13 | Year 3 (Own) | 6 |
| Own | 8 | Year 4 (the job) and endings | 5 |
| Bridge | 1 | Debrief, the hook question again, one commitment | 9 |
| | | Programme survey | 5 |

Survey time is 9 minutes in total (the programme asks for 7 to 10). The survey is run and collected by the programme, separately from everything in this module.

---

## First half: the lecture (0:00 to 0:45)

The slide deck is the lecture: `part1-lecture/slides/lecture.pptx`, 39 slides with speaker notes. Slides 1 to 33 are the first half; slides 34 to 39 are the ending, used in the close. The slides are white with large type, each showing only what the instructor is talking about at that moment. Hand-drawn characters carry the story: you, the agent, the manager (who asks the opening and closing question in a speech bubble), and Students A and B. Slides students must read closely (the assignment, the code, the prompt) are text only. `part1-lecture/facilitator-script.md` is the same content as a readable script. Whenever students have to do something themselves, the slide says what in a yellow box with a round sign: a laptop for **Activity**, a required task in the practice tool, and a page and pencil for **Discuss** on paper and with a neighbour. The box's first line gives the time. A slide where the instructor only asks the room has the word **Discuss** above its title. Slides with neither are the lecture.

The practice tool (`../webapp/`) is supplementary. It holds the six required tasks and nothing else. Questions, discussion, shows of hands, the facilitator running the code, and the opening and closing reflections all happen in the room.

Every habit runs the same four beats: **try** it your usual way on the current assignment, **see** what that produced, hear the move **named**, then **use** it on the next assignment. The first task is private: students meet the problem on their own screen, and nobody is asked what they typed, chose or wrote, so they show their real habit rather than the one that looks good in front of the room. The second task is on new work, so the move is practised the way it will have to be used, on the next piece of work with nobody setting the pace.

| Clock | Section | In the room | Activity (practice tool) |
|---|---|---|---|
| 0:00 | Programme survey | The programme's own link. Not part of these materials. | |
| 0:04 | Hook | The job story: the agent is faster and better. Students write and share an answer to the manager's question, "What do you do that the agent does not?" The three things the job still needs a person for, and where you learn them: on the way, every time you use AI on coursework (the ending's timeline, bare, with "You are here" at this week). Then back to this term: from here on, students are students with an assignment to do. One slide introduces the two assignments and their order for each habit: the current assignment (blue) before the lesson, the lesson, the next assignment (green) after it. | Nothing |
| 0:10 | Ask | Students ask the AI for help with the current assignment, their usual way, and see privately what came back: ask for the answer, get the answer, learn nothing. "You knew what you would get. So ask for help that teaches you, not for the answer." What to ask for, by where you are stuck. One whole prompt in six parts, for the current assignment. The next assignment, `letter_grade`, is introduced. Students compare, for themselves, the reply their new prompt got with the one before the lesson; volunteers say what the new one asked them. | Ask, two steps: send the usual prompt for the current assignment and read the reply, with a function it hands over shown in full in red; for the next assignment, read where you are stuck and your code so far, write a six-part prompt that includes them, send it, and compare the reply with the one before the lesson. |
| 0:23 | Review | The agent's `quiz_average` code is shown straight away, as coding tools show it; each student privately hands it in or clicks a line. The facilitator runs it: Maya's record loses a quiz. What went wrong, and why reading it did not help. "All three came from the agent." Expect, compare, spot, act, on `quiz_average`. Then the same on the next assignment, in the right order. What students found. | Review, two steps: read the agent's `quiz_average` and hand it in or click a line; for `letter_grade`, predict with a hint and one more try, then see the code for the first time, click the line, see the fix and decide. |
| 0:36 | Own | Students write the note they would usually write for the current assignment. Two students, one sentence, which says nothing about what either did with what the AI gave them. Using AI, or building on it: A handed in what came back; B said what it should do, checked it, fixed it and added a test, and that is what makes the work B's and where B learned. The three lines, as a way to look at what you built on the AI's work. What they do for the student: show what they skipped, what is theirs, a decision they can explain later, practice for the job. A volunteer reads theirs, for the next assignment. | Own, two steps: write the usual note for the current assignment; write three lines for the next assignment from the log, and copy the log. |
| 0:44 | Bridge | The three moves, from now on. | Nothing |

Slides labelled Activity take 17 of the 41 teaching minutes, including the talk around each activity.

**Ask.** The point is a contrast. Ask directly and you get the answer, and learn nothing. Students can expect that before they send the prompt, so they ask for something else, something that builds what they know. Before the lesson they are not told where they are stuck: they see their own default first, and if the AI hands them code they see the whole function, marked in red. After the lesson the next assignment is a scenario nobody has tried yet, so the tool says where they are stuck and shows their code so far, and they write the prompt for it, copying in the assignment and the code themselves. What to ask for follows the prompting study's framework. A prompt that gets a tutor has six parts: where you are stuck, what you have, who the AI should be, who you are, the help you want, and what it must not give you. Students mostly supply the first two already; the role, their level and the guardrail are almost always missing. The help should fit where they are stuck. The worked example on the slide is one student's, who cannot plan the steps and asks for guiding questions.

**Own is about critical engagement with AI, not about the reader.** The goal is that students use AI as a tool and build on what it gives them: say what it should do, check it, change it, decide what to keep. That is where the learning is, and what makes the work theirs; the attribution study found that students count reworked AI output as more the student's own and as more learning. A note that says only "I used AI" says nothing about any of it. The three lines are a way for the student to look at what they built on the AI's work, and to explain it later. The slides give four gains: they show what you skipped, what is yours, a decision you can explain later, and they are practice for code review and interviews. The note is framed as a way to look at your own work, not as a confession.

**Review shows the code at two moments, on purpose.** Before the lesson, students see the agent's `quiz_average` straight away, the way coding tools usually show it, and decide whether to hand it in. Nothing in the code looks wrong, so most do; the facilitator then runs it. After the lesson, on the next assignment, Review follows checkpoint-before-reveal: the agent finishes, its code stays hidden, the student says what a correct version should do, gets a hint and one more try, and only then sees the code. An expectation formed before the code is seen cannot be shaped by it, and it gives the student the one thing on the screen that did not come from the agent. The expectation stays visible while they read the code, and the task ends with a decision: keep, fix, ask again or throw away.

**The tasks.** Two pieces of coursework, both allowing AI.

- **The current assignment**, for every task before a lesson: write `quiz_average` for a gradebook that drops each student's lowest quiz. The agent's eight-line function removes the lowest score from the list it was given. The average is right, so all four of its tests pass, and the student's record loses a quiz every time the function runs.
- **The next assignment**, for every task after a lesson: write `letter_grade`, where 80 or more is an A. The agent's function returns F first and then checks the other cut-offs from the bottom up, so every grade from 50 up gets a D. Its four tests ask only whether a grade is F, so all pass. Students who choose a check that names the letter, 85.0 should give an A, before reading the code can find line 5.

If the session breaks, break at 0:45.

---

## Second half: the game (0:45 to 1:30)

Each group steers one character from first year to the job. The full design is not in this repository yet. What the facilitator needs to know:

- **Every year has one decision and one skill moment.** The decision is a trade-off with no free option. The skill moment is the group doing one of the three moves for real.
- **The shortcut pays now and costs later.** A group that skips the move meets it again later at a higher price. No single choice ends the game.
- **Chapter gates.** Each year ends on a waiting screen. The facilitator shows a word on the projector to open the next year, after a one-minute debrief. Groups that finish early get a question to argue about while they wait.

| Clock | min | Year | The situation | Skill moment | Gate debrief (1 min, inside the time) |
|---|---|---|---|---|---|
| 0:45 | 3 | | Brief: one device per group, how gates work | | |
| 0:48 | 8 | 1 | Assignment due at midnight, stuck; a paper midterm follows | Ask: write the tutoring prompt | "Who took the answer? What did the midterm cost you?" |
| 0:56 | 9 | 2 | Group project; a teammate's agent-written change, tests green, demo tomorrow | Review: predict, then find it | "Who merged it? What should it have done?" |
| 1:05 | 6 | 3 | A TA asks about your part of the project | Own: write the statement, swap with the next group | "Could the other group tell what you checked?" |
| 1:11 | 5 | 4 | The job. The manager asks the opening question | None; the ending reads off the four years | Groups read their ending |

### 1:16 Debrief and close (9 min)

| min | What happens |
|---|---|
| 2 | Hands: whose character ended where? One group says the decision they would change. Point out a group that fell behind and recovered. |
| 3 | The two students, slides 34 to 38: hand-drawn figures on a timeline that gains one stop per slide. This week they get the same mark and A finishes first. Then the midterm on paper, the second-year project, the internship interview. Before each click the room guesses what happens next. Both used AI every week; what differed is what they asked it for. |
| 2 | Slide 39: the opening question again. Each student rereads the answer they wrote at 0:05 and writes a new one underneath, on paper. |
| 2 | Each student writes one line for their next assignment: "When …, I will …". Two volunteers read theirs. Remind students to keep their log and their prompt. |

### 1:25 Programme survey (5 min)

The programme's survey again, shown by the facilitator. Protect this time; cut from the debrief instead.

---

## If the room is behind

- First half: skip the first Own task (the usual note) and open Own on the two students (saves a minute). On "Run it", run only the first three lines of the session (saves a minute). Do not cut a task that comes after a lesson.
- Game: open the next gate on the clock, not when every group is done. A group that has not finished a year carries on from its current state.
- Game: skip the swap in Year 3 (saves 2).

## If a group is ahead

The waiting screen at each gate carries a question to argue about, for example: "Was there a choice this year where using the agent was the right call?"

## The 50-minute version, in outline

The 50-minute lecture is the first half plus the ending, with the game left out. The ending needs about 5 minutes, so the first half has to give up 4:

| Clock | What | Change from the 90-minute first half |
|---|---|---|
| 0:00 | Programme survey | None |
| 0:04 | Hook, Ask, Review, Own | Four cuts of a minute each: on the opening question, students write and two read out, with no pair talk; on "Run it", run only the first three lines; make the point of "All three came from the agent" in one sentence on the slide before it and skip it; skip the first Own task and open Own on the two students. Own ends at 0:40. |
| 0:40 | Bridge, slide 33 | One minute, as in the 90-minute session, with no hand-over to a game. |
| 0:41 | The two students, slides 34 to 38 | Three minutes. Take one guess per stop, not two. |
| 0:44 | Closing question, slide 39 | One minute: answer it again and write the "When …, I will …" line. No volunteers. |
| 0:45 | Programme survey | None |

There is no slack, and none of this has been timed with students. If the room is behind, show the first and last of the two-students slides and tell the middle of the story from the timeline. The game becomes a tutorial activity or something students play on their own, without gates. Full notes to follow.

## Suggested skills for the programme's survey

The survey is the programme's. We only suggest the two skills; the reasoning and an alternative are in `survey-skills.md`.

1. Writing a prompt that gets an AI tool to tutor me through a problem instead of giving me the answer.
2. Judging whether code written by an AI agent does what it should before I accept it.

## Why it is organized this way

For the facilitator, not the students.

- **Try before the explanation.** A short attempt first leads to better understanding and transfer than explanation first, provided the explanation then builds on what students just did.
- **The first try is private.** Asked in front of the room, students give the answer that looks good. On their own screen, they show the habit they really have, and see its result for themselves.
- **Practise on new work.** The task after each lesson is on the next assignment, not a redo of the current assignment. Redoing the current assignment would be recall: by then everyone knows the answer. New work is where the habit has to be used, and it is where students will meet it next.
- **Students already have a way of doing all three.** Showing them their own default is more convincing than describing it.
- **Write, not only select.** In the prompting study, students who wrote their own prompt kept more of the gain six weeks later than those who selected or read.
- **Support comes off between the halves.** The first half is understanding and applying with the facilitator holding the structure. The game is judging when to use the moves, with nobody prompting.
- **A scare needs a way out.** The hook is followed at once by what students can do about it.
- **End on the long view.** One assignment shows students the habits; it cannot show why they are worth an extra half hour a week. The ending follows the two students from Own over four years. It starts by admitting that this week the shortcut wins, because students know that already and will not trust an ending that pretends otherwise.
- **One setting at a time.** The job makes the stakes real; coursework is where students can act. Mixing them (a ticket handed in to a TA) made students hold two stories at once, so the job is the frame and the practice is all coursework.

## Still open

1. The code change for Year 2 of the game. The first half uses original quiz-average and letter-grade tasks.
2. The tool is a Next.js app and can give live replies from Claude in Ask (see `../webapp/README.md`). It has been run with a real key by one person; it still needs a place to host it (Vercel is the simplest) and a check of the key's rate limit against the size of the class. Without a key the tool shows illustrated replies.
3. Two evidence lines cite work that is not yet published. See "Before this is shared" in `part1-lecture/facilitator-script.md`. No task content or code comes from the studies.
4. Whether the host courses' students already did the CSC108 prompting lab.
5. A pilot with students, and building the game, before 10 December.
6. The practice tool's address, to type on slide 10 in place of "Your facilitator will show the address of the practice tool."
