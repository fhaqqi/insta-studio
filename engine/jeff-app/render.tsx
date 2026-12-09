import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import type { Scene } from "./lib";

// Writes one SVG per scene: pass 1 (content only, for the bounding box) or pass 2 (final, fitted on the disc).
// Driven by export.mjs (it bundles an entry that calls run() with a scene list). argv: <outDir> <pass 1|2> [bbox json] [only names]
export function run(SCENES: Scene[]) {
const [outDir, pass, bboxFile, only] = process.argv.slice(2);
const pick = only ? new Set(only.split(",")) : null;
const scenes = SCENES.filter((s) => !pick || pick.has(s.name));
fs.mkdirSync(outDir, { recursive: true });
const W = 600;
const Q = 4000; // pass 1 canvas: user units = pixels, origin in the middle

if (pass === "1") {
  for (const s of scenes) {
    const body = renderToStaticMarkup(<g>{s.draw}</g>);
    fs.writeFileSync(path.join(outDir, `${s.name}.q.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${Q}" height="${Q}" viewBox="${-Q / 2} ${-Q / 2} ${Q} ${Q}">${body}</svg>`);
  }
} else {
  const boxes: Record<string, [number, number, number, number]> = JSON.parse(fs.readFileSync(bboxFile, "utf8"));
  for (const s of scenes) {
    const [bx, by, bw, bh] = boxes[s.name];
    const f = s.fit ?? {};
    const dbg = !!process.env.JEFF_DBG; // 600 px drawing frame, no fit (line up points on the art)
    const k = dbg ? 1 : f.scale ?? Math.min((f.max ?? 500) / Math.max(bw, bh), (f.diag ?? 600) / Math.hypot(bw, bh));
    const [bW, bH] = s.box ?? [W, W];
    const cx = f.cx ?? bW / 2, cy = f.cy ?? bH / 2;
    const tx = dbg ? 0 : cx - (bx + bw / 2) * k, ty = dbg ? 0 : cy - (by + bh / 2) * k;
    const body = renderToStaticMarkup(
      <g>
        {s.bg && <circle cx={300} cy={300} r={300} fill={s.bg} />}
        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})`}>{s.draw}</g>
      </g>,
    );
    const size = s.size ?? W, h = Math.round((size * bH) / bW);
    fs.writeFileSync(path.join(outDir, `${s.name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 0 ${bW} ${bH}">${body}</svg>`);
  }
  fs.writeFileSync(path.join(outDir, "_list.json"), JSON.stringify(scenes.map((s) => ({ name: s.name, out: s.out ?? "png", dest: s.dest ?? "ui", size: s.size ?? W, box: s.box ?? [W, W], extra: s.extra ?? [] }))));
}
}
