# If an Agent Can Write Your Code, What Is Left for You to Learn?

A 90-minute guest session for first- and second-year computing students on working with AI coding agents. Students learn three habits: **Ask** for help that builds what they know instead of for the answer, **Review** the agent's code against what it should do, and **Own** their work by saying what the AI did and what they checked. The first half is a lecture with a practice tool, the second a tutorial on an open-ended task. The lecture also runs on its own as a 50-minute class.

Made for the Cognizant–U of T Generative AI Module Design Awards (Carte). Due to Carte 10 December 2026; first deliveries 1 and 9 March 2027.

## Start here

| If you want to | Go to |
|---|---|
| Teach the session | [module/README.md](module/README.md): what you need, the materials in the order to read them, and a checklist for before the session |
| Present the lecture | The deck, [lecture.pptx](module/part1-lecture/slides/lecture.pptx), with the [facilitator script](module/part1-lecture/facilitator-script.md) and the [answer sheet](module/part1-lecture/answer-sheet.md) |
| Run the tutorial | The [handout](module/part2-tutorial/handout.md) and the [facilitator notes](module/part2-tutorial/facilitator-notes.md) |
| See how this meets CARTE's requirements | [module/carte-checklist.md](module/carte-checklist.md) |
| Get the practice tool running for a class | [webapp/README.md](webapp/README.md): run it, put it online, turn on live replies from Claude, the instructor dashboard, UTORid sign-in |
| Change the assignments, the code or the slides | [Changing the materials](module/README.md#changing-the-materials) |
| Check that everything still agrees | Run the check below |

## What is where

```
module/                          Everything for teaching the session
├── README.md                    Start here to teach
├── session-plan-90min.md        The whole session, minute by minute, and the 50-minute version
├── survey-template.md           Three questions we suggest for the programme's own survey
├── carte-checklist.md           What CARTE asks for, and where each is met
├── part1-lecture/               The first half: the lecture
    ├── slides/
    │   ├── lecture.pptx         The slide deck, 40 slides, with speaker notes
    │   ├── outline.json         One entry per slide (its time, the tool step it sends students to), read by the check
    │   └── art/                 The hand-drawn characters, and make_art.py, which draws them
    ├── facilitator-script.md    The speaker notes as one script, to read before the session
    ├── answer-sheet.md          The answers for both assignments
    └── code/                    The code the lecture shows, runnable, and check_materials.py
└── part2-tutorial/              The second half: the tutorial
    ├── handout.md               For students: the open-ended task, the record, the reflection
    └── facilitator-notes.md     Step by step, with other scenarios and a sample record

webapp/                          The practice tool students open on their laptops (a Next.js app)
├── README.md                    Run it, host it, live AI, sign-in, cost and privacy
├── scenario.js                  Everything the tool says and shows, in one file
└── app/, components/, lib/      The app itself: see "Files" in webapp/README.md
```

## Where things stand

- **First half, the lecture:** written and checked. The deck with speaker notes, the script, the answer sheet, runnable code and the practice tool. Not yet piloted with students.
- **The practice tool:** run end to end with a real API key by one person, not yet by a whole class at once. UTORid sign-in has been tried against a stand-in for Weblogin only.
- **Second half, the tutorial:** written: a handout and facilitator notes, with a sample scenario and a sample record. Not yet tried with students.
- **50-minute version:** the lecture plus a short close, with the tutorial left out, in the session plan.
- **Survey:** the programme's own. Our three suggested questions are in [module/survey-template.md](module/survey-template.md).

## Keeping the pieces in step

The deck, the practice tool, the code and the documents repeat the same assignments, code and timings. After changing any of them, run this from the repository root (needs Python 3 with `pytest`, and Node):

```bash
python3 module/part1-lecture/code/check_materials.py
```

It runs the code's tests and checks that the deck, the tool, the answer sheet, the script and the session plan still agree. It ends with "Everything agrees." or lists what is out of step. What to change where is in [Changing the materials](module/README.md#changing-the-materials).
