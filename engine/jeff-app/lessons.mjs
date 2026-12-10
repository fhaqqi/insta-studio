#!/usr/bin/env node
// Puts the rig's Jeff into the Kettlebud lesson art blocks.
// Usage: node lessons.mjs [--lessons lessons-<group>.tsx] --art "<app>/ios/lesson-art" --assets "<app>/ios/assets" --out <folder> [--only s3-l1/A_s3-l1_6_0,...] [--install]
// Reads each block from --art (or --from <folder of originals> when set), writes <out>/<file>.svg and a PNG preview;
// --install writes the SVG back to --art. See JEFF.md, "Lesson pictures".
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const art = arg("--art"), assets = arg("--assets"), from = arg("--from", art);
const out = path.resolve(arg("--out", path.join(here, "out-lessons")));
const only = arg("--only", "");
const lessonsFile = path.resolve(here, arg("--lessons", "lessons.tsx")); // one group file, or lessons.tsx (all)
const install = process.argv.includes("--install");
if (!art || !assets) { console.error("--art and --assets are required"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const entry = path.join(out, "entry.tsx"), bundle = path.join(out, "lessons.cjs");
fs.writeFileSync(entry, `import { LESSONS } from ${JSON.stringify(lessonsFile)};\nimport { run } from ${JSON.stringify(path.join(here, "lesson-render.tsx"))};\nrun(LESSONS);\n`);
await build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: bundle, jsx: "automatic", logLevel: "warning",
  alias: { remotion: path.join(here, "remotion-stub.ts") }, nodePaths: [path.join(here, "node_modules")] });
const json = path.join(out, "lessons.json");
execFileSync("node", [bundle, json, only], { env: { ...process.env, KB_ASSETS: assets }, stdio: "inherit" });
const items = JSON.parse(fs.readFileSync(json, "utf8"));

const enc = (s) => s.replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/·/g, "&#194;&#183;");
// The <g id="..."> element with that id, start and end index (balanced <g> tags).
function findGroup(svg, id) {
  if (id.startsWith("@kids:")) { // "@kids:<n>:<a>-<b>": children a..b (0-based) of the Nth <g>: for flat layers
    // <n> = "svg" for the root; <b> = "end" for the last child
    const [, n, r] = id.split(":"); const [as, bs] = r.split("-");
    const [gs, ge] = n === "svg" ? [svg.indexOf("<svg"), svg.lastIndexOf("</svg>")] : findGroup(svg, `@g:${n}`);
    const kids = children(svg, gs, ge).filter(([x]) => !svg.startsWith("<defs", x));
    const a = Number(as), b = bs === "end" ? kids.length - 1 : Number(bs);
    return [kids[a][0], kids[b][1]];
  }
  if (id.startsWith("@g:")) { // the Nth <g> of the file (0-based, document order): for layers with no name
    const n = Number(id.slice(3)); const re0 = /<g\b[^>]*?\/?>/g; let m0, k = 0;
    while ((m0 = re0.exec(svg))) { if (k++ === n) return balanced(svg, m0.index, id); }
    throw new Error(`no ${id}`);
  }
  const opens = [`<g id="${enc(id)}"`, `<g id="${enc(id).replace(/&#194;&#183;/g, "&#183;")}"`];
  let s = -1;
  for (const o of opens) { s = svg.indexOf(o); if (s >= 0) break; }
  if (s < 0) throw new Error(`no layer "${id}"`);
  return balanced(svg, s, id);
}
// direct child elements of the <g> at [gs, ge): [start, end] each
function children(svg, gs, ge) {
  const re = /<(\/?)([a-zA-Z]+)\b[^>]*?(\/?)>/g; re.lastIndex = svg.indexOf(">", gs) + 1;
  let depth = 0, m, start = -1; const kids = [];
  while ((m = re.exec(svg)) && m.index < ge) {
    if (m[1]) { depth--; if (depth === 0) kids.push([start, re.lastIndex]); if (depth < 0) break; }
    else if (m[3]) { if (depth === 0) kids.push([m.index, re.lastIndex]); }
    else { if (depth === 0) start = m.index; depth++; }
  }
  return kids;
}
function balanced(svg, s, id) {
  const re = /<g\b[^>]*?(\/?)>|<\/g>/g; re.lastIndex = s;
  let depth = 0, m;
  while ((m = re.exec(svg))) {
    if (m[0] === "</g>") depth--; else if (!m[1]) depth++;
    if (depth === 0) return [s, re.lastIndex];
  }
  throw new Error(`unbalanced "${id}"`);
}
// Box of a drawing in its own units (no parent transforms): a 1/10 scale canvas over -1000..11000.
const bbox = (inner, defs = "") => {
  const f = path.join(out, "_q.svg");
  fs.writeFileSync(f, `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="-1000 -1000 12000 12000">${inner}${defs}</svg>`);
  const r = execFileSync("resvg", ["--query-bbox", f]).toString().trim().split(",").map(Number);
  fs.unlinkSync(f);
  return [r[0] * 10 - 1000, r[1] * 10 - 1000, r[2] * 10, r[3] * 10];
};

// A block with more than one Jeff has one entry per Jeff: all of them are found in the original block first.
const files = [...new Set(items.map((it) => it.file))];
for (const file of files) {
  let svg = fs.readFileSync(path.join(from, `${file}.svg`), "utf8");
  const defs = (svg.match(/<defs>[\s\S]*<\/defs>/) || [""])[0];
  const edits = []; // [start, end, text]
  for (const it of items.filter((x) => x.file === file)) {
    // layers inside the old Jeff to keep (arrows, cue lines): drawn over the new Jeff
    const keeps = it.keep.map((id) => {
      const m = svg.match(new RegExp(`<(path|rect|circle|ellipse|line|polygon|g)\\b[^>]*? id="${enc(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"|<(path|rect|circle|ellipse|line|polygon|g) id="${enc(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
      if (!m) throw new Error(`${file}: no layer to keep "${id}"`);
      const tag = m[1] || m[2];
      if (tag === "g") return balanced(svg, m.index, id);
      const close = svg.indexOf(">", m.index);
      if (svg[close - 1] === "/") return [m.index, close + 1];
      const e = svg.indexOf(`</${tag}>`, close); return [m.index, e + tag.length + 3];
    });
    const spans = it.cut.map((id) => findGroup(svg, id)).sort((x, y) => x[0] - y[0]);
    // motion arrows inside the old Jeff (arrow green #159447) are kept on their own
    for (const [a, b] of spans) {
      const re = /<(path|rect|circle|ellipse|line|polygon)\b[^>]*?#159447[^>]*?(\/?)>/gi; re.lastIndex = a; let m;
      while ((m = re.exec(svg)) && m.index < b) {
        if (keeps.some(([ka, kb]) => m.index >= ka && m.index < kb)) continue;
        const end = m[2] ? re.lastIndex : svg.indexOf(`</${m[1]}>`, re.lastIndex) + m[1].length + 3;
        keeps.push([m.index, end]);
      }
    }
    // old Jeff without the kept layers (for the fit)
    let oldParts = spans.map(([a, b]) => {
      let t = svg.slice(a, b);
      for (const [ka, kb] of keeps) if (ka >= a && kb <= b) t = t.replace(svg.slice(ka, kb), "");
      return t;
    }).join("");
    // a kept layer inside a moved <g> keeps that move: wrap it in the transforms of its <g> parents inside the cut
    const wrapT = (ka) => {
      const sp = spans.find(([a, b]) => ka >= a && ka < b); if (!sp) return [];
      const re = /<g\b([^>]*?)(\/?)>|<\/g>/g; re.lastIndex = sp[0]; const st = []; let m;
      while ((m = re.exec(svg)) && m.index < ka) {
        if (m[0] === "</g>") st.pop(); else if (!m[2]) st.push((m[1].match(/transform="([^"]*)"/) || [])[1]);
      }
      return st.filter(Boolean);
    };
    const kept = keeps.map(([ka, kb]) => { const t = wrapT(ka); const e = svg.slice(ka, kb); return t.length ? `<g transform="${t.join(" ")}">${e}</g>` : e; }).join("");
    let g;
    if (it.box) {
      // flat image block: cover the old drawing, fit the new one into the box, draw it on top of everything
      const [cx0, cy0, cw, ch, fill] = it.cover;
      if (fill === "clear") {
        svg = svg.replace(/<image /, `<mask id="lj-clear" maskUnits="userSpaceOnUse"><rect width="10000" height="10000" fill="white"/><rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" fill="black"/></mask><image mask="url(#lj-clear)" `);
      }
      const [bx, by, bw, bh] = it.box;
      const [nx, ny, nw, nh] = bbox(it.markup);
      const k = Math.min(bh / nh, bw / nw) * it.scale;
      const tx = bx + bw / 2 + it.dx - (nx + nw / 2) * k, ty = by + bh + it.dy - (ny + nh) * k;
      const cov = fill === "clear" ? "" : `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" fill="${fill}"/>`;
      const at = svg.lastIndexOf("</svg>");
      edits.push([at, at, `${cov}<g id="Jeff (rig)" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})">${it.markup}</g>`]);
      continue;
    }
    if (it.place === "page") g = `<g id="Jeff (rig)">${it.markup}</g>`;
    else {
      const [ox, oy, ow, oh] = bbox(oldParts, defs);
      const [nx, ny, nw, nh] = bbox(it.markup);
      const k = (oh / nh) * it.scale;
      let floorY = null;
      if (it.floor) {
        const m = new RegExp(`<rect id="${it.floor}"[^>]*?\\by="([-\\d.]+)"`).exec(svg);
        if (!m) throw new Error(`${it.file}: no rect ${it.floor} for floor`);
        floorY = Number(m[1]);
      }
      const cx = ox + ow / 2 + it.dx, bottom = (floorY ?? oy + oh) + it.dy;
      const tx = cx - (nx + nw / 2) * k, ty = bottom - (ny + nh) * k;
      g = `<g id="Jeff (rig)" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})">${it.markup}</g>`;
    }
    spans.forEach(([a, b], i) => edits.push([a, b, i === 0 ? g + kept : ""]));
  }
  edits.sort((x, y) => y[0] - x[0]);
  for (const [a, b, t] of edits) svg = svg.slice(0, a) + t + svg.slice(b);
  const dst = path.join(out, `${file}.svg`);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, svg);
  execFileSync("resvg", ["-z", "2", dst, dst.replace(/\.svg$/, ".png")]);
  if (install) fs.copyFileSync(dst, path.join(art, `${file}.svg`));
}
console.log(`${items.length} lesson blocks -> ${out}${install ? " (installed)" : ""}`);
