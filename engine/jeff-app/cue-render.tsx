import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";

// One form cue picture (ios/assets/cues/cue-*.png, 400 x 320): the Figma cue art without the old Jeff
// (cue-overlays/<cell>.svg is what sits under Jeff: floor, label, machines; <cell+1>.svg is what sits over
// him: arrows, lines, badge) with the rig's Jeff drawn between them, in the 200 x 160 Figma frame units.
export type Cue = {
  name: string; // app file name without .png, e.g. cue-squat-heels-down-good
  cell?: number; // under-layer cell in cue-overlays/ (the over layer is cell + 1)
  under?: string; // or: own SVG markup under Jeff (frame units), for cues with no Figma cell (cues-own.tsx)
  over?: string; // and own SVG markup over Jeff
  draw: React.ReactNode; // Jeff (and his hand props), in frame units: floor y 150, same as the rig
  front?: React.ReactNode; // optional extra drawn over the over layer (rare)
};

const cellSvg = (dir: string, n: number) =>
  fs.readFileSync(path.join(dir, `${String(n).padStart(3, "0")}.svg`), "utf8").replace(/^<\?xml[^>]*>/, "").replace(/<svg /, '<svg x="0" y="0" fill="none" ')
    // the frames' own white fills would cover Jeff: drop full-frame white rects outside <defs>
    .replace(/(<\/defs>[\s\S]*)/, (m) => m.replace(/<rect width="200" height="160"( transform="[^"]*")? fill="white"( transform="[^"]*")? \/>/g, ""));

// argv: <outDir> [only names]
export function runCues(CUES: Cue[], overlays: string) {
  const [outDir, only] = process.argv.slice(2);
  const pick = only ? new Set(only.split(",")) : null;
  fs.mkdirSync(outDir, { recursive: true });
  const done: string[] = [];
  for (const c of CUES.filter((c) => !pick || pick.has(c.name))) {
    // The rig's white sneaker upper (#ffffff, used only by the shoes) vanishes on the cue's white ground:
    // tint it light grey here so the shoe shape shows (the app thumbnails keep white shoes on their discs).
    const jeff = renderToStaticMarkup(<g>{c.draw}</g>).replace(/fill="#ffffff"/g, 'fill="#e3e8ef"');
    const front = c.front ? renderToStaticMarkup(<g>{c.front}</g>) : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="320" viewBox="0 0 200 160"><rect width="200" height="160" fill="#fff"/>${c.cell !== undefined ? cellSvg(overlays, c.cell) : c.under ?? ""}<g id="jeff">${jeff}</g>${c.cell !== undefined ? cellSvg(overlays, c.cell + 1) : c.over ?? ""}${front}</svg>`;
    fs.writeFileSync(path.join(outDir, `${c.name}.svg`), svg);
    // Jeff alone, for Figma (same frame units)
    fs.writeFileSync(path.join(outDir, `${c.name}.jeff.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="160" viewBox="0 0 200 160">${jeff}</svg>`);
    done.push(c.name);
  }
  fs.writeFileSync(path.join(outDir, "_list.json"), JSON.stringify(done));
}
