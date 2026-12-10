import React from "react";
import { S, F } from "./lib";
import { DBend, side, pushUp } from "./lesson-lib";
import type { LessonJeff } from "./lesson-render";

// The five pictures Fahad approved as the sample (2026-12-09).
export const LESSONS: LessonJeff[] = [
  // s1-l5 push-up ladder: hands on a 24 in box, a 12 in box, the floor (faces left)
  { file: "s1-l5/A_s1-l5_4_0", cut: ["@g:7"], place: "page", draw: pushUp(0.55, true, [86, 109], [64, 78], 81) },
  { file: "s1-l5/A_s1-l5_4_0", cut: ["@g:9"], place: "page", draw: pushUp(0.55, true, [203, 109], [171, 87], 99, 138) },
  { file: "s1-l5/A_s1-l5_4_0", cut: ["@g:11"], place: "page", draw: pushUp(0.55, true, [324, 109], [294, 98], 117) },
  // s2-l7 T-shirt study: Jeff in a bright yellow tee, eyes all round him
  {
    file: "s2-l7/A_s2-l7_1_0", cut: ["@kids:0:0-0", "@kids:0:49-90"],
    draw: <F p={{ hip: [84, 72], arms: [8, 8], shadow: [84, 30] }} clothes={{ tee: "#ffcc2f", teeS: "#d8ae2e" }} />,
  },
  // s3-l1 dumbbell curl, side
  {
    file: "s3-l1/A_s3-l1_6_0", cut: ["Lesson Art/Dumbbell Curl · Jeff side"], keep: ["Curl arrow", "Curl arrow head"],
    draw: <S p={{ hip: [84, 72], torso: -90, arm: 4, armFar: 2, elbow: 140, elbowFar: 136, handProps: [DBend, DBend] }} />,
  },
  // s3-l8g leg press: back on the pad, feet on the sled platform, hands on the handle
  {
    file: "s3-l8g/A_s3-l8g_2_0", cut: ["Figure"], keep: ["Vector_39", "Vector_40"], place: "page",
    draw: side(0.7, 0, 0, false, (u) => ({
      hip: u(158, 424), torso: -135, arm: 0, hands: [u(178, 437), u(175, 438)], elbowDir: [[0, 1], [0, 1]],
      feet: [...u(192, 387), ...u(188, 390)] as [number, number, number, number], kneeDir: [[0.3, -1], [0.3, -1]], footRot: [-135, -135], head: -18,
    })),
  },
  // s4-l1 biceps curl beside a kettlebell (front-on curl, dumbbell end-on)
  {
    file: "s4-l1/A_s4-l1_1_0", cut: ["Jeff · Biceps curl"], keep: ["Range"],
    draw: <S p={{ hip: [84, 72], torso: -90, arm: 4, armFar: 2, elbow: 140, elbowFar: 136, handProps: [DBend, DBend], shadow: [84, 26] }} />,
  },
];
