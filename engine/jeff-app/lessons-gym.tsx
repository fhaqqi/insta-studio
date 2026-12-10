import React from "react";
import { S } from "./lib";
import { BarInHand } from "./props";
import type { LessonJeff } from "./lesson-render";

// The busy gym (s2-l7, s2-l11g, s3-l4g; same scene at five sizes): three gym-goers, each drawn with the rig in
// their own tee colour (Fahad 2026-12-09: everyone gets the new look). Each is fitted to the old person's box.
const ORANGE = { "#2f9fd6": "#f2683c", "#2582b4": "#c9512c" };
const GREEN = { "#2f9fd6": "#2fb36b", "#2582b4": "#1f8c52" };
const PURPLE = { "#2f9fd6": "#8a79ea", "#2582b4": "#6a59c8" };

// walking on the treadmill, facing right; both feet flat on the belt (Fahad 2026-12-10: feet planted, not floating)
const walker = <S p={{ hip: [84, 72], torso: -86, arm: 28, elbow: 40, armFar: -26, elbowFar: 30, feet: [102, 140, 66, 140], footRot: [0, 0], shadow: null }} />;
// barbell hinge (Romanian deadlift) in the rack, facing left
const hinger = (
  <g transform="scale(-1 1)">
    <S p={{ hip: [64, 84], torso: -36, arm: 0, armFar: 0, feet: [84, 142, 80, 142], head: 47, handProps: [<BarInHand half={11} />, null], shadow: null }} />
  </g>
);
// rope pushdown at the cable stack, facing right, elbows at the sides
const pusher = <S p={{ hip: [84, 72], torso: -90, arm: 6, armFar: 4, elbow: 112, elbowFar: 108, shadow: null }} />;

// s2-l11g_1_0 has Jeff himself (blue tee) at the cable; the other blocks have the purple gym-goer.
const scene = (file: string, two: boolean, jeffAtCable = false): LessonJeff[] => [
  { file, cut: [two ? "Lesson Art/Walking Figure_2" : "Lesson Art/Walking Figure"], draw: walker, recolor: ORANGE, floor: two ? "Belt_2" : "Belt" },
  { file, cut: [two ? "Lesson Art/Form Cue_2" : "Lesson Art/Form Cue"], draw: hinger, recolor: GREEN, scale: 0.9, dx: -5 },
  { file, cut: [two ? "Figure_5" : "Figure_2"], draw: pusher, recolor: jeffAtCable ? {} : PURPLE, dx: 4 },
];

export const LESSONS: LessonJeff[] = [
  ...scene("s2-l7/A_s2-l7_2_0", false),
  ...scene("s2-l11g/A_s2-l11g_1_0", false, true),
  ...scene("s2-l11g/A_s2-l11g_9_0", true),
  ...scene("s3-l4g/A_s3-l4g_1_0", false),
  ...scene("s3-l4g/A_s3-l4g_2_0", true),
];
