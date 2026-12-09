import React from "react";
import { Scene, disc, S, F, at, plank } from "./lib";
import { Dumbbell, Eq } from "./props";

// The pictures Fahad approved first (2026-12-09).
export const SCENES: Scene[] = [

  {
    name: "jeff-squat", bg: disc("jeff-squat"),
    draw: <S p={{ hip: [60, 101], torso: -52, arm: 88, armFar: 84, feet: [88, 142, 83, 142], shadow: [82, 26], head: 6 }} />,
  },
  {
    name: "jeff-shoulder-press", bg: disc("jeff-shoulder-press"),
    draw: <F p={{ hip: [84, 72], arms: [98, 98], elbows: [72, 72], handProps: [<Dumbbell />, <Dumbbell />] }} />,
  },
  { name: "jeff-push-up", bg: disc("jeff-push-up"), draw: <S p={{ ...plank(60), head: (plank(60).torso + 90) * 0.9 }} /> },
  {
    name: "jeff-kit-leg-press", bg: disc("jeff-kit-leg-press"),
    draw: (
      <g>
        <Eq name="leg-press" x={0} y={0} w={600} />
        {(() => { const j = at(300, 450, 2.05); return <j.On><S p={{ hip: j.u(200, 366), torso: -133, arm: 0, hands: [j.u(232, 384), j.u(226, 386)], elbowDir: [[0, 1], [0, 1]], feet: [...j.u(302, 262), ...j.u(292, 270)] as any, kneeDir: [[0.3, -1], [0.3, -1]], footRot: [-135, -135], head: -18, shadow: null }} /></j.On>; })()}
      </g>
    ),
  },
];
