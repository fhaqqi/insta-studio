import React from "react";
import fs from "node:fs";
import path from "node:path";

// Props for the app pictures, in the flat look of the app's equipment art (no outlines; navy frame
// #303e57 / #2b374d, grey pads, the yellow form-cue bell). Hand props use the hand's local frame:
// origin at the wrist, +y along the forearm toward the fingers (see JeffPose.handProps).

export const K = {
  navy: "#303e57", navyS: "#2b374d", steel: "#5a6e92", steelS: "#46587a", grey: "#7d7f86", greyL: "#a9adb5",
  pad: "#5f6470", padS: "#4c505b", wood: "#c98b4f", woodS: "#a86e3b", wall: "#ecebe6", wallS: "#d9d7cf",
  door: "#c98b4f", doorS: "#b07440", band: "#1fa04a", bandS: "#147a37", red: "#c8383a", chrome: "#c9cfd8",
  bell: "#ffcc2f", bellS: "#d8ae2e", mat: "#9aa6e0", matS: "#7f8ccc", handle: "#3a3f4a",
};

// A dumbbell gripped at the wrist: handle across the fist (local x), heads either side.
export const Dumbbell: React.FC<{ r?: number; across?: boolean; y?: number }> = ({ r = 5.6, across = true, y = 4 }) =>
  across ? (
    <g transform={`translate(0 ${y})`}>
      <rect x={-12} y={-1.3} width={24} height={2.6} rx={1.2} fill={K.greyL} />
      <rect x={-13.5} y={-r} width={5.2} height={2 * r} rx={1.8} fill={K.steel} />
      <rect x={8.3} y={-r} width={5.2} height={2 * r} rx={1.8} fill={K.steel} />
      <rect x={-13.5} y={-r} width={2.2} height={2 * r} rx={1} fill={K.steelS} />
      <rect x={11.3} y={-r} width={2.2} height={2 * r} rx={1} fill={K.steelS} />
    </g>
  ) : (
    // seen end-on (handle pointing at the viewer): one round head
    <g transform={`translate(0 ${y})`}>
      <circle r={r + 1.2} fill={K.steel} />
      <circle r={r - 1.6} fill={K.steelS} />
    </g>
  );

// A straight bar gripped across the fist (barbell, cable bar), length 2*half each side; plates optional.
export const BarInHand: React.FC<{ half: number; y?: number; plates?: boolean }> = ({ half, y = 4, plates }) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={-half} y={-1.2} width={2 * half} height={2.4} rx={1.2} fill={K.chrome} />
    {plates && [-1, 1].map((s) => (
      <g key={s}>
        <rect x={s * (half - 6) - 3} y={-14} width={6} height={28} rx={2.4} fill={K.red} />
        <rect x={s * (half - 6) - 1} y={-3} width={2} height={6} rx={1} fill={K.chrome} />
      </g>
    ))}
  </g>
);

// A cable handle (D handle) with the cable leaving toward `to` (in local units).
export const CableHandle: React.FC<{ to?: [number, number] }> = ({ to }) => (
  <g>
    {to && <line x1={0} y1={4} x2={to[0]} y2={to[1]} stroke={K.greyL} strokeWidth={1.1} />}
    <rect x={-5.5} y={2.6} width={11} height={2.8} rx={1.4} fill={K.handle} />
  </g>
);

// Band end in the hand, the band running to `to` (local units).
export const BandEnd: React.FC<{ to: [number, number]; w?: number }> = ({ to, w = 2.4 }) => (
  <line x1={0} y1={3} x2={to[0]} y2={to[1]} stroke={K.band} strokeWidth={w} strokeLinecap="round" />
);

export const Kettlebell: React.FC<{ r?: number }> = ({ r = 8 }) => (
  <g>
    <circle cx={0} cy={0.3 * r} r={0.6 * r} fill="none" stroke={K.bellS} strokeWidth={0.32 * r} />
    <circle cx={0} cy={1.2 * r} r={r} fill={K.bell} />
    <path d={`M 0,${0.2 * r} A ${r},${r} 0 0 1 0,${2.2 * r} Z`} fill={K.bellS} />
  </g>
);

// ---- scene props (figure units, floor y = 150) ----
export const Floor: React.FC<{ x0: number; x1: number; y?: number }> = ({ x0, x1, y = 150 }) => (
  <rect x={x0} y={y - 0.2} width={x1 - x0} height={2.4} rx={1.2} fill="#000" opacity={0.08} />
);

// Flat bench: pad on two legs. Top of the pad at y `top`.
export const Bench: React.FC<{ x0: number; x1: number; top: number; floor?: number; inc?: number }> = ({ x0, x1, top, floor = 150 }) => (
  <g>
    <rect x={x0 + 8} y={top + 4} width={5} height={floor - top - 4} fill={K.navyS} />
    <rect x={x1 - 13} y={top + 4} width={5} height={floor - top - 4} fill={K.navyS} />
    <rect x={x0 + 2} y={floor - 3} width={17} height={3.4} rx={1.4} fill={K.navy} />
    <rect x={x1 - 19} y={floor - 3} width={17} height={3.4} rx={1.4} fill={K.navy} />
    <rect x={x0} y={top} width={x1 - x0} height={6.5} rx={2.6} fill={K.pad} />
    <rect x={x0} y={top + 4} width={x1 - x0} height={2.5} rx={1.2} fill={K.padS} />
  </g>
);

// Plyo box (wood). Top at y `top`.
export const Box: React.FC<{ x0: number; x1: number; top: number; floor?: number }> = ({ x0, x1, top, floor = 150 }) => (
  <g>
    <rect x={x0} y={top} width={x1 - x0} height={floor - top} rx={2} fill={K.wood} />
    <rect x={x0} y={top} width={x1 - x0} height={3.2} rx={1.4} fill="#dba56b" />
    <rect x={(x0 + x1) / 2 - 7} y={top + (floor - top) * 0.35} width={14} height={3.6} rx={1.8} fill={K.woodS} />
  </g>
);

// A plain wall (a tall pale slab) with its face at x.
export const Wall: React.FC<{ x: number; top?: number; w?: number; floor?: number; side?: 1 | -1 }> = ({ x, top = -20, w = 14, floor = 150, side = 1 }) => (
  <g>
    <rect x={side > 0 ? x : x - w} y={top} width={w} height={floor - top} fill={K.wall} />
    <rect x={side > 0 ? x : x - 3} y={top} width={3} height={floor - top} fill={K.wallS} />
  </g>
);

// A door with a band anchor point at (x + 4, anchorY).
export const Door: React.FC<{ x: number; top?: number; w?: number; floor?: number }> = ({ x, top = 0, w = 46, floor = 150 }) => (
  <g>
    <rect x={x - 3} y={top - 3} width={w + 6} height={floor - top + 3} rx={2} fill={K.wallS} />
    <rect x={x} y={top} width={w} height={floor - top} rx={1.5} fill={K.door} />
    <rect x={x + 7} y={top + 10} width={w - 14} height={(floor - top) * 0.38} rx={2} fill={K.doorS} />
    <rect x={x + 7} y={top + 18 + (floor - top) * 0.38} width={w - 14} height={(floor - top) * 0.38} rx={2} fill={K.doorS} />
    <circle cx={x + w - 6} cy={top + (floor - top) * 0.55} r={1.8} fill={K.chrome} />
  </g>
);

// Chair (side view), seat top at y `seat`, back on the left at x0.
export const Chair: React.FC<{ x0: number; x1: number; seat: number; floor?: number }> = ({ x0, x1, seat, floor = 150 }) => (
  <g fill={K.woodS}>
    <rect x={x0} y={seat - 42} width={4.5} height={floor - seat + 42} rx={1.6} />
    <rect x={x1 - 4.5} y={seat} width={4.5} height={floor - seat} rx={1.6} />
    <rect x={x0} y={seat - 1} width={x1 - x0} height={5} rx={2} fill={K.wood} />
  </g>
);

// Exercise mat lying on the floor (a thin slab seen from the side).
export const Mat: React.FC<{ x0: number; x1: number; floor?: number; c?: string }> = ({ x0, x1, floor = 150, c = K.mat }) => (
  <g>
    <rect x={x0} y={floor - 3.2} width={x1 - x0} height={3.6} rx={1.6} fill={c} />
  </g>
);

// Pull-up bar: a bar at (x0..x1, y) held by posts that run off the top.
export const PullBar: React.FC<{ x0: number; x1: number; y: number; top?: number }> = ({ x0, x1, y, top = -60 }) => (
  <g>
    <rect x={x0} y={top} width={5} height={y - top + 4} fill={K.navyS} />
    <rect x={x1 - 5} y={top} width={5} height={y - top + 4} fill={K.navyS} />
    <rect x={x0} y={y - 1.6} width={x1 - x0} height={3.2} rx={1.6} fill={K.chrome} />
  </g>
);

// ---- the app's own equipment art (ios/assets/ui-large/eq-*.svg, exact Figma vectors) ----
// The 40 x 40 SVG is drawn at (x, y) with width w. Its pale disc is removed so it can sit on our disc. It is a plain
// <g> (not a nested <svg>), so the export's fit measures the drawn shapes, not the 40 x 40 square.
let ASSETS = process.env.KB_ASSETS ?? "";
export const setAssets = (dir: string) => { ASSETS = dir; };
const eqCache = new Map<string, string>();
const eqInner = (name: string, layer: "all" | "noshadow") => {
  const key = name + layer;
  if (!eqCache.has(key)) {
    const raw = fs.readFileSync(path.join(ASSETS, "ui-large", `eq-${name}.svg`), "utf8");
    let inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    inner = inner.replace(/<circle cx="[\d.]+" cy="[\d.]+" r="20"[^>]*\/>/, ""); // the disc (its place differs per file)
    inner = inner.replace(/ clip-path="url\(#[^"]+\)"/g, "");
    inner = inner.replace(/id="([^"]+)"/g, `id="${name}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`);
    if (layer === "noshadow") inner = inner.replace(/<ellipse[^>]*fill="black"[^>]*\/>/g, "");
    eqCache.set(key, inner);
  }
  return eqCache.get(key)!;
};
export const Eq: React.FC<{ name: string; x: number; y: number; w: number; flip?: boolean; shadow?: boolean }> = ({ name, x, y, w, flip, shadow = true }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 40})${flip ? " translate(40 0) scale(-1 1)" : ""}`}>
    <g fill="none" dangerouslySetInnerHTML={{ __html: eqInner(name, shadow ? "all" : "noshadow") }} />
  </g>
);
