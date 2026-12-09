import React from "react";
import { Scene, disc, S, F, plank, P } from "./lib";
import { Bench, Wall } from "./props";

// Floor moves and push-up variations (2026-12-09). Side view faces right; when the old picture faced left,
// the whole group (Jeff and his props) is mirrored with Flip.
const Flip: React.FC<{ children: React.ReactNode }> = ({ children }) => <g transform="translate(172 0) scale(-1 1)">{children}</g>;
const rad = (d: number) => (d * Math.PI) / 180;
const along = (o: P, deg: number, l: number): P => [o[0] + Math.cos(rad(deg)) * l, o[1] + Math.sin(rad(deg)) * l];
// Shoulder pivot (arm root) for a hip and torso angle: 39 units up the spine.
const shoulder = (hip: P, torso: number): P => along(hip, torso, 39);

// Lying on the back, head toward -x: spine at y 136 so the back and the head rest on the floor.
const LY = 136;

// Straight-arm push-up line from the knees (knee push-up). Knee on the floor at kx.
const kneePlank = (kx: number, shY: number) => {
  const Kn: P = [kx, 143];
  const s = (Kn[1] - shY) / (38 + 39);
  const a = -Math.asin(s) * 180 / Math.PI;
  const hip = along(Kn, a, 38);
  const sh = along(hip, a, 39);
  return { hip, torso: a, sh };
};

export const SCENES: Scene[] = [
  // ---- on the back ----
  {
    // curl up: shoulders off the floor, hands at the temples, knees bent, feet flat
    name: "jeff-crunch", bg: disc("jeff-crunch"),
    draw: (() => {
      const hip: P = [60, LY]; const torso = -152; const sh = shoulder(hip, torso);
      const hd = along(sh, torso, 18);
      return <S p={{ hip, torso, arm: 0, hands: [[hd[0] + 2, hd[1] + 5], [hd[0] + 1, hd[1] + 4]], elbowDir: [[1, -0.6], [1, -0.6]], feet: [104, 142, 99, 142], kneeDir: [[0, -1], [0, -1]], head: -70, shadow: [62, 50] }} />;
    })(),
  },
  {
    // near arm to the ceiling, far arm overhead; far leg in table top, near leg long and low
    name: "jeff-dead-bug", bg: disc("jeff-dead-bug"),
    draw: (() => {
      const hip: P = [60, LY]; const torso = -180;
      return <S p={{ hip, torso, arm: 180, armFar: -118, feet: [128, 122, hip[0] + 32, hip[1] - 38], kneeDir: [[0, -1], [0, -1]], footRot: [-70, -20], head: -90, shadow: [40, 60] }} />;
    })(),
  },
  {
    // hips up in a line from the knees to the shoulders, shoulders and arms on the floor
    name: "jeff-glute-bridge", bg: disc("jeff-glute-bridge"),
    draw: (() => {
      const hip: P = [64, 112]; const torso = 151; const sh = shoulder(hip, torso);
      return <S p={{ hip, torso, arm: 0, hands: [[sh[0] + 42, 144], [sh[0] + 38, 144]], elbowDir: [[0, 1], [0, 1]], feet: [112, 142, 107, 142], kneeDir: [[0, -1], [0, -1]], head: -95, shadow: [64, 56] }} />;
    })(),
  },
  {
    // straight legs raised, arms flat by the sides
    name: "jeff-leg-raise", bg: disc("jeff-leg-raise"),
    draw: (() => {
      const hip: P = [60, LY]; const torso = -180; const sh = shoulder(hip, torso);
      const a = along(hip, -48, 71.6), b = along(hip, -51, 71.6);
      return <S p={{ hip, torso, arm: 0, hands: [[sh[0] + 44, 144], [sh[0] + 42, 144]], elbowDir: [[0, 1], [0, 1]], feet: [a[0], a[1], b[0], b[1]], footRot: [-130, -132], head: -90, shadow: [50, 56] }} />;
    })(),
  },
  // ---- face down ----
  {
    // forearm plank: elbows under the shoulders, body straight from the heels to the head
    name: "jeff-plank", bg: disc("jeff-plank"),
    draw: (() => {
      const p = plank(60, 133, 145, 22); const sh = shoulder(p.hip, p.torso);
      return <S p={{ ...p, hands: [[sh[0] + 22, 145], [sh[0] + 19, 145]], elbowDir: [[0, 1], [0, 1]], head: (p.torso + 90) * 0.9 }} />;
    })(),
  },
  {
    // on all fours: near arm and far leg reach long (opposite arm and leg); far hand and near knee on the floor
    name: "jeff-bird-dog", bg: disc("jeff-bird-dog"),
    draw: (() => {
      const hip: P = [70, 106]; const torso = -4; const sh = shoulder(hip, torso);
      const ext = along(hip, 182, 71.6);
      return <S p={{ hip, torso, arm: 104, armFar: 0, hands: [null, [sh[0] - 1, 143]], elbowDir: [[-1, 0], [-1, 0]], feet: [hip[0] - 34, 145, ext[0], ext[1]], kneeDir: [[0, 1], [0, 1]], footRot: [175, 80], head: 78, shadow: [80, 60] }} />;
    })(),
  },
  {
    // knees down, body straight from the knees to the shoulders, chest lowering
    name: "jeff-knee-push-up", bg: disc("jeff-knee-push-up"),
    draw: (() => {
      const k = kneePlank(40, 112); const w: P = [k.sh[0] + 2, 143];
      return <Flip><S p={{ hip: k.hip, torso: k.torso, arm: 0, hands: [w, [w[0] - 4, 143]], elbowDir: [[-1, 0.2], [-1, 0.2]], feet: [16, 126, 13, 128], kneeDir: [[0, 1], [0, 1]], footRot: [130, 130], head: (k.torso + 90) * 0.9, shadow: [70, 54] }} /></Flip>;
    })(),
  },
  {
    // hands on a bench, body straight, on the toes
    name: "jeff-incline-push-up", bg: disc("jeff-incline-push-up"),
    draw: (() => {
      const p = plank(60, 136, 104, 4); const sh = shoulder(p.hip, p.torso);
      return <Flip><g><Bench x0={sh[0] - 22} x1={sh[0] + 50} top={106} /><S p={{ ...p, footRot: [50, 50], head: (p.torso + 90) * 0.85, shadow: [70, 40] }} /></g></Flip>;
    })(),
  },
  {
    // standing lean into a wall, hands at chest height, elbows bent
    name: "jeff-wall-push-up", bg: disc("jeff-wall-push-up"),
    draw: (() => {
      const hip = along([86, 142], -66, 71.6); const torso = -66; const sh = shoulder(hip, torso);
      const wx = sh[0] + 26;
      return <Flip><g><Wall x={wx + 3} top={-20} w={18} /><S p={{ hip, torso, arm: 0, hands: [[wx, sh[1] + 2], [wx, sh[1]]], elbowDir: [[0, 1], [0, 1]], feet: [86, 142, 81, 142], head: 12, shadow: [90, 24] }} /></g></Flip>;
    })(),
  },
  {
    // lying face down, forehead on the hands, one heel curled toward the glutes
    name: "jeff-prone-leg-curl", bg: disc("jeff-prone-leg-curl"),
    draw: (() => {
      const hip: P = [60, 137]; const torso = 0; const sh = shoulder(hip, torso);
      return <Flip><S p={{ hip, torso, arm: 0, hands: [[sh[0] + 20, 145], [sh[0] + 18, 145]], elbowDir: [[1, 1], [1, 1]], feet: [hip[0] - 40, 104, hip[0] - 70, 145], kneeDir: [[0, 1], [0, 1]], footRot: [180, 178], head: 80, shadow: [40, 60] }} /></Flip>;
    })(),
  },
  // ---- seated ----
  {
    // sitting, hands behind, hips up: one line from the heels to the shoulders
    name: "jeff-reverse-plank", bg: disc("jeff-reverse-plank"),
    draw: (() => {
      const heel: P = [140, 143]; const a = -158; // body line toward the head (up and back)
      const hip = along(heel, a, 72); const torso = a + 8; const sh = shoulder(hip, torso);
      return <S p={{ hip, torso, arm: 0, hands: [[sh[0] - 6, 143], [sh[0] - 9, 143]], elbowDir: [[1, 0], [1, 0]], feet: [heel[0], heel[1], heel[0] - 4, heel[1]], footRot: [-70, -70], head: -30, shadow: [100, 60] }} />;
    })(),
  },
  {
    // sitting, leaning back, feet up, hands together turned to one side
    name: "jeff-russian-twist", bg: disc("jeff-russian-twist"),
    draw: (() => {
      const hip: P = [70, 137]; const torso = -122;
      return <S p={{ hip, torso, arm: 0, hands: [[hip[0] + 16, hip[1] - 8], [hip[0] + 12, hip[1] - 8]], elbowDir: [[0, 1], [0, 1]], feet: [118, 126, 113, 128], kneeDir: [[0, -1], [0, -1]], footRot: [10, 10], head: 0, shadow: [88, 46] }} />;
    })(),
  },
  {
    // sitting, legs straight, folding forward from the hips, hands to the toes
    name: "jeff-seated-forward-fold", bg: disc("jeff-seated-forward-fold"),
    draw: (() => {
      const hip: P = [50, 138]; const torso = -28;
      return <S p={{ hip, torso, arm: 0, hands: [[hip[0] + 76, 136], [hip[0] + 72, 137]], elbowDir: [[0, 1], [0, 1]], feet: [hip[0] + 71, 143, hip[0] + 68, 143], footRot: [-80, -80], head: 50, shadow: [86, 52] }} />;
    })(),
  },
  // ---- kneeling and standing ----
  {
    // half kneel: back knee down, front shin upright, hips pushed forward, hands on the hips
    name: "jeff-half-kneel-stretch", bg: disc("jeff-half-kneel-stretch"),
    draw: (() => {
      const hip: P = [76, 108]; const torso = -86;
      return <S p={{ hip, torso, arm: -10, elbow: 70, feet: [hip[0] + 34, 142, hip[0] - 46, 145], kneeDir: [[1, -0.2], [0, 1]], footRot: [0, 175], head: 0, shadow: [80, 50] }} />;
    })(),
  },
  {
    // standing on the near leg, far heel pulled to the glutes by the far hand, near arm forward for balance
    name: "jeff-quad-stretch", bg: disc("jeff-quad-stretch"),
    draw: (() => {
      const hip: P = [84, 72]; const torso = -89; const an: P = [hip[0] - 17, hip[1] + 2];
      return <S p={{ hip, torso, arm: 88, armFar: 0, hands: [null, [an[0] + 2, an[1] - 2]], elbowDir: [[-1, 0.4], [-1, 0.4]], feet: [86, 142, an[0], an[1]], kneeDir: [[1, 0], [0, 1]], footRot: [0, 160], shadow: [86, 26] }} />;
    })(),
  },
  {
    // front view: arms open wide at shoulder height
    name: "jeff-chest-opener", bg: disc("jeff-chest-opener"),
    draw: <F p={{ hip: [84, 72], arms: [86, 86], elbows: [0, 0] }} />,
  },
];
