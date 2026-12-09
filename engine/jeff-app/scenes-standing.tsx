import React from "react";
import { Scene, disc, S, F, at, plank } from "./lib";
import { K, Dumbbell, BarInHand, CableHandle, BandEnd, Kettlebell, Floor, Bench, Box, Wall, Door, Chair, Mat, PullBar, Eq } from "./props";

// Standing moves (2026-12-09). Side view faces right unless the old picture faced left (flip the whole group).
const Flip: React.FC<{ children: React.ReactNode }> = ({ children }) => <g transform="translate(172 0) scale(-1 1)">{children}</g>;
const DB = <Dumbbell />;
const DBend = <Dumbbell across={false} />;

export const SCENES: Scene[] = [
  {
    name: "jeff-arm-circles", bg: disc("jeff-arm-circles"),
    draw: <F p={{ hip: [84, 72], arms: [88, 88], feet: [72, 142, 96, 142], shadow: [84, 32] }} />,
  },
  {
    name: "jeff-box-squat", bg: disc("jeff-box-squat"),
    draw: (
      <Flip>
        <Box x0={22} x1={62} top={110} />
        <S p={{ hip: [60, 100], torso: -52, arm: 88, armFar: 84, feet: [88, 142, 83, 142], shadow: [74, 40], head: 6 }} />
      </Flip>
    ),
  },
  {
    name: "jeff-dumbbell-curl", bg: disc("jeff-dumbbell-curl"),
    draw: <F p={{ hip: [84, 72], arms: [10, 10], elbows: [150, 150], handProps: [DB, DB] }} />,
  },
  {
    name: "jeff-dumbbell-hinge", bg: disc("jeff-dumbbell-hinge"),
    draw: <S p={{ hip: [64, 84], torso: -30, arm: 0, armFar: 0, feet: [84, 142, 80, 142], handProps: [DBend, DBend], head: 54 }} />,
  },
  {
    name: "jeff-dumbbell-row", bg: disc("jeff-dumbbell-row"),
    draw: <S p={{ hip: [64, 84], torso: -30, arm: 0, hands: [[80, 72], [78, 74]], elbowDir: [[-1, -1], [-1, -1]], feet: [84, 142, 80, 142], handProps: [DBend, DBend], head: 54 }} />,
  },
  {
    name: "jeff-farmers-march", bg: disc("jeff-farmers-march"),
    draw: <F p={{ hip: [84, 72], arms: [10, 10], handProps: [DBend, DBend] }} />,
  },
  {
    name: "jeff-suitcase-march", bg: disc("jeff-suitcase-march"),
    draw: <F p={{ hip: [84, 72], arms: [6, 10], handProps: [null, DBend] }} />,
  },
  {
    name: "jeff-hammer-curl", bg: disc("jeff-hammer-curl"),
    draw: <S p={{ hip: [84, 72], torso: -88, arm: 6, armFar: 4, elbow: 130, elbowFar: 128, handProps: [DBend, DBend] }} />,
  },
  {
    name: "jeff-jog", bg: disc("jeff-jog"),
    draw: <S p={{ hip: [84, 70], torso: -78, arm: 40, elbow: 80, armFar: -40, elbowFar: 90, feet: [52, 134, 104, 108], footRot: [50, 10], lift: 4, shadow: [84, 26] }} />,
  },
  {
    name: "jeff-jumping-jack", bg: disc("jeff-jumping-jack"),
    draw: <F p={{ hip: [84, 72], arms: [158, 158], elbows: [12, 12], feet: [62, 142, 106, 142], shadow: [84, 34] }} />,
  },
  {
    name: "jeff-kettlebell-hinge", bg: disc("jeff-kettlebell-hinge"),
    draw: <S p={{ hip: [64, 84], torso: -30, arm: 0, hands: [[93, 110], [91, 110]], feet: [84, 142, 80, 142], handProps: [<Kettlebell r={9} />, null], head: 54 }} />,
  },
  {
    name: "jeff-lunge", bg: disc("jeff-lunge"),
    draw: <S p={{ hip: [80, 100], torso: -88, arm: 8, armFar: 4, feet: [112, 142, 40, 127], footRot: [0, 68], shadow: [78, 40] }} />,
  },
  {
    name: "jeff-march", bg: disc("jeff-march"),
    draw: <S p={{ hip: [84, 72], torso: -88, arm: -35, elbow: 75, armFar: 35, elbowFar: 60, feet: [118, 108, 84, 142], footRot: [15, 0] }} />,
  },
  {
    name: "jeff-prisoner-squat", bg: disc("jeff-prisoner-squat"),
    draw: <F p={{ hip: [84, 100], arms: [0, 0], hands: [[71, 30], [97, 30]], elbowDir: [[-1, -0.2], [1, -0.2]], feet: [64, 142, 104, 142], kneeOut: 0.7, shadow: [84, 36] }} />,
  },
  {
    name: "jeff-squat-jump", bg: disc("jeff-squat-jump"),
    draw: <S p={{ hip: [66, 92], torso: -62, arm: 85, armFar: 80, feet: [88, 142, 83, 142], head: 4 }} />,
  },
  {
    name: "jeff-wall-sit", bg: disc("jeff-wall-sit"),
    draw: (
      <Flip>
        <Wall x={47} side={-1} top={-10} />
        <S p={{ hip: [60, 108], torso: -90, arm: 88, armFar: 84, feet: [98, 142, 94, 142], shadow: [80, 30] }} />
      </Flip>
    ),
  },
];
