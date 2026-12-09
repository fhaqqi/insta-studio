import React from "react";
import { S, F, P, plank } from "./lib";
import { Dumbbell } from "./props";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import type { Cue } from "./cue-render";

// Form cues group c: Core Flexion, Carry, Jump, Rowing Machine, Pelvis (2026-12-09).
// Each pose is written in FRAME units (200 x 160, floor y 150): `side(k, ax, p)` scales the rig by k about
// (ax, 150) and converts the frame points in p (hip, feet, hands) back to rig units, so the joints land
// where the old picture had them.
const rad = (d: number) => (d * Math.PI) / 180;
const along = (o: P, deg: number, l: number): P => [o[0] + Math.cos(rad(deg)) * l, o[1] + Math.sin(rad(deg)) * l];
const inv = (q: P, k: number, ax: number): P => [ax + (q[0] - ax) / k, 150 + (q[1] - 150) / k];
const Sc: React.FC<{ k: number; ax: number; children: React.ReactNode }> = ({ k, ax, children }) => (
  <g transform={`translate(${(ax * (1 - k)).toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);

// Side Jeff. Frame-unit points: hip, feet (near x,y, far x,y; y = ankle), hands. Others are rig values.
type SideIn = Omit<JeffPose, "hip" | "feet" | "hands"> & { hip: P; feet?: [number, number, number, number]; hands?: [P | null, P | null] };
const side = (k: number, ax: number, p: SideIn, flip = false) => {
  const c = (q: P) => inv(q, k, ax);
  const f = p.feet ? [...c([p.feet[0], p.feet[1]]), ...c([p.feet[2], p.feet[3]])] as [number, number, number, number] : undefined;
  const q: JeffPose = { shadow: null, ...p, hip: c(p.hip), feet: f, hands: p.hands ? [p.hands[0] && c(p.hands[0]), p.hands[1] && c(p.hands[1])] : undefined };
  const j = <S p={q} />;
  return <Sc k={k} ax={ax}>{flip ? <g transform={`translate(${2 * ax} 0) scale(-1 1)`}>{j}</g> : j}</Sc>;
};

// Front Jeff, centred on frame x cx, scale k about the floor.
const front = (k: number, cx: number, p: JeffFrontPose) => (
  <Sc k={k} ax={cx}><g transform={`translate(${cx - 84} 0)`}><F p={{ shadow: null, ...p }} /></g></Sc>
);

const DBend = <Dumbbell across={false} />;
// carry: the far dumbbell, the size of the near one in the over-layer art (r 8 frame units)
const DBcarry = <Dumbbell across={false} r={8.2} y={4} />;
const DBbig = <Dumbbell across={false} r={7.2} y={5} />;

// ---- Core Flexion: crunch on the back, head to the left ----
// Hips on the floor (rig hip at y 136 when lying), feet flat (ankle at rig y 142).
const crunch = (hx: number, torso: number, head: number, round = 0, k = 1.0) => {
  const hip: P = [hx, 150 - 14 * k];
  const sh = along(hip, torso, 39 * k), hd = along(sh, torso, 18 * k);
  return side(k, 140, {
    hip, torso, round, arm: 0, hands: [[hd[0] + 2, hd[1] + 5], [hd[0] + 1, hd[1] + 4]], elbowDir: [[1, -0.6], [1, -0.6]],
    feet: [164, 150 - 8 * k, 160, 150 - 8 * k], kneeDir: [[0, -1], [0, -1]], head,
  });
};
// Lying, legs raised straight; arch = low back arched off the floor (fault), drawn with the rig's round
// (negative = bulges toward the belly, here the ceiling); the hips stay on the floor.
const legRaise = (hip: P, legDeg: number, k: number, arch = 0) => {
  const a = along(hip, legDeg, 71.6 * k), b = along(hip, legDeg - 3, 71.6 * k);
  const torso = 180;
  const sh = along(hip, torso, 39 * k);
  return side(k, 100, {
    hip, torso, round: -arch, arm: 0, hands: [[sh[0] + 44 * k, 150 - 6 * k], [sh[0] + 42 * k, 150 - 6 * k]], elbowDir: [[0, 1], [0, 1]],
    feet: [a[0], a[1], b[0], b[1]], footRot: [-130, -132], head: -90,
  });
};

// Seated on the rower: feet on the foot stretcher (plate at -50 degrees), knees up, hands on the handle.
const row = (p: Omit<SideIn, "feet">) => side(0.8, 100, { elbowDir: [[-1, 0.5], [-1, 0.5]], feet: [133, 112, 130, 113], footRot: [-50, -50], kneeDir: [[0.3, -1], [0.3, -1]], ...p });
// Forearm plank (rig plank line), moved to the old picture's place; sag = hips dropped (fault).
const fplank = (sag: number) => {
  const p = plank(60, 133, 145, 22);
  const sh: P = [p.hip[0] + 39 * Math.cos(rad(p.torso)), p.hip[1] + 39 * Math.sin(rad(p.torso))];
  const hip: P = [p.hip[0], p.hip[1] + sag];
  const torso = Math.atan2(sh[1] - hip[1], sh[0] - hip[0]) * 180 / Math.PI;
  return <Sc k={0.88} ax={160}><g transform="translate(30 0)"><S p={{ ...p, hip, torso, round: -sag * 0.5, hands: [[sh[0] + 22, 145], [sh[0] + 19, 145]], elbowDir: [[0, 1], [0, 1]], head: (torso + 90) * 0.9, shadow: null }} /></g></Sc>;
};

// Glute bridge, head to the left: built like group a's approved bridge (cues-a.tsx): rig units, collar on the
// floor at (60, 138.6), torso 152 sloping up to the hips, ankles 36 units ahead of the hips, `neck` bends at the
// collar so the back of the head rests on the floor, arms flat on the floor; scale 0.9, collar placed at frame x sx.
// round: - = low back arched (fault).
const bridge = (round: number, sx = 62) => {
  const KB = 0.9, torso = 152, Sj: P = [60, 138.6];
  const H = along(Sj, torso + 180, 45);
  const A: P = [H[0] + 36, 142];
  let phi = 180;
  for (let i = 0; i < 60; i++) { const c = along(Sj, phi, 23); const y = c[1] - Math.cos(rad(phi)); phi += (y - 135) * 0.8; }
  const sh = along(Sj, torso + 180, 6);
  const reach = Math.sqrt(44.6 ** 2 - (145.3 - sh[1]) ** 2);
  const q: JeffPose = {
    hip: H, torso, round, neck: phi - torso, arm: 0, hands: [[sh[0] + reach, 145.3], [sh[0] + reach - 3, 145.8]], elbowDir: [[0, -1], [0, -1]],
    feet: [A[0], A[1], A[0] - 4, A[1]], kneeDir: [[0, -1], [0, -1]], head: -92, shadow: null,
  };
  return <g transform={`translate(${(sx - KB * Sj[0]).toFixed(2)} ${(150 - 150 * KB).toFixed(2)}) scale(${KB})`}><S p={q} /></g>;
};

export const CUES: Cue[] = [
  { name: "cue-core-flexion-curl-ribs-good", cell: 116, draw: crunch(127, -148, -60, 5) },
  { name: "cue-core-flexion-curl-ribs-fault", cell: 118, draw: crunch(131, -134, -60) },
  { name: "cue-core-flexion-hands-guide-good", cell: 120, draw: crunch(127, -148, -75, 5) },
  { name: "cue-core-flexion-hands-guide-fault", cell: 122, draw: crunch(127, -142, -5, 5) },
  { name: "cue-core-flexion-low-back-floor-good", cell: 124, draw: legRaise([118, 136], -47, 1.0) },
  { name: "cue-core-flexion-low-back-floor-fault", cell: 126, draw: legRaise([114, 136], -24, 1.0, 6) },

  // ---- Carry ----
  { name: "cue-carry-stand-tall-good", cell: 128, draw: front(0.89, 100, { hip: [84, 72], arms: [12, 12], handProps: [DBbig, DBbig] }) },
  { name: "cue-carry-stand-tall-fault", cell: 130, draw: front(0.89, 100, { hip: [84, 72], arms: [12, 12], shrug: 8, handProps: [DBbig, DBbig] }) },
  { name: "cue-carry-ribs-over-hips-good", cell: 132, draw: front(0.89, 100, { hip: [84, 72], arms: [12, 12], handProps: [null as any, DBbig] }) },
  { name: "cue-carry-ribs-over-hips-fault", cell: 134, draw: front(0.89, 100, { hip: [84, 72], lean: -17, head: -8, arms: [-10, 26], handProps: [null as any, DBbig] }) },
  { name: "cue-carry-small-steps-good", cell: 136, draw: side(0.85, 104, { hip: [104, 87], torso: -90, arm: 0, armFar: 0, hands: [[101.2, 80.8], null], elbowDir: [[0.4, 1], [-1, 0.4]], feet: [116, 143.2, 92, 143.2], footRot: [0, 0], head: 0, handProps: [null, DBcarry] }) },
  { name: "cue-carry-small-steps-fault", cell: 138, draw: side(0.85, 104, { hip: [103, 96], torso: -90, arm: 0, armFar: -14, hands: [[123.8, 86], null], elbowDir: [[-0.3, 1], [-1, 0.4]], feet: [143, 143.2, 70, 143.2], footRot: [-15, 25], head: 0, handProps: [null, DBcarry] }) },

  // ---- Jump ----
  { name: "cue-jump-land-soft-good", cell: 140, draw: side(0.82, 100, { hip: [94, 98], torso: -55, arm: 95, armFar: 88, feet: [101, 143.4, 97, 143.4] }) },
  { name: "cue-jump-land-soft-fault", cell: 142, draw: side(0.82, 100, { hip: [102, 85], torso: -90, arm: 4, armFar: -4, feet: [103, 143.4, 99, 143.4], head: 0 }) },
  { name: "cue-jump-knees-over-toes-good", cell: 144, draw: front(1.08, 100, { hip: [84, 100], arms: [0, 0], hands: [[80, 70], [88, 70]], elbowDir: [[-1, 0.2], [1, 0.2]], feet: [55, 142, 113, 142], kneeOut: 0.45 }) },
  { name: "cue-jump-knees-over-toes-fault", cell: 146, draw: front(1.08, 100, { hip: [84, 100], arms: [0, 0], hands: [[80, 70], [88, 70]], elbowDir: [[-1, 0.2], [1, 0.2]], feet: [55, 142, 113, 142], kneeOut: -0.5 }) },
  { name: "cue-jump-chest-over-knees-good", cell: 148, draw: side(0.85, 100, { hip: [95, 100], torso: -66, arm: 95, armFar: 88, feet: [101, 143, 97, 143] }) },
  { name: "cue-jump-chest-over-knees-fault", cell: 150, draw: side(0.85, 100, { hip: [95, 100], torso: -40, arm: 85, armFar: 80, feet: [101, 143, 97, 143], head: 30 }) },

  // ---- Rowing Machine (frame points from the old picture: seat, footplate, handle) ----
  { name: "cue-rowing-machine-rower-stroke-good", cell: 152, draw: row({ hip: [88, 110], torso: -72, arm: 60, hands: [[130, 93], [127, 94]], head: -12 }) },
  { name: "cue-rowing-machine-rower-stroke-fault", cell: 154, draw: row({ hip: [88, 110], torso: -84, round: 6, arm: 0, hands: [[115, 92], [112, 93]], elbowDir: [[-1, 0.3], [-1, 0.3]], head: 30 }) },
  { name: "cue-rowing-machine-tall-posture-good", cell: 156, draw: row({ hip: [110, 110], torso: -60, arm: 70, hands: [[150, 93], [147, 94]], head: -10 }) },
  { name: "cue-rowing-machine-tall-posture-fault", cell: 158, draw: row({ hip: [110, 110], torso: -42, round: 6, arm: 60, hands: [[154, 96], [151, 97]], head: 60 }) },

  // ---- Pelvis ----
  { name: "cue-pelvis-tilt-back-good", cell: 160, draw: side(1.0, 100, { hip: [76, 80], torso: -28, arm: 0, armFar: -2, feet: [98, 142, 94, 142], bellR: 10, head: 54 }) },
  { name: "cue-pelvis-tilt-back-fault", cell: 162, draw: side(1.0, 100, { hip: [76, 80], torso: -4, round: 6, arm: 2, armFar: 0, feet: [98, 142, 94, 142], bellR: 10, head: 85 }) },
  { name: "cue-pelvis-tuck-good", cell: 164, draw: fplank(0) },
  { name: "cue-pelvis-tuck-fault", cell: 166, draw: fplank(10) },
  { name: "cue-pelvis-tuck-floor-good", cell: 168, draw: legRaise([115, 136], -50, 1.0) },
  { name: "cue-pelvis-tuck-floor-fault", cell: 170, draw: legRaise([114, 136], -25, 1.0, 6) },
  { name: "cue-pelvis-tuck-glutes-good", cell: 172, draw: bridge(0, 76) },
  { name: "cue-pelvis-tuck-glutes-fault", cell: 174, draw: bridge(-6, 76) },
];
