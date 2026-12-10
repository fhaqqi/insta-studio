import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { S, F, P, plank } from "./lib";
import { Box, Kettlebell } from "./props";
import { label, badge, dash, GREEN, RED } from "./cues-own";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import type { Cue } from "./cue-render";

// FORM CUE GAPS · Legs and hips (2026-12-10, for Fahad's review in Figma). Pictures for exercises whose Form
// sheet showed another movement: step-ups and step-downs, side lunge, cossack squat, reverse tabletop and
// reverse plank, mountain climber, plank jack. Own under and over layers (badge, label, floor, dashes, arrows),
// as in cues-own.tsx. Poses are in RIG units (floor y 150); place() scales them by k about frame (ox, 150).

const rad = (d: number) => (d * Math.PI) / 180;
const FLOOR = `<rect x="10" y="150" width="180" height="4" rx="2" fill="#D6D2CB"/>`;
const place = (k: number, ox: number) => ({
  X: (x: number) => +(ox + k * x).toFixed(1),
  Y: (y: number) => +(150 - 150 * k + k * y).toFixed(1),
  wrap: (n: React.ReactNode) => <g transform={`translate(${ox} ${150 - 150 * k}) scale(${k})`}>{n}</g>,
});
type Pl = ReturnType<typeof place>;
const fp = (pl: Pl, q: P): [number, number] => [pl.X(q[0]), pl.Y(q[1])];

// two-bone IK, the same as the rig's, to find knees for the marks
const ik2 = (a: P, b: P, l1: number, l2: number, pref: P): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.max(Math.abs(l1 - l2) + 0.05, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.05));
  const base = Math.atan2(dy, dx), al = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const k1: P = [a[0] + l1 * Math.cos(base - al), a[1] + l1 * Math.sin(base - al)];
  const k2: P = [a[0] + l1 * Math.cos(base + al), a[1] + l1 * Math.sin(base + al)];
  return k1[0] * pref[0] + k1[1] * pref[1] > k2[0] * pref[0] + k2[1] * pref[1] ? k1 : k2;
};
const knee = (h: P, a: P, pref: P = [1, 0]) => ik2(h, a, 38, 34, pref);
// the front rig's knee (bowed out by kneeOut from the straight hip-ankle line)
const kneeFront = (h: P, a: P, s: -1 | 1, ko: number): P => {
  const k = ik2(h, a, 38, 34, [s, 0]), t = 38 / 72, m: P = [h[0] + (a[0] - h[0]) * t, h[1] + (a[1] - h[1]) * t];
  return [m[0] + (k[0] - m[0]) * ko, m[1] + (k[1] - m[1]) * ko];
};
// front view heel lift: ankle up by `lift`, shoe stretched so the sole stays on the floor (FrontShoe sole at y + 8.2 (1 + up / 2))
const heelUp = (lift: number) => (lift * 2) / 8.2;
const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const along = (o: P, d: number, l: number): P => [o[0] + Math.cos(rad(d)) * l, o[1] + Math.sin(rad(d)) * l];

// ---- marks (frame units) ----
const col = (g: boolean) => (g ? GREEN : RED);
const arrow = (x1: number, y1: number, x2: number, y2: number, good: boolean) => {
  const c = col(good), a = Math.atan2(y2 - y1, x2 - x1), h = 5.5;
  const p = (t: number) => `${(x2 + h * Math.cos(a + t)).toFixed(1)} ${(y2 + h * Math.sin(a + t)).toFixed(1)}`;
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${p(Math.PI * 0.78)} L${x2} ${y2} L${p(-Math.PI * 0.78)}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
};
// a curved arrow on a circle (cx, cy, r) from angle a0 to a1 (degrees, screen sense), head at a1
const curve = (cx: number, cy: number, r: number, a0: number, a1: number, good: boolean) => {
  const c = col(good), q = (a: number) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  const [x0, y0] = q(a0), [x1, y1] = q(a1), sweep = a1 > a0 ? 1 : 0, large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const tdir = a1 + (sweep ? 90 : -90), h = 5.5;
  const p = (t: number) => `${(x1 + h * Math.cos(rad(tdir + 180) + t)).toFixed(1)} ${(y1 + h * Math.sin(rad(tdir + 180) + t)).toFixed(1)}`;
  return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${large} ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${p(0.65)} L${x1.toFixed(1)} ${y1.toFixed(1)} L${p(-0.65)}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
};
const zig = (x: number, y: number, rot = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0 0 L3 -4.5 L6 0 L9 -4.5 L12 0" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const cue = (name: string, good: boolean, view: "side-view" | "front-view", draw: React.ReactNode, over: string, under = ""): Cue => ({
  name: `cue-gap-${name}-${good ? "good" : "fault"}`, under: FLOOR + under + label(view), draw, over: over + badge(good),
});
const svg = (n: React.ReactNode) => renderToStaticMarkup(<g>{n}</g>);

// =====================================================================================================
// 1. Step up onto a box (Lunge family). Side view: near foot on a plain box, back foot on the floor.
// =====================================================================================================
const SU = place(0.86, 14);
const BOX_TOP = 121; // rig y of the box top (front sole)
const boxSide = svg(SU.wrap(<Box x0={96} x1={150} top={BOX_TOP} />));
const stepUp = (o: { hip: P; torso?: number; front?: P; frontRot?: number; back?: P; head?: number }) => {
  const front = o.front ?? [112, BOX_TOP - 8], back = o.back ?? [53, 133.8];
  const K = knee(o.hip, front);
  const shinDeg = deg(front, K); // up the shin
  const torso = o.torso ?? shinDeg;
  const pose: JeffPose = {
    hip: o.hip, torso, arm: -22, armFar: -28, bellR: 0,
    feet: [front[0], front[1], back[0], back[1]], footRot: [o.frontRot ?? 0, 38], kneeDir: [[1, 0], [1, 0.3]],
    head: o.head ?? 0.6 * (torso + 90), shadow: null,
  };
  return { draw: SU.wrap(<S p={pose} />), K, front, torso, shinDeg, hip: o.hip };
};
const suGood = stepUp({ hip: [84, 74] });
const suKnee = (good: boolean) => {
  // front view: near (viewer-left) foot up on the box, far foot on the floor
  const pl = place(0.82, 31);
  const ko = good ? 0 : -0.75;
  const hip: P = [84, 74], fa: P = [76, 108], fb: P = [93, 142];
  const pose: JeffFrontPose = { hip, arms: [6, 6], feet: [fa[0], fa[1], fb[0], fb[1]], kneeOut: ko, shadow: null };
  const box = svg(pl.wrap(<Box x0={58} x1={96} top={116} />));
  const Kn = kneeFront([hip[0] - 6.5, hip[1]], fa, -1, ko);
  const lx = Math.min(pl.X(fa[0]), pl.X(Kn[0])) - 15;
  const line = dash([[lx, pl.Y(116) - 2], [lx, pl.Y(Kn[1]) - 10]], good);
  const extra = good ? "" : arrow(lx - 14, pl.Y(Kn[1]) + 4, lx - 3, pl.Y(Kn[1]) + 4, false);
  return cue("step-up-front-knee", good, "front-view", pl.wrap(<F p={pose} />), line + extra, box);
};
let SHIN_DX = 24;
const suTorso = (good: boolean) => {
  const s = good ? suGood : stepUp({ hip: [90, 80], torso: -28, head: 0.85 * (-28 + 90) });
  // the shin line and a parallel line along the back
  const k = fp(SU, s.K), a = fp(SU, s.front);
  const sh = fp(SU, along(s.hip, s.torso, 45)), hp = fp(SU, s.hip);
  const off = (q: [number, number], d: number): [number, number] => [q[0] - 9 * Math.sin(rad(d)) * -1 * 0 - 9, q[1]];
  void off;
  const back = (q: [number, number]): [number, number] => [q[0] - 18 * Math.cos(rad(s.torso + 90)), q[1] - 18 * Math.sin(rad(s.torso + 90))];
  const shin = (q: [number, number]): [number, number] => [q[0] + SHIN_DX, q[1]];
  const lines = dash([back(hp), back(sh)], good) + dash([shin([a[0], a[1] - 6]), shin(k)], good);
  return cue("step-up-torso-matches-shin", good, "side-view", s.draw, lines, boxSide);
};
const suHeel = (good: boolean) => {
  const s = good ? suGood : stepUp({ hip: [86, 74], front: [114, BOX_TOP - 11], frontRot: 30 });
  const heelX = SU.X(s.front[0] - 6), top = SU.Y(BOX_TOP);
  const mark = good ? arrow(heelX - 10.5, top - 16, heelX - 10.5, top - 3, true) : arrow(heelX - 11, top - 2, heelX - 11, top - 16, false);
  return cue("step-up-front-heel", good, "side-view", s.draw, mark, boxSide);
};

// =====================================================================================================
// 2a. Side lunge (Lunge family, override lateral-lunge-knee). Front view: Jeff's right leg (viewer left) bent
// with the knee over the foot, the other leg straight out to the side, hands together at the chest.
// =====================================================================================================
const LP = place(0.98, 16);
const sideLunge = (o: { hip: P; fa: P; fb: P; ko: number; lean?: number; liftA?: number }) => {
  const fa: P = [o.fa[0], o.fa[1] - (o.liftA ?? 0)];
  const pose: JeffFrontPose = {
    hip: o.hip, lean: o.lean ?? -6, arms: [0, 0], hands: [[o.hip[0] - 6, o.hip[1] - 33], [o.hip[0] + 2, o.hip[1] - 33]],
    elbowDir: [[-1, 0.3], [1, 0.3]], feet: [fa[0], fa[1], o.fb[0], o.fb[1]], kneeOut: o.ko, footUp: [heelUp(o.liftA ?? 0), 0], shadow: null,
  };
  const Kn = kneeFront([o.hip[0] - 6.5, o.hip[1]], fa, -1, o.ko);
  return { draw: LP.wrap(<F p={pose} />), Kn, fa, fb: o.fb, hip: o.hip };
};
const SL = { hip: [72, 100] as P, fa: [46, 142] as P, fb: [138, 142] as P };
const slGood = sideLunge({ ...SL, ko: 0.55 });
const slKnee = (good: boolean) => {
  const s = good ? slGood : sideLunge({ ...SL, ko: -0.8 });
  const x = Math.min(LP.X(s.fa[0]), LP.X(s.Kn[0])) - 15;
  const m = dash([[x, LP.Y(146)], [x, LP.Y(s.Kn[1]) - 8]], good) + (good ? "" : arrow(x - 16, LP.Y(s.Kn[1]), x - 4, LP.Y(s.Kn[1]), false));
  return cue("side-lunge-bent-knee", good, "front-view", s.draw, m);
};
const slStep = (good: boolean) => {
  const s = good ? slGood : sideLunge({ hip: [80, 96], fa: [60, 142], fb: [110, 142], ko: 0.8 });
  // the step length, between the shoes just above the floor
  const y = 146;
  const m = dash([[LP.X(s.fa[0]) + 12, y], [LP.X(s.fb[0]) - 12, y]], good);
  return cue("side-lunge-long-step", good, "front-view", s.draw, m);
};
const slHeel = (good: boolean) => {
  const s = good ? slGood : sideLunge({ ...SL, ko: 0.55, liftA: 6 });
  const x = Math.min(LP.X(s.fa[0]), LP.X(s.Kn[0])) - 16;
  const m = good ? arrow(x, LP.Y(112), x, LP.Y(138), true) : arrow(x, LP.Y(140), x, LP.Y(114), false);
  return cue("side-lunge-front-heel", good, "front-view", s.draw, m);
};

// =====================================================================================================
// 2b. Cossack squat (Squat family, override cossack-heel-down). Front view: deep on the bent leg (viewer
// left), the straight leg out to the side with the heel down and the toes up; a kettlebell at the chest.
// =====================================================================================================
const CP = place(0.98, 16);
const BELL = <Kettlebell r={8} />;
const cossack = (o: { ko: number; liftA?: number; toesUp?: number; liftB?: number }) => {
  const hip: P = [64, 124];
  const tu = o.toesUp ?? 1;
  const fa: P = [44, 142 - (o.liftA ?? 0)], fb: P = [142, 142 - (o.liftB ?? 0) - 4.1 * tu];
  const pose: JeffFrontPose = {
    hip, lean: -4, arms: [0, 0], hands: [[hip[0] - 5, hip[1] - 34], [hip[0] + 3, hip[1] - 34]], elbowDir: [[-1, 0.4], [1, 0.4]],
    feet: [fa[0], fa[1], fb[0], fb[1]], kneeOut: o.ko, footUp: [heelUp(o.liftA ?? 0), tu], shadow: null,
    handProps: [null as any, null as any],
  };
  const Kn = kneeFront([hip[0] - 6.5, hip[1]], fa, -1, o.ko);
  // the bell held at the chest, between the hands
  const bell = <g transform={`translate(${hip[0] - 1} ${hip[1] - 38})`}>{BELL}</g>;
  return { draw: CP.wrap(<g><F p={pose} />{bell}</g>), Kn, fa, fb };
};
const csKnee = (good: boolean) => {
  const s = cossack({ ko: good ? 0.75 : -0.6 });
  const x = Math.min(CP.X(s.fa[0]), CP.X(s.Kn[0])) - 15;
  const m = dash([[x, CP.Y(146)], [x, CP.Y(s.Kn[1]) - 8]], good) + (good ? "" : arrow(x - 16, CP.Y(s.Kn[1]), x - 4, CP.Y(s.Kn[1]), false));
  return cue("cossack-knees-follow-toes", good, "front-view", s.draw, m);
};
const csHeel = (good: boolean) => {
  const s = cossack({ ko: 0.75, liftA: good ? 0 : 6 });
  const x = Math.min(CP.X(s.fa[0]), CP.X(s.Kn[0])) - 16;
  const m = good ? arrow(x, CP.Y(112), x, CP.Y(138), true) : arrow(x, CP.Y(140), x, CP.Y(114), false);
  return cue("cossack-heels-down", good, "front-view", s.draw, m);
};
const csToes = (good: boolean) => {
  // fault: the toes drop and the foot lies flat
  const s = cossack({ ko: 0.75, toesUp: good ? 1 : 0 });
  const x = CP.X(s.fb[0]);
  const m = good ? arrow(x + 15, CP.Y(144), x + 15, CP.Y(118), true) : arrow(x + 15, CP.Y(118), x + 15, CP.Y(144), false);
  return cue("cossack-straight-leg-toes-up", good, "front-view", s.draw, m);
};

// =====================================================================================================
// 3. Reverse tabletop (Bridge family, pelvis tuck-glutes). Side view, face up, head on the left: hands on the
// floor under the shoulders, knees bent, shins upright, hips up level with the shoulders.
// =====================================================================================================
const TP = place(0.9, 12);
const tabletop = (o: { hipY?: number; torso?: number; round?: number; ankleDx?: number; head?: number; neck?: number }) => {
  const H: P = [104, (o.hipY ?? 99) + 2.2];
  const torso = o.torso ?? 184;
  const S0 = along(H, torso, 45), SH = along(S0, torso, -6);
  const A: P = [H[0] + (o.ankleDx ?? 37), 142];
  const pose: JeffPose = {
    hip: H, torso, round: o.round, neck: o.neck ?? 0, arm: 0, bellR: 0,
    hands: [[SH[0] + 0.5, SH[1] + 44.8], [SH[0] - 2.5, SH[1] + 45]], elbowDir: [[-1, 0], [-1, 0]],
    feet: [A[0], A[1], A[0] - 4, A[1]], kneeDir: [[0, -1], [0, -1]], head: o.head ?? -90, shadow: null,
  };
  return { draw: TP.wrap(<S p={pose} />), H, S0, SH, A, K: knee(H, A, [0, -1]), torso };
};
const ttGood = tabletop({});
const ttTuck = (good: boolean) => {
  if (good) {
    const s = ttGood, a = fp(TP, s.SH), b = fp(TP, s.K);
    const m = dash([[a[0] - 4, a[1] - 21], [b[0] + 2, b[1] - 19]], true) + curve(TP.X(s.H[0]) + 2, TP.Y(s.H[1]) - 38, 9, 200, 340, true);
    return cue("reverse-tabletop-tuck-glutes", true, "side-view", s.draw, m);
  }
  const s = tabletop({ hipY: 86, torso: 166, round: -6 });
  const a = fp(TP, s.SH), b = fp(TP, s.K), h = fp(TP, s.H);
  const m = `<path d="M${a[0] - 6} ${a[1] - 18} Q${h[0]} ${h[1] - 50} ${b[0] + 8} ${b[1] - 14}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>` + arrow(h[0], h[1] - 30, h[0], h[1] - 44, false);
  return cue("reverse-tabletop-tuck-glutes", false, "side-view", s.draw, m);
};
const ttShins = (good: boolean) => {
  const s = good ? ttGood : tabletop({ hipY: 102, ankleDx: 58, torso: 188 });
  const k = fp(TP, s.K), a = fp(TP, s.A);
  const x = a[0] + 16;
  const m = good ? dash([[x, a[1] - 5], [x, k[1] - 4]], true) : dash([[x, a[1] - 5], [x, k[1] - 4]], false) + arrow(k[0] + 6, k[1] - 12, a[0] + 6, k[1] - 12, false);
  return cue("reverse-tabletop-shins-upright", good, "side-view", s.draw, m);
};
const ttChin = (good: boolean) => {
  const s = good ? tabletop({ head: -66 }) : tabletop({ head: -150, neck: -28 });
  // a dashed sight line from the face
  const hc = fp(TP, along(s.S0, s.torso + (good ? 0 : -28), 21));
  const face = good ? -66 : -150;
  const d = rad(face + 0);
  const st: [number, number] = [hc[0] + Math.cos(d) * 23, hc[1] + Math.sin(d) * 23];
  const en: [number, number] = [hc[0] + Math.cos(d) * 44, hc[1] + Math.sin(d) * 44];
  return cue("reverse-tabletop-chin-tucked", good, "side-view", s.draw, dash([st, en], good));
};

// =====================================================================================================
// 4a. Mountain climber (Jump family). Side view high plank facing right, the near knee driven in.
// =====================================================================================================
const MP = place(0.9, 24);
// hips a little up (pivot at the shoulder) so the driven knee shows under the chest, not behind the tee
let MC_LIFT = 10;
const climber = (o: { ankle: P; rot: number }, pl: Pl = MP) => {
  const p = plank(70, 132, 143, 0);
  const SHp = along(p.hip, p.torso, 39);
  const hip0: P = [p.hip[0] - MC_LIFT * 0.3, p.hip[1] - MC_LIFT];
  const torso = deg(hip0, SHp), hip = along(SHp, torso + 180, 39);
  const pose: JeffPose = {
    ...p, hip, torso, bellR: 0, feet: [o.ankle[0], o.ankle[1], p.feet![2], p.feet![3]], footRot: [o.rot, 65], kneeDir: [[1, 0.2], [1, 0]],
    head: (torso + 90) * 0.9, shadow: null,
  };
  return { draw: pl.wrap(<S p={pose} />), K: knee(hip, o.ankle, [1, 0.2]), A: o.ankle, H: hip };
};
const mcLand = (good: boolean) => {
  const s = good ? climber({ ankle: [90, 132.3], rot: 55 }) : climber({ ankle: [88, 142], rot: 0 });
  const a = fp(MP, s.A);
  const m = good ? curve(a[0] - 24, a[1] + 5, 8, 200, 330, true) : zig(a[0] - 30, 149, 0);
  return cue("mountain-climber-land-soft", good, "side-view", s.draw, m);
};
let SHIN_OFF = 11;
const MK = place(1.15, -9);
const mcKnee = (good: boolean) => {
  // a closer view (the back foot leaves the frame) so the line beside the shin has room
  const s = good ? climber({ ankle: [90, 132.3], rot: 55 }, MK) : climber({ ankle: [76, 132.3], rot: 55 }, MK);
  const k = fp(MK, s.K), a = fp(MK, s.A);
  // a line along the shin, beside it on the open side (under the thigh)
  const d = Math.atan2(k[1] - a[1], k[0] - a[0]), nx = Math.sin(d), ny = -Math.cos(d);
  // good: the shin stands straight up from the toes, line on its back side, lower part only (the knee is under the chest);
  // fault: the shin slants far past the toes, line on its floor side
  const o = good ? SHIN_OFF : -SHIN_OFF, L = Math.hypot(k[0] - a[0], k[1] - a[1]), t0 = good ? 7.5 : 8.5, t1 = good ? 18 : 22;
  const p0: [number, number] = [a[0] + nx * o + Math.cos(d) * t0, a[1] + ny * o + Math.sin(d) * t0];
  const p1: [number, number] = [a[0] + nx * o + Math.cos(d) * t1, a[1] + ny * o + Math.sin(d) * t1];
  const m = dash([p0, p1], good);
  return cue("mountain-climber-knees-over-toes", good, "side-view", s.draw, m);
};

// =====================================================================================================
// 4b. Plank jack (Core Brace). Side view high plank; the feet jump in and out, the hips stay level.
// =====================================================================================================
const PJ = place(0.9, 24);
const plankJack = (pike: number) => {
  const p = plank(70, 132, 143, 0);
  const SHp = along(p.hip, p.torso, 39);
  let pose: JeffPose = { ...p, bellR: 0, footRot: [65, 65], shadow: null };
  if (pike) {
    const hip: P = [p.hip[0] - pike * 0.3, p.hip[1] - pike];
    const torso = deg(hip, SHp);
    const hp = along(SHp, torso + 180, 39);
    pose = { ...pose, hip: hp, torso };
  }
  pose.head = (pose.torso + 90) * 0.9;
  return { draw: PJ.wrap(<S p={pose} />), H: pose.hip, SH: SHp, A: [p.feet![0], p.feet![1]] as P };
};
let PJ_UP = 21;
const pjHips = (good: boolean) => {
  const s = plankJack(good ? 0 : 20);
  const h = fp(PJ, s.H), a = fp(PJ, s.A), sh = fp(PJ, s.SH);
  // the level line over the back; small marks at the feet for the jump in and out
  const U = PJ_UP;
  const m = good
    ? dash([[a[0] + 6, a[1] - U], [sh[0] - 2, sh[1] - U]], true)
    : dash([[a[0] + 6, a[1] - U], [h[0], h[1] - U], [sh[0] - 2, sh[1] - U]], false) + arrow(h[0], h[1] - U - 6, h[0], h[1] - U - 20, false);
  return cue("plank-jack-hips-still", good, "side-view", s.draw, m);
};

export const CUES: Cue[] = [
  suKnee(true), suKnee(false), suTorso(true), suTorso(false), suHeel(true), suHeel(false),
  slKnee(true), slKnee(false), slStep(true), slStep(false), slHeel(true), slHeel(false),
  csKnee(true), csKnee(false), csHeel(true), csHeel(false), csToes(true), csToes(false),
  ttTuck(true), ttTuck(false), ttShins(true), ttShins(false), ttChin(true), ttChin(false),
  mcLand(true), mcLand(false), mcKnee(true), mcKnee(false),
  pjHips(true), pjHips(false),
];
