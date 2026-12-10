import React from "react";
import { S, F, P } from "./lib";
import type { Cue } from "./cue-render";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import { label, badge, dash, GREEN, RED } from "./cues-own";

// Stretch family gap pictures (2026-12-10, for Fahad's review in Figma). The three Stretch cues (gentle pull,
// relax and breathe, no bounce) drawn in five more poses, so a stretch shows a picture of its own kind:
// Standing Upper (front), Standing Leg, Kneeling Hip, Lying Back, Face Down. The seated stretches keep the
// approved Form Cue/Stretch set. Marks copy the approved set's marks (dashed range arrow, breath lines,
// strain zigzag, shoulders-up arrow, hold bars, bounce arrow) and sit beside the body.
const GRID = process.env.KB_GRID === "1";
const grid = () => {
  let s = "";
  for (let x = 0; x <= 200; x += 10) s += `<path d="M${x} 0V160" stroke="${x % 50 ? "#eee" : "#bbb"}" stroke-width="0.4"/>`;
  for (let y = 0; y <= 160; y += 10) s += `<path d="M0 ${y}H200" stroke="${y % 50 ? "#eee" : "#bbb"}" stroke-width="0.4"/>`;
  return s;
};
const FLOOR = `<rect x="10" y="150" width="180" height="4" rx="2" fill="#D6D2CB"/>`;
const rad = (d: number) => (d * Math.PI) / 180;
const along = (o: P, deg: number, l: number): P => [o[0] + Math.cos(rad(deg)) * l, o[1] + Math.sin(rad(deg)) * l];

// Rig units -> frame: x' = tx + x k, y' = 150 + (y - 150) k (the rig floor stays the frame floor).
const Place: React.FC<{ k: number; tx: number; children: React.ReactNode }> = ({ k, tx, children }) => (
  <g transform={`translate(${tx.toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);

// ---- marks (frame units), same shapes and strokes as the approved Stretch set ----
const zig = (x: number, y: number, rot = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0 6 L4 0 L8 6 L12 0 L16 6" fill="none" stroke="${RED}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
// three short breath lines fanning out from (x, y) toward dir (1 = right, -1 = left)
const breath = (x: number, y: number, dir = 1, turn = 0) =>
  [[-38], [-10], [18]].map(([a0]) => {
    const a = dir > 0 ? a0 + turn : 180 - a0 + turn, r = rad(a), c = Math.cos(r), s = Math.sin(r);
    return `<path d="M${(x + c * 1).toFixed(1)} ${(y + s * 1).toFixed(1)} L${(x + c * 7.6).toFixed(1)} ${(y + s * 7.6).toFixed(1)}" stroke="${GREEN}" stroke-width="2.5" stroke-linecap="round"/>`;
  }).join("");
const upArrow = (x: number, y: number, rot = 0) =>
  `<g transform="rotate(${rot} ${x} ${y + 10})"><path d="M${x} ${y + 20}V${y + 5.5}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${y}L${x + 5} ${y + 8}H${x - 5}Z" fill="${RED}" stroke="${RED}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
const hold = (x: number, y: number) =>
  `<rect x="${x - 7}" y="${y}" width="5" height="16" rx="2.5" fill="${GREEN}"/><rect x="${x + 2}" y="${y}" width="5" height="16" rx="2.5" fill="${GREEN}"/>`;
const bounce = (x: number, y: number) =>
  `<path d="M${x} ${y + 5.5}V${y + 22.5}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M${x} ${y + 28}L${x - 5} ${y + 20}H${x + 5}Z" fill="${RED}" stroke="${RED}" stroke-width="1.5" stroke-linejoin="round"/>` +
  `<path d="M${x} ${y}L${x + 5} ${y + 8}H${x - 5}Z" fill="${RED}" stroke="${RED}" stroke-width="1.5" stroke-linejoin="round"/>` +
  [[11, 8, 20], [17, 5, 23], [-11, 8, 20], [-17, 5, 23]].map(([dx, a, b]) =>
    `<path d="M${x + dx} ${y + a}V${y + b}" stroke="${RED}" stroke-width="2.5" stroke-linecap="round"/>`).join("");
// dashed range arrow along a quadratic curve from a to b (bulging by `bend` to the left of the travel)
const rangeArrow = (a: P, b: P, bend: number, good = true) => {
  const c = good ? GREEN : RED;
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]);
  const q: P = [m[0] + (d[1] / L) * bend, m[1] - (d[0] / L) * bend];
  // stop the dashes short of the tip, then a filled head along the end tangent
  const tan = [b[0] - q[0], b[1] - q[1]], tl = Math.hypot(tan[0], tan[1]), u = [tan[0] / tl, tan[1] / tl];
  const e: P = [b[0] - u[0] * 6, b[1] - u[1] * 6];
  const n = [-u[1], u[0]];
  const head = `M${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(e[0] + n[0] * 4.6).toFixed(1)} ${(e[1] + n[1] * 4.6).toFixed(1)}L${(e[0] - n[0] * 4.6).toFixed(1)} ${(e[1] - n[1] * 4.6).toFixed(1)}Z`;
  return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/><path d="${head}" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`;
};

type Group = {
  key: string; // file name part: cue-stretch-<key>-<cue>-good|fault
  view: "side-view" | "front-view";
  // the pose for each picture: base (good), over (pulled too far), tense (shoulders up, effort face)
  base: React.ReactNode; over: React.ReactNode; tense: React.ReactNode;
  marks: { pullGood: string; pullFault: string; breathGood: string; breathFault: string; holdGood: string; bounceFault: string };
};
const cue = (g: Group, n: string, good: boolean, draw: React.ReactNode, over: string): Cue => ({
  name: `cue-stretch-${g.key}-${n}-${good ? "good" : "fault"}`,
  under: (GRID ? grid() : "") + (g.view === "side-view" ? FLOOR : FLOOR) + label(g.view),
  draw, over: over + badge(good),
});
const groupCues = (g: Group): Cue[] => [
  cue(g, "gentle-pull", true, g.base, g.marks.pullGood),
  cue(g, "gentle-pull", false, g.over, g.marks.pullFault),
  cue(g, "relax-breathe", true, g.base, g.marks.breathGood),
  cue(g, "relax-breathe", false, g.tense, g.marks.breathFault),
  cue(g, "no-bounce", true, g.base, g.marks.holdGood),
  cue(g, "no-bounce", false, g.base, g.marks.bounceFault),
];

// ================= Standing Leg: standing quad stretch (side) =================
// Near leg standing, far heel held to the glutes by the far hand, near arm forward for balance.
const SL = { k: 0.8, tx: 100 - 86 * 0.8 };
const quad = (o: { an: P; torso: number; shrug?: number; effort?: number; head?: number }) => {
  const hip: P = [84 + (o.torso + 89) * -0.15, 72];
  const p: JeffPose = {
    hip, torso: o.torso, arm: 88, armFar: 0, hands: [null, [o.an[0] + 2, o.an[1] - 2]], elbowDir: [[-1, 0.4], [-1, 0.4]],
    feet: [86, 142, o.an[0], o.an[1]], kneeDir: [[1, 0], [0, 1]], footRot: [0, 160], shadow: null, shrug: o.shrug, head: o.head,
  };
  return <Place {...SL}><S p={p} effort={o.effort ?? 0} /></Place>;
};
const STANDING_LEG: Group = {
  key: "standing-leg", view: "side-view",
  base: quad({ an: [67, 74], torso: -89 }),
  over: quad({ an: [48, 50], torso: -72, effort: 1 }),
  tense: quad({ an: [67, 74], torso: -89, shrug: 6, effort: 1 }),
  marks: {
    pullGood: rangeArrow([40, 102], [52, 76], 8),
    pullFault: zig(30, 100, 0),
    breathGood: breath(126, 46),
    breathFault: upArrow(70, 30) + zig(118, 34),
    holdGood: hold(140, 24),
    bounceFault: bounce(36, 76),
  },
};

// ================= Kneeling Hip: half-kneeling hip flexor stretch (side) =================
const KH = { k: 0.82, tx: 100 - 84 * 0.82 };
const kneel = (o: { hip: P; torso: number; round?: number; shrug?: number; effort?: number; head?: number }) => {
  const p: JeffPose = {
    hip: o.hip, torso: o.torso, arm: -10, elbow: 70, feet: [110, 142, 30, 143.7], kneeDir: [[1, -0.2], [0, 1]], footRot: [0, 175],
    head: o.head ?? 0, shadow: null, round: o.round, shrug: o.shrug,
  };
  return <Place {...KH}><S p={p} effort={o.effort ?? 0} /></Place>;
};
const KNEELING_HIP: Group = {
  key: "kneeling-hip", view: "side-view",
  base: kneel({ hip: [76, 105.2], torso: -86 }),
  over: kneel({ hip: [90, 115.2], torso: -100, round: -3, effort: 1, head: -12 }),
  tense: kneel({ hip: [76, 105.2], torso: -86, shrug: 6, effort: 1 }),
  marks: {
    pullGood: rangeArrow([40, 100], [64, 100], 6),
    pullFault: zig(54, 92, 0),
    breathGood: breath(126, 50),
    breathFault: upArrow(72, 36) + zig(126, 48),
    holdGood: hold(100, 4),
    bounceFault: bounce(46, 96),
  },
};

// ================= Lying Back: lying hamstring stretch (side) =================
// On the back, head to the left; near leg up straight, both hands behind the thigh; far leg long on the floor.
const LB = { k: 0.84, tx: 100 - 74 * 0.84 };
const lying = (o: { leg: number; head?: number; neck?: number; shrug?: number; effort?: number; hip?: P }) => {
  const hip: P = o.hip ?? [74, 136.8];
  const an = along(hip, o.leg, 71);
  const h = along(hip, o.leg, 28);
  const p: JeffPose = {
    hip, torso: -180, arm: 0, hands: [[h[0] - 2, h[1] + 2], [h[0] - 4, h[1] + 1]], elbowDir: [[0, -1], [0, -1]],
    feet: [an[0], an[1], hip[0] + 70, 140], kneeDir: [[1, 0], [0, -1]], footRot: [-(90 - o.leg) - 4, -84],
    head: o.head ?? -90, neck: o.neck ?? 9, shadow: null, shrug: o.shrug,
  };
  return <Place {...LB}><S p={p} effort={o.effort ?? 0} /></Place>;
};
const LYING_BACK: Group = {
  key: "lying-back", view: "side-view",
  base: lying({ leg: -84 }),
  over: lying({ leg: -122, head: -45, effort: 1 }),
  tense: lying({ leg: -84, shrug: 6, effort: 1, neck: 10.5 }),
  marks: {
    pullGood: rangeArrow([128, 66], [102, 56], 6),
    pullFault: zig(104, 92, 0),
    breathGood: breath(46, 114, 1, -90),
    breathFault: upArrow(76, 100, -90) + zig(30, 100),
    holdGood: hold(130, 60),
    bounceFault: bounce(140, 58),
  },
};

// ================= Face Down: cobra (side) =================
// Hips and legs on the floor, hands under the shoulders, chest lifted.
const FD = { k: 0.84, tx: 100 - 86 * 0.84 };
const cobra = (o: { torso: number; head: number; round?: number; shrug?: number; effort?: number }) => {
  const hip: P = [76, 137.6];
  const sh = along(hip, o.torso, 39);
  const p: JeffPose = {
    hip, torso: o.torso, arm: 0, hands: [[sh[0] + 6, o.torso < -50 ? 143.1 : 144], [sh[0] + 3, o.torso < -50 ? 143.1 : 144]], elbowDir: [[-1, 0.3], [-1, 0.3]],
    feet: [hip[0] - 74.2, 142.8, hip[0] - 72.2, 143.8], kneeDir: [[0, 1], [0, 1]], footRot: [180, 178], head: o.head, shadow: null,
    round: o.round, shrug: o.shrug,
  };
  return <Place {...FD}><S p={p} effort={o.effort ?? 0} /></Place>;
};
const FACE_DOWN: Group = {
  key: "face-down", view: "side-view",
  base: cobra({ torso: -34, head: 40 }),
  over: cobra({ torso: -60, head: -10, round: -6, effort: 1 }),
  tense: cobra({ torso: -34, head: 40, shrug: 6, effort: 1 }),
  marks: {
    pullGood: rangeArrow([170, 110], [162, 82], -8),
    pullFault: zig(50, 106, 0),
    breathGood: breath(160, 92),
    breathFault: upArrow(112, 70) + zig(160, 90),
    holdGood: hold(130, 50),
    bounceFault: bounce(168, 58),
  },
};

// ================= Standing Upper: cross-body shoulder stretch (front) =================
// The viewer's left arm straight across the chest, the other hand holding it above the elbow.
const SU = { k: 0.8, tx: 100 - 84 * 0.8 };
const crossBody = (o: { reach: P; hold: P; shrug?: number; effort?: number; lean?: number; head?: number }) => {
  const p: JeffFrontPose = {
    hip: [84, 72], arms: [0, 0], hands: [o.reach, o.hold], elbowDir: [[0, 1], [0, 1]], feet: [75, 142, 93, 142],
    shadow: null, shrug: o.shrug, lean: o.lean, head: o.head,
  };
  return <Place {...SU}><F p={p} effort={o.effort ?? 0} /></Place>;
};
const STANDING_UPPER: Group = {
  key: "standing-upper", view: "front-view",
  base: crossBody({ reach: [112, 44], hold: [100, 48] }),
  over: crossBody({ reach: [118, 52], hold: [104, 52], shrug: 4, effort: 1, lean: -6 }),
  tense: crossBody({ reach: [112, 44], hold: [100, 48], shrug: 6, effort: 1 }),
  marks: {
    pullGood: rangeArrow([160, 78], [138, 64], 6),
    pullFault: zig(52, 40, 0),
    breathGood: breath(120, 30),
    breathFault: upArrow(58, 30) + zig(122, 28),
    holdGood: hold(100, 0),
    bounceFault: bounce(150, 46),
  },
};

export const GROUPS = { STANDING_UPPER, STANDING_LEG, KNEELING_HIP, LYING_BACK, FACE_DOWN };
export const CUES: Cue[] = [STANDING_UPPER, STANDING_LEG, KNEELING_HIP, LYING_BACK, FACE_DOWN].flatMap(groupCues);
