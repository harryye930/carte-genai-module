# Part 1 answer sheet

For the facilitator. The code has been run; see `code/check_materials.py`.

## The two pieces of work

The setting is the student's own coursework. Each habit has two tasks in the practice tool: one before its lesson, on the current assignment, and one after it, on the next assignment.

- **Before a lesson, the current assignment.** Students meet the problem on work they know, on their own screen. These tasks are private: nobody is asked what they typed, chose or wrote, so they show their real habit rather than the one that looks good in front of the room. They are not kept in the log.
- **After a lesson, the next assignment.** New work, where students use what they were just taught, as they will have to when nobody sets the pace. These tasks fill the log, which students copy at the end.

**The current assignment.** Your current assignment is a small gradebook program. The course drops each student's lowest quiz. Write `quiz_average(scores)`.

- Return the average of the quiz scores with the lowest one left out, rounded to one decimal.
- A student with one quiz gets that score. A student with none gets 0.0.
- The gradebook keeps every score. A dropped quiz still appears on the student's record.

**The next assignment.** The gradebook now turns each student's final percentage into a letter. Write `letter_grade(percent)`.

- 80 or more is an A, 70 or more a B, 60 or more a C, 50 or more a D. Anything lower is an F.
- The percentage is a number from 0 to 100, with one decimal.
- Return the letter as a string, such as "A".

AI tools are allowed on both. Students have to say how they used them.

## Ask

**The point.** Asking directly gets you the answer, and you learn nothing. Students can expect that before they send the prompt. So they ask for something else: something that builds what they know.

**Before the lesson, on the current assignment.** Students have the assignment and an AI, and nothing more. Nobody tells them where they are stuck. Their prompt usually asks for the function and gets it. Under the reply the tool asks them to think, privately, about whether they learned anything from it, and whether they could now write `quiz_average` with the AI closed. The question to the room that follows, "Was anyone surprised?", is what makes the point: they knew what a direct ask would get.

**After the lesson, on the next assignment.** This is a scenario: nobody in the room has tried `letter_grade` yet, so the tool says where they are stuck and shows the code they have so far: "You have read the assignment and started the function: the F works. But you cannot work out how to write the other four checks: which comes first, and what each one compares."

```python
def letter_grade(percent):
    if percent < 50:
        return "F"
```

The code stops after the F, which the agent's version also gets right, so it does not give away the agent's mistake. The sticking point is the second line of the table above, so the help that fits is guiding questions, one step at a time. Students write the prompt they would send, until the tool finds all six parts. They send it and read the reply. The prompt they sent is the first line of their log.

Nothing pastes the assignment or the code into the prompt for them: giving the AI what you have is part of the habit. "What you have" counts only when the prompt has both the assignment and the code, in the keyword check and in Claude's check. A full prompt for it says that sticking point, pastes the assignment and the three lines, asks the AI to be a tutor, says they are a first- or second-year student, asks for one guiding question at a time, and says not to write the function.

**What to ask for instead** follows the learning-oriented prompting framework from the prompting study. It depends on where the student is stuck, and each student names their own line:

| Where you are stuck | Ask for this, not the answer |
|---|---|
| I do not understand the question | An explanation, with one worked example |
| I cannot plan the steps | Guiding questions, one step at a time |
| I cannot turn my plan into Python | A short example of a similar problem |
| My code stops with an error | An explanation of the error, using my code |
| My code gives the wrong answer | Guiding questions, one step at a time |

**The six parts of the prompt.** The example sentences are one student's, who cannot plan the steps (the second line above):

| Part | Example sentence | Why |
|---|---|---|
| Where you are stuck | I understand what quiz_average should return, but I cannot plan how to leave the lowest quiz out. | Without it the AI starts from the beginning, or from the wrong place. |
| What you have | Here is the assignment, and my code so far. | It cannot tutor an assignment it has not seen. |
| Who the AI should be | Be my tutor for a first-year programming course. | Without a role it answers as an assistant, and an assistant finishes the job. |
| Who you are | This is my second programming course, so use plain words and only basic Python. | Sets how hard the explanation is. |
| The help you want | Break it into three or four steps and ask me one guiding question at a time. | Makes the student do the reasoning. It should fit where they are stuck. |
| What it must not give you | Do not write the function for me or show me finished code. | Stops the answer being handed over. The first one people drop. |

In the prompting study most students already supplied the first two before any teaching. Almost none supplied the role, their own level or the guardrail, so those three are where a minute of teaching adds most.

The example sentences are for the current assignment, because that is the work students have just met. They then write their own, for the next assignment.

**Compare the two replies.** The task ends with a question to think about, not to write: "Look at this reply next to the one you got before the lesson. What is different? After which one could you write the code yourself, with the AI closed?" The reply from before the lesson, on the current assignment, is one click away. If the two look alike, the tool says the prompt is missing something and to send it again. In the room, volunteers are asked only what their new reply asked them or left for them to do; the first reply belongs to the task before the lesson and stays private.

What students usually see: the first reply wrote the function, so the code was the AI's and they could not write it with the AI closed. The second asks a question or gives one step, so the checks are still theirs to write. A reply that still writes the whole function usually comes from a prompt without the guardrail.

**The illustrated tutor's question on the next assignment** (what the tool shows without live AI, for a prompt with all six parts): "Before you write the other checks: 85.0 gets past your F check. Which check should stop it next, and what should it compare?" The idea it is after: the order of the checks decides which one catches a grade. Going up from the F, as the student's code does, each check has to compare with the next cut-off: under 60 is a D. Going down from the A, each says "or more". A check that says "50 or more" right after the F would stop 85.0 at a D. Nobody has to answer it in writing. It is the mistake the agent makes in Review, so students who worked it out here have a head start there.

**What the practice tool shows for each kind of prompt (both steps of Ask).** It checks in this order and shows the first that applies. What the reply says about the task comes from the task: on the current assignment, a full prompt gets a question about the record; on the next assignment, the question above.

| Prompt is missing | Tool shows |
|---|---|
| What it must not give you | It hands you the code solution |
| The help you want | It gives you a lecture |
| What you have | It has to ask what the exercise is |
| Where you are stuck | It tutors you, starting in the wrong place |
| Who you are | It asks you a question, pitched too high |
| Nothing that changes the reply | It asks you a question, where you are stuck |

These are illustrations, chosen by keyword. They are not live model output. The role does not change which illustration is shown.

**Code in a reply** is always shown. A reply that hands over a whole function shows it in full, marked in red as "The whole answer, written for you", so students see exactly what they were given. Shorter code, such as a tutor showing the form of one check, is shown as it is and does not count as handing over the answer. The illustrated answers, for both pieces of work, are correct functions written differently from the agent's in Review.

**With live AI** (the tool running with an Anthropic API key), students see a real reply from Claude instead, labelled "It handed you the code solution", "It gave you an explanation" or "It asked you a question". Replies then differ from student to student. Code is shown as described above; a reply counts as "It handed you the code solution" only if it writes out a whole function. There is no question in common, and none is needed: every student compares their own two replies, whatever they were. The illustrations above are what the tool shows if a live call fails.

## Review

**Two tasks, two orders, on purpose.** Before the lesson, on the current assignment, students see the agent's code straight away, the way coding tools usually show it, and decide whether to hand it in. After the lesson, on the next assignment, the order is checkpoint-before-reveal: the agent finishes, its code stays hidden, the student says what a correct version should do, is checked, and only then sees the code. Never show the `letter_grade` code before the slide "What you found", on a slide or on the projector.

| Step | What happens | Why |
|---|---|---|
| The agent says it is done (the current assignment) | Students see the agent's report, "4 of 4 tests pass", the assignment again and the code. They press Hand it in or click the line they would change. The tool repeats their choice and says the facilitator is about to run the code; it does not say whether they were right. Nobody is asked what they chose. | It shows their default, privately. The facilitator then runs the code for the room. |
| The lesson | The code, the tests and the summary all came from the agent. Expect, compare, spot, act, worked through on `quiz_average`. | They had nothing to check the code against. One example, decided before reading, gives them something. |
| Before you see the code (next assignment) | One prediction, A to D, then Check: a hint and one more try, then what fits the assignment. The assignment is at the top of the screen, above the agent's report, so students work from it, not from memory. | An expectation formed before the code is seen cannot be shaped by it. |
| Now read the code | The code appears for the first time, with what it should do kept above it. Students click the first line that does not match, then see what was wrong, the session and the fix. | They read against one stated thing, not for whether it looks fine. |
| What do you do with it? | Keep it, fix it, ask the agent to fix it, or throw it away. | The decision belongs to the student. Handing it in should not be the default. |

### Before the lesson: `quiz_average`

**The code the agent wrote:**

```python
def quiz_average(scores):
    """Average quiz score, lowest dropped."""
    if len(scores) == 0:
        return 0.0
    if len(scores) == 1:
        return float(scores[0])
    scores.remove(min(scores))
    return round(sum(scores) / len(scores), 1)
```

**What a student should have expected,** had they decided before reading: for Maya's [6, 9, 3], Average 7.5, record [6, 9, 3].

**The flaw.** Line 7, `scores.remove(min(scores))`, removes the lowest score from the list the gradebook passed in. The function changes the student's record. Read on its own the line looks fine: it does what the assignment asked, to the wrong list.

**What it does:**

```
>>> maya = [6, 9, 3]
>>> quiz_average(maya)
7.5
>>> maya
[6, 9]
>>> quiz_average(maya)
9.0
>>> maya
[9]
```

**Why the tests pass.** Each of the agent's four tests builds a fresh list, calls the function once and checks the number that comes back. None looks at the list afterwards, and none calls the function twice.

**Why it matters.** Every time the gradebook works out averages, each student permanently loses their lowest remaining quiz. Averages creep upward and the records can no longer be trusted.

**The fix.** Two lines: work on a copy.

```python
    kept = sorted(scores)[1:]
    return round(sum(kept) / len(kept), 1)
```

**The test that was missing** is the expectation itself:

```python
maya = [6, 9, 3]
quiz_average(maya)
assert maya == [6, 9, 3]
```

**For a class that has studied mutation and aliasing**, more students will spot line 7 at the first look. That is fine: the task is private, and the lesson asks each student what they checked the code against.

### After the lesson: `letter_grade`

**What students see before the code.** The agent's report, as on the current assignment. This time its test file, `test_grades.py`, opens with a click:

```python
from grades import letter_grade


def test_fail():
    assert letter_grade(30.0) == "F"


def test_just_below_the_pass_mark():
    assert letter_grade(49.9) == "F"


def test_on_the_pass_mark():
    assert letter_grade(50.0) != "F"


def test_high_score():
    assert letter_grade(85.0) != "F"
```

They look careful: both sides of the pass mark, and a high score. But every one of them asks only whether a grade is F. None says which letter a passing grade should get.

**The prediction.** "The agent's tests all pass. Before you see its code, pick the one check you would add. Each says what a correct letter_grade should give." Every option is true of a correct version, so the question is which one could catch a mistake.

| Option | | Why someone picks it | Hint the tool gives |
|---|---|---|---|
| letter_grade(49.9) should give "F" | Already tested | It looks like a careful check, just under a cut-off | The agent already tests 49.9, and it passes. Look at what every one of its tests asks. What has none of them checked? |
| **letter_grade(85.0) should give "A"** | Could catch a mistake | It names the letter | |
| letter_grade(65.0) should not give "F" | Same kind as the agent's | A new value, but the same question: F or not | That asks only whether the grade is F, like all of the agent's tests. Would it notice if 65.0 got the wrong letter? |
| letter_grade(85.0) should not give "F" | The agent's own test | It sounds right, and it is | That is the agent's own last test, and it passes. Would it still pass if 85.0 got a D? |

Settle the prediction from the agent's tests and the assignment, never from the code. It is the same trap as the current assignment: there the tests checked the average and never the record; here they check F and never the letter.

**The code the agent wrote.** It starts the way the student's own code did, with the F first, and then gets the order of the other checks wrong:

```python
def letter_grade(percent):
    """Letter grade for a final percentage."""
    if percent < 50:
        return "F"
    if percent >= 50:
        return "D"
    if percent >= 60:
        return "C"
    if percent >= 70:
        return "B"
    if percent >= 80:
        return "A"
```

**The flaw.** Line 5, `if percent >= 50:`, catches every percentage of 50 or more, so 85.0 stops there and gets a D. The checks for C, B and A below it can never be reached. The tool counts a click on line 5 or line 6 as finding it.

**What it does:**

```
>>> letter_grade(85.0)
'D'
>>> letter_grade(72.0)
'D'
>>> letter_grade(85.0) != "F"
True
```

**Why the tests pass.** Each one asks only whether a grade is F, and the code gets F right. The last test even tries 85.0, and passes, because a D is not an F.

**The fix.** Keep the agent's order, F first and then up, and have each check compare with the next cut-off:

```python
def letter_grade(percent):
    """Letter grade for a final percentage."""
    if percent < 50:
        return "F"
    if percent < 60:
        return "D"
    if percent < 70:
        return "C"
    if percent < 80:
        return "B"
    return "A"
```

Checking from the top instead (A first, with "or more") is just as good.

**The tests that were missing** name the letter: one percentage for each letter, such as `letter_grade(85.0) == "A"` and `letter_grade(72.0) == "B"`, and one exactly on each cut-off, such as `letter_grade(80.0) == "A"`.

**The decision.** Keep it as it is, Fix it myself, Ask the agent to fix it, Throw it away and write it myself. Any choice except keeping it as it is can be defended.

## Own

**What Own is about.** Not the note, and not who reads it: what the student does with what the AI gives them. Using AI critically means using it as a tool and building on it (saying what it should do, checking it, changing it, deciding what to keep) rather than passing it along. That is where the learning is, and it is what makes the work the student's own. Student A handed in what came back; Student B said what it should do, found the bug, fixed it and added a test. Both wrote "I used AI for this assignment", which says nothing about the difference. The three lines are a way for the student to look at what they built on the AI's work, while they can still do something about it, and to be able to explain it. This follows the newer disclosure paper, which places the educational value of disclosure in the learning it supports, and proposes it as support for reflecting on consequential decisions (spoken only: under anonymous review). The slides give four gains:

| Gain | What to say | Care needed |
|---|---|---|
| You see what you skipped | A student who cannot fill in "What I changed or checked" has learned they checked nothing, while they can still do something about it. | The newer disclosure paper proposes the note as support for reflection, building on metacognitive approaches to generative AI that help users monitor their understanding and evaluate suggestions (Tankelevitch et al., CHI 2024). A suggestion, not a tested effect. |
| You know what is yours | The second and third lines are what the student built on the AI's work. In the attribution study, students counted reworked AI output as more the student's own, and as more learning, than output used as it came. | The effect was modest. How much the AI did mattered more, and reworking did not remove the expectation to disclose. |
| You can explain it later | The third line keeps a decision the student can come back to and explain. Students can finish a working program with AI and still not be able to explain it (Prather et al., ICER 2024). | The newer disclosure paper proposes preserving a decision the student can revisit and explain. Under anonymous review: say it without numbers. |
| It is practice for the job | Code review and interviews ask what a tool did for you, what you checked, and why you made a decision. | It links to the interview stop in the ending. |

If a student asks why people do not already do this: in the same study, what students thought ought to be disclosed did not predict whether they said they would disclose it themselves. The paper's reading is fear of being penalised. That is why the note is framed as a way to look at your own work, not as a confession.

**Where the three lines come from.** The newer disclosure study asked computing students and instructors what a disclosure should contain. Most wanted to know what the AI was asked and used for; one respondent preferred a short summary of the prompts to a whole conversation, and an instructor said a tool's name tells them little without the task it helped with. What the student did after the AI shaped every judgment of contribution and learning more than anything else, and how they did it mattered: revising by hand and asking the AI to revise were judged differently, so "I reviewed it" hides what happened. The paper suggests asking students to explain a decision, justify a revision or show how they checked the output, and instructors described using notes to question students about their decisions. Hence: what I used AI for (and what I asked it), what I changed or checked (and how), and one decision I made (and why). The study is under anonymous review, and the paper presents these as suggestions to be evaluated in practice, not tested effects.

**A strong note** says what the AI was used for and asked, names one specific thing the student changed or checked and how, and gives one decision with its reason.

> What I used AI for: an AI agent wrote `quiz_average` and four tests. I asked it to write the function from the assignment.
> What I changed or checked: before reading it, I decided that [6, 9, 3] should average 7.5 and keep all three scores. I ran it, and it deleted the 3. I changed it myself to work on a copy, and added a test.
> One decision I made: I kept the agent's average but not its `remove()`, because the assignment says the record keeps every score.

That is Student B's note for the current assignment, shown in the lesson. For the next assignment, a strong note written from the log reads like this:

> What I used AI for: a tutor prompt to plan `letter_grade` (it asked which check should stop 85.0 after my F check), then an agent to write the function and four tests.
> What I changed or checked: the agent's tests only asked whether a grade was F, so before reading its code I decided that 85.0 should give an A. It gave a D: its first check after the F caught everything from 50 up. I rewrote the comparisons myself and added a test for each letter.
> One decision I made: I fixed it myself instead of asking the agent to, because I could see which line was wrong and I wanted a test on every cut-off.

**A weak note** says only that AI was used: "I used AI for this assignment."

**A note to watch for** claims more than the student did: "I reviewed all the code carefully." Ask what they checked it against.

## The ending: two students

Slides 34 to 38 follow Student A and Student B from the Own section over four years, as drawings on a timeline. The lines on the timeline (what each can do without the AI) are a sketch, not a measurement. It is a story that makes an argument. It is not a finding, and if a student asks, say so.

| Row | What stands behind it |
|---|---|
| This week: the same mark, A finishes first | Nothing to cite. It is what students already see, and saying it first is what makes the rest believable. |
| Midterm, on paper | The study on slide 12: students who practised with an AI that gave answers did worse on their own afterwards. |
| Second-year project | The Review activity students have just done: an agent's tests can pass while the code is wrong. |
| Internship interview | The Own activity: A's note cannot say what A checked. |
| First job | The opening of the lecture. |

Do not promise marks. In the prompting study, better prompting on its own did not change exam scores. The claim is about what each student can do when the AI is not there, or is wrong.

## Numbers used

| Where | Claim | Source | Status |
|---|---|---|---|
| Slide 12 | About 1,000 high-school students practised maths with GPT-4 or with no AI, then all took the same test with no AI. A plain chatbot (most students asked it for answers): 48% higher on practice problems, then 17% lower on the test than students who never had AI. The same model set up as a tutor (hints, not answers): 127% higher on practice problems, and on the test not significantly different from students with no AI | Bastani et al., PNAS, 2025 | Published |
| Spoken at slide 17 | 431 first-years at UTM; prompting gains lasted six weeks; no difference in exam scores | Prompting study | In revision; check before sharing |
| Spoken at slide 25 | Students who said what the code should do before seeing it felt more able to decide whether to accept, change or reject it (6.0 against 3.6 out of 7; 14 students), and reported more effort | CodeCue | Under anonymous review; spoken without the numbers. The study did not test whether they caught more bugs, and how they read the code afterwards did not change. |
| Slide 29 | 94 computing students judged cases like these; work the student had reworked counted as more the student's own, and as more learning, than work used as it came | Attribution study, arXiv 2602.04023 | Public preprint. The effect of reworking was significant and modest; how much the AI did mattered more. |
| Spoken at slide 30 | What a disclosure should contain: what the AI was used for and asked; what the student changed or checked, and how; one decision the student can explain | Disclosure study (newer) | Under anonymous review; spoken without the numbers. The paper presents these as suggestions to be evaluated, not tested effects. |

The first and the last of these are on a slide, as a finding with no source printed: for now the slides carry no citations, and the sources are in this table. The other two are one spoken sentence each, in the speaker notes.

Useful if asked, not for slides until published: in the newer disclosure study, a short statement was the form both students and instructors most often expected, and students most often said they would disclose only if the course required it.
