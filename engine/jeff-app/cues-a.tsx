import React from "react";
import { S, F, P, plank } from "./lib";
import { Kettlebell } from "./props";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import type { Cue } from "./cue-render";

// Form Cue/Hinge, Lunge, Bridge, Horizontal Push (group a, 2026-12-09). Poses are written in FRAME units
// (200 x 160, floor y 150, read off the old picture) through u(); Jeff is drawn at scale k with the floor kept
// at y 150. mir = the old picture faced left: frame x is mirrored and Jeff is drawn mirrored.
type U = (x: number, y: number) => P;
const place = (k: number, ox: number, mir: boolean) => {
  const oy = 150 - 150 * k;
  const u: U = (x, y) => [((mir ? 200 - x : x) - ox) / k, (y - oy) / k];
  const wrap = (n: React.ReactNode) => {
    const g = <g transform={`translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${k})`}>{n}</g>;
    return mir ? <g transform="translate(200 0) scale(-1 1)">{g}</g> : g;
  };
  return { u, wrap };
};
const side = (k: number, f: (u: U) => JeffPose, mir = false, ox = 0) => {
  const { u, wrap } = place(k, ox, mir);
  return wrap(<S p={{ shadow: null, ...f(u) }} />);
};
const front = (k: number, f: (u: U) => JeffFrontPose) => {
  const { u, wrap } = place(k, 0, false);
  return wrap(<F p={{ shadow: null, ...f(u) }} />);
};
const ft = (a: P, b: P): [number, number, number, number] => [a[0], a[1], b[0], b[1]];
const down = (torso: number, k = 0.87) => k * (torso + 90); // head looks down along the spine
const BELL = <Kettlebell r={9} />;

// ---- Hinge (kettlebell hanging from straight arms) ----
const KH = 0.9;
const hinge = (o: { hip?: P; torso?: number; arm?: number; ankle?: P; head?: number; round?: number; elbow?: number }) => (u: U): JeffPose => {
  const torso = o.torso ?? -28;
  const a = u(...(o.ankle ?? [92, 142]));
  return {
    hip: u(...(o.hip ?? [78, 80])), torso, arm: o.arm ?? 0, armFar: (o.arm ?? 0) - 2, elbow: o.elbow,
    feet: ft(a, [a[0] - 4, a[1]]), handProps: [BELL, null], head: o.head ?? down(torso), round: o.round,
  };
};

// ---- Lunge (side) ----
const KL = 0.85;
const LF = 150 - 8 * KL; // front ankle height with the shoe flat on the floor
const lunge = (o: { hip: P; torso: number; front: P; back: P; frontRot?: number; head?: number }) => (u: U): JeffPose => ({
  hip: u(...o.hip), torso: o.torso, arm: 4, armFar: -2,
  feet: ft(u(...o.front), u(...o.back)), footRot: [o.frontRot ?? 0, 62], kneeDir: [[1, 0], [0, 1]], head: o.head ?? 0.6 * (o.torso + 90),
});
// ---- Lunge (front): near leg (viewer's left) forward, back leg behind. kneeOut < 0 = front knee caves in.
const KLF = 1.08;
const lungeFrontPose = (kneeOut: number) => (u: U): JeffFrontPose => {
  const hip = u(97, 98);
  return {
    hip, arms: [0, 0], hands: [[hip[0] - 19, hip[1] - 4], [hip[0] + 19, hip[1] - 4]], elbowDir: [[-1, -0.4], [1, -0.4]],
    feet: ft(u(84, 141.2), u(112, 141.2)), kneeOut,
  };
};
// The front-view rig bends both knees the same way: for the fault, the front (left) leg comes from a caved-knee
// Jeff and the rest from the plain one, split at the body's centre line below the hips (same rig, same pose).
// The front-view rig bends both knees the same way. For the fault, the left half (and the caved knee) comes
// from a Jeff with the knee caving in, the right half from the plain Jeff, drawn on top (the rig also draws
// the back leg over the front leg). Same rig, same pose; only the front knee differs.
const lungeFront = (fault: boolean) => {
  if (!fault) return front(KLF, lungeFrontPose(0));
  return (
    <g>
      <defs>
        <clipPath id="lfk-f"><path d="M 0,0 H 100.5 V 116 H 111 V 138 H 100.5 V 160 H 0 Z" /></clipPath>
        <clipPath id="lfk-g"><rect x={100.5} y={0} width={100} height={160} /></clipPath>
      </defs>
      <g clipPath="url(#lfk-f)">{front(KLF, lungeFrontPose(-0.22))}</g>
      <g clipPath="url(#lfk-g)">{front(KLF, lungeFrontPose(0))}</g>
    </g>
  );
};

// ---- Bridge (on the back, head on the left), in RIG units (floor y 150), then placed at scale KB.
// The upper back rests on the floor (collar at BS_Y); the torso slopes up to the hips; `neck` bends the neck
// at the collar so the back of the head also rests on the floor.
const KB = 0.9;
const rd = (d: number) => (d * Math.PI) / 180;
const at = (o: P, d: number, l: number): P => [o[0] + Math.cos(rd(d)) * l, o[1] + Math.sin(rd(d)) * l];
const BS_Y = 138.6;
const bridge = (o: { torso: number; ankleDx: number; head: number; sx: number; id?: string }) => {
  const Sj: P = [60, BS_Y];
  const H = at(Sj, o.torso + 180, 45);
  const A: P = [H[0] + o.ankleDx, 142];
  // neck line angle phi so the head centre (collar + 23 along the neck, 1 toward the back) is 15 above the floor
  let phi = 180;
  for (let i = 0; i < 60; i++) { const c = at(Sj, phi, 23); const y = c[1] - Math.cos(rd(phi)); phi += (y - 135) * 0.8; }
  const sh = at(Sj, o.torso + 180, 6); // arm root
  const reach = Math.sqrt(44.6 ** 2 - (145.3 - sh[1]) ** 2);
  const pose: JeffPose = {
    hip: H, torso: o.torso, neck: phi - o.torso, arm: 0, hands: [[sh[0] + reach, 145.3], [sh[0] + reach - 3, 145.8]], elbowDir: [[0, -1], [0, -1]],
    feet: [A[0], A[1], A[0] - 4, A[1]], kneeDir: [[0, -1], [0, -1]], head: o.head, shadow: null,
  };
  const { wrap } = place(KB, o.sx - KB * Sj[0], false);
  return wrap(<S p={pose} />);
};
const BR = { torso: 152, ankleDx: 36, head: -92 };

// ---- Horizontal push: push-up (faces left) ----
const KP = 0.95;
const pushUp = (sagTorso?: number) => {
  const p = plank(60, 133, 143, 8); // elbows a little soft: the old picture held the shoulders low
  let pose: JeffPose = { ...p, footRot: [55, 55] };
  if (sagTorso !== undefined) {
    // hips sag: shoulders, hands and feet stay, the hip drops on the 39-unit spine to a steeper torso angle
    const r = (d: number) => (d * Math.PI) / 180;
    const SH: P = [p.hip[0] + 39 * Math.cos(r(p.torso)), p.hip[1] + 39 * Math.sin(r(p.torso))];
    pose = { ...pose, hip: [SH[0] - 39 * Math.cos(r(sagTorso)), SH[1] - 39 * Math.sin(r(sagTorso))], torso: sagTorso, neck: p.torso - sagTorso }; // head line stays where it was
  }
  const shX = p.hip[0] + 39 * Math.cos((p.torso * Math.PI) / 180);
  const ox = (200 - 66) - KP * shX; // shoulder over the hands at frame x 66 (mirrored)
  const oy = 150 - 150 * KP;
  const g = <g transform={`translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${KP})`}><S p={{ ...pose, shadow: null, head: down(p.torso, 0.88) }} /></g>;
  return <g transform="translate(200 0) scale(-1 1)">{g}</g>;
};
// ---- Horizontal push: bench press (lying on the bench, head on the left) ----
const KBP = 0.95;
const bench = (o: { ankle: P; plate: P; footRot?: number }) => (u: U): JeffPose => {
  const a = u(...o.ankle), w = u(...o.plate);
  return {
    hip: u(100, 113.5), torso: 180, arm: 0, hands: [w, [w[0] + 1, w[1] + 1]], elbowDir: [[0, 1], [0.4, 1]],
    feet: ft(a, [a[0] - 4, a[1]]), kneeDir: [[0, -1], [0, -1]], head: -90, neck: 7, footRot: [o.footRot ?? 0, o.footRot ?? 0], // neck: the head rests on the pad
  };
};

export const CUES: Cue[] = [
  { name: "cue-hinge-hips-back-good", cell: 0, draw: side(KH, hinge({ hip: [72, 80], ankle: [87, 142] })) },
  { name: "cue-hinge-hips-back-fault", cell: 2, draw: side(KH, hinge({ hip: [93, 101], torso: -68, ankle: [87, 142] })) },
  { name: "cue-hinge-flat-back-good", cell: 4, draw: side(1.0, hinge({ hip: [74, 73], torso: -23 })) },
  { name: "cue-hinge-flat-back-fault", cell: 6, draw: side(1.0, hinge({ hip: [74, 73], torso: 7, round: 6, head: 125 })) },
  { name: "cue-hinge-weight-close-good", cell: 8, draw: side(KH, hinge({ hip: [86, 80], ankle: [100, 142] })) },
  { name: "cue-hinge-weight-close-fault", cell: 10, draw: side(KH, hinge({ hip: [86, 80], ankle: [100, 142], arm: 30 })) },

  { name: "cue-lunge-front-knee-good", cell: 24, draw: lungeFront(false) },
  { name: "cue-lunge-front-knee-fault", cell: 26, draw: lungeFront(true) },
  { name: "cue-lunge-torso-matches-shin-good", cell: 28, draw: side(KL, lunge({ hip: [104, 105], torso: -72, front: [130, LF], back: [60, 134] })) },
  { name: "cue-lunge-torso-matches-shin-fault", cell: 30, draw: side(KL, lunge({ hip: [117, 110], torso: -50, front: [130, LF], back: [60, 134] })) },
  { name: "cue-lunge-front-heel-good", cell: 32, draw: side(KL, lunge({ hip: [104, 102], torso: -88, front: [127, LF], back: [58, 134] })) },
  { name: "cue-lunge-front-heel-fault", cell: 34, draw: side(KL, lunge({ hip: [104, 102], torso: -88, front: [126, 138], back: [58, 134], frontRot: 30 })) },



  { name: "cue-bridge-glutes-lift-good", cell: 36, draw: bridge({ ...BR, sx: 62, id: "ja-bg" }) },
  { name: "cue-bridge-glutes-lift-fault", cell: 38, draw: bridge({ ...BR, torso: 168, sx: 62, id: "ja-bf" }) },
  { name: "cue-bridge-shins-upright-good", cell: 40, draw: bridge({ ...BR, sx: 87, id: "ja-sg" }) },
  { name: "cue-bridge-shins-upright-fault", cell: 42, draw: bridge({ ...BR, ankleDx: 56, sx: 87, id: "ja-sf" }) },
  { name: "cue-bridge-chin-tucked-good", cell: 44, draw: bridge({ ...BR, head: -55, sx: 52, id: "ja-cg" }) },
  { name: "cue-bridge-chin-tucked-fault", cell: 46, draw: bridge({ ...BR, head: -130, sx: 52, id: "ja-cf" }) },

  { name: "cue-horizontal-push-body-line-good", cell: 48, draw: pushUp() },
  { name: "cue-horizontal-push-body-line-fault", cell: 50, draw: pushUp(-42) },
  { name: "cue-horizontal-push-feet-flat-good", cell: 52, draw: side(KBP, bench({ ankle: [145, 142], plate: [57, 72] })) },
  { name: "cue-horizontal-push-feet-flat-fault", cell: 54, draw: side(KBP, bench({ ankle: [146, 131], plate: [57, 72], footRot: -12 })) },
  { name: "cue-horizontal-push-control-good", cell: 56, draw: side(KBP, bench({ ankle: [145, 142], plate: [71, 90] })) },
  { name: "cue-horizontal-push-control-fault", cell: 58, draw: side(KBP, bench({ ankle: [145, 142], plate: [71, 90] })) },
];
