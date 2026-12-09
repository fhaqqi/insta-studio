#!/usr/bin/env node
// Puts the rig's Form cue art into the Form cue frames of the Kettlebud lesson art blocks.
// The lesson frames are instances of the same 200 x 160 Figma Form Cue frame as the app cue pictures,
// only scaled. This tool replaces the content of each frame's "Figure" group with the cue drawing that
// cues.mjs makes (<cues>/<name>.svg), without the "SIDE VIEW" / "FRONT VIEW" label and the white ground,
// scaled to the frame's clip rect. Card, card colour and label text under the frame stay as Figma drew them.
// Usage: node lesson-cues.mjs --cues <cues.mjs out folder> --art <app>/ios/lesson-art --out <folder>
//        [--from <folder with the original lesson-art>] [--install]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

// lesson block -> [Figure group id, cue name], in layer order
export const LESSON_CUES = {
  "s3-l1/A_s3-l1_3_0": [["Figure", "cue-hinge-flat-back-good"]],
  "s4-l5/A_s4-l5_1_0": [["Figure", "cue-hinge-flat-back-good"], ["Figure_2", "cue-squat-knees-good"]],
  "s4-l5/A_s4-l5_2_0": [["Figure", "cue-hinge-flat-back-good"], ["Figure_2", "cue-squat-knees-good"],
    ["Figure_3", "cue-vertical-pull-shoulders-down-good"], ["Figure_4", "cue-horizontal-push-body-line-good"]],
  "s4-l5/A_s4-l5_3_0": [["Figure", "cue-hinge-flat-back-good"], ["Figure_2", "cue-hinge-flat-back-fault"]],
  "s4-l5/A_s4-l5_4_0": [["Figure", "cue-squat-knees-good"], ["Figure_2", "cue-squat-knees-fault"]],
  "s4-l5/A_s4-l5_6_0": [["Figure", "cue-vertical-pull-shoulders-down-good"], ["Figure_2", "cue-vertical-pull-shoulders-down-fault"]],
  "s4-l5/A_s4-l5_7_0": [["Figure", "cue-horizontal-push-body-line-good"], ["Figure_2", "cue-horizontal-push-body-line-fault"]],
  "s4-l5/A_s4-l5_10_0": [["Figure", "cue-squat-knees-good"]],
};

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

// end index of the balanced <g ...> element that starts at i
function gEnd(s, i) {
  const re = /<(\/?)g\b[^>]*?(\/?)>/g;
  re.lastIndex = i;
  let depth = 0, m;
  while ((m = re.exec(s))) {
    if (m[1]) { if (--depth === 0) return re.lastIndex; }
    else if (!m[2]) depth++;
  }
  throw new Error("unbalanced <g> at " + i);
}

// the cue drawing for one frame, in 200 x 160 frame units, ids made unique with prefix p
function cueArt(svg, p) {
  let s = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  s = s.replace(/^<rect width="200" height="160" fill="#fff"\/>/, "");
  // drop the view label (a path id View, View_2, ...; a group in case Figma exports one)
  s = s.replace(/<path id="View(_\d+)?"[^>]*\/>/g, "");
  for (let i; (i = s.search(/<g id="View(_\d+)?"/)) >= 0;) s = s.slice(0, i) + s.slice(gEnd(s, i));
  if (/id="View(_\d+)?"/.test(s)) throw new Error("view label left in the cue art");
  s = s.replace(/\bid="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`);
  return s;
}

export function swap(src, entries, cues, tag) {
  let s = src;
  entries.forEach(([fig, cue], n) => {
    const open = new RegExp(`<g id="${fig}" clip-path="url\\(#([^)]+)\\)">`).exec(s);
    if (!open) throw new Error(`${tag}: no group ${fig}`);
    const clip = new RegExp(`<clipPath id="${open[1]}">\\s*<rect width="([\\d.]+)" height="([\\d.]+)"[^>]*transform="translate\\(([-\\d.]+) ([-\\d.]+)\\)"`).exec(s);
    if (!clip) throw new Error(`${tag}: no clip rect for ${fig}`);
    const [w, h, tx, ty] = clip.slice(1).map(Number);
    const k = w / 200;
    if (Math.abs(h / 160 - k) > 0.002) throw new Error(`${tag}: ${fig} is not a 200 x 160 frame (${w} x ${h})`);
    const end = gEnd(s, open.index);
    const art = cueArt(fs.readFileSync(path.join(cues, `${cue}.svg`), "utf8"), `lc${n}-`);
    s = s.slice(0, open.index) + `${open[0]}<g id="${cue} (rig)" transform="translate(${tx} ${ty}) scale(${+k.toFixed(5)})">${art}</g></g>` + s.slice(end);
  });
  return s;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cues = arg("--cues"), art = arg("--art"), out = arg("--out"), from = arg("--from", art);
  const install = process.argv.includes("--install");
  if (!cues || !art || !out) { console.error("--cues, --art and --out are required"); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  for (const [file, entries] of Object.entries(LESSON_CUES)) {
    const src = fs.readFileSync(path.join(from, `${file}.svg`), "utf8");
    const svg = swap(src, entries, cues, file);
    const name = path.basename(file);
    fs.writeFileSync(path.join(out, `${name}.svg`), svg);
    execFileSync("resvg", ["-w", "804", path.join(out, `${name}.svg`), path.join(out, `${name}.png`)]);
    if (install) fs.writeFileSync(path.join(art, `${file}.svg`), svg);
  }
  console.log(`${Object.keys(LESSON_CUES).length} blocks -> ${out}${install ? " (installed)" : ""}`);
}
