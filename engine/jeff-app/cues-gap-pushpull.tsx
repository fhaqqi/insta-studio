import React from "react";
import fs from "node:fs";
import path from "node:path";
import { S, F, P } from "./lib";
import { K, Dumbbell } from "./props";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import type { Cue } from "./cue-render";

// FORM CUE GAPS · Push and pull (2026-12-10, for Fahad's review in Figma). Cue pictures for push and pull
// exercises whose Form sheet showed another movement: bar dips, bench dips, cable fly, pike press, seated
// pulldown, seated row, standing row, under-the-bar row, face pull. Own badge, label, floor, dashes and arrows
// (same look as cues-own.tsx). Poses are in RIG units (floor y 150) and placed in the 200 x 160 frame with
// pl = { k, ox, mir }; fp() turns rig points into frame points for the marks.

const DIR = path.join(process.cwd(), "cue-overlays", "labels");
const label = (n: "top-view" | "side-view" | "front-view") =>
  `<image href="data:image/png;base64,${fs.readFileSync(path.join(DIR, `${n}.png`)).toString("base64")}" x="0" y="0" width="80" height="22" />`;
const GREEN = "#159447", RED = "#E43D3D";
const col = (g: boolean) => (g ? GREEN : RED);
const badge = (good: boolean) => good
  ? `<circle cx="178" cy="22" r="14" fill="${GREEN}"/><path d="M171 22.5L176 27.5L185 17" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke="white" fill="none"/>`
  : `<circle cx="178" cy="22" r="14" fill="${RED}"/><path d="M172.5 16.5L183.5 27.5M183.5 16.5L172.5 27.5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke="white" fill="none"/>`;
const f1 = (n: number) => +n.toFixed(1);
const dash = (pts: P[], good: boolean) =>
  `<path d="M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L")}" fill="none" stroke="${col(good)}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>`;
const head = (x2: number, y2: number, a: number, good: boolean) => {
  const h = 5.5, p = (t: number) => `${f1(x2 + h * Math.cos(a + t))} ${f1(y2 + h * Math.sin(a + t))}`;
  return `<path d="M${p(Math.PI * 0.78)} L${f1(x2)} ${f1(y2)} L${p(-Math.PI * 0.78)}" stroke="${col(good)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
};
const arrow = (a: P, b: P, good: boolean) =>
  `<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${col(good)}" stroke-width="3" stroke-linecap="round" fill="none"/>` + head(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), good);
// curved arrow a -> b bowing through control point c (quadratic)
const curve = (a: P, c: P, b: P, good: boolean, dashed = false) =>
  `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}" stroke="${col(good)}" stroke-width="3" stroke-linecap="round" fill="none"${dashed ? ' stroke-dasharray="4.5 5"' : ""}/>` +
  head(b[0], b[1], Math.atan2(b[1] - c[1], b[0] - c[0]), good);
const zig = (x: number, y: number, rot = 0) =>
  `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})" d="M0 0 L3 -4.5 L6 0 L9 -4.5 L12 0" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const FLOOR = `<rect x="10" y="150" width="180" height="4" rx="2" fill="#D6D2CB"/>`;

const SKIN = "#f4c9a4", SKIN_FAR = "#dcab84";
// flat palm on the floor, fingers forward (+x); drawn over the rig's round hand
const palm = (w: P, far = false) =>
  <path d={`M ${w[0] - 4},150 L ${w[0] + 9},150 Q ${w[0] + 12.5},150 ${w[0] + 12},147.8 Q ${w[0] + 11.5},146.2 ${w[0] + 8},145.8 L ${w[0] + 1},144.6 Q ${w[0] - 4},144 ${w[0] - 4.6},147 Q ${w[0] - 4.8},150 ${w[0] - 4},150 Z`} fill={far ? SKIN_FAR : SKIN} />;
// ---- placement ----
type Pl = { k: number; ox: number; mir?: boolean };
const fp = (pl: Pl, q: P): P => { const x = pl.ox + pl.k * q[0]; return [pl.mir ? 200 - x : x, 150 - 150 * pl.k + pl.k * q[1]]; };
const wrap = (pl: Pl, n: React.ReactNode) => {
  const g = <g transform={`translate(${f1(pl.ox)} ${f1(150 - 150 * pl.k)}) scale(${pl.k})`}>{n}</g>;
  return pl.mir ? <g transform="translate(200 0) scale(-1 1)">{g}</g> : g;
};
const rd = (d: number) => (d * Math.PI) / 180;
const along = (o: P, deg: number, l: number): P => [o[0] + Math.cos(rd(deg)) * l, o[1] + Math.sin(rd(deg)) * l];
const shoulder = (hip: P, torso: number) => along(hip, torso, 39);
const down = (torso: number, k = 0.88) => k * (torso + 90); // head looks down along the spine

type Pic = { name: string; good: boolean; view: "side-view" | "front-view"; under?: string; draw: React.ReactNode; over: string; front?: React.ReactNode };
// CUE_MASK=body: Jeff alone (no props, floor, marks); CUE_MASK=marks: the marks alone. For the overlap check.
const MASK = process.env.CUE_MASK ?? "";
const pr = (n: React.ReactNode) => (MASK === "body" ? null : n);
const cue = (set: string, n: string, p: Omit<Pic, "name">): Cue => ({
  name: `cue-gap-${set}-${n}-${p.good ? "good" : "fault"}`,
  under: MASK ? "" : (p.under ?? FLOOR) + label(p.view), draw: MASK === "marks" ? null : p.draw,
  over: MASK === "body" ? "" : MASK === "marks" ? p.over : p.over + badge(p.good), front: MASK ? undefined : p.front,
});

// =====================================================================================================
// 1a. Bar dip (dip, assisted-dip, captains-chair-dip, scapular-dip). Side view, between parallel bars.
// The bars run along the view; the far bar sits behind him, the near bar over his body, his near hand over it.
const DPL: Pl = { k: 0.9, ox: 22 };
const BAR_Y = 62.5; // rig, top of the bar under the hands
const bar = (front: boolean) => (
  <g>
    {!front && <rect x={46} y={BAR_Y + 1} width={5} height={150 - BAR_Y - 1} fill={K.navyS} />}
    {!front && <rect x={124} y={BAR_Y + 1} width={5} height={150 - BAR_Y - 1} fill={K.navyS} />}
    <rect x={36} y={BAR_Y} width={104} height={5} rx={2.5} fill={front ? K.steel : K.steelS} />
  </g>
);
const dipPose = (o: { hip: P; torso: number; wrist: P; shrug?: number; head?: number; effort?: number; fy?: number }): JeffPose => ({
  hip: o.hip, torso: o.torso, arm: 0, hands: [o.wrist, [o.wrist[0] - 3, o.wrist[1]]], elbowDir: [[-1, -0.1], [-1, -0.1]],
  feet: [o.hip[0] - 22 - (40 - (o.fy ?? 40)) * 0.6, o.hip[1] + (o.fy ?? 40), o.hip[0] - 27 - (40 - (o.fy ?? 40)) * 0.6, o.hip[1] + (o.fy ?? 40) - 4], kneeDir: [[1, 0.3], [1, 0.3]], footRot: [60, 60],
  shrug: o.shrug, head: o.head ?? 6, shadow: null,
});
const dipDraw = (p: JeffPose, effort = 0) => {
  const j = <S p={p} effort={effort} />;
  const w = (p.hands![0] as P);
  return wrap(DPL, (
    <g>
      {pr(bar(false))}
      {j}
      {pr(bar(true))}
      <clipPath id={`dh-${w[0]}-${p.hip[1]}`}><circle cx={w[0]} cy={w[1] + 2} r={5.2} /></clipPath>
      <g clipPath={`url(#dh-${w[0]}-${p.hip[1]})`}>{j}</g>
    </g>
  ));
};
const DIP_GOOD = dipPose({ hip: [84, 82], torso: -72, wrist: [86, 61] });
const DIP_SHRUG = dipPose({ hip: [80, 80], torso: -96, wrist: [80, 61], shrug: 6, head: -4 });
const DIP_MID = dipPose({ hip: [84, 76], torso: -74, wrist: [88, 61] });
const DIP_DEEP = dipPose({ hip: [86, 96], torso: -66, wrist: [90, 61], fy: 32 });
const dS = (p: JeffPose) => fp(DPL, shoulder(p.hip, p.torso));
const DIP: Cue[] = [
  cue("dip", "shoulders-down", { good: true, view: "side-view", draw: dipDraw(DIP_GOOD), over: (() => {
    const s = dS(DIP_GOOD), h = fp(DPL, DIP_GOOD.hip);
    const d = [s[0] - h[0], s[1] - h[1]], L = Math.hypot(d[0], d[1]);
    const n: P = [(d[1] / L) * 31, (-d[0] / L) * 31];
    return dash([[h[0] + n[0] + (d[0] / L) * 44, h[1] + n[1] + (d[1] / L) * 44], [h[0] + n[0] - (d[0] / L) * 6, h[1] + n[1] - (d[1] / L) * 6]], true) + arrow([s[0] - 34, s[1] - 26], [s[0] - 34, s[1] - 10], true);
  })() }),
  cue("dip", "shoulders-down", { good: false, view: "side-view", draw: dipDraw(DIP_SHRUG, 1), over: (() => {
    const s = dS(DIP_SHRUG);
    return arrow([s[0] - 28, s[1] - 2], [s[0] - 28, s[1] - 20], false) + zig(s[0] + 22, s[1] - 2, -10);
  })() }),
  cue("dip", "control", { good: true, view: "side-view", draw: dipDraw(DIP_MID), over: (() => {
    const s = dS(DIP_MID), x = s[0] + 34;
    return dash([[x, s[1] - 22], [x, s[1] + 20]], true) + head(x, s[1] + 22, Math.PI / 2, true) + head(x, s[1] - 24, -Math.PI / 2, true);
  })() }),
  cue("dip", "control", { good: false, view: "side-view", draw: dipDraw(DIP_DEEP, 1), over: (() => {
    const s = dS(DIP_DEEP);
    return arrow([s[0] + 34, s[1] - 26], [s[0] + 34, s[1] + 6], false) + zig(s[0] - 34, s[1] - 14, -10);
  })() }),
];

// =====================================================================================================
// 1b. Bench dip (bench-dip, bench-dip-pulse, chair-dip, chair-dip-straight-legs, floor-dip). Side view: hands on
// the bench edge behind him, feet on the floor in front. Floor dip: hands on the floor behind, hips up.
const BPL: Pl = { k: 0.9, ox: 14 };
const BENCH_TOP = 103;
const benchUnder = (
  <g>
    <rect x={10} y={BENCH_TOP + 4} width={5} height={150 - BENCH_TOP - 4} fill={K.navyS} />
    <rect x={52} y={BENCH_TOP + 4} width={5} height={150 - BENCH_TOP - 4} fill={K.navyS} />
    <rect x={4} y={147} width={17} height={3.4} rx={1.4} fill={K.navy} />
    <rect x={46} y={147} width={17} height={3.4} rx={1.4} fill={K.navy} />
    <rect x={0} y={BENCH_TOP} width={66} height={6.5} rx={2.6} fill={K.pad} />
    <rect x={0} y={BENCH_TOP + 4} width={66} height={2.5} rx={1.2} fill={K.padS} />
  </g>
);
const bdPose = (o: { hip: P; torso: number; shrug?: number; head?: number; ankle?: P }): JeffPose => {
  const a = o.ankle ?? [128, 142];
  return {
    hip: o.hip, torso: o.torso, arm: 0, hands: [[61, BENCH_TOP - 3], [58, BENCH_TOP - 3]], elbowDir: [[-1, 0], [-1, 0]],
    feet: [a[0], a[1], a[0] - 4, a[1]], shrug: o.shrug, head: o.head ?? 4, shadow: null,
  };
};
const bdDraw = (p: JeffPose, effort = 0) => wrap(BPL, <g>{pr(benchUnder)}<S p={p} effort={effort} /></g>);
const BD_GOOD = bdPose({ hip: [70, 116], torso: -86 });
const BD_SHRUG = bdPose({ hip: [82, 118], torso: -110, shrug: 6, head: -6 });
const BD_MID = bdPose({ hip: [70, 110], torso: -86 });
const BD_DEEP = bdPose({ hip: [70, 131], torso: -80 });
const bS = (p: JeffPose) => fp(BPL, shoulder(p.hip, p.torso));
// floor dip: hands on the floor behind, feet flat in front, hips lifted off the floor
const FPL: Pl = { k: 0.95, ox: 8 };
const fdPose = (hip: P, shrug = 0): JeffPose => {
  const s: P = [52, 98];
  const torso = (Math.atan2(s[1] - hip[1], s[0] - hip[0]) * 180) / Math.PI;
  return {
    hip, torso, torsoLen: Math.hypot(s[0] - hip[0], s[1] - hip[1]) + 6, arm: 0, hands: [[46, 141], [42, 141]], elbowDir: [[-1, 0], [-1, 0]],
    feet: [128, 142, 124, 142], shrug, head: torso + 120, shadow: null,
  };
};
const FD_GOOD = fdPose([80, 116]), FD_FAULT = fdPose([76, 137], 6);
const fdDraw = (p: JeffPose, effort = 0) => wrap(FPL, <g>{palm([42, 141], true)}<S p={p} effort={effort} />{palm([46, 141])}</g>);
const BENCH_DIP: Cue[] = [
  cue("bench-dip", "shoulders-down", { good: true, view: "side-view", draw: bdDraw(BD_GOOD), over: (() => {
    const s = bS(BD_GOOD);
    return arrow([s[0] + 24, s[1] - 22], [s[0] + 24, s[1] - 4], true);
  })() }),
  cue("bench-dip", "shoulders-down", { good: false, view: "side-view", draw: bdDraw(BD_SHRUG, 1), over: (() => {
    const s = bS(BD_SHRUG);
    return arrow([s[0] + 30, s[1] - 2], [s[0] + 30, s[1] - 20], false) + zig(s[0] - 46, s[1] - 6, -10) + arrow([fp(BPL, BD_SHRUG.hip)[0] + 4, 150 - 12], [fp(BPL, BD_SHRUG.hip)[0] + 20, 150 - 12], false);
  })() }),
  cue("bench-dip", "control", { good: true, view: "side-view", draw: bdDraw(BD_MID), over: (() => {
    const s = bS(BD_MID), x = s[0] + 30;
    return dash([[x, s[1] - 22], [x, s[1] + 20]], true) + head(x, s[1] + 22, Math.PI / 2, true) + head(x, s[1] - 24, -Math.PI / 2, true);
  })() }),
  cue("bench-dip", "control", { good: false, view: "side-view", draw: bdDraw(BD_DEEP, 1), over: (() => {
    const s = bS(BD_DEEP);
    return arrow([s[0] + 34, s[1] - 28], [s[0] + 34, s[1] + 4], false) + zig(s[0] - 34, s[1] - 16, -10);
  })() }),
  cue("bench-dip", "hips-up", { good: true, view: "side-view", draw: fdDraw(FD_GOOD), over: (() => {
    const h = fp(FPL, FD_GOOD.hip);
    return arrow([h[0] + 2, 147], [h[0] + 2, h[1] + 17], true);
  })() }),
  cue("bench-dip", "hips-up", { good: false, view: "side-view", draw: fdDraw(FD_FAULT, 1), over: (() => {
    const h = fp(FPL, FD_FAULT.hip), s = fp(FPL, [52, 98]);
    return arrow([h[0] + 12, h[1] - 46], [h[0] + 12, h[1] - 28], false) + zig(s[0] + 22, s[1] - 14, -10);
  })() }),
];

// =====================================================================================================
// 2. Chest fly (dumbbell-fly, incline-dumbbell-fly, pec-deck-fly, cable-crossover-fly, high-to-low-cable-fly,
// one-arm-cable-fly). Front view, a standing cable fly: the arms open and close in a wide arc.
const CPL: Pl = { k: 0.86, ox: 100 - 0.86 * 84 };
const PULLEY: [P, P] = [[-10, 22], [178, 22]]; // rig
const H_ = <g transform="translate(0 4)"><rect x={-5.5} y={-1.4} width={11} height={2.8} rx={1.4} fill={K.handle} /></g>;
const flyPose = (arms: number, elbows: number, shrug = 0): JeffFrontPose => ({
  hip: [84, 72], arms: [arms, arms], elbows: [elbows, elbows], feet: [72, 142, 96, 142], shrug, shadow: null, handProps: [H_, H_],
});
// wrist position of the front rig (shoulders 12 either side, 6 below the top of the 45 torso)
const fWrist = (side: -1 | 1, arms: number, elbows: number): P => {
  const sh: P = [84 + side * 12, 72 - 39];
  const a = rd(arms), b = rd(arms + elbows);
  const e: P = [sh[0] + side * Math.sin(a) * 23, sh[1] + Math.cos(a) * 23];
  return [e[0] + side * Math.sin(b) * 22, e[1] + Math.cos(b) * 22];
};
const flyDraw = (arms: number, elbows: number, effort = 0, shrug = 0) => {
  const wl = fWrist(-1, arms, elbows), wr = fWrist(1, arms, elbows);
  return wrap(CPL, (
    <g>{pr(<g>
      <rect x={-18} y={10} width={6} height={140} fill={K.navyS} />
      <rect x={174} y={10} width={6} height={140} fill={K.navyS} />
      <circle cx={PULLEY[0][0]} cy={PULLEY[0][1]} r={3.6} fill={K.grey} />
      <circle cx={PULLEY[1][0]} cy={PULLEY[1][1]} r={3.6} fill={K.grey} />
      <line x1={PULLEY[0][0]} y1={PULLEY[0][1]} x2={wl[0]} y2={wl[1] + 3} stroke={K.greyL} strokeWidth={1.4} />
      <line x1={PULLEY[1][0]} y1={PULLEY[1][1]} x2={wr[0]} y2={wr[1] + 3} stroke={K.greyL} strokeWidth={1.4} /></g>)}
      <F p={flyPose(arms, elbows, shrug)} effort={effort} />
    </g>
  ));
};
const FLY: Cue[] = [
  // soft elbows: the arms bend a little, like hugging a barrel; the green dashes trace the arc in front of the chest
  cue("fly", "soft-elbows", { good: true, view: "front-view", draw: flyDraw(78, -28), over: (() => {
    const a = fp(CPL, fWrist(-1, 78, -28)), b = fp(CPL, fWrist(1, 78, -28));
    const s1 = fp(CPL, [72, 33]), s2 = fp(CPL, [96, 33]);
    const arc = (s: P, w: P, side: number) => `<path d="M${f1(s[0] + side * 6)} ${f1(s[1] - 10)} Q${f1((s[0] + w[0]) / 2 + side * 2)} ${f1(Math.min(s[1], w[1]) - 22)} ${f1(w[0] + side * 4)} ${f1(w[1] - 8)}" fill="none" stroke="${GREEN}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>`;
    return arc(s1, a, -1) + arc(s2, b, 1);
  })() }),
  // fault: elbows locked straight
  cue("fly", "soft-elbows", { good: false, view: "front-view", draw: flyDraw(84, 0, 1), over: (() => {
    const e1 = fp(CPL, [84 - 12 - Math.sin(rd(84)) * 23, 33 + Math.cos(rd(84)) * 23]);
    const e2 = fp(CPL, [84 + 12 + Math.sin(rd(84)) * 23, 33 + Math.cos(rd(84)) * 23]);
    return zig(e1[0] - 6, e1[1] - 9) + zig(e2[0] - 6, e2[1] - 9);
  })() }),
  // control: arms open only to the chest line, slow both ways
  cue("fly", "control", { good: true, view: "front-view", draw: flyDraw(70, -28), over: (() => {
    const a = fp(CPL, fWrist(-1, 70, -28)), b = fp(CPL, fWrist(1, 70, -28));
    return curve([a[0] - 2, a[1] + 14], [a[0] + 0, a[1] + 32], [a[0] + 12, a[1] + 38], true, true) + curve([b[0] + 2, b[1] + 14], [b[0] - 0, b[1] + 32], [b[0] - 12, b[1] + 38], true, true);
  })() }),
  // fault: the arms fly open past the shoulders
  cue("fly", "control", { good: false, view: "front-view", draw: flyDraw(112, -20, 1, 3), over: (() => {
    const a = fp(CPL, fWrist(-1, 112, -20)), b = fp(CPL, fWrist(1, 112, -20));
    const s1 = fp(CPL, [72, 33]), s2 = fp(CPL, [96, 33]);
    return arrow([a[0] + 14, a[1] + 26], [a[0] - 2, a[1] + 10], false) + arrow([b[0] - 14, b[1] + 26], [b[0] + 2, b[1] + 10], false) + zig(s1[0] - 30, s1[1] - 18) + zig(s2[0] + 18, s2[1] - 18);
  })() }),
];

// =====================================================================================================
// 3. Pike press (pike-push-up, elevated-pike-push-up, pike-hold, low-wall-walk, plank-to-downward-dog).
// Side view, an upside-down V facing right: palms flat on the floor, legs straight, on the balls of the feet,
// hips high, head between the arms (the near arm passes in front of it). Rig units, floor y 150.
// ankle height that puts the lowest point of the turned sneaker on the floor
const SOLE: P[] = [[-9, 6], [17, 6], [17.5, 7.5], [15, 8.2], [-7, 8.2], [-9.3, 7.5]];
const ankleY = (rot: number) => 150 - Math.max(...SOLE.map(([x, y]) => x * Math.sin(rd(rot)) + y * Math.cos(rd(rot))));
const PK_FOOT = 24;
// t = hip-to-shoulder angle; the shoulder pivot sits 39 along it. wrist = where the hand is; ax = ankle x
const pk = (o: { t: number; wrist: P; sh?: P; elbowDir?: P; neck?: number; head?: number; round?: number; legs?: number; foot?: number; shrug?: number }) => {
  const rot = o.foot ?? PK_FOOT, ay = ankleY(rot);
  // shoulder pivot: given, or the arm straight in line with the back
  const SH: P = o.sh ?? [o.wrist[0] - Math.cos(rd(o.t)) * 44.6, o.wrist[1] - Math.sin(rd(o.t)) * 44.6];
  const H: P = [SH[0] - Math.cos(rd(o.t)) * 39, SH[1] - Math.sin(rd(o.t)) * 39];
  const L = o.legs ?? 71.6, dy = ay - H[1];
  const A: P = [H[0] - Math.sqrt(Math.max(0, L * L - dy * dy)), ay];
  const p: JeffPose = {
    hip: H, torso: o.t, arm: 0, hands: [o.wrist, [o.wrist[0] - 3, o.wrist[1]]], elbowDir: [o.elbowDir ?? [-1, 0.2], o.elbowDir ?? [-1, 0.2]],
    feet: [A[0], A[1], A[0] - 3, A[1]], footRot: [rot, rot], kneeDir: [[1, -0.3], [1, -0.3]], round: o.round, shrug: o.shrug,
    neck: o.neck ?? 0, head: o.head, shadow: null,
  };
  return { p, H, SH, A, W: o.wrist };
};
type PK = ReturnType<typeof pk>;
// lock out: arms straight in line with the back, hips high, head tucked between the arms
const PK_LOCK = pk({ t: 37, wrist: [150, 143.5], neck: -40 });
// fault: elbows still bent at the top, shoulders sunk toward the hands
const PK_BENT = pk({ t: 37, wrist: [150, 142.3], sh: [121, 121], elbowDir: [-1, 0.3], neck: -40 });
// press straight, good: the bottom, elbows bent back, the head comes down in front of the hands
const PK_BOTTOM = pk({ t: 48, wrist: [150, 143.5], sh: [140, 122], elbowDir: [-1, -0.2], neck: -40 });
// fault: the hips drop and the body slides forward over the hands (the press turns into a push-up)
const PK_FWD = pk({ t: 20, wrist: [122, 143.5], sh: [130, 116], elbowDir: [-1, -0.5], neck: -30, legs: 71.9 });
// ribs down, fault: the low back arches and the ribs push toward the legs
const PK_ARCH = pk({ t: 33, wrist: [150, 143.5], neck: -40, round: -7 });
// placement: centre the lock-out V in the frame
const PPL: Pl = (() => { const k = 1.04, mid = (PK_LOCK.A[0] - 10 + PK_LOCK.W[0] + 13) / 2; return { k, ox: 100 - k * mid }; })();
const pkDraw = (q: PK, effort = 0) => wrap(PPL, (
  <g>
    {palm([q.W[0] - 3, q.W[1]], true)}
    <S p={q.p} effort={effort} />
    {palm(q.W)}
  </g>
));
// points beside the back (toward the back side), frame units
const bk = (q: PK, along_: number, off: number): P => {
  const d: P = [Math.cos(rd(q.p.torso)), Math.sin(rd(q.p.torso))], n: P = [d[1], -d[0]];
  return fp(PPL, [q.H[0] + d[0] * along_ + n[0] * off, q.H[1] + d[1] * along_ + n[1] * off]);
};
const PIKE: Cue[] = [
  cue("pike", "ribs-down", { good: true, view: "side-view", draw: pkDraw(PK_LOCK), over: dash([bk(PK_LOCK, -4, 18), bk(PK_LOCK, 38, 18)], true) }),
  cue("pike", "ribs-down", { good: false, view: "side-view", draw: pkDraw(PK_ARCH, 1), over: (() => {
    const a = bk(PK_ARCH, -4, 23), c = bk(PK_ARCH, 18, 23 - 9), b = bk(PK_ARCH, 38, 23);
    return `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>` + zig(bk(PK_ARCH, 22, 34)[0] - 6, bk(PK_ARCH, 22, 34)[1], -30);
  })() }),
  cue("pike", "press-straight", { good: true, view: "side-view", draw: pkDraw(PK_BOTTOM, 1), over: (() => {
    const a = bk(PK_BOTTOM, 30, 24), b = bk(PK_BOTTOM, 2, 24);
    return arrow(a, b, true);
  })() }),
  cue("pike", "press-straight", { good: false, view: "side-view", draw: pkDraw(PK_FWD, 1), over: (() => {
    const a = bk(PK_FWD, 14, 22), b = bk(PK_FWD, 46, 22);
    return arrow(a, b, false);
  })() }),
  cue("pike", "lock-out", { good: true, view: "side-view", draw: pkDraw(PK_LOCK), over: dash([bk(PK_LOCK, 30, -20), bk(PK_LOCK, 76, -20)], true) }),
  cue("pike", "lock-out", { good: false, view: "side-view", draw: pkDraw(PK_BENT, 1), over: (() => {
    const s = fp(PPL, PK_BENT.SH), w = fp(PPL, PK_BENT.W);
    return zig((s[0] + w[0]) / 2 - 48, (s[1] + w[1]) / 2 + 10, 0);
  })() }),
];

// =====================================================================================================
// 4. Seated pulldown (lat-pulldown, close-grip-pulldown, reverse-grip-pulldown, band-pull-down,
// straight-arm-pulldown, prone-pull-down). Side view: seat, knee pad, high pulley and cable to a bar.
const LPL: Pl = { k: 0.84, ox: 46 };
const SEAT_Y = 108;
const LP_PULLEY: P = [60, -14];
const latMachine = (
  <g>
    <rect x={112} y={-60} width={7} height={210} fill={K.navyS} />
    <rect x={LP_PULLEY[0] - 4} y={-62} width={62} height={6} fill={K.navy} />
    <rect x={20} y={SEAT_Y + 5} width={5} height={150 - SEAT_Y - 5} fill={K.navyS} />
    <rect x={14} y={147} width={17} height={3.4} rx={1.4} fill={K.navy} />
    <rect x={2} y={SEAT_Y} width={64} height={6.5} rx={2.6} fill={K.pad} />
    <rect x={2} y={SEAT_Y + 4} width={64} height={2.5} rx={1.2} fill={K.padS} />
    <rect x={88} y={86} width={26} height={3.4} fill={K.navyS} />
  </g>
);
const kneePad = <g><circle cx={84} cy={88} r={6.5} fill={K.pad} /><circle cx={84} cy={88} r={2.8} fill={K.padS} /></g>;
const BAR_END = <g transform="translate(0 4)"><circle r={3.2} fill={K.handle} /><circle r={1.4} fill={K.chrome} /></g>;
const lp = (o: { torso: number; wrist: P; elbowDir?: P; head?: number; hip?: P }): JeffPose => ({
  hip: o.hip ?? [44, 102], torso: o.torso, arm: 0, hands: [o.wrist, [o.wrist[0] - 3, o.wrist[1] + 1]], elbowDir: [o.elbowDir ?? [-0.4, 1], o.elbowDir ?? [-0.4, 1]],
  feet: [94, 142, 90, 142], kneeDir: [[1, -0.2], [1, -0.2]], head: o.head ?? 0, shadow: null, handProps: [BAR_END, null], propOver: true,
});
const lpDraw = (p: JeffPose, effort = 0) => {
  const w = p.hands![0] as P;
  return wrap(LPL, (
    <g>
      {pr(<g>{latMachine}
      <line x1={LP_PULLEY[0]} y1={LP_PULLEY[1]} x2={w[0]} y2={w[1] + 4} stroke={K.greyL} strokeWidth={1.4} />
      <circle cx={LP_PULLEY[0]} cy={LP_PULLEY[1]} r={4} fill={K.grey} /></g>)}
      <S p={p} effort={effort} />
      {pr(kneePad)}
    </g>
  ));
};
const LP_CHEST = lp({ torso: -100, wrist: [58, 66], elbowDir: [-0.6, 1] });
const LP_SWING = lp({ torso: -124, wrist: [48, 86], elbowDir: [-0.2, 1], head: -18, hip: [46, 102] });
const LP_TOP = lp({ torso: -94, wrist: [66, 26], elbowDir: [-1, 0] });
const LP_HALF = lp({ torso: -94, wrist: [72, 42], elbowDir: [0, 1] });

const PULLDOWN: Cue[] = [
  cue("pulldown", "chest-to-bar", { good: true, view: "side-view", draw: lpDraw(LP_CHEST), over: (() => {
    const s = fp(LPL, shoulder(LP_CHEST.hip, LP_CHEST.torso));
    return arrow([s[0] - 18, s[1] + 4], [s[0] - 18, s[1] + 24], true);
  })() }),
  cue("pulldown", "chest-to-bar", { good: false, view: "side-view", draw: lpDraw(LP_SWING, 1), over: (() => {
    const s = fp(LPL, shoulder(LP_SWING.hip, LP_SWING.torso)), h = fp(LPL, LP_SWING.hip);
    return curve([s[0] - 26, s[1] - 46], [s[0] - 46, s[1] - 42], [s[0] - 46, s[1] - 20], false) + zig(h[0] - 40, h[1] - 16, 60);
  })() }),
  cue("pulldown", "lower-fully", { good: true, view: "side-view", draw: lpDraw(LP_TOP), over: (() => {
    const w = fp(LPL, LP_TOP.hands![0] as P);
    return arrow([w[0] + 16, w[1] + 26], [w[0] + 16, w[1] - 2], true);
  })() }),
  cue("pulldown", "lower-fully", { good: false, view: "side-view", draw: lpDraw(LP_HALF), over: (() => {
    const w = fp(LPL, LP_HALF.hands![0] as P), s = fp(LPL, shoulder(LP_HALF.hip, LP_HALF.torso));
    return zig(s[0] - 34, (s[1] + w[1]) / 2 - 2) + dash([[w[0] + 16, w[1] - 22], [w[0] + 16, w[1] + 4]], false);
  })() }),
];

// =====================================================================================================
// 5a. Seated row (cable-row, one-arm-cable-row, chest-supported-row, prone-row). Side view: low seat, feet on
// the foot plate, cable from a low pulley to a handle.
const RPL: Pl = { k: 0.9, ox: 22 };
const ROW_SEAT = 118, ROW_PULLEY: P = [146, 100];
const rowMachine = (
  <g>
    <rect x={150} y={-20} width={8} height={170} fill={K.navyS} />
    <rect x={8} y={ROW_SEAT + 5} width={5} height={150 - ROW_SEAT - 5} fill={K.navyS} />
    <rect x={48} y={ROW_SEAT + 5} width={5} height={150 - ROW_SEAT - 5} fill={K.navyS} />
    <rect x={2} y={ROW_SEAT} width={58} height={6.5} rx={2.6} fill={K.pad} />
    <rect x={2} y={ROW_SEAT + 4} width={58} height={2.5} rx={1.2} fill={K.padS} />
    <rect x={60} y={146} width={92} height={4} fill={K.navy} />
    <path d="M 120,146 L 128,110 L 133,110 L 126,146 Z" fill={K.navyS} />
  </g>
);
const DH = <g transform="translate(0 4)"><rect x={-2} y={-5.5} width={4} height={11} rx={2} fill={K.handle} /></g>;
const row = (o: { torso: number; wrist: P; elbowDir?: P; round?: number; shrug?: number; head?: number }): JeffPose => ({
  hip: [36, 112], torso: o.torso, arm: 0, hands: [o.wrist, [o.wrist[0] - 3, o.wrist[1] + 1]], elbowDir: [o.elbowDir ?? [-1, 0.4], o.elbowDir ?? [-1, 0.4]],
  feet: [124, 124, 120, 125], footRot: [-62, -62], kneeDir: [[0.4, -1], [0.4, -1]], round: o.round, shrug: o.shrug,
  head: o.head ?? 0, shadow: null, handProps: [DH, null],
});
const rowDraw = (p: JeffPose, effort = 0) => {
  const w = p.hands![0] as P;
  return wrap(RPL, (
    <g>
      {pr(<g>{rowMachine}
      <line x1={ROW_PULLEY[0]} y1={ROW_PULLEY[1]} x2={w[0]} y2={w[1] + 4} stroke={K.greyL} strokeWidth={1.4} />
      <circle cx={ROW_PULLEY[0]} cy={ROW_PULLEY[1]} r={4} fill={K.grey} /></g>)}
      <S p={p} effort={effort} />
    </g>
  ));
};
const R_BACK = row({ torso: -90, wrist: [52, 96], elbowDir: [-1, 0.5] });
const R_UP = row({ torso: -90, wrist: [56, 82], elbowDir: [-1, -1.2], shrug: 3 });
const R_TALL = row({ torso: -88, wrist: [82, 96], elbowDir: [-1, 0.3] });
const R_HUNCH = row({ torso: -58, wrist: [96, 104], elbowDir: [-1, 0.3], round: 6, head: 18 });
const R_SQUEEZE = row({ torso: -90, wrist: [70, 96], elbowDir: [-1, 0.4] });
const R_SHRUG = row({ torso: -76, wrist: [64, 92], elbowDir: [-1, 0.2], shrug: 6, round: 3, head: 10 });
const rS = (p: JeffPose) => fp(RPL, shoulder(p.hip, p.torso));
const backMarks = (pl: Pl, p: JeffPose, good: boolean, shrugUp = false) => {
  const s = fp(pl, shoulder(p.hip, p.torso));
  return good ? curve([s[0] - 22, s[1] - 12], [s[0] - 36, s[1] - 10], [s[0] - 36, s[1] + 6], true)
    : arrow([s[0] - 24, s[1] - 2], [s[0] - 24, s[1] - 20], false) + (shrugUp ? zig(s[0] - 46, s[1] - 6, -10) : "");
};
const SEATED_ROW: Cue[] = [
  cue("seated-row", "elbows-back", { good: true, view: "side-view", draw: rowDraw(R_BACK), over: (() => {
    const s = rS(R_BACK);
    return arrow([s[0] - 24, s[1] + 30], [s[0] - 42, s[1] + 30], true);
  })() }),
  cue("seated-row", "elbows-back", { good: false, view: "side-view", draw: rowDraw(R_UP, 1), over: (() => {
    const s = rS(R_UP);
    return arrow([s[0] - 20, s[1] + 4], [s[0] - 20, s[1] - 16], false) + zig(s[0] - 40, s[1] + 2, -10);
  })() }),
  cue("seated-row", "flat-back", { good: true, view: "side-view", draw: rowDraw(R_TALL), over: (() => {
    const s = rS(R_TALL), h = fp(RPL, R_TALL.hip);
    return dash([[h[0] - 22, h[1] - 2], [s[0] - 22, s[1] - 24]], true);
  })() }),
  cue("seated-row", "flat-back", { good: false, view: "side-view", draw: rowDraw(R_HUNCH, 1), over: (() => {
    const s = rS(R_HUNCH), h = fp(RPL, R_HUNCH.hip);
    const m: P = [(s[0] + h[0]) / 2 - 30, (s[1] + h[1]) / 2 - 26];
    return `<path d="M${f1(h[0] - 22)} ${f1(h[1] - 6)} Q${f1(m[0])} ${f1(m[1])} ${f1(s[0] - 6)} ${f1(s[1] - 30)}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>` + arrow([m[0] + 8, m[1] + 6], [m[0] - 4, m[1] - 6], false);
  })() }),
  cue("seated-row", "pull-with-back", { good: true, view: "side-view", draw: rowDraw(R_SQUEEZE), over: backMarks(RPL, R_SQUEEZE, true) }),
  cue("seated-row", "pull-with-back", { good: false, view: "side-view", draw: rowDraw(R_SHRUG, 1), over: backMarks(RPL, R_SHRUG, false, true) }),
];

// =====================================================================================================
// 5b. Standing row (band-row, standing-band-row, doorway-row). Side view: standing, a band from a door anchor.
const SPL: Pl = { k: 0.86, ox: 18 };
const DOOR_X = 158, ANCHOR: P = [DOOR_X, 70];
const door = (
  <g>
    <rect x={DOOR_X - 3} y={-23} width={46} height={173} rx={2} fill={K.wallS} />
    <rect x={DOOR_X} y={-20} width={40} height={170} rx={1.5} fill={K.door} />
    <rect x={DOOR_X + 7} y={-10} width={26} height={62} rx={2} fill={K.doorS} />
    <rect x={DOOR_X + 7} y={60} width={26} height={62} rx={2} fill={K.doorS} />
    <rect x={DOOR_X - 5} y={ANCHOR[1] - 3} width={9} height={6} rx={2} fill={K.handle} />
  </g>
);
const BH = <g transform="translate(0 4)"><rect x={-2} y={-5} width={4} height={10} rx={2} fill={K.handle} /></g>;
const stand = (o: { torso?: number; wrist: P; elbowDir?: P; round?: number; shrug?: number; head?: number; hip?: P }): JeffPose => ({
  hip: o.hip ?? [74, 74], torso: o.torso ?? -88, arm: 0, hands: [o.wrist, [o.wrist[0] - 3, o.wrist[1] + 1]], elbowDir: [o.elbowDir ?? [-1, 0.4], o.elbowDir ?? [-1, 0.4]],
  feet: [80, 142, 75, 142], round: o.round, shrug: o.shrug, head: o.head ?? 0, shadow: MASK === "body" ? null : [76, 26], handProps: [BH, null],
});
const standDraw = (p: JeffPose, effort = 0) => {
  const w = p.hands![0] as P;
  return wrap(SPL, (
    <g>
      {pr(<g>{door}
      <line x1={ANCHOR[0]} y1={ANCHOR[1]} x2={w[0]} y2={w[1] + 4} stroke={K.band} strokeWidth={3} strokeLinecap="round" /></g>)}
      <S p={p} effort={effort} />
    </g>
  ));
};
const ST_BACK = stand({ wrist: [92, 62], elbowDir: [-1, 0.5] });
const ST_UP = stand({ wrist: [94, 52], elbowDir: [-1, -1.2], shrug: 3 });
const ST_TALL = stand({ wrist: [118, 64], elbowDir: [-1, 0.3], hip: [72, 76], torso: -90 });
const ST_HUNCH = stand({ wrist: [124, 72], elbowDir: [-1, 0.3], hip: [64, 82], torso: -52, round: 6, head: 24 });
const ST_SQUEEZE = stand({ wrist: [106, 62], elbowDir: [-1, 0.4] });
const ST_SHRUG = stand({ wrist: [104, 60], elbowDir: [-1, 0.2], shrug: 6, round: 3, torso: -78, head: 10 });
const sS = (p: JeffPose) => fp(SPL, shoulder(p.hip, p.torso));
const STANDING_ROW: Cue[] = [
  cue("standing-row", "elbows-back", { good: true, view: "side-view", draw: standDraw(ST_BACK), over: (() => {
    const s = sS(ST_BACK);
    return arrow([s[0] - 26, s[1] + 30], [s[0] - 44, s[1] + 30], true);
  })() }),
  cue("standing-row", "elbows-back", { good: false, view: "side-view", draw: standDraw(ST_UP, 1), over: (() => {
    const s = sS(ST_UP);
    return arrow([s[0] - 22, s[1] + 4], [s[0] - 22, s[1] - 16], false) + zig(s[0] - 42, s[1] + 2, -10);
  })() }),
  cue("standing-row", "flat-back", { good: true, view: "side-view", draw: standDraw(ST_TALL), over: (() => {
    const s = sS(ST_TALL), h = fp(SPL, ST_TALL.hip);
    return dash([[h[0] - 22, h[1] + 4], [s[0] - 22, s[1] - 24]], true);
  })() }),
  cue("standing-row", "flat-back", { good: false, view: "side-view", draw: standDraw(ST_HUNCH, 1), over: (() => {
    const s = sS(ST_HUNCH), h = fp(SPL, ST_HUNCH.hip);
    const m: P = [(s[0] + h[0]) / 2 - 26, (s[1] + h[1]) / 2 - 30];
    return `<path d="M${f1(h[0] - 22)} ${f1(h[1] - 8)} Q${f1(m[0])} ${f1(m[1])} ${f1(s[0] - 4)} ${f1(s[1] - 32)}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>` + arrow([m[0] + 10, m[1] + 6], [m[0] + 2, m[1] - 8], false);
  })() }),
  cue("standing-row", "pull-with-back", { good: true, view: "side-view", draw: standDraw(ST_SQUEEZE), over: backMarks(SPL, ST_SQUEEZE, true) }),
  cue("standing-row", "pull-with-back", { good: false, view: "side-view", draw: standDraw(ST_SHRUG, 1), over: backMarks(SPL, ST_SHRUG, false, true) }),
];

// =====================================================================================================
// 5c. Under-the-bar row (inverted-row, table-row). Side view, on his back under a low bar, heels on the floor,
// body straight; head on the left.
const IPL: Pl = { k: 0.9, ox: 10 };
const IBAR: P = [70, 76];
const ANKI: P = [172, ankleY(-62)];
const lowBar = (front: boolean) => front
  ? <g><circle cx={IBAR[0]} cy={IBAR[1]} r={3.4} fill={K.chrome} /></g>
  : <g><rect x={IBAR[0] - 2.5} y={IBAR[1]} width={5} height={150 - IBAR[1]} fill={K.navyS} /><rect x={IBAR[0] - 9} y={147} width={18} height={3.4} rx={1.4} fill={K.navy} /></g>;
// body straight from the ankle; `sag` drops the hip (the knees bend a little)
const inv = (o: { sh: P; wrist: P; elbowDir?: P; sag?: number; shrug?: number; head?: number }): JeffPose => {
  const L = Math.hypot(ANKI[0] - o.sh[0], ANKI[1] - o.sh[1]);
  const d: P = [(ANKI[0] - o.sh[0]) / L, (ANKI[1] - o.sh[1]) / L];
  let H: P = [o.sh[0] + d[0] * 39, o.sh[1] + d[1] * 39];
  if (o.sag) H = [H[0] + 2, H[1] + o.sag];
  const torso = (Math.atan2(o.sh[1] - H[1], o.sh[0] - H[0]) * 180) / Math.PI;
  return {
    hip: H, torso, arm: 0, hands: [o.wrist, [o.wrist[0] + 2, o.wrist[1]]], elbowDir: [o.elbowDir ?? [1, 0.6], o.elbowDir ?? [1, 0.6]],
    feet: [ANKI[0], ANKI[1], ANKI[0] - 3, ANKI[1]], footRot: [-62, -62], kneeDir: [[0, -1], [0, -1]], shrug: o.shrug,
    head: o.head ?? -95, shadow: null,
  };
};
const invDraw = (p: JeffPose, effort = 0) => {
  const j = <S p={p} effort={effort} />;
  return wrap(IPL, <g>{pr(lowBar(false))}{j}{pr(lowBar(true))}</g>);
};
const I_TOP = inv({ sh: [52, 90], wrist: [IBAR[0], IBAR[1] - 2], elbowDir: [1, 0.7] });
const I_FLARE = inv({ sh: [52, 90], wrist: [IBAR[0], IBAR[1] - 2], elbowDir: [-1, 0.5] });
const I_LINE = inv({ sh: [48, 104], wrist: [IBAR[0], IBAR[1] - 2], elbowDir: [1, 0.5] });
const I_SAG = inv({ sh: [48, 104], wrist: [IBAR[0], IBAR[1] - 2], elbowDir: [1, 0.5], sag: 16 });
const I_MID = inv({ sh: [50, 98], wrist: [IBAR[0], IBAR[1] - 2], elbowDir: [1, 0.6] });
const I_SHRUG = inv({ sh: [50, 98], wrist: [IBAR[0], IBAR[1] - 2], elbowDir: [1, 0.6], shrug: 6, head: -60 });
const iS = (p: JeffPose) => fp(IPL, shoulder(p.hip, p.torso));
const UNDER_BAR: Cue[] = [
  cue("under-bar-row", "elbows-back", { good: true, view: "side-view", draw: invDraw(I_TOP), over: (() => {
    const s = iS(I_TOP);
    return arrow([s[0] + 16, s[1] + 34], [s[0] + 36, s[1] + 40], true);
  })() }),
  cue("under-bar-row", "elbows-back", { good: false, view: "side-view", draw: invDraw(I_FLARE, 1), over: (() => {
    const s = iS(I_FLARE);
    return arrow([s[0] - 4, s[1] + 20], [s[0] - 22, s[1] + 26], false) + zig(s[0] + 6, s[1] - 26, 20);
  })() }),
  cue("under-bar-row", "body-line", { good: true, view: "side-view", draw: invDraw(I_LINE), over: (() => {
    const s = iS(I_LINE), a = fp(IPL, ANKI);
    return dash([[s[0] + 30, s[1] - 10], [a[0] - 4, a[1] - 16]], true);
  })() }),
  cue("under-bar-row", "body-line", { good: false, view: "side-view", draw: invDraw(I_SAG, 1), over: (() => {
    const s = iS(I_SAG), a = fp(IPL, ANKI), h = fp(IPL, I_SAG.hip);
    return dash([[s[0] + 30, s[1] - 10], [a[0] - 4, a[1] - 16]], false) + arrow([h[0] + 4, h[1] - 40], [h[0] + 4, h[1] - 22], false);
  })() }),
  cue("under-bar-row", "pull-with-back", { good: true, view: "side-view", draw: invDraw(I_MID), over: (() => {
    const s = iS(I_MID);
    return curve([s[0] + 6, s[1] + 22], [s[0] - 2, s[1] + 36], [s[0] - 18, s[1] + 30], true);
  })() }),
  cue("under-bar-row", "pull-with-back", { good: false, view: "side-view", draw: invDraw(I_SHRUG, 1), over: (() => {
    const s = iS(I_SHRUG);
    return arrow([s[0] + 8, s[1] + 30], [s[0] - 12, s[1] + 30], false) + zig(s[0] - 10, s[1] - 40, -10);
  })() }),
];

// =====================================================================================================
// 6. Face pull (face-pull, band-face-pull, band-pull-apart). Side view, standing, a rope from a high pulley.
const FPP: Pl = { k: 0.86, ox: 20 };
const FP_PULLEY: P = [150, 8];
const fpMachine = (
  <g>
    <rect x={154} y={-30} width={8} height={180} fill={K.navyS} />
    <circle cx={FP_PULLEY[0]} cy={FP_PULLEY[1]} r={4} fill={K.grey} />
  </g>
);
const ROPE = <g transform="translate(0 4)"><circle r={2.6} fill={K.handle} /></g>;
const fpPose = (o: { wrist: P; elbowDir?: P; torso?: number; hip?: P; shrug?: number; head?: number }): JeffPose => ({
  hip: o.hip ?? [76, 74], torso: o.torso ?? -88, arm: 0, hands: [o.wrist, [o.wrist[0] - 3, o.wrist[1] + 1]], elbowDir: [o.elbowDir ?? [-1, -0.2], o.elbowDir ?? [-1, -0.2]],
  feet: [82, 142, 76, 142], shrug: o.shrug, head: o.head ?? 0, shadow: MASK === "body" ? null : [78, 26], handProps: [ROPE, null],
});
const fpDraw = (p: JeffPose, effort = 0) => {
  const w = p.hands![0] as P;
  return wrap(FPP, (
    <g>
      {pr(<g>{fpMachine}
      <line x1={FP_PULLEY[0]} y1={FP_PULLEY[1]} x2={w[0]} y2={w[1] + 4} stroke={K.greyL} strokeWidth={1.4} /></g>)}
      <S p={p} effort={effort} />
    </g>
  ));
};
const FP_FACE = fpPose({ wrist: [106, 6], elbowDir: [-1, -0.15] });
const FP_CHEST = fpPose({ wrist: [100, 50], elbowDir: [-1, 0.6] });
const FP_TALL = fpPose({ wrist: [114, 30], elbowDir: [-1, -0.1] });
const FP_LEAN = fpPose({ wrist: [108, 34], elbowDir: [-1, -0.1], hip: [82, 74], torso: -118, head: -20 });
const FP_SQUEEZE = fpPose({ wrist: [110, 30], elbowDir: [-1, 0.2] });
const FP_SHRUG = fpPose({ wrist: [112, 34], elbowDir: [-1, 0.2], shrug: 6, torso: -80, head: 10 });
const fS = (p: JeffPose) => fp(FPP, shoulder(p.hip, p.torso));
const FFP: Pl = { k: 0.86, ox: 100 - 0.86 * 84 };
const ROPE_F = <g transform="translate(0 4)"><circle r={2.6} fill={K.handle} /></g>;
const fpFront = (arms: number, elbows: number, effort = 0) => wrap(FFP, <F p={{ hip: [84, 72], arms: [arms, arms], elbows: [elbows, elbows], feet: [74, 142, 94, 142], shadow: MASK === "body" ? null : [84, 26], handProps: [ROPE_F, ROPE_F] }} effort={effort} />);
const FACE_PULL: Cue[] = [
  // front view: the hands finish beside the ears, elbows high and out (the side view hid the arm behind the head)
  cue("face-pull", "to-face", { good: true, view: "front-view", draw: fpFront(80, 126), over: (() => {
    const e1 = fp(FFP, [84 - 12 - Math.sin(rd(84)) * 23, 33 + Math.cos(rd(84)) * 23]), e2 = fp(FFP, [84 + 12 + Math.sin(rd(84)) * 23, 33 + Math.cos(rd(84)) * 23]);
    return dash([[e1[0] - 6, e1[1] + 2], [e2[0] + 6, e2[1] + 2]], true).replace("<path", '<path opacity="0"') + arrow([e1[0] - 14, e1[1] + 16], [e1[0] - 14, e1[1] + 2], true) + arrow([e2[0] + 14, e2[1] + 16], [e2[0] + 14, e2[1] + 2], true);
  })() }),
  cue("face-pull", "to-face", { good: false, view: "front-view", draw: fpFront(22, -118, 1), over: (() => {
    const e1 = fp(FFP, [84 - 12 - Math.sin(rd(22)) * 23, 33 + Math.cos(rd(22)) * 23]), e2 = fp(FFP, [84 + 12 + Math.sin(rd(22)) * 23, 33 + Math.cos(rd(22)) * 23]);
    return arrow([e1[0] - 14, e1[1] - 8], [e1[0] - 14, e1[1] + 10], false) + arrow([e2[0] + 14, e2[1] - 8], [e2[0] + 14, e2[1] + 10], false) + zig(e1[0] - 22, e1[1] - 20) + zig(e2[0] + 10, e2[1] - 20);
  })() }),
  cue("face-pull", "flat-back", { good: true, view: "side-view", draw: fpDraw(FP_TALL), over: (() => {
    const s = fS(FP_TALL), h = fp(FPP, FP_TALL.hip);
    return dash([[h[0] - 22, h[1] + 4], [s[0] - 22, s[1] - 24]], true);
  })() }),
  cue("face-pull", "flat-back", { good: false, view: "side-view", draw: fpDraw(FP_LEAN, 1), over: (() => {
    const s = fS(FP_LEAN), h = fp(FPP, FP_LEAN.hip);
    return arrow([s[0] - 26, s[1] - 6], [s[0] - 44, s[1] + 4], false) + zig(h[0] - 30, h[1] - 6, 70);
  })() }),
  cue("face-pull", "pull-with-back", { good: true, view: "side-view", draw: fpDraw(FP_SQUEEZE), over: backMarks(FPP, FP_SQUEEZE, true) }),
  cue("face-pull", "pull-with-back", { good: false, view: "side-view", draw: fpDraw(FP_SHRUG, 1), over: backMarks(FPP, FP_SHRUG, false, true) }),
];

void Dumbbell;
export const CUES: Cue[] = [...DIP, ...BENCH_DIP, ...FLY, ...PIKE, ...PULLDOWN, ...SEATED_ROW, ...STANDING_ROW, ...UNDER_BAR, ...FACE_PULL];
