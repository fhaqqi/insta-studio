import React from "react";
import { side, deg, type U } from "./lesson-lib";
import type { P } from "./lib";
import type { LessonJeff } from "./lesson-render";

// Machines group (2026-12-09): cable, band and machine lesson blocks in Stage 3. All in page units: the machine art
// stays, Jeff is posed onto it with points read off the old picture (block units, via u()).
// s3-l7g/A_s3-l7g_1_0 and A_s3-l7g_7_0 (seated cable row) are one flat PNG each (no vector layers): not done here.

type Q = [number, number, number, number];

// Standing: ankles at (ax, ay) (block units), hip straight above with the rig's own small knee bend.
const stand = (k: number, ax: number, ay: number, rest: (u: U) => object) => side(k, 0, 0, false, (u) => ({
  hip: u(ax - 2 * k, ay - 70.4 * k), torso: -90, arm: 0, feet: [...u(ax, ay), ...u(ax - 4 * k, ay)] as Q, head: 0, ...rest(u),
}));
// Straight-body push-up with the hands on a raised top: ankle A and wrist W in block units. The shoulder is put where the
// straight body (ankle to shoulder, 110.6 figure units) and a nearly straight arm meet.
const inclinePush = (k: number, mir: boolean, A: P, W: P) => side(k, 0, 0, mir, (u) => {
  const a = u(...A), w = u(...W), r1 = 110.6, r2 = 44;
  const d = Math.hypot(w[0] - a[0], w[1] - a[1]), x = (d * d + r1 * r1 - r2 * r2) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - x * x));
  const ex: P = [(w[0] - a[0]) / d, (w[1] - a[1]) / d];
  const c1: P = [a[0] + ex[0] * x - ex[1] * h, a[1] + ex[1] * x + ex[0] * h], c2: P = [a[0] + ex[0] * x + ex[1] * h, a[1] + ex[1] * x - ex[0] * h];
  const SH = c1[1] < c2[1] ? c1 : c2; // the upper one
  const dir: P = [(SH[0] - a[0]) / r1, (SH[1] - a[1]) / r1];
  const H: P = [a[0] + 71.6 * dir[0], a[1] + 71.6 * dir[1]];
  const t = deg(H, SH);
  return { hip: H, torso: t, arm: 0, hands: [w, [w[0] - 4, w[1]]], elbowDir: [[-1, 0], [-1, 0]], feet: [a[0], a[1], a[0] - 3, a[1]], footRot: [65, 65], head: 0.85 * (t + 90) };
});

// Ab crunch machine, in the units of s3-l8g/A_s3-l8g_5_0 (the person layer of A_s3-l8g_1_0 is the same art, 162 up).
const abCrunch = side(0.85, 0, 0, false, (u) => ({
  hip: u(206, 271), torso: -95, arm: 0, hands: [u(221, 226), u(218, 227)], elbowDir: [[0.3, 1], [0.3, 1]],
  feet: [...u(242, 297), ...u(236, 297)] as Q, head: 0,
}));
// Captain's chair, in the units of s3-l8g/A_s3-l8g_6_0 (the person layer of A_s3-l8g_1_0 is the same art, 223 up).
const captain = side(0.75, 0, 0, false, (u) => ({
  hip: u(218, 306), torso: -90, arm: 0, hands: [u(243, 289), u(240, 290)], elbowDir: [[0, 1], [0, 1]],
  feet: [...u(246, 332), ...u(242, 332)] as Q, head: 0,
}));

export const LESSONS: LessonJeff[] = [
  // s3-l6g rope pushdown at a cable station: hands on the rope ends, elbows at the sides
  {
    file: "s3-l6g/A_s3-l6g_5_0", cut: ["Figure"], keep: ["Vector_40"], place: "page",
    white: true, draw: stand(0.72, 173, 2843, (u) => ({ hands: [u(190, 2768), u(187, 2769)], elbowDir: [[-0.3, 1], [-0.3, 1]] })),
  },
  // s3-l6h band pushdown, band on a door: arms straight down, hands in the band handle
  {
    file: "s3-l6h/A_s3-l6h_5_0", cut: ["Figure · approved parts"], place: "page",
    white: true, draw: stand(0.8, 177, 2703, (u) => ({ hands: [u(180, 2645), u(177, 2646)], elbowDir: [[-1, 0], [-1, 0]] })),
  },
  // s3-l7g chest press machine: back on the pad, hands on the handle, feet flat on the base
  {
    file: "s3-l7g/A_s3-l7g_5_0", cut: ["Figure"], place: "page",
    draw: side(0.8, 0, 0, false, (u) => ({
      hip: u(204, 371), torso: -108, arm: 0, hands: [u(240, 349), u(236, 350)], elbowDir: [[0, 1], [0, 1]],
      feet: [...u(246, 399.4), ...u(240, 399.4)] as Q, head: 0,
    })),
  },
  // s3-l7g lat pulldown (faces the stack, left): thighs under the pad, hands on the handle
  {
    file: "s3-l7g/A_s3-l7g_6_0", cut: ["Figure · approved parts"], place: "page", white: true,
    draw: side(0.65, 0, 0, true, (u) => ({
      hip: u(224, 277), torso: -108, arm: 0, hands: [u(219, 249), u(221, 250)], elbowDir: [[-0.3, 1], [-0.3, 1]],
      feet: [...u(214, 294.7), ...u(210, 294.7)] as Q, head: -5,
    })),
  },
  // s3-l7h incline push-up, hands on a bench (faces left)
  { file: "s3-l7h/A_s3-l7h_2_0", cut: ["Figure · approved parts"], place: "page", draw: inclinePush(1.0, true, [283, 414], [185, 378]) },
  // s3-l7h band row, band on a door: hands at the chest, elbows back
  {
    file: "s3-l7h/A_s3-l7h_7_0", cut: ["Figure · approved parts"], place: "page",
    white: true, draw: stand(0.8, 171, 379.4, (u) => ({ hands: [u(182, 300), u(179, 300)], elbowDir: [[-1, 0.2], [-1, 0.2]] })),
  },
  // s3-l8g two machines: ab crunch (left) and captain's chair (right), the same poses as their own blocks
  {
    file: "s3-l8g/A_s3-l8g_1_0", cut: ["@g:6"], place: "page", white: true,
    draw: <g transform="translate(83 199) scale(0.93) translate(-139 -15)"><g transform="translate(0 -162)">{abCrunch}</g></g>,
  },
  {
    file: "s3-l8g/A_s3-l8g_1_0", cut: ["@g:7"], place: "page", white: true,
    draw: <g transform="translate(214 194) scale(0.9333) translate(-145 -15)"><g transform="translate(0 -223)">{captain}</g></g>,
  },
  // s3-l8g leg extension: seated, knee at the machine's pivot, shin behind the roller pads
  {
    file: "s3-l8g/A_s3-l8g_3_0", cut: ["Figure"], place: "page", white: true,
    keep: ["Vector_40", "Vector_41", "Vector_42", "Vector_43", "Vector_44", "Vector_45", "Vector_46", "Vector_47", "Vector_48"],
    draw: side(0.55, 0, 0, false, (u) => ({
      hip: u(210, 261), torso: -98, arm: 10, feet: [...u(236, 283), ...u(232, 283)] as Q, footRot: [0, 0], head: 0,
    })),
  },
  // s3-l8g lying leg curl (faces left): lying on the pad, ankles under the roller, hands on the handles
  {
    file: "s3-l8g/A_s3-l8g_4_0", cut: ["Figure"], place: "page", keep: ["Vector_40", "Vector_41", "Vector_42"],
    draw: side(0.9, 0, 0, true, (u) => ({
      hip: u(208, 249), torso: 10, arm: 0, hands: [u(150, 288), u(146, 289)], elbowDir: [[1, 0], [1, 0]],
      feet: [...u(272, 248), ...u(270, 246)] as Q, kneeDir: [[0, 1], [0, 1]], footRot: [90, 90], head: 85,
    })),
  },
  // s3-l8g ab crunch machine and captain's chair
  { file: "s3-l8g/A_s3-l8g_5_0", cut: ["Person · ab crunch"], place: "page", white: true, draw: abCrunch },
  { file: "s3-l8g/A_s3-l8g_6_0", cut: ["Person · captain's chair"], place: "page", draw: captain },
];
