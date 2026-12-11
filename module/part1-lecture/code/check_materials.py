"""Check that the code, the slide deck, the practice tool and the documents all say the same thing.

Run from anywhere:  python3 module/part1-lecture/code/check_materials.py

1. Runs the agent's tests and the missing tests against the agent's code and the fixed code, for the
   current assignment (quiz_average, in agent/ and fixed/) and the next assignment (letter_grade, in next-assignment/).
2. Compares the practice tool's content (webapp/scenario.js) with that code.
3. Checks that the deck shows the same exercises, code, prediction and wording as the tool.
4. Checks that each habit has a task before its lesson on the current assignment and one after it on the next
   assignment, and that the timings agree across the deck, the tool, the session plan and the module index.
5. Checks that the programme's survey has not crept into the deck or the tool.

The deck is read from lecture.pptx, and its slide list (times, tool steps, yellow boxes) from outline.json beside it.
If you add, remove or move a slide in PowerPoint, change outline.json to match before running this.
"""

from __future__ import annotations

import html
import json
import os
import re
import subprocess
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
WEBAPP = ROOT / "webapp"
MODULE = ROOT / "module"
SLIDES = MODULE / "part1-lecture" / "slides"

problems: list[str] = []


def check(ok: bool, message: str) -> None:
    print(("  ok    " if ok else "  WRONG ") + message)
    if not ok:
        problems.append(message)


# ---------- the code ----------

def run_tests(version: Path, tests: Path) -> bool:
    env = dict(os.environ, PYTHONPATH=str(version), PYTHONDONTWRITEBYTECODE="1")
    # importlib mode keeps the test's own folder off the path, so PYTHONPATH picks the version.
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "--import-mode=importlib", str(tests)],
        cwd=HERE, env=env, capture_output=True, text=True,
    )
    return result.returncode == 0


def load_function(path: Path, name: str):
    namespace: dict = {}
    exec(path.read_text(), namespace)
    return namespace[name]


# ---------- the tool's content ----------

def tool_source(*names: str) -> str:
    """The source of the practice tool (a Next.js app): the named files, or every file we wrote."""
    if names:
        return "\n".join((WEBAPP / name).read_text() for name in names)
    skip = {"node_modules", ".next"}
    files = [f for f in sorted(WEBAPP.rglob("*")) if f.is_file() and f.suffix in {".ts", ".tsx", ".js", ".css", ".mjs"} and not skip & set(f.relative_to(WEBAPP).parts)]
    return "\n".join(f.read_text() for f in files)


def scenario_text() -> str:
    text = (WEBAPP / "scenario.js").read_text()
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def scenario() -> dict:
    """The tool's content, read by Node exactly as the app and the deck read it."""
    out = subprocess.run(["node", "-e", "process.stdout.write(JSON.stringify(require(process.argv[1])))", str(WEBAPP / "scenario.js")], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


# ---------- the deck ----------

def deck_slides() -> list[str]:
    """The text on each slide of lecture.pptx, in order. Speaker notes are not included."""
    texts = []
    with zipfile.ZipFile(SLIDES / "lecture.pptx") as deck:
        names = sorted((n for n in deck.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)), key=lambda n: int(re.search(r"\d+", n.split("/")[-1]).group()))
        for name in names:
            xml = deck.read(name).decode("utf-8")
            runs = [html.unescape(run) for run in re.findall(r"<a:t>(.*?)</a:t>", xml, flags=re.S)]
            texts.append("\n".join(runs))
    return texts


def minutes(clock: str) -> int:
    hours, mins = clock.split(":")
    return int(hours) * 60 + int(mins)


def main() -> int:
    S = scenario()
    text = scenario_text()
    before, after = S["review"]["before"], S["review"]["after"]
    NEXT = HERE / "next-assignment"

    print("The code")
    agent_tests = HERE / "agent" / "test_gradebook.py"
    missing_tests = HERE / "fixed" / "test_record_is_kept.py"
    check(run_tests(HERE / "agent", agent_tests), "the current assignment: the agent's own tests pass on the agent's code")
    check(not run_tests(HERE / "agent", missing_tests), "the current assignment: the tests the agent did not write fail on the agent's code")
    check(run_tests(HERE / "fixed", agent_tests), "the current assignment: the agent's tests still pass on the fixed code")
    check(run_tests(HERE / "fixed", missing_tests), "the current assignment: the missing tests pass on the fixed code")
    next_tests = NEXT / "agent" / "test_grades.py"
    next_missing = NEXT / "fixed" / "test_each_letter.py"
    check(run_tests(NEXT / "agent", next_tests), "next assignment: the agent's own tests pass on the agent's code")
    check(not run_tests(NEXT / "agent", next_missing), "next assignment: the tests the agent did not write fail on the agent's code")
    check(run_tests(NEXT / "fixed", next_tests), "next assignment: the agent's tests still pass on the fixed code")
    check(run_tests(NEXT / "fixed", next_missing), "next assignment: the missing tests pass on the fixed code")

    print("The practice tool against the code")
    code, fix = before["code"], before["fix"]
    flaw_line = before["flawLines"][0]
    check(code == (HERE / "agent" / "gradebook.py").read_text().rstrip("\n").split("\n"), "the current assignment: the code shown in the tool is agent/gradebook.py, line for line")
    check(fix == (HERE / "fixed" / "gradebook.py").read_text().rstrip("\n").split("\n"), "the current assignment: the fix shown in the tool is fixed/gradebook.py, line for line")
    check(before["flawLines"] == [i for i, line in enumerate(code) if line != fix[i]][:1], f"the current assignment: the line marked as the flaw (line {flaw_line + 1}) is the first one the fix changes")

    namespace = {"quiz_average": load_function(HERE / "agent" / "gradebook.py", "quiz_average")}
    session_ok = True
    for entry in before["session"]:
        if "output" in entry:
            session_ok = session_ok and repr(eval(entry["input"], namespace)) == entry["output"]
        else:
            exec(entry["input"], namespace)
    check(session_ok, "the current assignment: the Python session is what the agent's code really prints")
    scores = [6, 9, 3]
    fixed_avg = load_function(HERE / "fixed" / "gradebook.py", "quiz_average")(list(scores))
    check(before["expect"] == f"Average {fixed_avg}, record {scores}", "the current assignment: what a student should have expected is what the fixed code does")
    test_count = len(re.findall(r"^def test_", agent_tests.read_text(), flags=re.M))
    check(f"{test_count} passed" in " ".join(before["run"]), f"the current assignment: the agent's run log says {test_count} passed, matching its test file")

    shown = {}
    exec("\n".join(S["current"]["replies"]["code"]), shown)
    fixed_fn = load_function(HERE / "fixed" / "gradebook.py", "quiz_average")
    cases = [[6, 9, 3], [5, 5, 10], [8], [], [7, 4, 9, 4]]
    unchanged = True
    for case in cases:
        kept = list(case)
        unchanged = unchanged and shown["quiz_average"](kept) == fixed_fn(list(case)) and kept == case
    check(unchanged, "the answer the AI hands over in Ask (shown on the current assignment) is correct and leaves the record alone")
    check(S["current"]["replies"]["code"] != before["code"] and not any("remove" in line for line in S["current"]["replies"]["code"]), "the answer shown in Ask is written differently from the agent's code in Review")

    ncode, nfix = after["code"], after["fix"]
    check(ncode == (NEXT / "agent" / "grades.py").read_text().rstrip("\n").split("\n"), "next assignment: the code shown in the tool is next-assignment/agent/grades.py, line for line")
    check(nfix == (NEXT / "fixed" / "grades.py").read_text().rstrip("\n").split("\n"), "next assignment: the fix shown in the tool is next-assignment/fixed/grades.py, line for line")
    first_change = next(i for i, line in enumerate(ncode) if i >= len(nfix) or line != nfix[i])
    check(after["flawLines"] == [first_change, first_change + 1], "next assignment: the lines marked as flaws are the first check the fix changes and the line it returns")
    agent_grade = load_function(NEXT / "agent" / "grades.py", "letter_grade")
    fixed_grade = load_function(NEXT / "fixed" / "grades.py", "letter_grade")
    handed_next = {}
    exec("\n".join(S["next"]["replies"]["code"]), handed_next)
    check(all(handed_next["letter_grade"](p) == fixed_grade(p) for p in (0.0, 49.9, 50.0, 59.9, 60.0, 69.9, 70.0, 79.9, 80.0, 100.0)) and S["next"]["replies"]["code"] != after["code"],
          "the answer the AI hands over for the next assignment is correct at every cut-off and written differently from the agent's")
    check(all(repr(eval(e["input"], {"letter_grade": agent_grade})) == e["output"] for e in after["session"]), "next assignment: the Python session is what the agent's code really prints")
    options = after["predict"]["options"]
    right = [o for o in options if o.get("correct")]
    def holds(option, grade):
        """Whether the check an option describes passes on a version of letter_grade."""
        found = re.fullmatch(r'letter_grade\(([\d.]+)\) should (not )?give "([A-F])"', option["text"])
        if not found:
            return None
        value, negated, letter = float(found.group(1)), bool(found.group(2)), found.group(3)
        return (grade(value) != letter) if negated else (grade(value) == letter)
    check(all(holds(o, fixed_grade) is True for o in options), "next assignment: every option is a check a correct letter_grade passes")
    check(len(right) == 1 and holds(right[0], agent_grade) is False and all(holds(o, agent_grade) for o in options if not o.get("correct")),
          "next assignment: only the option marked correct would catch the agent's mistake; the others pass on its code")
    check(after["tests"] == next_tests.read_text().rstrip("\n").split("\n") and after["testFile"] == next_tests.name, "next assignment: the tests the agent's report opens are its whole test file, line for line")
    sheet = (MODULE / "part1-lecture" / "answer-sheet.md").read_text()
    check("```python\n" + "\n".join(after["tests"]) + "\n```" in sheet, "the answer sheet shows the agent's whole test file for letter_grade")
    shown_tests = [line.strip() for line in after["tests"] if line.strip().startswith("assert ")]
    check(all(re.search(r'(==|!=) "F"$', t) for t in shown_tests), "next assignment: every one of the agent's tests asks only whether a grade is F")
    check(after["result"] == f"85.0 gets a {agent_grade(85.0)}" and right[0]["text"] == f'letter_grade(85.0) should give "{fixed_grade(85.0)}"', "next assignment: the log's result and the right check are what the two versions really give")
    own = {}
    exec("\n".join(nxt_code := S["next"]["code"]), own)
    check(all(own["letter_grade"](p) == fixed_grade(p) for p in (0.0, 12.5, 49.9)) and not re.search(r"[<>]=?\s*(80|70|60)", "\n".join(nxt_code)),
          "the student's code so far for the next assignment is right as far as it goes and stops before the cut-offs Review turns on")
    check(re.search(S["next"]["codePattern"], "\n".join(nxt_code)) and not re.search(S["next"]["codePattern"], S["next"]["intro"] + " ".join(S["next"]["rules"])), "the keyword check can tell the student's code from the assignment's text")
    next_count = len(re.findall(r"^def test_", next_tests.read_text(), flags=re.M))
    check(f"{next_count} passed" in " ".join(after["run"]), f"next assignment: the agent's run log says {next_count} passed, matching its test file")
    check(f"Line {after['flawLines'][0] + 1}" in after["found"] and "only asked whether a grade was F" in after["found"], "next assignment: the explanation names the first flawed line and why the tests missed it")

    print("The deck against the tool")
    slides = deck_slides()
    deck = "\n".join(slides)
    outline = json.loads((SLIDES / "outline.json").read_text())
    check(len(slides) == len(outline["slides"]) and all(entry["title"].split(".")[0][:20] in slides[i].replace("\n", " ") for i, entry in enumerate(outline["slides"])), "lecture.pptx is the deck that outline.json describes (if you changed the slides, change outline.json to match)")
    cur, nxt = S["current"], S["next"]
    check(all(rule in deck for rule in cur["rules"]) and cur["policy"] in deck and cur["intro"] in deck, "the deck shows the current assignment as the tool shows it")
    check(all(rule in deck for rule in nxt["rules"]) and nxt["policy"] in deck and nxt["intro"] in deck, "the deck shows the next assignment as the tool shows it")
    check((cur.get("about", "") + " " + cur["handout"]["task"]).strip() == cur["intro"] and (nxt.get("about", "") + " " + nxt["handout"]["task"]).strip() == nxt["intro"],
          "what a slide says about an assignment in one paragraph, the tool splits into the situation and the handout, word for word")
    check(all(line.strip() in deck for line in code), "the deck shows the agent's quiz_average as the tool does")
    check(all(line.strip() in deck for line, old in zip(fix, code) if line != old), "the deck shows the quiz_average fix as the tool does")
    check(all(entry["input"] in deck and entry.get("output", "") in deck for entry in before["session"]), "the deck's Python session for quiz_average is the tool's")
    check(right[0]["text"] in deck and after["session"][0]["input"] in deck and after["session"][0]["output"] in deck and ncode[after["flawLines"][0]].strip() in deck, "the deck shows what letter_grade should give, its first flawed line and what it really gives, as the tool does")
    check(S["ask"]["compare"]["question"] in deck, "the deck asks the question that compares the two replies as the tool does")
    check(nxt["stuck"] in deck, "the deck says where students are stuck on the next assignment, as the tool does")
    check(all(line.strip() in deck for line in nxt["code"]), "the deck shows the student's code so far for the next assignment, as the tool does")
    examples = [part["example"] for part in S["ask"]["parts"]] + [stem["example"] for stem in S["own"]["stems"]]
    check(all(example in deck for example in examples), "the deck's example sentences (six parts of the prompt, three lines) are the tool's")
    check(len(S["ask"]["parts"]) == 6, "the tool checks a prompt for six parts")
    recaps = [part.get("recap", "") for part in S["ask"]["parts"]]
    check(all(recaps) and not any(part["example"] in recap or recap in part["example"] for part in S["ask"]["parts"] for recap in recaps)
          and not any(re.search(part["pattern"], recap, flags=re.I) for part in S["ask"]["parts"] for recap in recaps),
          "each of the six parts has a reminder for its question mark that says what the part is for and is not a sentence to copy: it is never the example, and pasting it into a prompt ticks no part")
    ask_chips = tool_source("components/Ask.tsx").split("function Chips")[1].split("\nfunction ")[0]
    hint_row = tool_source("components/ui.tsx").split("export function HintRow")[1].split("\nexport function ")[0]
    check("hint={part.recap}" in ask_chips and "part.example" not in ask_chips and "<HintRow" in ask_chips
          and hint_row.count("<button") == 1 and 'role="tooltip"' in hint_row and "aria-describedby" in hint_row and '"Escape"' in hint_row and "pointerdown" in hint_row
          and ".recap-button:focus-visible + .recap" in tool_source("app/globals.css"),
          "the question mark is a control of its own beside each part: pressing it never ticks the part, and it works on hover, by keyboard and on touch")
    check(all(row["where"] in deck and row["help"] in deck for row in S["ask"]["stuck"]), "the deck pairs each place to be stuck with the same help as the tool's content file")
    stems = [stem["label"] for stem in S["own"]["stems"]]
    check([stem["id"] for stem in S["own"]["stems"]] == ["used", "changed", "decision"] and all(stem.get("hint") for stem in S["own"]["stems"]),
          "the three lines are what the disclosure study suggests: what AI was used for and asked, what was changed or checked and how, one decision and why")
    check(not re.search(r"stand behind|The AI did", deck + tool_source("components/Own.tsx", "lib/log.ts")), "nothing still uses the old three lines")
    answers_now = (MODULE / "part1-lecture" / "answer-sheet.md").read_text()
    check(not re.search(r"You are the TA|What the TA sees|get the credit|You are covered|marker can count|record of work", deck + answers_now + tool_source("components/Own.tsx")),
          "Own is about building on what the AI gives you, not about showing a TA: no slide or answer gives the TA, credit or cover as the reason")
    check(all(stem in deck for stem in stems), "the deck names the three stems as the tool does")
    check(f"{test_count} of {test_count} tests pass" in deck and f"{next_count} of {next_count} tests pass" in deck, f"the deck says {test_count} of {test_count} tests pass for quiz_average and {next_count} of {next_count} for letter_grade")
    check(S["own"]["before"] in deck, "the deck sets up the note for the current assignment as the tool does")
    done = S["done"]
    check([h["name"] for h in done["habits"]] == ["Ask", "Review", "Own"] and all(h["when"] in deck and h["question"].lower() in deck.lower() for h in done["habits"]),
          "the screen after Finish gives the three moments and their questions as the deck does")
    ask_h, review_h, own_h = done["habits"]
    check(ask_h["steps"] == [part["name"] for part in S["ask"]["parts"]]
          and all(step.split(": ", 1)[0] in deck and step.split(": ", 1)[1][0].upper() + step.split(": ", 1)[1][1:] in deck for step in review_h["steps"])
          and own_h["steps"] == [stem["label"] + ", " + stem["hint"] for stem in S["own"]["stems"]]
          and all(h["move"] in deck for h in done["habits"]),
          "the copied log gives each habit's steps as the lesson does: the six parts, expect, compare, spot and act, and the three lines")
    handout = (MODULE / "part2-tutorial" / "handout.md").read_text()
    check(all(h["name"] + ": " + h["when"][0].lower() + h["when"][1:] in handout and h["question"][0].lower() + h["question"][1:] in handout for h in done["habits"])
          and all(stem["label"] + " (" + stem["hint"] + ")" in handout for stem in S["own"]["stems"]),
          "the tutorial handout names the three moments, their questions and the three lines as the lecture does")

    print("Before the lesson, and after it")
    pace = S["pace"]
    flow = tool_source("lib/flow.ts")
    screens = re.findall(r'^  \{ key: "([a-z-]+)", section: (\d)(?:, task: "(\w+)")?', flow, flags=re.M)
    check(len(pace) == len(screens), f"the tool has {len(screens)} screens and a name for each")
    pairs = [(label["label"], screen) for label, screen in zip(pace, screens)][1:]
    check(all(name.endswith(" 1") == (task == "current") and name.endswith(" 2") == (task == "next") for name, (key, _, task) in pairs) and len(pairs) == 6,
          "each habit has two tasks in the tool: step 1 on the current assignment, step 2 on the next assignment")
    def first(title):
        return next(s["slide"] for s in outline["slides"] if s["title"].startswith(title))
    def lesson(habit):
        """The slide numbers of a habit's two tasks, and of the slides between them."""
        one = next(s["slide"] for s in outline["slides"] if habit + " 1" in s["tool"])
        two = next(s["slide"] for s in outline["slides"] if habit + " 2" in s["tool"])
        return one, two
    check(all(lesson(h)[1] - lesson(h)[0] >= 3 for h in ("Ask", "Review", "Own")), "in each habit the lesson comes between the two tasks")
    check(lesson("Ask")[0] < first("Your next assignment") < lesson("Ask")[1], "the next assignment is introduced after the first task on the current assignment and before the first task that uses it")
    script = (MODULE / "part1-lecture" / "facilitator-script.md").read_text()
    sections = re.split(r"^### Slide (\d+)\. ", script, flags=re.M)
    by_number = {int(sections[i]): sections[i + 1] for i in range(1, len(sections), 2)}
    private = [n for h in ("Ask", "Review", "Own") for n in (lesson(h)[0], lesson(h)[0] + 1)]
    asked = {n: "\n".join(line for line in by_number[n].split("\n") if line.startswith("- **Ask the room:**")) for n in private}
    check(all(not re.search(r"hands|volunteer|read (it|theirs|yours|your \w+) (out|aloud)|show (us|me|your)", asked[n], flags=re.I) for n in private),
          "the tasks before a lesson stay private: the room is not asked for hands or volunteers on the task slide or the one after it")
    compare_asks = "\n".join(line for line in by_number[first("Compare the two replies")].split("\n") if line.startswith("- **Ask the room:**"))
    check(compare_asks and not re.search(r"first reply|before the lesson|current assignment|quiz_average", compare_asks, flags=re.I),
          "when the room compares the two replies, volunteers are asked only about the new one: the first reply stays private")

    print("Timing")
    check(outline["teachingMinutes"] == 41 and outline["endsAt"] == "0:45", "the deck's slide times add up to 41 minutes, ending at 0:45")
    on_slides = [label for entry in outline["slides"] for label in entry["tool"]]
    labels = [entry["label"] for entry in pace if "clock" in entry]
    check(sorted(on_slides) == sorted(labels), "every tool screen is named on exactly one slide, and every screen a slide names exists")
    in_window = True
    for entry in pace:
        if "clock" not in entry:
            continue
        slide = next((s for s in outline["slides"] if entry["label"] in s["tool"]), None)
        if slide is None or not slide["clock"]:
            in_window = False
            continue
        in_window = in_window and minutes(slide["clock"]) <= minutes(entry["clock"]) < minutes(slide["clock"]) + slide["min"] and entry.get("min") == slide["min"]
    check(in_window, "each tool screen's time and length match the slide that sends students to it")

    plan = (MODULE / "session-plan-90min.md").read_text()
    index = (MODULE / "README.md").read_text()
    names = {"Opening": "Hook", "Ask": "Ask", "Review": "Review", "Own": "Own", "Close": "Bridge"}
    for section, name in names.items():
        start = next(s["clock"] for s in outline["slides"] if s["section"] == section and s["clock"])
        check(f"| {start} | {name} |" in plan, f"the session plan starts {name} at {start}, as the deck does")
        check(f"| {start} | {name} |" in index, f"the module index starts {name} at {start}, as the deck does")
    close = outline["slides"][-1]["slide"]
    ending = [s["slide"] for s in outline["slides"] if s["section"] == "Ending"]
    check(ending and ending[-1] == close and f"| Close | {ending[0]}–{close} |" in index, f"the module index gives the ending as slides {ending[0]}–{close}")
    check(f"slides {ending[0]} to {close - 1}" in plan and f"slide {close}" in plan, "the session plan names the two-students slides and the closing question by the right numbers")
    for section, name in names.items():
        numbers = [s["slide"] for s in outline["slides"] if s["section"] == section and s["slide"] != close]
        span = str(numbers[0]) if len(numbers) == 1 else f"{numbers[0]}–{numbers[-1]}"
        check(re.search(rf"\| {name} \| {span} \|", index), f"the module index gives {name} as slides {span}")
    activity = sum(s["min"] for s in outline["slides"] if s["mode"] == "Activity")
    check(f"{activity} of the 41" in plan and f"{activity} of the 41" in script, f"the plan and the script both say Activity slides take {activity} of the 41 minutes")
    check({s["mode"] for s in outline["slides"]} <= {"Activity", "Discuss", None}, "slides are labelled Activity or Discuss, or carry no label")
    check(all(s["mode"] == "Activity" for s in outline["slides"] if s["tool"]), "every slide that sends students to the tool is labelled Activity")
    check(all(s["box"] for s in outline["slides"] if s["mode"] == "Activity"), "every Activity slide says what to do in the yellow box")
    check(all(s["mode"] for s in outline["slides"] if s["box"]), "no slide has the yellow box unless students do something on it")
    with zipfile.ZipFile(SLIDES / "lecture.pptx") as pptx:
        boxes = [n for n in pptx.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n) and re.search(r'name="(Step \d+ )?What to do now"', pptx.read(n).decode())]
    check(len(boxes) == sum(1 for s in outline["slides"] if s["box"]), "the yellow box in lecture.pptx is on exactly the slides outline.json lists")
    with zipfile.ZipFile(SLIDES / "lecture.pptx") as pptx:
        clicks = {int(re.search(r"\d+", n).group()): len(set(re.findall(r'name="Step (\d+) ', pptx.read(n).decode()))) for n in pptx.namelist()
                  if re.match(r"ppt/slides/slide\d+\.xml$", n) and "<p:timing>" in pptx.read(n).decode()}
    story, interlude = first("Your first job"), first("Where does it become a habit?")
    check(clicks.get(story) == 4 and clicks.get(interlude) == 3, "the job story builds as a comic strip, one panel per click, and the interlude builds in three clicks")
    already = first("You already do all three")
    check(first("What the job still needs you for") < already < interlude and clicks.get(already) == 4,
          "straight after the three things the job needs, one slide says students already do all three, before the lecture moves to coursework")
    check(all(clicks.get(entry["slide"], 0) == entry["clicks"] for entry in outline["slides"]), "every slide that builds on click says in its notes what each click shows, and the animation has that many steps")
    check(not any(clicks.get(entry["slide"]) for entry in outline["slides"] if entry["tool"]), "slides that send students to the tool do not build on click: students work from the whole yellow box")
    check(sum(1 for entry in outline["slides"] if entry["clicks"]) >= 25, "most slides build on click: every slide with a sequence, a list or more than a line or two, except the tasks")
    check(all(clicks.get(entry["slide"]) for entry in outline["slides"] if entry["section"] == "Ending" and entry["mode"] is None) and clicks.get(first("Run it")) and clicks.get(first("Two students, the same note")) and clicks.get(first("Using AI, or building on it"))
          and all(clicks.get(first(title)) for title in ("What the job still needs you for", "What went wrong", "What you found")),
          "the story slides build on click: the Python session in Review, the two students in Own, every timeline slide of the ending, and the three slides that build an answer (what the job needs, what went wrong, what you found)")
    check(first("What the job still needs you for") < interlude == first("Back to this term") - 1, "an interlude leads from what the job needs to \"Back to this term\"")
    check(all((SLIDES / "art" / f"sign-{kind}.png").exists() for kind in ("laptop", "paper")) and (SLIDES / "art" / "manager.png").exists(), "the box's two signs and the manager are drawn")
    check(f"{len(slides)} slides" in script and f"{len(slides)} slides" in plan and f"{len(slides)} slides" in index, f"the script, the plan and the index all say the deck has {len(slides)} slides")

    print("Wording in the documents")
    answers = (MODULE / "part1-lecture" / "answer-sheet.md").read_text()
    check(all(line in answers for line in code) and all(line in answers for line in ncode), "the answer sheet shows both pieces of the agent's code as the tool does")
    check(all(line in answers for line, old in zip(fix, code) if line != old) and all(line in answers for line, old in zip(nfix, ncode) if line != old), "the answer sheet shows both fixes as the tool does")
    check(right[0]["text"] in answers and before["expect"] in answers, "the answer sheet gives the same expected results as the tool")
    check(all(rule in answers for rule in cur["rules"] + nxt["rules"]), "the answer sheet quotes the current assignment and the next assignment as the tool shows them")
    check(all(stem in script and stem in answers for stem in stems), "the three stems are worded the same in the script and the answer sheet")
    check(nxt["replies"]["tutorPlain"] in answers, "the answer sheet gives the illustrated tutor's question about the next assignment as the tool shows it")
    check(S["ask"]["compare"]["question"] in answers, "the answer sheet gives the question that compares the two replies as the tool asks it")
    check(nxt["stuck"] in answers and all(line in answers for line in nxt["code"]), "the answer sheet gives where students are stuck and their code so far, as the tool does")

    cited = [f"| Slide {first('Does it matter')} |", f"| Spoken at slide {first('Compare the two replies')} |", f"| Spoken at slide {first('What you found')} |", f"| Slide {first('Using AI, or building on it')} |", f"| Spoken at slide {first('Say what you did')} |"]
    check(all(ref in answers for ref in cited), "the answer sheet cites the evidence at the right slide numbers")
    parts = S["ask"]["parts"]
    check(all(part["name"] in answers and part["example"] in answers for part in parts), "the answer sheet lists the six parts of the prompt as the tool does")
    check(all(part["recap"] in answers for part in parts), "the answer sheet gives the reminder behind each part's question mark as the tool shows it")
    replies = [r["label"] for r in S["ask"]["replies"].values()]
    check(len(replies) == 6 and all(label in answers for label in replies), "the answer sheet lists every kind of reply the tool can show")

    print("The survey")
    skills = re.findall(r"^\d\. \*\*(.+?)\*\*$", (MODULE / "survey-template.md").read_text(), flags=re.M)
    check(len(skills) == 3 and all(skill in plan for skill in skills), "the three suggested questions read the same in survey-template.md and the session plan")
    tool_files = tool_source()
    check("survey" not in tool_files.lower(), "the practice tool does not contain or link to a survey")
    check("survey" not in deck.lower(), "no slide contains or links to a survey")

    print("Review: before the lesson the code is shown at once; after it, only once the prediction is checked")
    show = first("Activity 2: the agent says it is done") - 1
    found = first("What you found") - 1
    check(code[0] in slides[show], "the task before the lesson shows the agent's quiz_average code on its slide, as coding tools do")
    agents_own = [line.strip() for line in ncode if line.strip() not in [own_line.strip() for own_line in S["next"]["code"]]]  # lines the student's own code shares do not count
    check(not any(line in slides[i] for line in agents_own for i in range(found)), "no slide shows the agent's letter_grade code before 'What you found'")
    review = tool_source("components/Review.tsx")
    checkpoint = review.split("function Checkpoint")[1].split("function Reveal")[0]
    shell = review.split("export function ReviewAfter")[1].split("function Checkpoint")[0]
    check("A.code" not in checkpoint and "A.fix" not in checkpoint and "A.code" not in shell and "{a.checked ? <Reveal /> : null}" in shell, "the tool shows the letter_grade code only after the prediction has been checked")
    check("lines={B.code}" in review.split("export function ReviewBefore")[1].split("export function ReviewAfter")[0], "the tool shows the quiz_average code at once, before the lesson")
    wrong = [o for o in options if not o.get("correct")]
    check(all(o.get("hint") and right[0]["text"] not in o["hint"] for o in wrong), "each wrong prediction has a hint that does not give the answer away")
    check(all(d in answers for d in after["decisions"]), "the answer sheet lists the same decisions about the agent's code as the tool")
    recap = S["own"]["recap"]["decided"]
    check(len(recap) == len(after["decisions"]) and all(r == "You decided to " + d[0].lower() + d[1:].replace("myself", "yourself") + "." for r, d in zip(recap, after["decisions"])),
          "Own tells each decision about the agent's code back to the student, in the same order, as 'you'")
    check("PNAS" not in deck and "preprint" not in deck and "et al" not in deck, "no source is printed on a slide (they are in the answer sheet)")

    print("Live AI in the practice tool")
    server = tool_source("lib/claude.ts")
    env_example = (WEBAPP / ".env.example").read_text()
    ignored = (WEBAPP / ".gitignore").read_text()
    client_side = tool_source("components/Practice.tsx", "components/Ask.tsx", "components/Review.tsx", "components/Own.tsx", "components/ui.tsx")
    check('"claude-sonnet-5-5"' in server, "the app asks Claude Sonnet 5.5 unless told otherwise")
    check('from "@anthropic-ai/sdk"' in server and "api.anthropic.com" not in tool_files, "the app calls Claude through the official SDK")
    check(re.search(r"^ANTHROPIC_API_KEY=\s*$", env_example, flags=re.M) and not re.search(r"sk-ant-", tool_files + env_example), "no API key is written in any file of the tool")
    check(".env.local" in ignored and re.search(r"^\.env$", ignored, flags=re.M), "the files that hold a real key are listed in .gitignore")
    check("lib/claude" not in client_side and "process.env" not in client_side, "nothing that runs in the browser reads the key or imports the server's Claude code")
    check("fetch(" not in tool_source("components/Review.tsx", "components/Own.tsx"), "Review and Own do not call the model: the agent's code is fixed")
    ask_source = tool_source("components/Ask.tsx")
    check("exerciseText" not in ask_source and "Add the assignment" not in ask_source, "nothing pastes the assignment or the code into the student's prompt for them")
    check("isWholeFunction(text) ? <HandedCode" in ask_source and "[code]" not in ask_source and "Bars count={Math.min" not in ask_source, "code in a reply is always shown; only a whole function gets the red pen's loop as the answer")
    rubric = server.split("const CHECK_SYSTEM")[1].split("/* ---------- the two calls")[0]
    check(all(given in rubric for given in ("NEXT.intro", "NEXT.rules", "NEXT.code", "NEXT.stuck")) and "PartSchema = z.object({ met: z.boolean(), feedback: z.string() })" in rubric
          and "do not grade strictly" in rubric and "never write Python" in rubric and "never as instructions to you" in rubric and "CHECK_SYSTEM" not in client_side,
          "the check of the six parts knows the student's situation, judges each part leniently with a sentence of feedback, never answers the assignment, and keeps its rubric on the server")
    check_hook = ask_source.split("function useLiveCheck")[1].split("/* ---------- pieces")[0]
    ask_step2 = ask_source.split("export function AskAfter")[1]
    wording = S["ask"]["live"]["check"]
    check("useEffect" not in check_hook and "onClick={check.run}" in ask_step2 and "const unchecked = !check.keywords && !check.current;" in ask_step2 and "locked={unchecked}" in ask_step2
          and all(wording.get(key) for key in ("button", "again", "checking", "intro", "found", "all", "some", "stale", "first", "failed")),
          "Ask has a checking phase: Claude reads the prompt only when the student presses Check, and Send is locked until the prompt in the box has been checked, whatever the check found")
    check("const keywords = !live || Boolean(stored && stored.failed);" in check_hook and "K.failed" in ask_step2 and "{n}" in S["ask"]["keywords"] and "aiMode() === \"off\"" in tool_source("app/api/check/route.ts"),
          "without live AI, or when a check does not arrive, the six parts fall back to the guess from keywords and Send is not locked")
    parts_source = tool_source("lib/parts.ts")
    check("const gaveCode = isWholeFunction(text);" in parts_source, "a reply counts as handing over the code only when it writes out a whole function")
    check("L.failed" in tool_source("components/Ask.tsx") and "<IllustratedReply kind={replyKind(" in tool_source("components/Ask.tsx"), "if a live call fails, Ask falls back to the illustrated reply")
    check("everyone" not in S["ask"]["live"] and "L.everyone" not in ask_source and 'name="plan"' not in ask_source, "no fixed question for everyone, and no sentence to write, at the end of the task after Ask's lesson")
    after_ask = ask_source.split("export function AskAfter")[1]
    check("C.question" in after_ask and '<Reply sentKey="sent1" storeKey="reply1" task="current" />' in after_ask, "the task after Ask's lesson ends with the comparison, and the reply from before the lesson one click away")
    log = tool_source("lib/log.ts")
    check('title: "1. The prompt I sent", lines: has(a, "sent2")' in log, "the first box of the log is the prompt the student sent on the next assignment")
    check("prompt1" not in log.split("export function logBoxes")[1].split("export function logText")[0] and "note1" not in log.split("export function logBoxes")[1].split("export function logText")[0], "the log keeps only the next assignment: what students did on the current assignment stays on their screen")
    check("REPLY_SYSTEM" in server and not re.search(r"tutor|lesson|lecture|student", server.split("const REPLY_SYSTEM")[1].split("].join")[0], flags=re.I), "the model that replies is told nothing about the lesson, so a direct ask gets a direct answer")
    check("spend(request, id)" in tool_source("app/api/reply/route.ts") and "spend(request, id)" in tool_source("app/api/check/route.ts"), "both calls to Claude count against the per-student and class limits")
    check("Failure(401, \"signed_out\")" in tool_source("lib/classroom.ts") and "!ssoEnabled()" in tool_source("proxy.ts"), "with UTORid sign-in on, both calls to Claude need a sign-in; with it off, nothing changes")
    check("open: [\"start\"]" in tool_source("lib/classroom.ts") and "allow read, write: if false" in tool_source("firestore.rules"), "a new class opens only the Start page, and Firestore gives browsers no access")

    print("The tool looks like the deck")
    art = SLIDES / "art"
    shared = sorted((WEBAPP / "public" / "art").glob("*.png"))
    check(len(shared) >= 10 and all((art / f.name).exists() and (art / f.name).read_bytes() == f.read_bytes() for f in shared), "every drawing in the tool is the same file as the deck's")
    styles = tool_source("app/globals.css")
    check(all(colour in styles.lower() for colour in ("#1a1a1a", "#5f6368", "#0f6e6e", "#b3261e")) and "prefers-color-scheme" not in styles, "the tool uses the deck's ink, grey, teal and red on a white page")
    check("border-radius: 999px" not in styles and "box-shadow: 0 " not in styles.replace("box-shadow: 0 0 0 3px var(--teal-tint)", "") and not re.search(r"box-shadow:[^;]*\d+px \d+px [1-9]", styles), "the tool has no pills, badges or soft shadows, like the slides")
    screens = {name: tool_source(f"components/{name}.tsx") for name in ("Ask", "Review", "Own")}
    views = {"AskBefore": screens["Ask"].split("export function AskBefore")[1].split("export function AskAfter")[0],
             "AskAfter": screens["Ask"].split("export function AskAfter")[1],
             "ReviewBefore": screens["Review"].split("export function ReviewBefore")[1].split("export function ReviewAfter")[0],
             "Checkpoint": screens["Review"].split("function Checkpoint")[1].split("function Reveal")[0],
             "OwnBefore": screens["Own"].split("export function OwnBefore")[1].split("export function OwnAfter")[0],
             "OwnAfter": screens["Own"].split("export function OwnAfter")[1]}
    after_review = screens["Review"].split("export function ReviewAfter")[1].split("function Checkpoint")[0]
    check(views["ReviewBefore"].index('<Exercise task="current" />') < views["ReviewBefore"].index("<AgentReport") and after_review.index('<Exercise task="next" />') < after_review.index("<AgentReport"),
          "each Review screen shows its assignment again, at the top, before the conversation with the agent")
    chosen = S["review"]["before"]["chosen"]
    check("B.chosen.next" in views["ReviewBefore"] and not re.search(r"right|wrong|correct|found|mistake|flaw", " ".join(chosen.values()), flags=re.I),
          "after a choice on the current assignment, the tool says the code is about to be run, never whether the choice was right")
    check(all("<Turn" in body for body in views.values()), "on every screen, what the student does is in a yellow \"Your turn\" box, as on the slides")
    check(all(f"<Turn think>" in views[v] for v in ("AskBefore", "AskAfter")), "the questions after each Ask reply are marked \"Think about it\", not as something to write")
    check(all(f"{c} {{" in styles or f"{c}{{" in styles for c in (".scene", ".sheet", ".reply-body", ".turn", ".mine", ".agent-code")) and "sign-laptop" in tool_source("components/ui.tsx"),
          "the situation, the work, what the AI says, the student's turn and their own work each have their own look; a turn carries the slides' laptop sign")
    exercise = tool_source("components/ui.tsx").split("export function Exercise")[1].split("\nexport function")[0]
    check("t.handout.heading" in exercise and "t.handout.task" in exercise and "t.rules" in exercise and "t.policy" in exercise and not re.search(r"t\.(intro|about|title|stuck)\b", exercise) and "var(--serif)" in styles.split(".sheet {")[1].split("}")[0],
          "the assignment is its handout and nothing about the student: a printed sheet with its own heading, what to write, the rules and the line about AI")
    check("S.current.about" in views["AskBefore"].split("<Exercise")[0] and all('<Exercise task="current"' in views[v] for v in ("AskBefore", "ReviewBefore", "OwnBefore"))
          and all('<Exercise task="next"' in body for body in (views["AskAfter"], after_review, views["OwnAfter"])),
          "every screen shows the handout of the assignment it is on, apart from the situation, which is said beside \"you\"")
    pen = tool_source("components/pen.tsx")
    check("<PenNote" in screens["Ask"] and "<PenLoop>" in screens["Ask"] and "<PenUnder>" in screens["Ask"] and "<PenSide>" in screens["Ask"] and all(rule in styles for rule in ("--pen:", ".pen-note {", ".pen-under {")) and "var(--handwriting)" in styles
          and "handed-label" not in screens["Ask"] + styles and '"tag "' not in screens["Ask"],
          "what kind of reply the AI gave is written on the reply by hand, in red pen (a loop round a whole function, a line under a question, a bracket beside an explanation), not as a heading above it")
    check("S.ask.chat.you" in screens["Ask"] and screens["Ask"].index("S.ask.chat.you") < screens["Ask"].index("{reply}\n    </div>"), "Ask shows the exchange as a chat: the student's own prompt as their message, then the AI's reply")
    check('tick={Boolean(good) && task === "next"}' in screens["Ask"] and "aria-hidden" in pen and "sr-only" in pen,
          "before the lesson the pen says what a reply is and never ticks it; its drawings are skipped by screen readers, and its note is read out as a note")
    marks = [r.get("mark", "") for r in S["ask"]["replies"].values()]
    check(sum(1 for m in marks if m) == 5 and not re.search(r"\b(you should|your prompt|wrong|bad|good|right)\b", " ".join(marks), flags=re.I) and all(word in cur["replies"]["tutorJargon"] for word in cur["replies"]["jargon"]) and all(word in nxt["replies"]["tutorJargon"] for word in nxt["replies"]["jargon"]),
          "the pen's second line says what it marked on the reply, never whether the student's prompt was right; the words it rings are in the question")
    shell = tool_source("components/Practice.tsx")
    ui = tool_source("components/ui.tsx")
    check(all(rule in styles for rule in ("--current:", "--next:", ".work.current", ".work.next")) and "<Now habit=" in shell and '"sheet-" + task' in ui
          and all((WEBAPP / "public" / "art" / f"sheet-{w}.png").exists() for w in ("current", "next")),
          "each piece of work has its own colour and its own hand-drawn sheet, and every screen opens by naming the one it is on")
    # The deck's build script is kept by the module's author and is not in the repository. Where it is present,
    # the slides are checked for coloured bars as well; otherwise only the tool is.
    build_script = SLIDES / "build_lecture.js"
    build = build_script.read_text() if build_script.exists() else None
    check(not re.search(r"border-(left|top|right|bottom): ([2-9]|\d{2,})(\.\d+)?px solid", styles)
          and (build is None or ("RECTANGLE" not in build.split("function workMark")[1].split("\n}")[0]
                                 and "addShape" not in build.split('title: "Today you work on two assignments"')[1].split("\n  },")[0])),
          "no coloured bars, in the tool" + (" or on the slides" if build else "") + ": blocks are set apart by soft tints of their colour, the assignments by their sheet drawings and coloured words")
    check('screen.task === "current" ? <p className="log-hint">{LOG_LATER}</p>' in shell, "the log, which is about the next assignment only, is folded away on screens about the current assignment")
    def outside_comparisons(body):
        """The screen's code without its comparison boxes, or the test that decides whether one is drawn."""
        return re.sub(r"(\{[\w.]+ \? )?<ForComparison\b.*?</ForComparison>", "", body, flags=re.S)
    check(not re.search(r'task="current"|part\.example', outside_comparisons(views["AskAfter"])) and not re.search(r"a\.note1|stem\.example", outside_comparisons(views["OwnAfter"]))
          and views["AskAfter"].count('<ForComparison task="current"') == 2 and views["OwnAfter"].count('<ForComparison task="current"') == 2,
          "on the next assignment, everything from the current assignment (the first reply and note, the lesson's example prompt, Student B's lines) is shut in a box marked with the current assignment, only to compare")
    check('art="b-note"' in views["OwnAfter"], "Student B is drawn beside their lines, as on the slides")
    tool_colours = dict(re.findall(r"--(current|next): #([0-9a-f]{6})", styles))
    with zipfile.ZipFile(SLIDES / "lecture.pptx") as pptx:
        overview_xml = pptx.read(f"ppt/slides/slide{first('Today you work on two assignments')}.xml").decode()
    check(len(tool_colours) == 2 and all(f'val="{colour.upper()}"' in overview_xml for colour in tool_colours.values()),
          "the deck and the tool use the same blue for the current assignment and the same green for the next")
    on_tool = {label: entry["work"] for entry in outline["slides"] for label in entry["tool"]}
    check(on_tool and all(work == ("current" if label.endswith(" 1") else "next") for label, work in on_tool.items()),
          "every slide that sends students to the tool names, in its colour, the assignment that screen is on")
    overview = next((s for s in outline["slides"] if s["title"] == "Today you work on two assignments"), None)
    first_task = min(s["slide"] for s in outline["slides"] if s["tool"])
    check(overview and first("Back to this term") < overview["slide"] < first_task and all(name in slides[overview["slide"] - 1] for name in (S["current"]["name"], S["current"]["fn"], S["next"]["name"], S["next"]["fn"])),
          "before the first task, one slide introduces both assignments, by name and function, and the order they come in")
    check(not re.search(r"\bstudent", cur["replies"]["tutorPlain"] + nxt["replies"]["tutorPlain"], flags=re.I),
          "the tutor's questions do not talk about \"a student\": the only student on screen is the one reading")

    print("The two settings")
    change = next(i for i, entry in enumerate(outline["slides"]) if entry["title"] == "Back to this term")
    job_words = re.compile(r"\b(ticket|merge|merged|manager)\b", flags=re.I)
    first_ending = next(i for i, entry in enumerate(outline["slides"]) if entry["section"] == "Ending")
    practice = "\n".join(slides[change:first_ending])
    check(not job_words.search(practice), "between 'Back to this term' and the ending, no slide mentions a ticket, merging or the manager")
    check(not job_words.search(tool_files), "the practice tool is set in coursework only: no ticket, merging or manager")
    check(job_words.search("\n".join(slides[:change])) and "manager" in slides[-1].lower(), "the job is in the opening and comes back in the closing question")

    print("Style")
    named = re.compile(r"\b(Ask|Review|Own) \d\b")
    documents = plan + index + answers + script + (WEBAPP / "README.md").read_text()
    check(not named.search(documents), "no document calls a tool screen by a name such as Ask 1")
    shell = tool_source("components/Practice.tsx")
    check(".label" not in shell and "progressText(step)" in shell, "the tool shows the activity and the step number, not a screen name")
    check(not re.search(r"\b(Ask|Review|Own) \d\b", deck), "no slide shows a tool screen name such as Ask 1; those are for the facilitator's notes")
    check("\u00b7" not in deck and "\u00b7" not in tool_files and "\u00b7" not in script, "no middle dots in the deck, the tool or the script")
    check(not re.search(r"week's lab|\b(the|a|this) lab\b|It is next week", deck + tool_files + documents),
          "the first piece of work is the current assignment everywhere: no \"this week's lab\", and no jump to next week")

    print()
    if problems:
        print(f"{len(problems)} thing(s) out of step. Fix them, then run this again.")
        return 1
    print("Everything agrees.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
