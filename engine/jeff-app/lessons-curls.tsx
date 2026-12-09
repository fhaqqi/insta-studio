import React from "react";
import { S } from "./lib";
import { DBend } from "./lesson-lib";
import type { LessonJeff } from "./lesson-render";

// Biceps curl pictures in Stage 4 (2026-12-09): Jeff side on, at the top of the curl, dumbbell seen end-on.
// Every one is fitted to the old Jeff's box; the green motion arrows are kept by lessons.mjs.
const top = (extra = {}) => <S p={{ hip: [84, 72], torso: -90, arm: 4, armFar: 2, elbow: 140, elbowFar: 136, handProps: [DBend, DBend], shadow: [84, 26], ...extra }} />;
// The yellow lesson dumbbell (s4-l4, s4-l5 "Animation" tile), end-on, held with the forearm level.
const YDB = (
  <g transform="translate(0 6) scale(1.5)">
    <rect x={-6.5} y={-6.5} width={13} height={13} rx={3.4} fill="#ffcc2f" />
    <rect x={-6.5} y={1} width={13} height={5.5} rx={2.4} fill="#d8ae2e" />
  </g>
);
const mid = <S p={{ hip: [84, 72], torso: -90, arm: 4, armFar: 2, elbow: 88, elbowFar: 84, handProps: [YDB, YDB], shadow: [84, 26] }} />;

export const LESSONS: LessonJeff[] = [
  { file: "s4-l1/A_s4-l1_4_0", cut: ["Jeff · Biceps curl_2"], draw: top() },
  { file: "s4-l2/A_s4-l2_3_0", cut: ["Jeff · Biceps curl"], draw: top() },
  { file: "s4-l2/A_s4-l2_7_0", cut: ["Jeff · Biceps curl_2"], draw: top() },
  { file: "s4-l4/A_s4-l4_1_0", cut: ["@g:1"], draw: mid },
  { file: "s4-l4/A_s4-l4_7_0", cut: ["@kids:svg:0-end"], draw: top() },
  { file: "s4-l5/A_s4-l5_9_0", cut: ["Person · biceps curl"], draw: mid },
  { file: "s4-l7/A_s4-l7_2_0", cut: ["Jeff · curl · side"], draw: top() },
  { file: "s4-l8/A_s4-l8_1_0", cut: ["@kids:0:0-38"], draw: top() },
  { file: "s4-l8/A_s4-l8_2_0", cut: ["Jeff · curl · side_2"], draw: top() },
  { file: "s4-l8/A_s4-l8_7_0", cut: ["@g:0"], draw: top() },
  { file: "s4-l9/A_s4-l9_1_0", cut: ["Jeff · curl · side"], draw: top() },
];
