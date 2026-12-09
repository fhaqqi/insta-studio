#!/usr/bin/env node
// Renders the Kettlebud app's Jeff pictures from the one Jeff rig (../template/src/characters/Jeff.tsx).
// Usage:
//   node export.mjs --assets "<app repo>/ios/assets" --out <folder> [--scenes scenes-floor.tsx] [--only jeff-squat,jeff-plank] [--install]
// --scenes bundles one scene file only (default scenes.tsx, every picture).
// Writes <out>/svg/<name>.svg and <out>/png/<name>.png (600 x 600, the disc colour of the old picture).
// --install copies each result into the app: PNGs to <assets>/ui/<name>.png, SVG scenes to <assets>/<dest>/<name>.svg.
// Needs resvg on the PATH (brew install resvg). See JEFF.md, "App pictures".
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const assets = arg("--assets");
const out = path.resolve(arg("--out", path.join(here, "out")));
const only = arg("--only", "");
const install = process.argv.includes("--install");
const scenesFile = path.resolve(here, arg("--scenes", "scenes.tsx"));
if (!assets) { console.error("--assets <app>/ios/assets is required"); process.exit(1); }

const bundle = path.join(out, "render.cjs");
fs.mkdirSync(out, { recursive: true });
const entry = path.join(out, "entry.tsx");
fs.writeFileSync(entry, `import { SCENES } from ${JSON.stringify(scenesFile)};\nimport { run } from ${JSON.stringify(path.join(here, "render.tsx"))};\nrun(SCENES);\n`);
await build({
  entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: bundle,
  jsx: "automatic", logLevel: "warning",
  alias: { remotion: path.join(here, "remotion-stub.ts") }, // Jeff.tsx imports blink() from the reel helpers
  nodePaths: [path.join(here, "node_modules")],
});
const env = { ...process.env, KB_ASSETS: assets };
const svgDir = path.join(out, "svg"), pngDir = path.join(out, "png");
fs.mkdirSync(pngDir, { recursive: true });

// Pass 1: content only, measure each drawing.
execFileSync("node", [bundle, svgDir, "1", "", only], { env, stdio: "inherit" });
const boxes = {};
for (const f of fs.readdirSync(svgDir).filter((f) => f.endsWith(".q.svg"))) {
  const name = f.slice(0, -6);
  const [x, y, w, h] = execFileSync("resvg", ["--query-bbox", path.join(svgDir, f)]).toString().trim().split(",").map(Number);
  boxes[name] = [x - 2000, y - 2000, w, h];
  fs.unlinkSync(path.join(svgDir, f));
}
fs.writeFileSync(path.join(out, "bbox.json"), JSON.stringify(boxes));
// Pass 2: fitted on the disc.
execFileSync("node", [bundle, svgDir, "2", path.join(out, "bbox.json"), only], { env, stdio: "inherit" });
const list = JSON.parse(fs.readFileSync(path.join(svgDir, "_list.json"), "utf8"));
for (const s of list) {
  const svg = path.join(svgDir, `${s.name}.svg`), png = path.join(pngDir, `${s.name}.png`);
  // PNG preview at 600 px wide (the app size for PNG scenes); SVG scenes keep their small width in the SVG only.
  const pw = s.out === "svg" ? 600 : s.size;
  execFileSync("resvg", ["-w", String(pw), "-h", String(Math.round((pw * s.box[1]) / s.box[0])), svg, png]);
  for (const x of s.extra) {
    const xp = path.join(pngDir, `${s.name}@${x.size}.png`);
    execFileSync("resvg", ["-w", String(x.size), "-h", String(Math.round((x.size * s.box[1]) / s.box[0])), svg, xp]);
    if (install) fs.copyFileSync(xp, path.join(assets, x.dest, `${s.name}.png`));
  }
  if (install) {
    if (s.out === "svg") fs.copyFileSync(svg, path.join(assets, s.dest, `${s.name}.svg`));
    else fs.copyFileSync(png, path.join(assets, s.dest, `${s.name}.png`));
  }
}
console.log(`${list.length} pictures -> ${out}${install ? " (installed)" : ""}`);
