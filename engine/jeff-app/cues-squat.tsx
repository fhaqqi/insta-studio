import React from "react";
import { S, F } from "./lib";
import type { Cue } from "./cue-render";

// Form Cue/Squat (Figma 1:9457). The old cue Jeff is smaller than the rig: side view at 0.78 about the ankle
// on the floor (y 150); front view at 1.15, like the old close front cue.
export const Sc: React.FC<{ k: number; ax: number; children: React.ReactNode }> = ({ k, ax, children }) => (
  <g transform={`translate(${(ax * (1 - k)).toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);
const SIDE = 0.78, FRONT = 1.08;
const clasp = { arms: [0, 0] as [number, number], hands: [[80, 70], [88, 70]] as [[number, number], [number, number]], elbowDir: [[-1, 0.2], [1, 0.2]] as [[number, number], [number, number]] };
const front = (kneeOut: number) => (
  <Sc k={FRONT} ax={84}><g transform="translate(16 0)"><F p={{ hip: [84, 100], ...clasp, feet: [55, 142, 113, 142], kneeOut, shadow: null }} /></g></Sc>
);
const side = (p: object) => <Sc k={SIDE} ax={100}><S p={{ hip: [87, 94], torso: -50, arm: 90, armFar: 88, feet: [101, 142, 97, 142], shadow: null, ...p }} /></Sc>;

export const CUES: Cue[] = [
  { name: "cue-squat-knees-good", cell: 12, draw: front(0.45) },
  { name: "cue-squat-knees-fault", cell: 14, draw: front(-0.5) },
  { name: "cue-squat-heels-down-good", cell: 16, draw: side({}) },
  { name: "cue-squat-heels-down-fault", cell: 18, draw: side({ hip: [87, 90], feet: [100, 137, 96, 137], footRot: [35, 35] }) },
  { name: "cue-squat-chest-up-good", cell: 20, draw: side({ torso: -58 }) },
  { name: "cue-squat-chest-up-fault", cell: 22, draw: side({ torso: -30, arm: 55, armFar: 52, head: 30 }) },
];
