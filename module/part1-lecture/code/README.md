# Code behind the Review section

The practice tool shows this code as text; it never runs it. These files exist so the facilitator can confirm that what the tool and the answer sheet say is true.

Part of the module's materials: see [module/README.md](../../README.md) for the rest, and the [answer sheet](../answer-sheet.md) for what each flaw is and how it is fixed.

The current assignment, used in the task before the Review lesson:

| File | What it is |
|---|---|
| `agent/gradebook.py` | The agent's `quiz_average`, with the planted flaw |
| `agent/test_gradebook.py` | The four tests the agent wrote; all pass |
| `fixed/gradebook.py` | The repaired version |
| `fixed/test_record_is_kept.py` | The tests the agent did not write |

The next assignment, used in the task after the Review lesson:

| File | What it is |
|---|---|
| `next-assignment/agent/grades.py` | The agent's `letter_grade`: F first, then the other cut-offs from the bottom up, so everything from 50 up gets a D |
| `next-assignment/agent/test_grades.py` | The four tests the agent wrote; each asks only whether a grade is F, and all pass |
| `next-assignment/fixed/grades.py` | The repaired version: the same order, each check comparing with the next cut-off |
| `next-assignment/fixed/test_each_letter.py` | The tests the agent did not write: one percentage for each letter, and one on each cut-off |

To check, run this from the repository root (needs Python 3, `pytest` and Node):

```bash
python3 module/part1-lecture/code/check_materials.py
```

It runs the tests, then compares this code with the practice tool, the slides, the answer sheet, the script and the session plan. It should end with "Everything agrees."

If you change the code here, change the same lines in [webapp/scenario.js](../../../webapp/scenario.js), on the slides in `lecture.pptx` and in the answer sheet, then run the check again.
