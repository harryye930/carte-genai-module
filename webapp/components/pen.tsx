"use client";

/* The red pen (green on a reply that asks the student a question: Ask.tsx sets it). What the tool has to say about an AI's reply is not a heading above it: it is written on
   the reply by hand, the way a TA marks a page. A loop goes round a whole function that was handed over,
   a line goes under a question, a ring goes round a word that is pitched too high, a bracket runs down
   the side of a long explanation, and a short note in handwriting says what kind of reply it was.
   Every mark is drawn to fit whatever it is put on, so it works on a reply of any length, live or
   illustrated, on a laptop and on the projector. The lines wobble a little, like the drawings from the
   slides (module/part1-lecture/slides/art/make_art.py). The drawings only repeat what the note says in
   words, so screen readers skip them. */
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";

type Size = { w: number; h: number };
type Point = [number, number];

/* The size of an element, kept up to date as the page is resized or the reply grows. */
function useSize() {
  const ref = useRef<HTMLElement | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    /* Something that is not on screen, such as a reply inside a box that is still shut, has no size: nothing
       is drawn until it has one. Once drawn, a mark keeps its last size while its box is shut again, so the
       pen does not draw it a second time. */
    const measure = () => setSize((old) => {
      const w = element.offsetWidth, h = element.offsetHeight;
      return w <= 2 || h <= 2 || (old && old.w === w && old.h === h) ? old : { w, h };
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/* A line through these points as a pen would draw it: it wanders a little to either side, and `drift`
   moves it steadily from one offset to another, so a loop ends outside where it began. */
function penLine(points: Point[], wobble: number, drift: [number, number] = [0, 0], seed = 1.3): string {
  let travelled = 0;
  const last = points.length - 1;
  return "M" + points.map(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(last, i + 1)];
    if (i) travelled += Math.hypot(x - ax, y - ay);
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const off = drift[0] + (drift[1] - drift[0]) * (i / last) + wobble * (0.7 * Math.sin(0.035 * travelled + seed) + 0.3 * Math.sin(0.11 * travelled + seed * 2.3));
    return (x + ((by - ay) / length) * off).toFixed(1) + " " + (y - ((bx - ax) / length) * off).toFixed(1);
  }).join("L");
}

const STEP = 5;
function along(points: Point[], ax: number, ay: number, bx: number, by: number) {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / STEP));
  for (let i = 0; i < n; i++) points.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
}
function corner(points: Point[], cx: number, cy: number, r: number, from: number) {
  const n = Math.max(2, Math.round((r * Math.PI) / 2 / STEP));
  for (let i = 0; i < n; i++) points.push([cx + r * Math.cos(from + ((Math.PI / 2) * i) / n), cy + r * Math.sin(from + ((Math.PI / 2) * i) / n)]);
}

/* A loop round a box of this size: once round from the top left, then on past the start, like a pen. */
function loopPath({ w, h }: Size, pad: number, small: boolean): string {
  const x0 = -pad, y0 = -pad, x1 = w + pad, y1 = h + pad;
  const r = Math.min(small ? 14 : 30, (x1 - x0) / 2, (y1 - y0) / 2);
  const points: Point[] = [];
  along(points, x0 + r, y0, x1 - r, y0);
  corner(points, x1 - r, y0 + r, r, -Math.PI / 2);
  along(points, x1, y0 + r, x1, y1 - r);
  corner(points, x1 - r, y1 - r, r, 0);
  along(points, x1 - r, y1, x0 + r, y1);
  corner(points, x0 + r, y1 - r, r, Math.PI / 2);
  along(points, x0, y1 - r, x0, y0 + r);
  corner(points, x0 + r, y0 + r, r, Math.PI);
  const past = Math.max(3, Math.round(Math.min(45, w * 0.22) / STEP));
  return penLine(points.concat(points.slice(0, past)), small ? 0.9 : 1.5, small ? [-1.2, 2.2] : [-2.5, 4], small ? 0.4 : 1.3);
}

/* A bracket down the right-hand side of something this tall. */
function bracketPath(h: number): string {
  const r = Math.min(12, h / 2 - 1);
  const points: Point[] = [];
  corner(points, 2, 2 + r, r, -Math.PI / 2);
  along(points, 2 + r, 2 + r, 2 + r, h - 2 - r);
  corner(points, 2, h - 2 - r, r, 0);
  points.push([2, h - 2]);
  return penLine(points, 1.2, [0, 0], 2.1);
}

/* A loop drawn round its children: a whole block (a function), or with `inline` a word or two in a sentence. */
export function PenLoop({ children, inline }: { children: ReactNode; inline?: boolean }) {
  const [ref, size] = useSize();
  const pad = inline ? 4 : 9;
  const room = pad + 10; // space round the box for the wobble and the pen running past its start
  const drawing = size ? (
    <svg className="pen-svg" aria-hidden="true" focusable="false" width={size.w + 2 * room} height={size.h + 2 * room}
      viewBox={[-room, -room, size.w + 2 * room, size.h + 2 * room].join(" ")} style={{ left: -room, top: -room }}>
      <path className="pen-draw" pathLength={1} d={loopPath(size, pad, Boolean(inline))} />
    </svg>
  ) : null;
  return inline
    ? <span ref={ref as Ref<HTMLSpanElement>} className="pen-loop inline">{children}{drawing}</span>
    : <div ref={ref as Ref<HTMLDivElement>} className="pen-loop">{children}{drawing}</div>;
}

/* A bracket down the side of its children: all of this, taken together. */
export function PenSide({ children }: { children: ReactNode }) {
  const [ref, size] = useSize();
  return (
    <div ref={ref as Ref<HTMLDivElement>} className="pen-side">
      {children}
      {size ? (
        <svg className="pen-svg" aria-hidden="true" focusable="false" width={22} height={size.h} viewBox={"0 0 22 " + size.h} style={{ right: 0, top: 0 }}>
          <path className="pen-draw" pathLength={1} d={bracketPath(size.h)} />
        </svg>
      ) : null}
    </div>
  );
}

/* A line under a sentence. It follows the words on to the next line of text. */
export function PenUnder({ children }: { children: ReactNode }) {
  return <span className="pen-under">{children}</span>;
}

/* The note itself, in handwriting: what kind of reply it was, and under it, smaller, what the pen marked.
   It starts with a tick where the reply is the kind the lesson teaches students to ask for, and
   otherwise with an arrow up to what was marked. */
export function PenNote({ label, mark, tick, spoken }: { label: string; mark?: string; tick?: boolean; spoken: string }) {
  return (
    <p className="pen-note">
      <svg className="pen-svg pen-sign" aria-hidden="true" focusable="false" width={tick ? 34 : 44} height={tick ? 30 : 38} viewBox={tick ? "0 0 34 30" : "0 0 44 38"}>
        {tick
          ? <path d="M3 16.5 C6.5 18.5 10 22.5 12.5 27 C16.5 16 23 8 31 3" />
          : <><path d="M41 33 C27 35.5 13 28 8.5 7" /><path d="M2 16.5 L8.2 5.5 L18.5 12" /></>}
      </svg>
      <span className="pen-words">
        <span className="sr-only">{spoken}</span>
        <span className="pen-label">{label}</span>
        {mark ? <span className="pen-mark">{mark}</span> : null}
      </span>
    </p>
  );
}
