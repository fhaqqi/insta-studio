import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";

// Lesson art (ios/lesson-art/<lesson>/A_*.svg): the Figma block keeps every layer except the old Jeff, and
// the rig's Jeff is drawn in his place (same layer order). Driven by lessons.mjs.
export type LessonJeff = {
  file: string; // "s3-l1/A_s3-l1_6_0" (under ios/lesson-art, no .svg)
  cut: string[]; // layer ids of the old Jeff (Figma names, plain text). Jeff is drawn where the first one was.
  draw: React.ReactNode; // the new Jeff (and anything he holds)
  // auto (default): the drawing is fitted to the old Jeff's box (same height, same bottom, same centre x).
  // page: the drawing is in the lesson page's own units (the SVG's coordinates before its translate).
  keep?: string[]; // layer ids inside the cut to keep (arrows, cue lines), drawn over the new Jeff
  place?: "auto" | "page";
  scale?: number; // auto: height factor on top of the fit (default 1)
  dx?: number; // auto: shift in px
  dy?: number;
  white?: boolean;
  // Blocks that are one flat image (no layers): hide the old drawing under a rect of the ground colour, or
  // "clear" (masked out of the image), and fit the new drawing into box (x, y, w, h: same height, bottom, centre x).
  cover?: [number, number, number, number, string];
  box?: [number, number, number, number];
  // auto place only: put the drawing's bottom on the top edge of this rect (Figma id) instead of the old figure's bottom,
  // e.g. a treadmill belt, so the feet stand on it
  floor?: string;
  recolor?: Record<string, string>; // swap rig colours in the drawing (other people's tees: "#2f9fd6" tee, "#2582b4" its shade)
};

// argv: <out json> [only files]
export function run(L: LessonJeff[]) {
  const [out, only] = process.argv.slice(2);
  const pick = only ? new Set(only.split(",")) : null;
  const res = L.filter((l) => !pick || pick.has(l.file)).map((l) => {
    let markup = renderToStaticMarkup(<g>{l.draw}</g>);
    for (const [a, b] of Object.entries(l.recolor ?? {})) markup = markup.split(a).join(b);
    if (l.white) markup = markup.replace(/fill="#ffffff"/g, 'fill="#e3e8ef"');
    return { file: l.file, cut: l.cut, keep: l.keep ?? [], place: l.place ?? "auto", scale: l.scale ?? 1, dx: l.dx ?? 0, dy: l.dy ?? 0, cover: l.cover ?? null, box: l.box ?? null, floor: l.floor ?? null, markup };
  });
  fs.writeFileSync(out, JSON.stringify(res));
}
