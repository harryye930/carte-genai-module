# The code students review

The two pieces of code an AI agent "wrote" in the Review section, as real Python files. The slides and the practice tool show this code as text, so you do not need these files to teach. They are here so you can run the code yourself before the session, or run it live on the projector instead of showing the slide. What each flaw is, and how it is fixed, is in the [answer sheet](../answer-sheet.md).

| Folder | What it is | Where students see it |
|---|---|---|
| `agent/` | The agent's `quiz_average`, for the current assignment, and the four tests it wrote. All four pass, but line 7 removes the lowest quiz from the student's record. | Review before the lesson: slides 20 to 23, and the practice tool's Review, step 1 |
| `fixed/` | A repaired `quiz_average`, and the two tests the agent did not write: the record keeps every quiz. | Slide 22, "What went wrong" |
| `next-assignment/agent/` | The agent's `letter_grade`, for the next assignment, and its four tests. Each test asks only whether a grade is F, so all pass, but every grade from 50 up gets a D. | Review after the lesson: slides 25 and 26, and the practice tool's Review, step 2 |
| `next-assignment/fixed/` | A repaired `letter_grade`, and the tests the agent did not write: one for each letter, and one on each cut-off. | Slide 26, "What you found" |

## Run it

Needs Python 3. From the repository root, the flaw in `quiz_average`:

```bash
cd module/part1-lecture/code/agent
python3 -c "from gradebook import quiz_average; maya = [6, 9, 3]; print(quiz_average(maya), maya)"
```

It prints `7.5 [6, 9]`: the average is right, and Maya's 3 is gone from her record.

The flaw in `letter_grade`:

```bash
cd module/part1-lecture/code/next-assignment/agent
python3 -c "from grades import letter_grade; print(letter_grade(85.0))"
```

It prints `D`, where 85.0 should give an A.

To see the agent's own tests pass, run `python3 -m pytest` in either `agent` folder (needs `pytest`).

## If you change it

Change the same lines in the practice tool's content, [webapp/scenario.js](../../../webapp/scenario.js), on the slides in `lecture.pptx`, and in the answer sheet.
