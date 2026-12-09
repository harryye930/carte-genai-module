# Carte GenAI module: If an Agent Can Write Your Code, What Is Left for You to Learn?

Guest-lecture module for the Cognizant–U of T Generative AI Module Design Awards. Due to Carte 10 December 2026; first deliveries 1 and 9 March 2027.

## Layout

| Folder | What goes in it | Shared with Carte? |
|---|---|---|
| `module/` | What a facilitator needs: the session plan, the slide deck, the script and answers, the survey suggestions. Start at `module/README.md`. | Yes |
| `webapp/` | The practice tool: a supplementary page for the three required activities. A Next.js app; with an Anthropic API key, the Ask activity gets live replies from Claude. | Yes |
| `design/` | `decisions.md` (the current design in one place), `game-design.md`, and `archive/` for superseded notes. | No |
| `reference/carte/` | The proposal, Carte's design kit and outline template, and the info-session requirements. | No |
| `reference/papers/` | The three studies behind Ask, Review and Own. | No. Two are under anonymous review. |

## Where things stand

- **First half (lecture):** written, built and checked. A 37-slide deck with speaker notes, a matching script, an answer sheet, runnable code, and the practice tool. Not piloted with students.
- **Second half (game):** designed, not written or built.
- **50-minute version:** the first half plus a short close; outlined in the session plan.
- **Survey:** the programme's own. Our two suggested skills are in `module/survey-skills.md`.

## Keeping the pieces in step

`module/README.md` has a table of where each thing is decided. After changing anything, run:

```bash
python3 module/part1-lecture/code/check_materials.py
```

It runs the code, and checks that the deck, the tool, the answer sheet, the script and the session plan still agree with each other.

The deck and the script are built from one file:

```bash
node module/part1-lecture/slides/build_lecture.js
```
