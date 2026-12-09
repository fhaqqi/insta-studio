import React from "react";
import { S, F, plank } from "./lib";
import { Dumbbell } from "./props";
import type { Cue } from "./cue-render";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";

// Form Cue/Grip and Setup, Stretch, Mobility, Cardio Machine (group d). Poses are written in FRAME units
// (the 200 x 160 cue frame, floor y 150): side() and front() turn the points into rig units for a scale k
// about (100, 150), so each picture states where the hip, feet and hands sit in the picture itself.
type Pt = [number, number];
const C0 = 100;
const Sc: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <g transform={`translate(${(C0 * (1 - k)).toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);
const conv = (k: number, flip: boolean) => (q: Pt): Pt => [C0 + ((flip ? 200 - q[0] : q[0]) - C0) / k, 150 + (q[1] - 150) / k];

type SideSpec = Omit<JeffPose, "hip" | "feet" | "hands"> & { hip: Pt; feet?: [number, number, number, number]; hands?: [Pt | null, Pt | null] };
const side = (k: number, s: SideSpec, opt: { flip?: boolean; effort?: number } = {}) => {
  const u = conv(k, !!opt.flip);
  const fl = (v: Pt | null | undefined) => (v ? u(v) : null);
  const p: JeffPose = {
    shadow: null, ...s, hip: u(s.hip),
    feet: s.feet ? ([...u([s.feet[0], s.feet[1]]), ...u([s.feet[2], s.feet[3]])] as any) : undefined,
    hands: s.hands ? [fl(s.hands[0]), fl(s.hands[1])] : undefined,
    elbowDir: s.elbowDir && opt.flip ? (s.elbowDir.map((d) => [-d[0], d[1]]) as any) : s.elbowDir,
    kneeDir: s.kneeDir && opt.flip ? (s.kneeDir.map((d) => [-d[0], d[1]]) as any) : s.kneeDir,
  };
  const j = <Sc k={k}><S p={p} effort={opt.effort} /></Sc>;
  return opt.flip ? <g transform="translate(200 0) scale(-1 1)">{j}</g> : j;
};
type FrontSpec = Omit<JeffFrontPose, "hip" | "feet" | "hands"> & { hip: Pt; feet?: [number, number, number, number]; hands?: [Pt | null, Pt | null] };
const front = (k: number, s: FrontSpec, effort = 0) => {
  const u = conv(k, false);
  const fl = (v: Pt | null | undefined) => (v ? u(v) : null);
  const p: JeffFrontPose = {
    shadow: null, ...s, hip: u(s.hip),
    feet: s.feet ? ([...u([s.feet[0], s.feet[1]]), ...u([s.feet[2], s.feet[3]])] as any) : undefined,
    hands: s.hands ? [fl(s.hands[0]), fl(s.hands[1])] : undefined,
  };
  return <Sc k={k}><F p={p} effort={effort} /></Sc>;
};
const DB = <Dumbbell across={false} r={8} y={4} />;
const DBF = <Dumbbell across={false} r={8.5} y={11} />;

// ---- Grip and Setup ----
// cable handle (over layer): good (90.7, 74), fault (106.7, 49)
const pullHooks = (fault: boolean) => side(0.88, {
  hip: [79, 110], torso: -100, feet: [111, 142, 107, 142], head: 0,
  ...(fault
    ? { shrug: 6, arm: 170, hands: [[106, 51], [103, 52]] as [Pt, Pt], elbowDir: [[1, 0], [1, 0]] as [Pt, Pt] }
    : { arm: 30, hands: [[90, 75], [87, 76]] as [Pt, Pt], elbowDir: [[-0.3, 1], [-0.3, 1]] as [Pt, Pt] }),
});
// the dumbbell is in the over layer: good (112.7, 100.7) under the shoulder, fault (116.7, 91.3) elbow bent
const armsLong = (fault: boolean) => side(0.9, {
  hip: [82, 83], torso: -40, arm: 0, feet: [92, 142, 88, 142], head: 45,
  ...(fault ? { hands: [[115, 90], [112, 91]] as [Pt, Pt], elbowDir: [[-1, 0.2], [-1, 0.2]] as [Pt, Pt] } : { hands: [[110, 99], [107, 100]] as [Pt, Pt] }),
});
// plank on the hands, facing left (mirrored); hands under the shoulders, or out in front of the head
const floorHands = (fault: boolean) => {
  const k = 0.95, p = plank(102, 133, 143);
  const sh = p.hands![0]![0] - 1;
  const q: JeffPose = { ...p, head: 70, shadow: null, ...(fault ? { hands: [[sh + 15, 143], [sh + 12, 143]], elbowDir: [[-1, 0], [-1, 0]] } : {}) };
  return <g transform="translate(200 0) scale(-1 1)"><Sc k={k}><S p={q} /></Sc></g>;
};
// handle end (98, 77); seat top good 114.7, fault 138
const machineSeat = (fault: boolean) => side(0.88, {
  hip: [72, fault ? 127.5 : 104.5], torso: -92, arm: 60, hands: [[98, 77], [95, 78]], elbowDir: [[-0.5, 1], [-0.5, 1]], feet: [116, 142, 112, 142], head: 0,
});
// pivot (95.3, 100); roller good (120, 111), fault (138, 111): the back pad sits further forward in the fault
const machinePivot = (fault: boolean) => side(0.9, {
  torso: -97, arm: 10, kneeDir: [[0, -1], [0, -1]], footRot: [-45, -45], head: 0,
  ...(fault
    ? { hip: [79, 96] as Pt, hands: [[82, 96], [79, 96]] as [Pt, Pt], feet: [135, 122, 131, 123] as [number, number, number, number] }
    : { hip: [61, 96] as Pt, hands: [[64, 96], [61, 96]] as [Pt, Pt], feet: [117, 122, 113, 123] as [number, number, number, number] }),
});
// back on the pad (pad line about -150 deg), hips on the seat (top 120), soles flat on the footplate (-129 deg)
const legPress = (fault: boolean) => side(0.8, {
  torso: -151, arm: 25, elbowDir: [[0, 1], [0, 1]], kneeDir: [[0.3, -1], [0.3, -1]], footRot: [-129, -129], head: -35,
  ...(fault
    ? { hip: [79, 112] as Pt, hands: [[76, 115], [73, 115]] as [Pt, Pt], feet: [120, 74, 117, 77] as [number, number, number, number] }
    : { hip: [80, 112] as Pt, hands: [[77, 115], [74, 115]] as [Pt, Pt], feet: [113, 80, 110, 83] as [number, number, number, number] }),
});
const raiseShoulders = (fault: boolean) => front(0.9, {
  hip: [100, 80], arms: [88, 88], shrug: fault ? 6 : 0, feet: [89, 142, 111, 142], kneeOut: 0, head: 0, handProps: [DBF, DBF],
});

// ---- Stretch: sitting on the floor, legs long, heels on the floor, reaching to the toes ----
const SIT = { hip: [94, 139] as Pt, arm: 0, elbowDir: [[0, 1], [0, 1]] as [Pt, Pt], feet: [158, 141.5, 154, 141.5] as [number, number, number, number], footRot: [-75, -75] as [number, number] };
const sitReach = (fault: "round" | "tense" | null) => side(0.88, fault === "round"
  ? { ...SIT, torso: -36, round: 6, hands: [[170, 131], [167, 132]], head: 35 }
  : fault === "tense"
    ? { ...SIT, torso: -60, shrug: 6, hands: [[150, 134], [147, 135]], head: 10 }
    : { ...SIT, torso: -60, hands: [[150, 134], [147, 135]], head: 10 },
  { effort: fault === "tense" ? 1 : 0 });

// ---- Mobility: front view, one arm circling ----
const mob = (armA: number) => front(0.76, { hip: [115, 89], arms: [armA, 6], feet: [108, 142, 122, 142], kneeOut: 0, head: 0 });

// ---- Cardio Machine ----
const TY = 129.6; // ankle height on the treadmill belt (belt top 136, k 0.78)
const treadUp = (stride: "short" | "long" | null, lean: boolean) => side(0.78, lean
  ? { hip: [80, 88], torso: -55, arm: 40, hands: [[125, 81], [122, 82]], elbowDir: [[0, 1], [0, 1]], feet: [93, TY, 66, TY - 2], footRot: [0, 25], head: 10 }
  : stride === "long"
    ? { hip: [82, 84], torso: -88, arm: 30, armFar: -25, elbowFar: 40, hands: [[106, 67], null], elbowDir: [[-0.3, 1], [-0.3, 1]], feet: [112, TY - 3, 52, TY - 2], footRot: [-25, 30], head: 0 }
    : { hip: [85, 77], torso: -88, arm: 30, armFar: -25, elbowFar: 40, hands: [[107, 68], null], elbowDir: [[-0.3, 1], [-0.3, 1]], feet: [93, TY, 66, TY - 2], footRot: [0, 25], head: 0 });
// saddle top good 88.7, fault 108.7; handlebar grip (137, 61); bottom pedal under the foot
const bike = (fault: boolean) => side(0.75, {
  torso: -62, arm: 60, hands: [[137, 61], [134, 62]], elbowDir: [[0, 1], [0, 1]], feet: [115, 127, 111, 127], head: 0,
  hip: fault ? [91, 99.5] : [93, 79.5],
});
// lower step top 133, upper step top 114.7 (edge x 87); rail at the hands (115, 56)
const stair = (fault: boolean) => side(0.78, {
  hip: [78, 84], torso: -82, arm: 60, hands: [[115, 56], [112, 57]], elbowDir: [[0, 1], [0, 1]], head: 0,
  ...(fault ? { feet: [81, 113, 64, 126.6] as [number, number, number, number], footRot: [-20, 0] as [number, number] }
    : { feet: [102, 108.3, 64, 126.6] as [number, number, number, number], footRot: [0, 0] as [number, number] }),
});
// hands on the grips drawn in the over layer (70, 83) and (130, 83)
const bikeFront = (fault: boolean) => front(0.85, {
  hip: [100, 88], arms: [20, 20], hands: [[70, 83], [130, 83]], feet: [92, 132, 108, 132], kneeOut: fault ? -0.3 : 0.2, head: 0,
});

export const CUES: Cue[] = [
  { name: "cue-grip-pull-hooks-good", cell: 176, draw: pullHooks(false) },
  { name: "cue-grip-pull-hooks-fault", cell: 178, draw: pullHooks(true) },
  { name: "cue-grip-arms-long-good", cell: 180, draw: armsLong(false) },
  { name: "cue-grip-arms-long-fault", cell: 182, draw: armsLong(true) },
  { name: "cue-grip-floor-hands-good", cell: 184, draw: floorHands(false) },
  { name: "cue-grip-floor-hands-fault", cell: 186, draw: floorHands(true) },
  { name: "cue-grip-machine-seat-good", cell: 188, draw: machineSeat(false) },
  { name: "cue-grip-machine-seat-fault", cell: 190, draw: machineSeat(true) },
  { name: "cue-grip-machine-pivot-good", cell: 192, draw: machinePivot(false) },
  { name: "cue-grip-machine-pivot-fault", cell: 194, draw: machinePivot(true) },
  { name: "cue-grip-leg-press-soft-knees-good", cell: 196, draw: legPress(false) },
  { name: "cue-grip-leg-press-soft-knees-fault", cell: 198, draw: legPress(true) },
  { name: "cue-grip-raise-shoulders-down-good", cell: 200, draw: raiseShoulders(false) },
  { name: "cue-grip-raise-shoulders-down-fault", cell: 202, draw: raiseShoulders(true) },
  { name: "cue-stretch-gentle-pull-good", cell: 204, draw: sitReach(null) },
  { name: "cue-stretch-gentle-pull-fault", cell: 206, draw: sitReach("round") },
  { name: "cue-stretch-relax-breathe-good", cell: 208, draw: sitReach(null) },
  { name: "cue-stretch-relax-breathe-fault", cell: 210, draw: sitReach("tense") },
  { name: "cue-stretch-no-bounce-good", cell: 212, draw: sitReach(null) },
  { name: "cue-stretch-no-bounce-fault", cell: 214, draw: sitReach(null) },
  { name: "cue-mobility-start-small-good", cell: 216, draw: mob(55) },
  { name: "cue-mobility-start-small-fault", cell: 218, draw: mob(120) },
  { name: "cue-mobility-smooth-steady-good", cell: 220, draw: mob(86) },
  { name: "cue-mobility-smooth-steady-fault", cell: 222, draw: mob(86) },
  { name: "cue-mobility-comfortable-range-good", cell: 224, draw: mob(82) },
  { name: "cue-mobility-comfortable-range-fault", cell: 226, draw: mob(165) },
  { name: "cue-cardio-rails-light-good", cell: 228, draw: treadUp(null, false) },
  { name: "cue-cardio-rails-light-fault", cell: 230, draw: treadUp(null, true) },
  { name: "cue-cardio-bike-seat-good", cell: 232, draw: bike(false) },
  { name: "cue-cardio-bike-seat-fault", cell: 234, draw: bike(true) },
  { name: "cue-cardio-short-steps-good", cell: 236, draw: treadUp("short", false) },
  { name: "cue-cardio-short-steps-fault", cell: 238, draw: treadUp("long", false) },
  { name: "cue-cardio-whole-foot-good", cell: 240, draw: stair(false) },
  { name: "cue-cardio-whole-foot-fault", cell: 242, draw: stair(true) },
  { name: "cue-cardio-bike-knees-good", cell: 244, draw: bikeFront(false) },
  { name: "cue-cardio-bike-knees-fault", cell: 246, draw: bikeFront(true) },
];
