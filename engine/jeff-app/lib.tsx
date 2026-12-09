import React from "react";
import { Jeff, JeffFront, JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import DISCS from "./discs.json";

// One scene = one app picture. `draw` is in any units (figure units for most): export.mjs measures the drawing
// and fits it on the disc, so a scene only says what is in the picture, not where it sits.
export type Scene = {
  name: string; // file name without the extension
  bg: string | null; // disc colour (the old picture's, from discs.json); null = no disc
  draw: React.ReactNode;
  fit?: { max?: number; diag?: number; cx?: number; cy?: number; scale?: number };
  out?: "png" | "svg"; // default png
  dest?: string; // folder under ios/assets. Default "ui"
  size?: number; // output width in px (height follows box). Default 600
  box?: [number, number]; // drawing canvas in px. Default [600, 600] (the disc)
  extra?: { out: "png"; dest: string; size: number }[]; // more copies, e.g. a 120 px PNG of an SVG scene
};

export type P = [number, number];
export const disc = (n: string) => (DISCS as Record<string, string>)[n] ?? "#eeeeee";

// Shared helpers for the scene files (scenes-*.tsx).

// Jeff side view, eyes open, still.
export const S: React.FC<{ p: JeffPose; effort?: number; flip?: boolean }> = ({ p, effort = 0, flip }) => {
  const j = <Jeff p={{ bellR: 0, ...p }} f={0} eyes={1} effort={effort} />;
  return flip ? <g transform="translate(172 0) scale(-1 1)">{j}</g> : j;
};
// Jeff placed on a 600 px picture (kit scenes drawn over the equipment art): near ankle x, floor y, scale.
export const at = (x: number, floor: number, s: number) => ({
  u: (X: number, Y: number): P => [(X - x) / s + 86, (Y - floor) / s + 150],
  On: ({ children }: { children: React.ReactNode }) => <g transform={`translate(${x - 86 * s} ${floor - 150 * s}) scale(${s})`}>{children}</g>,
});
export const F: React.FC<{ p: JeffFrontPose; effort?: number; clothes?: Record<string, string> }> = ({ p, effort = 0, clothes }) => <JeffFront p={p} eyes={1} effort={effort} clothes={clothes} />;

// Plank line: hands on the floor under the shoulders, body straight from the ankle. `hipX`, ankle height.
// Returns the pose and the wrist point. toes: ankle y with the shoe turned toes-down.
export const plank = (hipX: number, ankleY = 133, wristY = 143, armBend = 0): JeffPose => {
  // straight body: SH = H + 39 dir, ankle = H - 71.6 dir (leg slightly short of full length)
  const shY = wristY - (45 - armBend);
  const s = (ankleY - shY) / (39 + 71.6);
  const c = Math.sqrt(1 - s * s);
  const H: P = [hipX, ankleY - 71.6 * s];
  const SH: P = [H[0] + 39 * c, H[1] - 39 * s];
  const torso = (-Math.asin(s) * 180) / Math.PI;
  return {
    hip: H, torso, arm: 0, hands: [[SH[0] + 1, wristY], [SH[0] - 3, wristY]], elbowDir: [[-1, 0], [-1, 0]],
    feet: [H[0] - 71.6 * c, ankleY, H[0] - 71.6 * c - 3, ankleY], footRot: [65, 65], shadow: [H[0] + 5, 70],
  };
};
