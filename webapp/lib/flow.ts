/* The order of the screens. One entry per screen; `section` is the index into SECTIONS.
   Each habit has two screens: the task before its lesson (your current assignment) and the task after it
   (the next assignment). scenario.js has one `pace` entry per screen, in the same order, which the
   slide deck's build and the cross-check script use to tie each screen to a slide. */

export const SECTIONS = ["Start", "Ask", "Review", "Own"] as const;

export type ScreenKey = "start" | "ask-before" | "ask-after" | "review-before" | "review-after" | "own-before" | "own-after";

export const SCREENS: { key: ScreenKey; section: number; task?: "current" | "next" }[] = [
  { key: "start", section: 0 },
  { key: "ask-before", section: 1, task: "current" },
  { key: "ask-after", section: 1, task: "next" },
  { key: "review-before", section: 2, task: "current" },
  { key: "review-after", section: 2, task: "next" },
  { key: "own-before", section: 3, task: "current" },
  { key: "own-after", section: 3, task: "next" },
];

export function firstScreenOf(section: number): number {
  const index = SCREENS.findIndex((screen) => screen.section === section);
  return index < 0 ? 0 : index;
}

/* Where a screen sits inside its activity, for the foot of the screen: "Step 1 of 2". */
export function progressText(index: number): string {
  const section = SCREENS[index].section;
  const inSection = SCREENS.map((screen, i) => ({ screen, i })).filter((entry) => entry.screen.section === section);
  const position = inSection.findIndex((entry) => entry.i === index) + 1;
  return "Step " + position + " of " + inSection.length;
}
