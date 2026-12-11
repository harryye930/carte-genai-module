# Part 2, the tutorial: facilitator notes

The second half of the 90-minute session, about 35 minutes, followed by the ending slides and the survey. The 50-minute version leaves it out. Students need [the handout](handout.md), one per student.

## What it is for

In the lecture, each habit was named, shown and practised on a task the facilitator set, one at a time. The tutorial takes that support away. Pairs design something open-ended and build it with AI, and nobody tells them which moment they are at: they have to notice it themselves. That is the hard part the lecture cannot practise, because noticing the occasion is where thinking most often fails.

The record makes noticing visible: at least one Ask, one Review and one Own, each written down when it happens. The reflection paragraph at the end turns Own on the whole session: which part of the work is theirs, and where they chose to think.

Nothing is collected for research. Students keep the handout. A host instructor may ask for it as participation, but nothing in the session depends on that.

## The sample scenario

A late policy for the gradebook from the lecture. What is fixed: `late_score(score, hours_late)`, and a few tests. What is open: the policy itself. The design is the student's before the AI is opened, so the Review moment comes with something to read the code against: the policy they wrote.

It works because an AI that writes the code has to make choices the policy may not settle, such as whether a part of a day counts as a day, and it makes them silently. The pair who wrote "10 points off for each day or part of a day" and decided that 2 hours late should lose 10 has a check the AI's code can fail.

Any open-ended task with the same shape works: a design decision that is the students' own, a function small enough for first-year Python, and room for the AI to choose something the students did not. Two that host instructors have in mind more often than late policies:

- **A TA office-hours queue.** Who goes next: first come, first served, or someone waiting for a second question goes behind someone with a first?
- **A study planner.** Split the hours a student has across assignments before their due dates: earliest due first, or the most work first?

**Change the task to fit the class.** The late policy suits a first-year programming course. For another course, pick a task from that course's own material with the same shape, and adjust the handout's task section to match. For example:

- **Intro to machine learning:** design and build a simple classifier or a train-and-test split for a small dataset. Open: which features, how to split, what counts as good enough.
- **Intro to web programming:** design and build a small page or form, such as a course sign-up form. Open: what to ask for, what to check before submitting, what the user sees when something is wrong.
- **Data structures, or software design:** design a small class with its methods and tests, such as a waitlist for a full course section. Open: the rules for who gets the next seat.

Whatever the task, keep three things: the design decision is the students' and is written down before the AI is opened; the work is small enough for the time; and the record and the reflection stay the same.

## Before the session

- [ ] Print the handout, one per student, or put it where students can open it.
- [ ] Ask the host instructor to have students sign in to Microsoft Copilot Chat with their U of T account before the session. Sign-in on the day takes minutes the tutorial does not have.
- [ ] Try the sample task yourself with Copilot Chat, so you know what it tends to write.
- [ ] Have the handout on the projector when the tutorial starts, at "The task".

## Timing

Rough times: pairs will run at different speeds, and that is fine. Keep the reflection and the survey whole; shorten the build if you need to.

| About | What happens | What you do |
|---|---|---|
| 3 min | Brief | Pairs. Handout out. Read "The task" aloud, then the line that matters most: write your policy before you open the AI. Say that the record needs one of each moment, and that nobody will say when. |
| 5 min | Design | Pairs write their policy in two or three sentences. No AI yet. Walk the room: if a policy is one word ("strict"), ask what a submission 2 hours late gets. |
| 20 min | Build with AI, and record | Pairs use the AI to build `late_score` and its tests, and fill in the record as moments come up. Walk the room. Two reminders to the whole room along the way, below. |
| 5 min | Reflection | Everyone, alone, writes the paragraph. Quiet. Walk the room only to answer questions. |
| 2 min | Two read out | Two volunteers read their paragraph. Listen for a choice the AI made that they had not, or a part they could not explain. |
| | The ending | Slides 35 to 40, then the survey. See the facilitator script. |

**About a third of the way in:** "Look at your record. Which moments have you written down? If Ask is empty, the next time you open the AI is your Ask: before you send, decide what you want back."

**About two-thirds of the way in:** "If the AI has given you code and your Review row is empty, pick one case from your policy and write down what it should give, before you read the code. Then run it."

## Walking the room

Ask questions; do not give instructions. The questions are the three from the lecture, said about their work:

| What you see | What to ask |
|---|---|
| A pair pasting the whole task into the AI and taking the code | "What did you want back from it?" Then: "Which part of your policy did it decide for you?" |
| Code on the screen and no Review row | "What should this give for a submission 2 hours late? Decide, then run it." |
| Tests that all pass | "Which of these tests would fail if the code got your policy wrong?" |
| A pair who wrote everything themselves and never opened the AI | That is a choice, and a fine one. Ask them to record the moments anyway: where they would have asked, and what they checked. |
| An Own row that says "AI helped" | "Which AI did what? What did you ask it?" |

## Where students get stuck

| Where | What to do |
|---|---|
| Cannot sign in to Copilot Chat | Pair them with someone who can. Do not spend tutorial time on sign-in. |
| The policy keeps growing | Two or three sentences is the limit. A smaller policy that is fully theirs is better than a large one the AI finishes. |
| "We did not need Review: the tests pass" | Point at their policy. "Pick the case you think is most likely to be wrong, and decide what it should give." |
| The reflection is a summary of what they built | Read them the first question on the handout: which part could you explain without the AI? |
| A pair finishes early | Ask them to change one rule of their policy and see whether their tests notice. |

## If you are behind

- Cut the read-outs to one, or none.
- Shorten the build, not the reflection. A record with one of each and a paragraph is the point; a finished function is not.
- Never cut the survey.

## A sample record, for you

One pair's work on the sample task, to show what a strong record looks like. It is for you, not to show students before they write their own.

**Their policy:** "Up to 1 hour late is on time. After that, 10 points off for each day or part of a day, for up to 5 days. After 5 days, the work gets 0. The score never goes below 0."

**What the AI wrote,** asked to write `late_score` from that policy:

```python
def late_score(score, hours_late):
    if hours_late <= 1:
        return score
    days = hours_late // 24
    if days > 5:
        return 0
    return max(0, score - 10 * days)
```

Its tests, 0 hours, 48 hours, 200 hours, and a score of 5 at 72 hours, all pass. But `hours_late // 24` counts only whole days, so 2 hours late loses nothing and 121 hours late still gets 30. "Part of a day" needs `math.ceil(hours_late / 24)`.

**Their record**

| Moment | What they wrote |
|---|---|
| Ask | We asked: "We are first-years. Here is our late policy. Before writing any code, ask us one question at a time about anything the policy does not settle." It asked whether exactly 24 hours late is one day or two. We said one. |
| Review | Before reading the code, we decided 80 submitted 2 hours late should give 70. It gave 80: `// 24` throws away the part of a day. We fixed it ourselves with `math.ceil` and added a test for 2 hours and for 121 hours. |
| Own: what the AI did | Copilot Chat asked us questions about our policy, then wrote `late_score` and four tests from it. |
| Own: what we changed or checked | We checked 2 hours late against our policy before reading the code, found it got no penalty, and changed how days are counted. |
| Own: one decision | We kept the 1-hour grace period although the AI suggested dropping it, because a submission system that is slow at the deadline should not cost a student 10 points. |

**One student's reflection:** "The policy was ours, and I could explain every rule of it without the AI. The code I could not have explained until we found the 2-hour case: I read `// 24` and it looked right. The AI made that choice for us, part of a day or whole days, and we only noticed because we had written down what 2 hours should give before we ran it. The moment I nearly let go by was Review, because the tests passed. Next time the tests pass, I will pick the case I think is most likely to be wrong and decide what it should give first."
