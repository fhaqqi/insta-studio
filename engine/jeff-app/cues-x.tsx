import React from "react";
import { S, F } from "./lib";
import type { Cue } from "./cue-render";

// Close-up cues (no full body in the Figma frame): Vertical Pull "Shoulders Down" (head and shoulders, front)
// and Rowing Machine "Set Up" (shin and shoe strapped in the footplate). The rig drawn large and cropped by the frame.
const At: React.FC<{ k: number; x: number; y: number; children: React.ReactNode }> = ({ k, x, y, children }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>
);
// front close-up: head centre at (100, 30), scale 2.2 (the shoulders fill the frame like the old cue)
const head = (shrug: number) => (
  <At k={2.2} x={-84.8} y={21.2}><F p={{ hip: [84, 72], arms: [6, 6], shrug, shadow: null }} /></At>
);
// rower foot: ankle at frame (50, 124), shin up and back to a knee off the frame, shoe along the footplate
const foot = (
  <At k={2.5} x={50 - 86 * 2.5} y={124 - 142 * 2.5}>
    <S p={{ hip: [55, 77], torso: -120, arm: 0, feet: [86, 142, 86, 142], footRot: [-38, -38], shadow: null }} />
  </At>
);

export const CUES: Cue[] = [
  { name: "cue-vertical-pull-shoulders-down-good", cell: 248, draw: head(0) },
  { name: "cue-vertical-pull-shoulders-down-fault", cell: 250, draw: head(8) },
  { name: "cue-rowing-machine-set-up-good", cell: 252, draw: foot },
  { name: "cue-rowing-machine-set-up-fault", cell: 254, draw: foot },
];
