import React from "react";
import fs from "node:fs";
import path from "node:path";
import { F } from "./lib";
import { Dumbbell } from "./props";
import type { Cue } from "./cue-render";

// Cues with no Figma cell (2026-12-10): the under and over layers are drawn here, in the 200 x 160 frame units,
// with the same badge, colours and dash style as the Figma cue art. The view label is the old picture's label,
// cut out once into cue-overlays/labels/ (Inter is not installed for resvg).
const DIR = path.join(process.cwd(), "cue-overlays", "labels");
const label = (n: "top-view" | "side-view" | "front-view") => {
  const b64 = fs.readFileSync(path.join(DIR, `${n}.png`)).toString("base64");
  return `<image href="data:image/png;base64,${b64}" x="0" y="0" width="80" height="22" />`;
};
export const GREEN = "#159447", RED = "#E43D3D";
const badge = (good: boolean) => good
  ? `<circle cx="178" cy="22" r="14" fill="${GREEN}"/><path d="M171 22.5L176 27.5L185 17" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke="white" fill="none"/>`
  : `<circle cx="178" cy="22" r="14" fill="${RED}"/><path d="M172.5 16.5L183.5 27.5M183.5 16.5L172.5 27.5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke="white" fill="none"/>`;
export const dash = (pts: [number, number][], good: boolean) =>
  `<path d="M${pts.map((p) => p.join(" ")).join(" L")}" fill="none" stroke="${good ? GREEN : RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>`;
export { label, badge };

// ---- Horizontal Push · Elbows 45 (top view): Jeff on his back on a mat, seen from above, at the bottom of a press.
// The front-view rig turned a quarter turn (head to the left); the forearms point up at the camera, so they are short.
const MAT = `<rect x="14" y="34" width="172" height="112" rx="12" fill="#EBE8E5"/>`;
const CY = 92, HEADX = 26; // body centre line and head top in the frame
const topJeff = (arm: number) => {
  // rig: standing, head top about y = 72 - 45 - 23 - 15 = -11, ankles 142, shoes to 150. Turned: rig y -> frame x.
  const k = 0.98, top = -11;
  return (
    <g transform={`translate(${HEADX} ${CY}) scale(${k}) rotate(-90) translate(-84 ${-top})`}>
      <F p={{ hip: [84, 72], arms: [arm, arm], elbows: [0, 0], foreLen: [0.32, 0.32], feet: [76, 142, 92, 142], shadow: null }} />
      {/* seen from above, so the back of the head shows, not the face (Fahad, 2026-12-10): rig head centre (84, 4) */}
      <g transform="translate(84 4)">
        <ellipse cx={-15.2} cy={3} rx={2.8} ry={3.6} fill="#f4c9a4" />
        <ellipse cx={15.2} cy={3} rx={2.8} ry={3.6} fill="#dcab84" />
        <circle r={15.6} fill="#4a3a33" />
        <path d="M -9,-9 C -4,-13 4,-13 9,-9" fill="none" stroke="#5e4b42" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    </g>
  );
};
// the dashed line along each upper arm, past the elbow (rig shoulder: 12 out, 6 below the torso top)
const armLine = (arm: number, good: boolean) => {
  const k = 0.98, sx = HEADX + k * (72 - 45 + 6 - (-11));
  const out: string[] = [];
  for (const s of [-1, 1]) {
    const a = (arm * Math.PI) / 180, d: [number, number] = [Math.cos(a), s * Math.sin(a)];
    const o: [number, number] = [sx, CY + s * 12 * k];
    const p = (t: number): [number, number] => [+(o[0] + d[0] * t).toFixed(1), +(o[1] + d[1] * t).toFixed(1)];
    out.push(dash([p(34), p(56)], good));
  }
  return out.join("");
};
const elbows = (good: boolean, arm: number): Cue => ({
  name: `cue-horizontal-push-elbows-45-${good ? "good" : "fault"}`,
  under: MAT + label("top-view"),
  draw: topJeff(arm),
  over: armLine(arm, good) + badge(good),
});

export const CUES_TOP: Cue[] = [elbows(true, 45), elbows(false, 88)];

// ---- Grip and Setup · Press Wrists, Curl Wrists: a close-up of the forearm and the fist around a dumbbell handle,
// seen from the thumb side (Fahad, 2026-12-10: a more detailed hand, in the Kettlebud look). Press fault: the wrist
// bent back (ext > 0); curl fault: the wrist curled in (ext < 0), as FORM-CUES.md § Grip and setup cues says. Local units: the wrist
// at (0, 0), the forearm down along +y, the hand up along -y, the palm toward +x. ext = the hand bent back at the
// wrist (degrees, toward the back of the hand). Flat colours with shade shapes, no outlines, like Jeff.
const SK = "#f4c9a4", SKS = "#e2ad85", SKD = "#d39a72", NAIL = "#fbe1cf", DB = "#5b6e93", DBS = "#4a5b7d";
const HX = 1, HY = -24; // the handle centre in the fist, over the forearm's centre line
const cap = (a: [number, number], b: [number, number], r: number) => {
  const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), n = [-d[1] / L * r, d[0] / L * r];
  return `M ${a[0] + n[0]},${a[1] + n[1]} L ${b[0] + n[0]},${b[1] + n[1]} A ${r} ${r} 0 0 0 ${b[0] - n[0]},${b[1] - n[1]} L ${a[0] - n[0]},${a[1] - n[1]} A ${r} ${r} 0 0 0 ${a[0] + n[0]},${a[1] + n[1]} Z`;
};
const Fist: React.FC<{ ext: number }> = ({ ext }) => (
  <g>
    {/* the wrist: a soft joint between the forearm and the hand, bent half as far as the hand */}
    <ellipse cx={0} cy={-1} rx={12.2} ry={7} fill={SK} transform={`rotate(${-ext / 2})`} />
    <g transform={`rotate(${-ext})`}>
      {/* back of the hand and the four curled fingers, one shape: knuckles on top, fingers down the front */}
      <path d="M -11.8,2 C -12.8,-8 -13.4,-18 -12,-27 C -10.8,-33 -6,-36.6 0.5,-36.7 L 11.5,-36.3 C 18,-36.1 22,-31.8 22,-25.6 L 21.8,-13.4 C 21.7,-8 18,-4.4 13,-4.6 L 10.2,-4.7 C 11.2,-2.8 11.8,-0.6 11.8,2 Z" fill={SK} />
      {/* the other three fingertips peek out under the index finger */}
      <path d="M 8.6,-4.8 C 12.6,-3.4 17.6,-3.4 20.6,-6.8 C 21.4,-4.4 19.6,-1.4 16,-0.8 C 12.8,-0.4 10.2,-1.8 8.6,-4.8 Z" fill={SKS} />
      {/* index finger: shade down its front, the middle-joint crease and the fingertip crease */}
      <path d="M 22,-25.6 L 21.8,-13.4 C 21.7,-8 18,-4.4 13,-4.6 L 10.6,-4.7 C 14.4,-6.6 16.6,-9.8 16.8,-14 L 17,-26.4 C 17.6,-30.6 20.2,-32.8 21.6,-31 C 21.9,-29.4 22,-27.6 22,-25.6 Z" fill={SKS} opacity={0.5} />
      <path d="M 13.8,-35.4 C 16.2,-33.8 17.2,-31.8 17.4,-29.2" fill="none" stroke={SKD} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M 17,-15.2 C 18.8,-14.2 20.4,-14.4 21.6,-15.4" fill="none" stroke={SKD} strokeWidth={1.1} strokeLinecap="round" />
      {/* knuckle ridge on top */}
      <path d="M -9.2,-31.8 C -6.6,-35.6 -2,-36.8 2.4,-36.1" fill="none" stroke={SKS} strokeWidth={1.4} strokeLinecap="round" />
      {/* the handle end in the hole of the fist */}
      <circle cx={HX} cy={HY} r={5.4} fill="#8f99ad" />
      <circle cx={HX} cy={HY} r={3.1} fill="#adb5c5" />
      {/* thumb: a rounded bar from its base by the wrist up across the fingers, shaded underside, nail at the tip */}
      <path d={cap([-5.6, -1.8], [14.2, -12.8], 5)} fill={SKD} opacity={0.55} />
      <path d={cap([-6.4, -3.6], [13.4, -14.6], 4.8)} fill={SK} />
      <path d="M -7.6,-8.2 C -2,-11.4 4,-14.8 10.8,-18.6" fill="none" stroke={SKS} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M 11.8,-17.6 C 14.6,-18.6 17.2,-17.2 17.6,-15 C 16.4,-13.4 14.2,-13 12.4,-13.6 C 11.6,-14.8 11.4,-16.2 11.8,-17.6 Z" fill={NAIL} />
      <path d="M 3.6,-14.2 C 4.4,-12.6 4.6,-11 4.2,-9.4" fill="none" stroke={SKS} strokeWidth={1} strokeLinecap="round" />
    </g>
  </g>
);
// forearm from the wrist down past the frame, wider toward the elbow, palm side shaded
const Forearm = () => (
  <g>
    <path d="M -11.7,3 L -14.2,96 L 15.6,96 L 11.7,3 Z" fill={SK} />
    <path d="M 8,3 L 11.7,3 L 15.6,96 L 10.4,96 Z" fill={SKS} />
  </g>
);
// the far dumbbell head behind the fist, end-on, centred on the handle
const Head = ({ ext }: { ext: number }) => {
  const a = (-ext * Math.PI) / 180, c = [HX * Math.cos(a) - HY * Math.sin(a), HX * Math.sin(a) + HY * Math.cos(a)];
  return <g><circle cx={c[0] + 1.6} cy={c[1] + 1.6} r={27} fill={DBS} /><circle cx={c[0]} cy={c[1]} r={27} fill={DB} /></g>;
};
const Arm: React.FC<{ x: number; y: number; rot: number; ext: number; k: number }> = ({ x, y, rot, ext, k }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <Head ext={ext} />
    <Forearm />
    <Fist ext={ext} />
  </g>
);
const zig = (x: number, y: number, rot = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0 0 L3 -4.5 L6 0 L9 -4.5 L12 0" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const handCue = (n: string, good: boolean, arm: React.ReactNode, over: string): Cue => ({
  name: `cue-grip-${n}-${good ? "good" : "fault"}`, under: label("side-view"), draw: arm, over: over + badge(good),
});
const PX = 100, PY = 122, PK = 1.55; // press: wrist point and scale
const CURL = { x: 92, y: 122, rot: 32, k: 1.5 };
export const HAND_CUES: Cue[] = [
  handCue("press-wrists", true, <Arm x={PX} y={PY} rot={0} ext={0} k={PK} />, dash([[PX + 1.5, 10], [PX + 1.5, 40]], true)),
  handCue("press-wrists", false, <Arm x={PX} y={PY} rot={0} ext={48} k={PK} />, dash([[PX + 1.5, 10], [PX + 1.5, 40]], false) + zig(PX - 44, PY - 4, -20)),
  handCue("curl-wrists", true, <Arm {...CURL} ext={0} />, dash([[118, 160], [146, 116]], true)),
  // fault: the fist curls in below the forearm's line; the red dashes carry the forearm's line on past the wrist
  handCue("curl-wrists", false, <Arm {...CURL} x={72} y={116} ext={-48} />, dash([[100, 71], [122, 36]], false) + zig(40, 104, -30)),
];

// ---- Side Bend (front view, 2026-12-10): side bends had the crunch cues. Jeff bends to the viewer's right with a
// dumbbell in that hand (the front rig's lean). Hips Still: the hips stay over the feet (fault: they slide out the
// other way). Up To Straight: he comes up to straight and stops (fault: he bends past it to the other side).
const FLOOR = `<rect x="10" y="150" width="180" height="4" rx="2" fill="#D6D2CB"/>`;
const DBS_ = <Dumbbell across={false} r={7.2} y={5} />;
const SBK = 0.89, SBX = 100;
const bendJeff = (lean: number, hipX = 84) => (
  <g transform={`translate(${SBX - 84 * SBK} ${150 - 150 * SBK}) scale(${SBK})`}>
    <F p={{ hip: [hipX, 72], lean, arms: [6, 6], feet: [74, 142, 94, 142], handProps: [null as any, DBS_], shadow: null }} />
  </g>
);
const fx = (x: number) => SBX - 84 * SBK + x * SBK, fy = (y: number) => 150 - 150 * SBK + y * SBK;
const arrow = (x1: number, y1: number, x2: number, y2: number, good: boolean) => {
  const c = good ? GREEN : RED, a = Math.atan2(y2 - y1, x2 - x1), h = 5.5;
  const p = (t: number) => `${(x2 + h * Math.cos(a + t)).toFixed(1)} ${(y2 + h * Math.sin(a + t)).toFixed(1)}`;
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${p(Math.PI * 0.78)} L${x2} ${y2} L${p(-Math.PI * 0.78)}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
};
const sbCue = (n: string, good: boolean, draw: React.ReactNode, over: string): Cue => ({
  name: `cue-side-bend-${n}-${good ? "good" : "fault"}`, under: FLOOR + label("front-view"), draw, over: over + badge(good),
});
const hipY = fy(72);
const SIDE_BEND: Cue[] = [
  // hips stay over the feet: a green dashed line down the middle from the hips to the floor
  sbCue("hips-still", true, bendJeff(24), dash([[fx(84), hipY + 2], [fx(84), 146]], true)),
  sbCue("hips-still", false, bendJeff(24, 70), dash([[fx(84), hipY + 2], [fx(84), 146]], false) + arrow(fx(62), hipY - 2, fx(46), hipY - 2, false)),
  // up to straight and stop: a dashed line up the spine
  { ...sbCue("up-to-straight", true, bendJeff(0), ""), under: FLOOR + label("front-view") + dash([[fx(84), 4], [fx(84), 146]], true) },
  { ...sbCue("up-to-straight", false, bendJeff(-16), ""), under: FLOOR + label("front-view") + dash([[fx(84), 4], [fx(84), 146]], false) },
];
export const CUES: Cue[] = [...CUES_TOP, ...HAND_CUES, ...SIDE_BEND];
