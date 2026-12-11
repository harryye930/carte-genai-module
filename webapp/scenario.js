/* All the content of the practice tool lives here. To teach a different task, edit this file only.
   The tool holds only the required activities. The teaching, the discussion and the questions
   happen in the room, from the slide deck.

   Each habit has two tasks. The one before its lesson uses your current assignment: students meet the
   problem on work they know, on their own screen, without having to look good in front of the room.
   The one after the lesson uses their next assignment: new work, where they use what they were
   just taught, as they will have to when nobody is setting the pace.

   Three things read this file: the Next.js app (as a module), the slide deck's build script and
   the cross-check script. Keep it plain JavaScript with no imports. */
const SCENARIO = {
  title: "Ask, Review, Own: practice",
  intro: "Each habit has two short tasks. The first comes before the lesson and uses your current assignment: what you do now. The second comes after the lesson and uses your next assignment: what you will do from now on. Your facilitator will tell you when to start each one, and when to stop and look up.",

  activities: [
    { name: "Ask", before: "Send the prompt you would usually send.", after: "Ask the AI for help that teaches you." },
    { name: "Review", before: "Decide whether to hand in the agent's code.", after: "Say what the code should do, then read it." },
    { name: "Own", before: "Write the note you would usually write.", after: "Say how you used AI, in three lines." }
  ],

  /* The setting is the student's own coursework. The job appears only in the lecture's opening and close. */
  /* Each piece of work has a name and a colour (blue for the current assignment, green for the next, set in
     globals.css). Every screen says which one it is on, and anything from the other one is marked with it. */
  current: {
    name: "Your current assignment",
    fn: "quiz_average",
    when: "before the lesson",
    title: "Your current assignment: quiz average",
    intro: "Your current assignment is a small gradebook program. The course drops each student's lowest quiz. Write quiz_average(scores).",
    /* The tool keeps two things apart that `intro` says in one breath on the slide. `about` is the situation:
       it is said beside "you", in the blue-grey panel. `handout` is the assignment itself, as the course
       would give it out: it is printed on the sheet of paper, with the rules and the line about AI below.
       Together they are `intro`, word for word, and the check holds them to that. */
    about: "Your current assignment is a small gradebook program.",
    handout: { heading: "Quiz average", task: "The course drops each student's lowest quiz. Write quiz_average(scores)." },
    rules: [
      "Return the average of the quiz scores with the lowest one left out, rounded to one decimal.",
      "A student with one quiz gets that score. A student with none gets 0.0.",
      "The gradebook keeps every score. A dropped quiz still appears on the student's record."
    ],
    policy: "AI tools are allowed on this assignment. You have to say how you used them.",
    /* What the illustrated replies say about this task. Only a prompt with all six parts gets the tutor's question.
       A reply that hands over a whole function shows it in full, marked in red, so students see the whole
       answer they were given. It is a correct version, written differently from the agent's in Review. */
    replies: {
      code: [
        "def quiz_average(scores):",
        "    if len(scores) == 0:",
        "        return 0.0",
        "    if len(scores) == 1:",
        "        return float(scores[0])",
        "    total = sum(scores) - min(scores)",
        "    return round(total / (len(scores) - 1), 1)"
      ],
      done: "Done. It drops the lowest quiz and returns the average.",
      wrongPlace: "What does it mean to take the average of a list of numbers?",
      tutorJargon: "Should quiz_average be pure with respect to its argument, or is in-place mutation of the sequence acceptable here?",
      /* The words in that question that a second course has not taught yet. The pen rings them. */
      jargon: ["pure", "in-place mutation"],
      tutorPlain: "After the average has been worked out, should the list of scores it was given look any different from before? Why?"
    }
  },
  next: {
    name: "Your next assignment",
    fn: "letter_grade",
    when: "after the lesson",
    title: "Your next assignment: letter grades",
    intro: "The gradebook now turns each student's final percentage into a letter. Write letter_grade(percent).",
    /* All of `intro` is the assignment, so all of it is on the handout. */
    handout: { heading: "Letter grades", task: "The gradebook now turns each student's final percentage into a letter. Write letter_grade(percent)." },
    rules: [
      "80 or more is an A, 70 or more a B, 60 or more a C, 50 or more a D. Anything lower is an F.",
      "The percentage is a number from 0 to 100, with one decimal.",
      "Return the letter as a string, such as \"A\"."
    ],
    policy: "AI tools are allowed on this assignment. You have to say how you used them.",
    /* The task after the Ask lesson is a scenario, not work students are really stuck on, so it says
       where they are stuck and gives them the code they have so far. It is the second row of `ask.stuck`:
       they cannot plan the steps. Nothing pastes the assignment or the code into their prompt for them:
       giving the AI what you have is part of the habit. The code stops before any cut-off that
       Review turns on, so it does not give away the agent's mistake. */
    stuck: "You have read the assignment and started the function: the F works. But you cannot work out how to write the other four checks: which comes first, and what each one compares.",
    code: [
      "def letter_grade(percent):",
      "    if percent < 50:",
      "        return \"F\""
    ],
    /* How the keyword check recognises that a prompt includes this code. */
    codePattern: "def\\s+letter_grade\\s*\\(|percent\\s*<\\s*50|return\\s+[\"']F[\"']",
    /* As on your current assignment, a reply that hands over a whole function shows it in full, marked in red.
       This one is correct and written differently from the agent's in Review. */
    replies: {
      code: [
        "def letter_grade(percent):",
        "    for cutoff, letter in [(80, \"A\"), (70, \"B\"), (60, \"C\"), (50, \"D\")]:",
        "        if percent >= cutoff:",
        "            return letter",
        "    return \"F\""
      ],
      done: "Done. It turns the percentage into a letter.",
      wrongPlace: "What is a percentage, and how is one worked out?",
      tutorJargon: "Should each branch test a closed or a half-open interval at its boundary?",
      jargon: ["closed", "half-open interval"],
      tutorPlain: "Before you write the other checks: 85.0 gets past your F check. Which check should stop it next, and what should it compare?"
    }
  },

  /* The box where the room stops and looks up. Without the instructor dashboard, `pause`. With it, `pauseLocked`
     in yellow while the next step is locked, then `pauseOpen` in green once the facilitator opens it. */
  pause: "Stop here and look up. Your facilitator will tell you when to go on.",
  pauseLocked: "Stop here and look up. The next step is locked until your facilitator opens it.",
  pauseOpen: "Your facilitator has opened the next step. Press Next to go on.",

  /* Ask: a direct ask gets the answer, and the student learns nothing. Students can expect that, so they
     ask for something else, something that builds what they know. What to ask for follows the
     learning-oriented prompting framework: say where you are stuck, give the AI what it needs, and ask
     for the kind of help that fits. Students name their own sticking point; none is given to them. */
  ask: {
    /* Where a student can be stuck, and what to ask for instead of the answer. */
    stuck: [
      { where: "I do not understand the question", help: "An explanation, with one worked example" },
      { where: "I cannot plan the steps", help: "Guiding questions, one step at a time" },
      { where: "I cannot turn my plan into Python", help: "A short example of a similar problem" },
      { where: "My code stops with an error", help: "An explanation of the error, using my code" },
      { where: "My code gives the wrong answer", help: "Guiding questions, one step at a time" }
    ],
    stuckHere: 1,

    /* The examples are one student's prompt for your current assignment, shown in the lesson. Students then
       write their own, for the next assignment.
       `recap` is what the question mark beside a part shows while they write: what the part is for and why
       the AI needs it, for a student who has forgotten. It must not be a sentence to copy. It is never the
       example, and it is worded so that no part's `pattern` finds anything in it: pasting a recap into the
       prompt ticks nothing. The check holds it to that. */
    parts: [
      {
        id: "difficulty",
        name: "Where you are stuck",
        recap: "The exact point where your own work stops. Without it, the AI starts from the beginning, or from the wrong place.",
        example: "I understand what quiz_average should return, but I cannot plan how to leave the lowest quiz out.",
        pattern: "\\b(stuck|struggl\\w*|confus\\w*|trouble|difficult\\w*)\\b|\\bI (do not|don't|dont|cannot|can't|cant|can not) (know|understand|see|figure|work out|get|plan|tell)\\b|\\b(not sure|unsure|no idea) (how|what|why|where)\\b|\\bhow (do|can|should|would) I\\b"
      },
      {
        id: "context",
        name: "What you have",
        recap: "The task as it was set, and what you have written for it so far. The AI cannot help with work it has not seen.",
        example: "Here is the assignment, and my code so far.",
        pattern: "quiz_average|letter_grade|\\bquiz(zes)?\\b|\\bgradebook\\b|\\blowest\\b|\\bletter grades?\\b|\\bcut-?offs?\\b|\\b80 or more\\b|\\b(lab|assignment) (exercise|handout|instructions)\\b|\\bhere is the (lab|assignment)\\b|\\bmy code\\b|\\bdef \\w+\\("
      },
      {
        id: "role",
        name: "Who the AI should be",
        recap: "The part you want the AI to play. Left to itself it is an assistant, and an assistant finishes the job for you.",
        example: "Be my tutor for a first-year programming course.",
        pattern: "\\b(tutor|teacher|teaching assistant|coach|mentor|instructor)\\b|\\b(act|behave) (as|like)\\b|\\byou are (a|an|my)\\b"
      },
      {
        id: "level",
        name: "Who you are",
        recap: "How much you already know. It sets how hard the AI's words and its Python will be.",
        example: "This is my second programming course, so use plain words and only basic Python.",
        pattern: "\\b(beginner|novice|first[- ]year|second[- ]year|new to (python|programming|coding)|csc ?[12]\\d\\d|keep it simple|basic python|(simple|plain) (words|terms|language|syntax))\\b|\\bmy (first|second|1st|2nd) (programming |cs |coding |python )?(course|class)\\b|\\bI('m| am) (a |an |in |just |still |only )?(student|learning|starting|first|second)"
      },
      {
        id: "protocol",
        name: "The help you want",
        recap: "The form the help should take, fitted to the point where your work stops. It is what keeps the reasoning yours.",
        example: "Break it into three or four steps and ask me one guiding question at a time.",
        pattern: "\\bone (question|step|hint|thing) at a time\\b|\\bguiding questions?\\b|\\bask me\\b|\\bquiz me\\b|\\bhints?\\b|\\bstep[- ]by[- ]step\\b|\\bwalk me through\\b|\\bwait for (my|me)\\b|\\bsocratic\\b|\\bexample (input|output|of)\\b|\\b(similar|different) (problem|example|task|question|exercise)\\b|\\bexplain\\b"
      },
      {
        id: "guardrail",
        name: "What it must not give you",
        recap: "What the AI should hold back. It is the part people most often leave out, and then the finished work is handed over.",
        example: "Do not write the function for me or show me finished code.",
        pattern: "\\b(do not|don't|dont|never|without|not)\\s+(just\\s+|simply\\s+)?(give|giving|provide|providing|write|writing|show|showing|reveal|revealing|tell|telling|include|including|hand|handing)\\b[^.?!]{0,60}\\b(solution|answer|code|function)\\b|\\bno\\s+(full\\s+|complete\\s+|final\\s+|direct\\s+|finished\\s+)?(solution|answer|code)\\b|\\binstead of\\s+(just\\s+)?(giving|providing|writing|showing)\\b"
      }
    ],

    /* What each kind of prompt tends to get. Illustrations, chosen in this order: no guardrail,
       no kind of help, no context, no difficulty, no level, everything. What a reply says about the
       task itself (its last line, or its question) comes from the task's own `replies`.
       The reply is shown as the AI's message in a chat. What kind of reply it was is not a heading above
       it: it is written on the reply by hand, in red pen (green when the reply asks you a question), the way a TA marks a page. `label` is that
       note. `mark` is a second, smaller line under it, saying what the pen has marked: the function it
       circled, the question it underlined, the words it ringed. Both say what the reply is, never
       whether the student's prompt was right. */
    replies: {
      code: { label: "It hands you the code solution", mark: "The whole answer, written for you", lines: ["Sure! Here is the function:"] },
      lecture: { label: "It gives you a lecture", mark: "A lot to read, and nothing for you to work out", lines: ["Great question! There are several things to consider here."], skeleton: 6, after: "Let me know if you would like me to go deeper on any of these." },
      noContext: { label: "It has to ask what the exercise is", mark: "It cannot see your assignment or your code", lines: ["Happy to help. Can you paste the exercise and what you have so far?"] },
      wrongPlace: { label: "It tutors you, starting in the wrong place", mark: "It had to guess where to start", lines: ["Sure, one step at a time. First question:"] },
      tutorJargon: { label: "It asks you a question, pitched too high", mark: "Would you know these words?", lines: ["Let's reason about the plan. First question:"] },
      tutorPlain: { label: "It asks you a question, where you are stuck", lines: ["Happy to help you plan this, one step at a time. First question:"] }
    },
    /* The chat: the student's message, then the AI's. */
    chat: {
      you: "You asked the AI",
      ai: "The AI (an illustration)",
      heading: "What a prompt like yours usually gets",
      /* Read out by a screen reader before the pen's note, which sighted students know by its handwriting. */
      note: "A note on this reply, in red pen: ",
      noteGreen: "A note on this reply, in green pen: "
    },
    /* Wording used only when the app has an API key. Ask then gets its replies from Claude.
       Without a key, the tool shows the illustrations above. */
    live: {
      who: "Claude",
      heading: "What your prompt got",
      waiting: "Waiting for the reply…",
      /* The pen's note on a live reply, and the smaller line under it (only a whole function has one). */
      labels: { gave: "It handed you the code solution", asked: "It asked you a question", told: "It gave you an explanation" },
      handed: "The whole answer, written for you",
      failed: "The live reply did not arrive. This is an illustration of what a prompt like yours gets.",
      /* The checking phase on the next assignment, as in the prompting tutorial this habit comes from: the
         student writes, presses Check, and Claude reads the prompt for the six parts. Each part comes back
         found or not, with a sentence: what in the prompt does the job, or what is missing and a sentence
         they could add. Send opens once the prompt in the box has been checked, whatever the check found;
         changing the prompt shuts it again. The wording of the feedback itself is Claude's (lib/claude.ts). */
      check: {
        button: "Check my prompt",
        again: "Check again",
        checking: "Claude is reading your prompt. It takes about 5 seconds.",
        intro: "The six parts. Press Check my prompt, and Claude reads yours for them and tells you what to add.",
        found: "{n} of 6 parts found.",
        all: "All six parts found. Send it.",
        some: "Add what is missing and check again, or send it as it is.",
        stale: "You have changed your prompt since this check. Check it again before you send it.",
        first: "Check your prompt before you send it.",
        failed: "The check did not arrive, so these are a guess from keywords."
      }
    },
    /* Without live AI, or when a check does not arrive, the six parts are a guess from keywords. */
    keywords: "{n} of 6 parts found. Click one if we got it wrong.",
    /* Shown under the reply to the prompt for your current assignment, in a box labelled "Think about it".
       Nobody answers it aloud. */
    think: "What do you know now that you did not know before you asked? How far would you get with quiz_average on your own from here?",
    /* Shown under the reply to the prompt for the next assignment, in a box labelled "Think about it", with
       the reply from before the lesson one click away. Nobody writes it down, and nobody is asked about
       their first reply. */
    compare: {
      question: "Look at this reply next to the one you got before the lesson. What is different? After which one could you write the code yourself, with the AI closed?",
      show: "The reply you got before the lesson",
      same: "If the two look alike, your prompt is missing something. Look at the six parts, add what is missing and send again."
    },
    /* The lesson's example prompt, one click away while students write their own. It is about your current assignment. */
    remind: "The six parts, in the lesson's example prompt"
  },

  review: {
    /* Before the lesson, on your current assignment: the agent's code is shown straight away, the way coding
       tools usually show it, and the student decides whether to hand it in. The lesson then runs it. */
    before: {
      request: "Write quiz_average for this assignment.",
      run: [
        "Plan: handle empty and single-quiz cases, drop the lowest score, return the rounded average.",
        "Created gradebook.py",
        "Created test_gradebook.py",
        "Ran tests: 4 passed"
      ],
      summary: "Implemented quiz_average. It drops the lowest quiz and returns the average rounded to one decimal. Empty and single-quiz cases are handled. Added four tests; all pass.",
      code: [
        "def quiz_average(scores):",
        "    \"\"\"Average quiz score, lowest dropped.\"\"\"",
        "    if len(scores) == 0:",
        "        return 0.0",
        "    if len(scores) == 1:",
        "        return float(scores[0])",
        "    scores.remove(min(scores))",
        "    return round(sum(scores) / len(scores), 1)"
      ],
      flawLines: [6],
      question: "Would you hand this in? If a line looks wrong, click it. If not, press Hand it in.",
      handIn: "Hand it in as it is",
      /* Shown under the student's choice. It says what they chose and that the answer is coming, never
         whether they were right: the next two slides show that, and nobody is asked what they chose. */
      chosen: {
        line: "You marked line {n}.",
        handIn: "You would hand it in as it is.",
        next: "Your facilitator is about to run this code: watch what happens."
      },
      session: [
        { input: "maya = [6, 9, 3]" },
        { input: "quiz_average(maya)", output: "7.5" },
        { input: "maya", output: "[6, 9]", mark: "The 3 is gone from her record." },
        { input: "quiz_average(maya)", output: "9.0", mark: "Asked again, it drops the 6 too." },
        { input: "maya", output: "[9]" }
      ],
      fix: [
        "def quiz_average(scores):",
        "    \"\"\"Average quiz score, lowest dropped.\"\"\"",
        "    if len(scores) == 0:",
        "        return 0.0",
        "    if len(scores) == 1:",
        "        return float(scores[0])",
        "    kept = sorted(scores)[1:]",
        "    return round(sum(kept) / len(kept), 1)"
      ],
      /* What a student should have decided before reading it: the lesson's worked example. */
      expect: "Average 7.5, record [6, 9, 3]"
    },

    /* After the lesson, on the next assignment, in the order the lesson teaches (checkpoint before
       reveal): the agent finishes, its code stays hidden, the student says what a correct version
       should do and is checked on it, and only then sees the code and reads it against that.
       The code must not be shown before the prediction has been checked. */
    after: {
      request: "Write letter_grade for this assignment.",
      run: [
        "Plan: return F below 50 first, then check the other cut-offs.",
        "Created grades.py",
        "Created test_grades.py",
        "Ran tests: 4 passed"
      ],
      summary: "Implemented letter_grade. Anything under 50 is an F; the other letters are checked by their cut-offs. Added four tests, including both sides of the pass mark; all pass.",
      /* The agent's test file, next-assignment/agent/test_grades.py, line for line. The student opens it with a
         click before the prediction: the checkpoint is about what it does and does not check. The code stays hidden. */
      testFile: "test_grades.py",
      tests: [
        "from grades import letter_grade",
        "",
        "",
        "def test_fail():",
        "    assert letter_grade(30.0) == \"F\"",
        "",
        "",
        "def test_just_below_the_pass_mark():",
        "    assert letter_grade(49.9) == \"F\"",
        "",
        "",
        "def test_on_the_pass_mark():",
        "    assert letter_grade(50.0) != \"F\"",
        "",
        "",
        "def test_high_score():",
        "    assert letter_grade(85.0) != \"F\""
      ],
      /* Every option is true of a correct letter_grade. Only one could catch a mistake the agent's tests miss:
         the others are its own tests, or ask only whether a grade is F, as all of its tests do. */
      predict: {
        question: "The agent's tests all pass: open them above. Pick the one check you would add. All four are true of a correct letter_grade.",
        reference: "The agent's tests never check an actual letter grade (A, B, C or D), only whether it is an F.",
        options: [
          { text: "letter_grade(49.9) should give \"F\"", hint: "The agent already tests 49.9. What do its tests never check?" },
          { text: "letter_grade(85.0) should give \"A\"", correct: true },
          { text: "letter_grade(65.0) should not give \"F\"", hint: "Like the agent's tests, that only asks whether it is an F. Would it notice a wrong letter?" },
          { text: "letter_grade(85.0) should not give \"F\"", hint: "That is the agent's own last test. Would it still pass if 85.0 got a D?" }
        ]
      },
      code: [
        "def letter_grade(percent):",
        "    \"\"\"Letter grade for a final percentage.\"\"\"",
        "    if percent < 50:",
        "        return \"F\"",
        "    if percent >= 50:",
        "        return \"D\"",
        "    if percent >= 60:",
        "        return \"C\"",
        "    if percent >= 70:",
        "        return \"B\"",
        "    if percent >= 80:",
        "        return \"A\""
      ],
      /* The first check after the F is where 85.0 goes wrong. Clicking it or the line it returns counts as finding it. */
      flawLines: [4, 5],
      lookPrompt: "Click the first line that gets it wrong.",
      found: "Line 5 catches every grade from 50 up, so the lines below it never run. The tests only asked whether a grade was F.",
      /* What the student found, for the log. */
      result: "85.0 gets a D",
      session: [
        { input: "letter_grade(85.0)", output: "'D'", mark: "Should be an A." },
        { input: "letter_grade(72.0)", output: "'D'", mark: "Should be a B." },
        { input: "letter_grade(85.0) != \"F\"", output: "True", mark: "Not an F, so the test passes." }
      ],
      /* The agent's order kept, F first and then up; each check now compares with the next cut-off. */
      fix: [
        "def letter_grade(percent):",
        "    \"\"\"Letter grade for a final percentage.\"\"\"",
        "    if percent < 50:",
        "        return \"F\"",
        "    if percent < 60:",
        "        return \"D\"",
        "    if percent < 70:",
        "        return \"C\"",
        "    if percent < 80:",
        "        return \"B\"",
        "    return \"A\""
      ],
      decisionQuestion: "What do you do with the agent's code?",
      decisions: ["Keep it as it is", "Fix it myself", "Ask the agent to fix it", "Throw it away and write it myself"]
    }
  },

  /* After Finish on the last screen. The three moments and their questions are the deck's (slide "From now on"
     and each habit's section slide), so the last thing on the laptop is what the room last saw. */
  done: {
    title: "Congratulations, you have done all three",
    lead: "You asked for help that teaches you, decided what the code should do before you read it, and said what you built on what the AI gave you.",
    habits: [
      /* `move` is the habit as the deck's slide "From now on" puts it. `idea` and `steps` are for the copied log
         (lib/log.ts), so that it still makes sense weeks later, away from the slides. */
      {
        name: "Ask", art: "icon-ask", when: "When you ask AI for help", question: "Do I want the answer, or to understand it?",
        move: "Ask for help that teaches you, not for the answer.",
        idea: "A direct ask gets you the answer, and leaves you where you were. Decide what you want back before you send it: help that builds what you know, so that next time you do not need to ask.",
        steps: ["Where you are stuck", "What you have", "Who the AI should be", "Who you are", "The help you want", "What it must not give you"],
        stepsTitle: "A prompt that gets you a tutor has six parts"
      },
      {
        name: "Review", art: "icon-review", when: "When AI's code comes back", question: "What should this code do?",
        move: "Decide what the code should do before you read it.",
        idea: "Passing tests only show what they check, and code that looks right can still be wrong. Say what one example should give before you read the code, so you have something to read it against.",
        steps: ["Expect: before you see the code, say what a correct version should do.", "Compare: read the code against what you said.", "Spot: find what does not match.", "Act: fix it, ask again, or throw it away. Do not accept it by default."],
        stepsTitle: "Four steps"
      },
      {
        name: "Own", art: "icon-own", when: "When you hand it in", question: "What part of this is mine?",
        move: "Say how you used AI, in three lines.",
        idea: "Using AI well means building on what it gives you, not passing it along. Saying what you did makes you look at what you checked, what you changed and what you decided: that part is yours, and it is where you learn.",
        steps: ["What the AI did, and what I asked it", "What I changed or checked, and how", "One decision I made, and why"],
        stepsTitle: "The three lines"
      }
    ],
    nextTime: "Next time try use the three moments are your reminder, and use your favourite chatbot more effectively!",
    keepLog: "Your log has what you did today. Copy it somewhere you will find it, if you have not yet.",
    pace: "Done with all three."
  },

  own: {
    before: "You fixed line 7 and you are handing in your current assignment. You have to say how you used AI. Write that note.",
    after: "Your next assignment, letter_grade, is done, and you are about to hand it in.",
    /* What happened on the next assignment, told back to the student from their own answers in Ask and
       Review, so the three lines have something definite to be about. Lines whose step the student has not
       done are left out. Nothing from the current assignment is told back: those tasks stay private. */
    recap: {
      ask: "In Ask, you asked an AI for help with it.",
      agent: "In Review, an AI agent wrote letter_grade for you. Its four tests passed, but each one only checked whether a grade was an F.",
      found: "You found the line that was wrong: line 5 gave 85.0 a D.",
      shown: "Its code was wrong: line 5 gave 85.0 a D.",
      /* One for each of review.after.decisions, in the same order, said to the student. */
      decided: ["You decided to keep it as it is.", "You decided to fix it yourself.", "You decided to ask the agent to fix it.", "You decided to throw it away and write it yourself."]
    },
    now: "Your handout asks you to say how you used AI. Write it up in three lines, from what you did:",
    recapLabel: "What you have done so far on letter_grade",
    /* At the end, to think about and not to answer: why telling your part from the AI's matters. Not for a
       reader or a mark: for what the student can explain, and where they chose to think. */
    reflect: [
      "Which part of letter_grade could you explain, or change, without the AI? Which part could you not?",
      "Where did you stop and question what the AI gave you, instead of taking it? Would you have, on your own?"
    ],
    keepLog: "Copy it somewhere you will find it.",
    /* One click away under the three lines: the student's own note from before the lesson, and Student B's lines.
       Both are about your current assignment, so they are marked with it. */
    earlier: "The note you wrote before the lesson",
    example: "Student B's three lines",
    /* The three lines follow what the disclosure study found a disclosure should contain: what the AI was used
       for and asked; what the student changed or checked, and how; and one decision the student can explain.
       The examples are Student B's, for your current assignment, shown in the lesson. */
    stems: [
      { id: "used", label: "What the AI did", hint: "and what I asked it", help: "Say which AI did what, and what you asked each one. A tool's name on its own tells a reader very little.", example: "An AI agent wrote quiz_average and four tests. I asked it to write the function from the assignment." },
      { id: "changed", label: "What I changed or checked", hint: "and how", help: "Say how you checked, not only that you did: what you expected before you read the code, and what you found.", example: "Before reading it, I decided that [6, 9, 3] should average 7.5 and keep all three scores. I ran it, and it deleted the 3. I changed it myself to work on a copy, and added a test." },
      { id: "decision", label: "One decision I made", hint: "and why", help: "One choice you made about the AI's work, and your reason for it.", example: "I kept the agent's average but not its remove(), because the assignment says the record keeps every score." }
    ]
  },

  /* One entry per screen, in order. `now` is shown along the bottom in projector mode (?present).
     `label` is an internal key that ties each screen to a slide when the deck is built and checked.
     It is never shown: students see the activity name and "Step 1 of 2". */
  pace: [
    { label: "Start", now: "Open this page. Wait for your facilitator." },
    { label: "Ask 1", clock: "0:12", min: 2, now: "Type the prompt you would usually send. Send it and read the reply. Then look up." },
    { label: "Ask 2", clock: "0:19", min: 4, now: "Write a prompt for your next assignment until all six parts are found. Send it. Compare the reply with your first." },
    { label: "Review 1", clock: "0:24", min: 2, now: "Read the agent's code. Hand it in, or click the line you would change. Then look up." },
    { label: "Review 2", clock: "0:30", min: 5, now: "Say what letter_grade should give. Then read its code, click the line that does not match, and decide." },
    { label: "Own 1", clock: "0:36", min: 1, now: "Write the AI-use note you would usually write. Then look up." },
    { label: "Own 2", clock: "0:41", min: 3, now: "Write your three lines from your log. Then copy your log." }
  ]
};

if (typeof window !== "undefined") window.SCENARIO = SCENARIO; // the deck's build script reads it from here
if (typeof module !== "undefined") module.exports = SCENARIO;  // the app imports it
