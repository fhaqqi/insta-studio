#!/usr/bin/env node
// Renders the Kettlebud form cue pictures that show Jeff (ios/assets/cues/cue-*.png, 400 x 320) with the rig.
// Usage: node cues.mjs --assets "<app repo>/ios/assets" --out <folder> --scenes cues-squat.tsx [--only a,b] [--install]
// Writes <out>/<name>.svg, <name>.jeff.svg (Jeff alone, for the Figma master), <name>.png and <name>.cmp.png
// (old app picture | new | old over new at 40%). --install copies the PNG to <assets>/cues/<name>.png.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const assets = arg("--assets"), out = path.resolve(arg("--out", path.join(here, "out-cues")));
const only = arg("--only", ""), install = process.argv.includes("--install");
const scenesFile = path.resolve(here, arg("--scenes", "cues.tsx"));
if (!assets) { console.error("--assets <app>/ios/assets is required"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const entry = path.join(out, "entry.tsx"), bundle = path.join(out, "cues.cjs");
fs.writeFileSync(entry, `import { CUES } from ${JSON.stringify(scenesFile)};\nimport { runCues } from ${JSON.stringify(path.join(here, "cue-render.tsx"))};\nrunCues(CUES, ${JSON.stringify(path.join(here, "cue-overlays"))});\n`);
await build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: bundle, jsx: "automatic", logLevel: "warning",
  alias: { remotion: path.join(here, "remotion-stub.ts") }, nodePaths: [path.join(here, "node_modules")] });
execFileSync("node", [bundle, out, only], { env: { ...process.env, KB_ASSETS: assets }, stdio: "inherit" });
const list = JSON.parse(fs.readFileSync(path.join(out, "_list.json"), "utf8"));
for (const name of list) {
  const png = path.join(out, `${name}.png`);
  execFileSync("resvg", ["-w", "400", "-h", "320", path.join(out, `${name}.svg`), png]);
  const old = path.join(assets, "cues", `${name}.png`);
  if (fs.existsSync(old)) execFileSync("python3", ["-c", `
import sys
from PIL import Image
o=Image.open(sys.argv[1]).convert('RGBA'); n=Image.open(sys.argv[2]).convert('RGBA')
g=Image.blend(n,o,0.4)
s=Image.new('RGB',(1220,320),'white'); s.paste(o,(0,0),o); s.paste(n,(410,0),n); s.paste(g,(820,0),g); s.save(sys.argv[3])`, old, png, path.join(out, `${name}.cmp.png`)]);
  if (install) fs.copyFileSync(png, path.join(assets, "cues", `${name}.png`));
}
console.log(`${list.length} cues -> ${out}${install ? " (installed)" : ""}`);
