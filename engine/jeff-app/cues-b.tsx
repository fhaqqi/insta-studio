import React from "react";
import { S, F } from "./lib";
import { Dumbbell } from "./props";
import type { Cue } from "./cue-render";

// Form Cue groups b: Horizontal Pull, Vertical Pull, Vertical Push, Isolation, Core Brace (2026-12-09).
// Each picture places the rig Jeff with Sc (scale about the ankle point (ax, 150)), sized and placed to match
// the old cue figure. U(k, ax) turns a frame point (old picture, 200 x 160 units) into rig units under that Sc,
// so hands and heads can be aimed straight at the old picture's spots.
type P = [number, number];
const Sc: React.FC<{ k: number; ax: number; children: React.ReactNode }> = ({ k, ax, children }) => (
  <g transform={`translate(${(ax * (1 - k)).toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);
const U = (k: number, ax: number) => (X: number, Y: number): P => [ax + (X - ax) / k, 150 + (Y - 150) / k];
const rad = (d: number) => (d * Math.PI) / 180;
const along = (o: P, deg: number, l: number): P => [o[0] + Math.cos(rad(deg)) * l, o[1] + Math.sin(rad(deg)) * l];
// hip for a head centre (rig units) and torso angle: the head centre sits 68 up the spine from the hip
const hipFor = (head: P, torso: number): P => along(head, torso + 180, 68);
const DBend = <Dumbbell across={false} r={8.6} />;
const DBbig = <Dumbbell across={false} r={11} y={2} />;
const DB = <Dumbbell />;
const side = (k: number, ax: number, p: object) => <Sc k={k} ax={ax}><S p={{ shadow: null, ...p } as any} /></Sc>;

// ---- Horizontal Pull: bent-over dumbbell row, facing right. The dumbbell is in the over-layer: the wrist goes
// 4 above its centre so the hand holds it. ----
const HP = { k: 0.95, ax: 90 };
const hpU = U(HP.k, HP.ax);
const hp = (torso: number, hipF: P, extra: object) => {
  const h = hpU(...hipF);
  return side(HP.k, HP.ax, { hip: h, torso, arm: 0, feet: [HP.ax, 142, HP.ax - 4, 142], head: 0.88 * (torso + 90), ...extra });
};

// ---- Vertical Pull: hanging from a bar seen end-on, facing right ----
const vp = (k: number, ax: number, torso: number, head: P, bar: P, leg: P, extra: object) => {
  const u = U(k, ax);
  const h = hipFor(u(...head), torso);
  const b = u(...bar);
  return side(k, ax, { hip: h, torso, arm: 160, hands: [[b[0], b[1] + 2], [b[0] - 1, b[1] + 3]], elbowDir: [[1, 0.3], [1, 0.3]], feet: [h[0] + leg[0], h[1] + leg[1], h[0] + leg[0] - 4, h[1] + leg[1]], kneeDir: [[1, 0], [1, 0]], footRot: [40, 40], head: 0, ...extra });
};

// ---- Standing (presses, curls): hip straight above the ankle line so the legs read straight ----
// head: the old head centre in frame units; the hip follows from the torso angle, the feet hang 71 below it.
const stand = (k: number, ax: number, torso: number, head: P, extra: object & { hands?: any }) => {
  const u = U(k, ax);
  const h = hipFor(u(...head), torso);
  return side(k, ax, { hip: h, torso, arm: 0, feet: [h[0] + 4, h[1] + 71, h[0], h[1] + 71], head: 0, ...extra });
};
const VPU = { k: 0.9, ax: 100 };
const vpuU = U(VPU.k, VPU.ax);
const press = (torso: number, head: P, hand: P, extra: object = {}) => {
  const hd = vpuU(...hand);
  return stand(VPU.k, VPU.ax, torso, head, { arm: 180, hands: [hd, [hd[0] - 1, hd[1] + 1]], elbowDir: [[1, 0], [1, 0]], handProps: [DBbig, null], ...extra });
};

// One-arm overhead press (lock-out, ribs-down): the near arm hangs at his side and the FAR arm (darker, drawn
// behind the head) holds the dumbbell overhead, so the arm shows above and behind the head (lead review,
// 2026-12-09). db: dumbbell centre (frame); armFar: arm angle from straight down (180 = straight up, > 180 = back).
// The dumbbell is drawn in `front` (over the hand, as an end-on dumbbell hides the fist). place: the dumbbell
// centre and arm angle that set the body; armFar: the arm drawn (differs from place only in lock-out fault).
const DBover = <Dumbbell across={false} r={8} y={0} />;
const overhead = (torso: number, db: P, placeArm: number, armFar = placeArm) => {
  const shr = 6, t = rad(torso), dir: P = [Math.cos(t), Math.sin(t)], nrm: P = [dir[1], -dir[0]];
  const ua = (a: number): P => [Math.sin(rad(a)), Math.cos(rad(a))];
  const d = vpuU(...db), u0 = ua(placeArm);
  const H: P = [d[0] - u0[0] * 47 - nrm[0] * 3 - dir[0] * (39 + shr), d[1] - u0[1] * 47 - nrm[1] * 3 - dir[1] * (39 + shr)];
  const SHf: P = [H[0] + dir[0] * (39 + shr) + nrm[0] * 3, H[1] + dir[1] * (39 + shr) + nrm[1] * 3];
  const u1 = ua(armFar), c: P = [SHf[0] + u1[0] * 47, SHf[1] + u1[1] * 47];
  return {
    draw: side(VPU.k, VPU.ax, { hip: H, torso, arm: 4, armFar, shrug: shr, feet: [H[0] + 4, H[1] + 71, H[0], H[1] + 71], head: 0 }),
    front: <Sc k={VPU.k} ax={VPU.ax}><g transform={`translate(${c[0].toFixed(2)} ${c[1].toFixed(2)})`}>{DBover}</g></Sc>,
  };
};

// ---- Isolation: curls. Side view: the dumbbell is in the over-layer (wrist 4 short of its centre along the
// forearm); front view: Jeff holds his own dumbbells. ----
const ISO = { k: 0.88, ax: 100 };
const isoU = U(ISO.k, ISO.ax);
// standing curl: ankles on the floor (y 142) at x ax, hip `back` units in front of them on a straight leg
const curl = (torso: number, fwd: number, hand: P, extra: object = {}) => {
  const hd = isoU(...hand);
  const hip: P = [ISO.ax + fwd, 142 - Math.sqrt(71.2 * 71.2 - fwd * fwd)];
  return side(ISO.k, ISO.ax, { hip, torso, arm: 0, hands: [hd, [hd[0] - 3, hd[1] + 1]], elbowDir: [[0, 1], [0, 1]], feet: [ISO.ax, 142, ISO.ax - 4, 142], head: 0, ...extra });
};
// front view: the rig body centre x 84 is moved to frame x 100; hands in frame units
const frontCurl = (arm: number, elbow: number) => {
  const k = 0.85, ax = 100;
  return (
    <Sc k={k} ax={ax}><g transform="translate(16 0)">
      <F p={{ hip: [84, 72], arms: [arm, arm], elbows: [elbow, elbow], feet: [76, 142, 92, 142], handProps: [DB, DB], shadow: null }} />
    </g></Sc>
  );
};

// ---- Core Brace: forearm plank and bird dog, facing right ----
const CB = { k: 0.95, ax: 100 };
const cbU = U(CB.k, CB.ax);
// forearm plank: shoulder over the elbow, straight legs from the ankle; hipY (frame) drops the hip below the line (sag)
// lift: breathe pictures raise the head a little so the face shows above the hands (neck -14, head turned less).
const LIFT = { neck: -22, head: 0.75 * (-5 + 90) - 22 };
const forearmPlank = (sh: P, ankle: P, hipY?: number, extra: object = {}) => {
  const S0 = cbU(...sh), an = cbU(...ankle);
  const d = Math.hypot(S0[0] - an[0], S0[1] - an[1]);
  let hip: P = [an[0] + (S0[0] - an[0]) * 71 / d, an[1] + (S0[1] - an[1]) * 71 / d];
  if (hipY !== undefined) hip = [an[0] + Math.sqrt(71 * 71 - (cbU(0, hipY)[1] - an[1]) ** 2), cbU(0, hipY)[1]];
  const torso = (Math.atan2(S0[1] - hip[1], S0[0] - hip[0]) * 180) / Math.PI;
  const shp = along(hip, torso, 39);
  const floor = cbU(0, 146)[1];
  return side(CB.k, CB.ax, { hip, torso, arm: 0, hands: [[shp[0] + 21, floor], [shp[0] + 18, floor]], elbowDir: [[0, 1], [0, 1]], feet: [an[0], an[1], an[0] - 3, an[1]], footRot: [65, 65], head: (torso + 90) * 0.9, ...extra });
};
const BD = { k: 0.85, ax: 100 };
const bdU = U(BD.k, BD.ax);
const birdDog = (legAng: number) => {
  const hip = bdU(82, 113), torso = -6;
  const sh = along(hip, torso, 39);
  const fl = bdU(0, 146)[1];
  const ext = along(hip, legAng, 71.6);
  const knee = bdU(48, 136);
  return side(BD.k, BD.ax, { hip, torso, arm: 0, hands: [[sh[0] + 1, fl], [sh[0] - 2, fl]], elbowDir: [[-1, 0], [-1, 0]], feet: [knee[0], knee[1], ext[0], ext[1]], kneeDir: [[0, 1], [0, 1]], footRot: [90, legAng > 190 ? 110 : 85], head: (torso + 90) * 0.9 });
};

export const CUES: Cue[] = [
  // Horizontal Pull
  { name: "cue-horizontal-pull-elbows-back-good", cell: 60, draw: hp(-32, [94, 82], { feet: [96.3, 142, 92.3, 142], hands: [hpU(101.6, 69.3), hpU(100.6, 69.8)], elbowDir: [[-1, -0.2], [-1, -0.2]] }) },
  { name: "cue-horizontal-pull-elbows-back-fault", cell: 62, draw: hp(-32, [94, 82], { feet: [96.3, 142, 92.3, 142], hands: [hpU(121.7, 54.8), hpU(120.7, 55.3)], elbowDir: [[-0.4, -1], [-0.4, -1]] }) },
  { name: "cue-horizontal-pull-flat-back-good", cell: 64, draw: hp(-34, [83, 81], { hands: [hpU(119.8, 97), hpU(118.8, 97.5)] }) },
  { name: "cue-horizontal-pull-flat-back-fault", cell: 66, draw: hp(-30, [83, 81], { round: 6, hands: [hpU(123.3, 104.4), hpU(122.3, 104.9)], head: 62 }) },
  { name: "cue-horizontal-pull-pull-with-back-good", cell: 68, draw: hp(-34, [83, 81], { hands: [hpU(119.8, 97), hpU(118.8, 97.5)] }) },
  { name: "cue-horizontal-pull-pull-with-back-fault", cell: 70, draw: hp(-52, [80, 86], { hands: [hpU(102.5, 81.4), hpU(101.5, 81.9)] }) },
  // Vertical Pull
  { name: "cue-vertical-pull-chest-to-bar-good", cell: 72, draw: vp(0.95, 100, -92, [105, 22], [124, 34], [-16, 66], {}) },
  { name: "cue-vertical-pull-chest-to-bar-fault", cell: 74, draw: vp(0.95, 100, -128, [76, 32], [124, 34], [4, 70], {}) },
  { name: "cue-vertical-pull-lower-fully-good", cell: 76, draw: vp(0.95, 100, -92, [96, 32], [116.5, 22], [-16, 66], {}) },
  { name: "cue-vertical-pull-lower-fully-fault", cell: 78, draw: vp(0.95, 100, -92, [96, 18], [116.5, 22], [-16, 66], { elbowDir: [[1, 0.2], [1, 0.2]] }) },
  // Vertical Push
  { name: "cue-vertical-push-ribs-down-good", cell: 80, ...overhead(-90, [92, 36], 196) },
  { name: "cue-vertical-push-ribs-down-fault", cell: 82, ...overhead(-102, [78, 38], 194) },
  { name: "cue-vertical-push-press-straight-good", cell: 84, draw: press(-90, [97, 57], [123, 70], { elbowDir: [[1, 1], [1, 1]] }) },
  { name: "cue-vertical-push-press-straight-fault", cell: 86, draw: press(-90, [97, 57], [123, 70], { elbowDir: [[1, 1], [1, 1]] }) },
  { name: "cue-vertical-push-lock-out-good", cell: 88, ...overhead(-90, [97.5, 38], 196) },
  { name: "cue-vertical-push-lock-out-fault", cell: 90, ...overhead(-90, [97.5, 38], 196, 140) },
  // Isolation
  { name: "cue-isolation-elbow-still-good", cell: 92, draw: frontCurl(12, 150) },
  { name: "cue-isolation-elbow-still-fault", cell: 94, draw: frontCurl(55, 110) },
  { name: "cue-isolation-still-body-good", cell: 96, draw: curl(-90, 0, [112.7, 55.8]) },
  { name: "cue-isolation-still-body-fault", cell: 98, draw: curl(-115, 7, [103.3, 51.3], { elbowDir: [[0.3, 1], [0.3, 1]] }) },
  { name: "cue-isolation-full-range-good", cell: 100, draw: curl(-90, 0, [107.1, 49.4]) },
  { name: "cue-isolation-full-range-fault", cell: 102, draw: curl(-90, 0, [111.5, 71.8]) },
  // Core Brace
  { name: "cue-core-brace-hips-level-good", cell: 104, draw: forearmPlank([148, 127], [27, 135]) },
  { name: "cue-core-brace-hips-level-fault", cell: 106, draw: forearmPlank([148, 125], [27, 135], 132, { round: -6 }) },
  { name: "cue-core-brace-breathe-good", cell: 108, draw: forearmPlank([148, 127], [27, 135], undefined, LIFT) },
  { name: "cue-core-brace-breathe-fault", cell: 110, draw: forearmPlank([148, 127], [27, 135], undefined, { ...LIFT, shrug: 8 }) },
  { name: "cue-core-brace-hips-still-good", cell: 112, draw: birdDog(183) },
  { name: "cue-core-brace-hips-still-fault", cell: 114, draw: birdDog(207) },
];
