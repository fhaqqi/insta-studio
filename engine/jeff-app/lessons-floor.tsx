import React from "react";
import { S, F, plank, P } from "./lib";
import { page, pushUp } from "./lesson-lib";
import type { LessonJeff } from "./lesson-render";
import type { JeffPose } from "../template/src/characters/Jeff";

// Group "floor" (2026-12-09): floor moves, the chair squat, walking, march and jumping jack, the warm-up tiles.
// Page placement with a fixed point: figure point `fig` lands on page point `pg` (block units), scale k.
// The rig floor is y 150 in figure units, so fig [x, 150] on the page floor puts the shoes on it.
const pin = (k: number, mir: boolean, fig: P, pg: P, pose: JeffPose) => {
  const m = mir ? -1 : 1;
  const { wrap } = page(k, pg[0] - m * k * fig[0], pg[1] - k * fig[1], mir);
  return wrap(<S p={{ shadow: null, ...pose }} />);
};
const rad = (d: number) => (d * Math.PI) / 180;
const along = (o: P, a: number, l: number): P => [o[0] + Math.cos(rad(a)) * l, o[1] + Math.sin(rad(a)) * l];

// Glute bridge: the approved Form cue bridge (cues-a.tsx, cue-bridge-*-good): upper back and shoulders on the
// floor, hips up in a line from the knees, arms flat on the floor (they do not hold him up), head down on the floor
// (Fahad 2026-12-10: bring the upper back down to the floor; both lesson bridges use the same pose, one mirrored). Head toward -x.
// Figure floor y 150; hip at x 64.
const bridge = (torso = 163): JeffPose => {
  const BS_Y = 138.6;
  const H: P = [64, 0]; const Sj: P = [64 - Math.cos(rad(torso + 180)) * 45, BS_Y];
  H[1] = BS_Y + Math.sin(rad(torso + 180)) * 45;
  let phi = 180;
  for (let i = 0; i < 60; i++) { const c = along(Sj, phi, 23); const y = c[1] - Math.cos(rad(phi)); phi += (y - 135) * 0.8; }
  const sh = along(Sj, torso + 180, 6); // arm root
  const reach = Math.sqrt(44.6 ** 2 - (145.3 - sh[1]) ** 2);
  const A: P = [H[0] + 36, 142];
  return {
    hip: H, torso, neck: phi - torso, arm: 0, hands: [[sh[0] + reach, 145.3], [sh[0] + reach - 3, 145.8]], elbowDir: [[0, -1], [0, -1]],
    feet: [A[0], A[1], A[0] - 4, A[1]], kneeDir: [[0, -1], [0, -1]], head: -92,
  };
};
// Forearm plank (scenes-floor): elbows under the shoulders, body straight, head down along the spine. Faces +x.
const forearmPlank = (): JeffPose => {
  const p = plank(60, 133, 145, 22); const sh = along(p.hip, p.torso, 39);
  return { ...p, hands: [[sh[0] + 22, 145], [sh[0] + 19, 145]], elbowDir: [[0, 1], [0, 1]], head: (p.torso + 90) * 0.9, shadow: null };
};
// Dead bug (scenes-floor): near arm to the ceiling, far arm overhead, far leg in table top, near leg long and low.
const deadBug = (): JeffPose => {
  const hip: P = [60, 136];
  return { hip, torso: -180, arm: 180, armFar: -118, feet: [128, 122, hip[0] + 32, hip[1] - 38], kneeDir: [[0, -1], [0, -1]], footRot: [-70, -80], head: -90 };
};

export const LESSONS: LessonJeff[] = [
  // s3-l8h glute bridge on a mat (title block; Jeff faces left: head on the right)
  { file: "s3-l8h/A_s3-l8h_1_0", cut: ["@g:6"], place: "page", draw: pin(1.3, true, [64, 150], [118, 287], bridge(163)) },
  // s3-l8h squat to a chair: hips just over the seat, arms reach forward (faces left)
  {
    file: "s3-l8h/A_s3-l8h_2_0", cut: ["Figure · approved parts_2"], place: "page",
    draw: pin(0.95, true, [0, 150], [0, 1281], (() => {
      const u = (x: number, y: number): P => [-x / 0.95, (y - 1281) / 0.95 + 150];
      return { hip: u(246, 1236), torso: -49, arm: 88, armFar: 84, feet: [...u(214, 1273), ...u(218, 1273)] as [number, number, number, number], head: 6 };
    })()),
  },
  // s3-l8h glute bridge under the dashed cue line (head on the left)
  { file: "s3-l8h/A_s3-l8h_3_0", cut: ["Figure · approved parts_3"], place: "page", draw: pin(1.18, false, [64, 150], [205, 1726], bridge(163)) },
  // s3-l8h forearm plank under the dashed cue line (faces left)
  { file: "s3-l8h/A_s3-l8h_4_0", cut: ["Figure · approved parts_4"], place: "page", draw: pin(1.12, true, [60, 150], [198, 2151], forearmPlank()) },
  // s3-l8h dead bug (head on the left)
  { file: "s3-l8h/A_s3-l8h_5_0", cut: ["Figure · approved parts_5"], place: "page", draw: pin(1.4, false, [60, 152], [212, 2576], deadBug()) },
  // s4-l1 Core row: small forearm plank on a mat (faces right)
  { file: "s4-l1/A_s4-l1_3_1", cut: ["Jeff · Forearm plank"], place: "page", draw: pin(0.5, false, [60, 150], [70, 1719.5], forearmPlank()) },
  // s3-l9g walking Jeff beside a bike and a rower (faces right; the old shadow stays)
  {
    file: "s3-l9g/A_s3-l9g_1_0", cut: ["@g:6"],
    draw: <S p={{ hip: [84, 72], torso: -87, arm: 22, armFar: -24, elbow: 30, elbowFar: 10, feet: [102, 142, 64, 138], footRot: [-10, 35], shadow: null }} />,
  },
  // s3-l9h march (side, knee up) -> jumping jack (front, arms up, feet wide); the arrow stays
  {
    file: "s3-l9h/A_s3-l9h_3_0", cut: ["@g:4"],
    draw: <S p={{ hip: [84, 72], torso: -88, arm: -35, elbow: 75, armFar: 35, elbowFar: 60, feet: [118, 108, 84, 142], footRot: [15, 0], shadow: null }} />,
  },
  {
    file: "s3-l9h/A_s3-l9h_3_0", cut: ["@g:6"],
    draw: <F p={{ hip: [84, 72], arms: [146, 146], elbows: [18, 18], feet: [62, 142, 106, 142], shadow: null }} />,
  },
  // s3-l10h Bodyweight tile: push-up on the mat (faces left)
  { file: "s3-l10h/A_s3-l10h_2_0", cut: ["Person · push-up on the mat"], place: "page", draw: pushUp(0.5, true, [121, 1092], [100, 1085], 1099) },
  // s2-l10g Begin the warm-up tile: small Jeff in a quarter squat on the mat, arms forward (faces right)
  {
    file: "s2-l10g/A_s2-l10g_2_0", cut: ["Warm-up figure"], dy: 2,
    draw: <S p={{ hip: [62, 98], torso: -50, arm: 86, armFar: 82, feet: [86, 142, 81, 142], head: 6, shadow: null }} />,
  },
  // s4-l3 Gets joints moving tile: front Jeff, arms out for arm circles; the circle arrows stay
  {
    file: "s4-l3/A_s4-l3_2_0", cut: ["Jeff · Arm circles"], keep: ["Circle arrow · left", "Circle arrow · right"],
    scale: 1.1, draw: <F p={{ hip: [84, 72], arms: [88, 88], feet: [74, 142, 94, 142], shadow: [84, 26] }} />,
  },
  // s2-l8 the same T-shirt study as s2-l7: Jeff in a bright yellow tee, eyes all round him
  {
    file: "s2-l8/A_s2-l8_1_0", cut: ["@kids:0:0-0", "@kids:0:49-90"],
    draw: <F p={{ hip: [84, 72], arms: [8, 8], shadow: [84, 30] }} clothes={{ tee: "#ffcc2f", teeS: "#d8ae2e" }} />,
  },
];
