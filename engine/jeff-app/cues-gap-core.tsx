import React from "react";
import fs from "node:fs";
import path from "node:path";
import { S, F, P } from "./lib";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";
import type { Cue } from "./cue-render";

// FORM CUE GAPS · Core (2026-12-10, for Fahad's review in Figma). New good/fault pairs for core exercises whose
// Form sheet showed a picture of another movement. Own under/over layers (floor, label, badge, marks) in the
// 200 x 160 frame units, same style as cues-own.tsx. Names: cue-gap-<set>-<cue>-<good|fault>.
const DIR = path.join(process.cwd(), "cue-overlays", "labels");
const label = (n: "top-view" | "side-view" | "front-view") => {
  const b64 = fs.readFileSync(path.join(DIR, `${n}.png`)).toString("base64");
  return `<image id="ViewLabel" href="data:image/png;base64,${b64}" x="0" y="0" width="80" height="22" />`;
};
const GREEN = "#159447", RED = "#E43D3D";
const badge = (good: boolean) => good
  ? `<circle id="Badge" cx="178" cy="22" r="14" fill="${GREEN}"/><path id="Tick" d="M171 22.5L176 27.5L185 17" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke="white" fill="none"/>`
  : `<circle id="Badge" cx="178" cy="22" r="14" fill="${RED}"/><path id="Cross" d="M172.5 16.5L183.5 27.5M183.5 16.5L172.5 27.5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke="white" fill="none"/>`;
const f1 = (n: number) => +n.toFixed(1);
const dash = (pts: P[], good: boolean, id = "Line") =>
  `<path id="${id}" d="M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L")}" fill="none" stroke="${good ? GREEN : RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4.5 5"/>`;
// straight arrow with an open head
const arrow = (a: P, b: P, good: boolean, id = "Arrow") => {
  const c = good ? GREEN : RED, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 5.5;
  const p = (t: number) => `${f1(b[0] + h * Math.cos(ang + t))} ${f1(b[1] + h * Math.sin(ang + t))}`;
  return `<g id="${id}"><path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${p(Math.PI * 0.78)} L${f1(b[0])} ${f1(b[1])} L${p(-Math.PI * 0.78)}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
};
// curved arrow: arc around centre c, radius r, from angle a0 to a1 (degrees, screen sense), head at a1
const arc = (c: P, r: number, a0: number, a1: number, good: boolean, id = "Curve") => {
  const col = good ? GREEN : RED, pt = (a: number): P => [c[0] + r * Math.cos(rad(a)), c[1] + r * Math.sin(rad(a))];
  const s = pt(a0), e = pt(a1), large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
  const tdir = a1 > a0 ? a1 + 90 : a1 - 90; // tangent at the end
  const h = 5.5, p = (t: number) => `${f1(e[0] - h * Math.cos(rad(tdir) + t))} ${f1(e[1] - h * Math.sin(rad(tdir) + t))}`;
  return `<g id="${id}"><path d="M${f1(s[0])} ${f1(s[1])} A${r} ${r} 0 ${large} ${sweep} ${f1(e[0])} ${f1(e[1])}" stroke="${col}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${p(0.6)} L${f1(e[0])} ${f1(e[1])} L${p(-0.6)}" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
};
// small red zigzag at a wrong joint
const zig = (x: number, y: number, rot = 0) =>
  `<path id="Zigzag" transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})" d="M0 0 L3 -4.5 L6 0 L9 -4.5 L12 0" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
// breath marks at the mouth (good: three short green lines fanning out; fault: red zigzag = held breath)
const breath = (x: number, y: number, rot = 0) =>
  `<g id="Breath" transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})" stroke="${GREEN}" stroke-width="2.5" stroke-linecap="round"><path d="M0 -3.5 L6 -6.5"/><path d="M0.5 0 L7.5 0"/><path d="M0 3.5 L6 6.5"/></g>`;
const held = (x: number, y: number, rot = 0) =>
  `<path id="Held breath" transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})" d="M0 3 L4 -3 L8 3 L12 -3 L16 3" fill="none" stroke="${RED}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const FLOOR = `<rect id="Floor" x="10" y="150" width="180" height="4" rx="2" fill="#D6D2CB"/>`;
const MATC = "#EBE8E5";

const rad = (d: number) => (d * Math.PI) / 180;
const along = (o: P, deg: number, l: number): P => [o[0] + Math.cos(rad(deg)) * l, o[1] + Math.sin(rad(deg)) * l];
const Sc: React.FC<{ k: number; ax: number; children: React.ReactNode }> = ({ k, ax, children }) => (
  <g transform={`translate(${(ax * (1 - k)).toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);
// frame point <-> rig point under Sc(k, ax)
const toRig = (k: number, ax: number) => (q: P): P => [ax + (q[0] - ax) / k, 150 + (q[1] - 150) / k];
const toFrame = (k: number, ax: number) => (q: P): P => [ax + (q[0] - ax) * k, 150 + (q[1] - 150) * k];
// Side Jeff, all points in RIG units, drawn at scale k about (ax, 150). flip mirrors about x = ax.
const side = (k: number, ax: number, p: JeffPose, flip = false) => {
  const j = <S p={{ shadow: null, ...p }} />;
  return <Sc k={k} ax={ax}>{flip ? <g transform={`translate(${2 * ax} 0) scale(-1 1)`}>{j}</g> : j}</Sc>;
};
const front = (k: number, cx: number, p: JeffFrontPose) => (
  <Sc k={k} ax={cx}><g transform={`translate(${cx - 84} 0)`}><F p={{ shadow: null, ...p }} /></g></Sc>
);
const cue = (name: string, good: boolean, view: "side-view" | "front-view" | "top-view", draw: React.ReactNode, under: string, over: string): Cue => ({
  name: `cue-gap-${name}-${good ? "good" : "fault"}`, under: under + label(view), draw, over: over + badge(good),
});

// ============ A. Core Flexion · Hanging (hanging / captain's chair / parallel bar knee and leg raises) ============
// Jeff hangs from a bar seen end-on (as the Vertical Pull cues), facing right, arms straight up. Rig: shoulder pivot
// 39 up the spine from the hip, arm 23 + 22. The bar is placed first; the body hangs below it, feet off the floor.
const BAR = (x: number, y: number) =>
  `<g id="Bar"><rect x="${x - 2.5}" y="-4" width="5" height="${y + 4}" rx="2.5" fill="#6B7482"/><circle cx="${x + 0.5}" cy="${y + 0.5}" r="4.5" fill="#6B7482"/><circle cx="${x}" cy="${y}" r="4" fill="#8A93A3"/></g>`;
const HK = 0.7, HAX = 100;
const hang = (o: { bar: P; torso: number; round?: number; elbowsBent?: number; thigh: number; shin: number; legFar?: number; head?: number }) => {
  const R = toRig(HK, HAX), Fr = toFrame(HK, HAX);
  const b = R(o.bar);
  const wrist: P = [b[0], b[1] + 3];
  const armLen = 44 - (o.elbowsBent ?? 0);
  const sh: P = [wrist[0] - 18, wrist[1] + Math.sqrt(armLen * armLen - 324)];
  const hip = along(sh, o.torso + 180, 39);
  const knee = along(hip, o.thigh, 38), ank = along(knee, o.shin, 34);
  const lf = o.legFar ?? 3;
  const knee2 = along(hip, o.thigh + lf, 38), ank2 = along(knee2, o.shin + lf, 34);
  const mid: P = [(hip[0] + ank[0]) / 2, (hip[1] + ank[1]) / 2];
  const kl = Math.hypot(knee[0] - mid[0], knee[1] - mid[1]);
  const kd: P = kl > 0.5 ? [(knee[0] - mid[0]) / kl, (knee[1] - mid[1]) / kl] : [Math.cos(rad(o.thigh - 90)), Math.sin(rad(o.thigh - 90))];
  const draw = side(HK, HAX, {
    hip, torso: o.torso, round: o.round ?? 0, arm: 170, hands: [wrist, [wrist[0] - 1, wrist[1] + 1]],
    elbowDir: [[1, 0.2], [1, 0.2]], feet: [ank[0], ank[1], ank2[0], ank2[1]], kneeDir: [kd, kd],
    footRot: [o.shin - 90, o.shin - 90 + lf], head: o.head ?? 0,
  });
  return { draw, hip: Fr(hip), knee: Fr(knee), ank: Fr(ank), sh: Fr(sh), wrist: Fr(wrist), back: Fr(along(hip, o.torso, 14)) };
};
const HB: P = [108, 34];
const hangCue = (cueName: string, good: boolean, h: ReturnType<typeof hang>, over: string) =>
  cue(`hanging-${cueName}`, good, "side-view", h.draw, BAR(HB[0], HB[1]) + FLOOR, over);
// knees pulled up past the hips, pelvis curled under (back rounds) / knees only to hip height, low back arched
const hRibsG = hang({ bar: HB, torso: -97, round: 3, thigh: -38, shin: 62 });
const hRibsF = hang({ bar: HB, torso: -84, round: -5, thigh: 10, shin: 92 });
// arms long, hands only hold / elbows bent, the arms pull the body up
const hHandsG = hRibsG;
const hHandsF = hang({ bar: HB, torso: -92, round: 1, thigh: -24, shin: 76, elbowsBent: 14 });
// legs straight: pelvis curls the legs up / the legs swing up from the hips, back arched
const hHipsG = hang({ bar: HB, torso: -98, round: 3, thigh: -6, shin: -6 });
const hHipsF = hang({ bar: HB, torso: -78, round: -5, thigh: 32, shin: 32 });
const HANGING: Cue[] = [
  hangCue("curl-ribs", true, hRibsG, arc([hRibsG.hip[0] - 2, hRibsG.hip[1] - 6], 22, 110, 200, true)),
  hangCue("curl-ribs", false, hRibsF, zig(hRibsF.back[0] - 20, hRibsF.back[1] + 2, 90)),
  hangCue("hands-guide", true, hHandsG, dash([[hHandsG.hip[0] - 26, hHandsG.wrist[1] + 4], [hHandsG.hip[0] - 26, hHandsG.hip[1] + 4]], true)),
  hangCue("hands-guide", false, hHandsF, arrow([hHandsF.sh[0] - 26, hHandsF.sh[1] + 26], [hHandsF.sh[0] - 26, hHandsF.sh[1] + 2], false)),
  hangCue("curl-hips", true, hHipsG, arc([hHipsG.hip[0] - 2, hHipsG.hip[1] - 6], 22, 110, 200, true)),
  hangCue("curl-hips", false, hHipsF, arc([hHipsF.hip[0], hHipsF.hip[1]], 46, 80, 50, false) + zig(hHipsF.back[0] - 20, hHipsF.back[1] + 2, 90)),
];

// ============ B. Core Flexion · Lying, legs (leg raise, leg raise pulse, flutter kicks, reverse crunch, v-up) ============
// On the back, head to the left (torso 180 = flat). Frame = rig at k 1 about ax 100. The hip y is set so the
// lowest part of the body (head or back) rests on top of the floor line at y 150.
const LK = 1.0, LAX = 100;
type Lie = { hip: P; torso: number; round?: number; thigh: number; shin?: number; far?: number; arms: "side" | "flat" | "head" | "up" | "over"; head?: number; neck?: number; shrug?: number; armNear?: number; armFar?: number; legFar?: [number, number] };
const lie = (o: Lie) => {
  const R = toRig(LK, LAX), Fr = toFrame(LK, LAX);
  const hip = R(o.hip);
  const shin = o.shin ?? o.thigh, far = o.far ?? -3;
  const knee = along(hip, o.thigh, 38), ank = along(knee, shin, 34);
  const [ft, fs] = o.legFar ?? [o.thigh + far, shin + far];
  const knee2 = along(hip, ft, 38), ank2 = along(knee2, fs, 34);
  const kd = (h: P, k: P, a: P): P => { const m: P = [(h[0] + a[0]) / 2, (h[1] + a[1]) / 2], l = Math.hypot(k[0] - m[0], k[1] - m[1]); return l > 0.5 ? [(k[0] - m[0]) / l, (k[1] - m[1]) / l] : [0, -1]; };
  const sh = along(hip, o.torso, 39), hd = along(sh, o.torso, 18);
  const floorY = hip[1] + 13.5;
  let arms: Partial<JeffPose> = {};
  const hand: P = [sh[0] + 44, floorY - 3]; // "side": wrist target; "flat": set below
  if (o.arms === "flat") { arms = { arm: 80, armFar: 81, elbow: 0, elbowFar: 0 }; hand[0] = sh[0] + 44.3; hand[1] = sh[1] + 7.8; }
  if (o.arms === "side") arms = { arm: 0, hands: [hand, [hand[0] - 2, hand[1]]], elbowDir: [[0, 1], [0, 1]] };
  if (o.arms === "head") arms = { arm: 0, hands: [[hd[0] + 2, hd[1] + 5], [hd[0] + 1, hd[1] + 4]], elbowDir: [[1, -0.6], [1, -0.6]] };
  if (o.arms === "up") arms = { arm: o.armNear ?? 180, armFar: o.armFar ?? 176 };
  if (o.arms === "over") arms = { arm: o.armNear ?? 180, armFar: o.armFar ?? -118 };
  const draw = side(LK, LAX, {
    hip, torso: o.torso, round: o.round ?? 0, ...arms, feet: [ank[0], ank[1], ank2[0], ank2[1]], kneeDir: [kd(hip, knee, ank), kd(hip, knee2, ank2)],
    footRot: [shin - 86, fs - 86], head: o.head ?? -90, neck: o.neck ?? 0, shrug: o.shrug ?? 0,
  } as JeffPose);
  return { draw, hip: Fr(hip), sh: Fr(sh), head: Fr(hd), knee: Fr(knee), ank: Fr(ank), hand: Fr(hand), back: Fr(along(hip, o.torso, 16)) };
};
const lyCue = (set: string, cueName: string, good: boolean, l: ReturnType<typeof lie>, over: string, under = "") =>
  cue(`${set}-${cueName}`, good, "side-view", l.draw, FLOOR + under, over);
// good: legs straight up over the hips, the hips curl a little off the floor toward the ribs;
// fault: legs low, hips flat and the low back arched up off the floor
const lRibsG = lie({ hip: [124, 124], torso: 172, round: 4, thigh: -96, arms: "side" });
const lRibsF = lie({ hip: [116, 135.5], torso: 180, round: -9, thigh: -20, arms: "flat", neck: 9 });
// hands: flat on the floor by the hips / behind the head, pulling the head and neck up
const lHandsG = lie({ hip: [116, 135.7], torso: 180, thigh: -60, arms: "flat", neck: 9 });
const lHandsF = lie({ hip: [120, 138.5], torso: 196, round: 3, thigh: -60, arms: "head", head: -40 });
const LYING: Cue[] = [
  lyCue("lying-legs", "curl-ribs", true, lRibsG, arc([lRibsG.hip[0] - 40, lRibsG.hip[1] - 30], 15, 160, 20, true)),
  lyCue("lying-legs", "curl-ribs", false, lRibsF, arrow([lRibsF.back[0] - 2, lRibsF.back[1] - 25], [lRibsF.back[0] - 2, lRibsF.back[1] - 45], false)),
  lyCue("lying-legs", "hands-guide", true, lHandsG, arrow([lHandsG.hand[0] + 40, lHandsG.hand[1]], [lHandsG.hand[0] + 16, lHandsG.hand[1]], true)),
  lyCue("lying-legs", "hands-guide", false, lHandsF, arrow([lHandsF.head[0] - 10, lHandsF.head[1] - 26], [lHandsF.head[0] + 12, lHandsF.head[1] - 40], false)),
];

// ============ C. Core Flexion · Kneeling (cable crunch, ab crunch machine, seated knee tuck, standing knee to elbow) ============
// Kneeling cable crunch, facing right toward a high pulley: knees and shins on the floor, thighs upright, the hips
// stay over the knees; the hands hold the rope beside the head and the spine curls down.
const KK = 0.9, KAX = 100;
const STACK = `<g id="Cable column"><rect x="166" y="50" width="12" height="100" rx="2" fill="#5a6e92"/><rect x="166" y="50" width="4" height="100" fill="#46587a"/><circle cx="160" cy="56" r="6" fill="#8A93A3"/><circle cx="160" cy="56" r="2.4" fill="#6B7482"/></g>`;
const kneel = (o: { knee: P; hipBack?: number; hipDrop?: number; torso: number; round?: number; hands?: P; head?: number }) => {
  const R = toRig(KK, KAX), Fr = toFrame(KK, KAX);
  const knee = R(o.knee);
  const hip: P = [knee[0] - (o.hipBack ?? 0), knee[1] - 37 + (o.hipDrop ?? 0)];
  const ank: P = [knee[0] - 34, knee[1] - 2];
  const sh = along(hip, o.torso, 39), hd = along(sh, o.torso, 18);
  const fwd: P = [Math.cos(rad(o.torso + 90)), Math.sin(rad(o.torso + 90))]; // the front of the body
  const hand: P = o.hands ? R(o.hands) : [hd[0] - Math.cos(rad(o.torso)) * 4 + fwd[0] * 7, hd[1] - Math.sin(rad(o.torso)) * 4 + fwd[1] * 7];
  const draw = side(KK, KAX, {
    hip, torso: o.torso, round: o.round ?? 0, arm: 0, hands: [hand, [hand[0] - 1, hand[1] + 1]], elbowDir: o.hands ? [[-0.4, 1], [-0.4, 1]] : [[0.2, 1], [0.2, 1]],
    feet: [ank[0], ank[1], ank[0] - 3, ank[1]], kneeDir: [[1, 0], [1, 0]], footRot: [176, 176], head: o.head ?? 0.9 * (o.torso + 90),
  });
  return { draw, hip: Fr(hip), sh: Fr(sh), head: Fr(hd), hand: Fr(hand), knee: Fr(knee), back: Fr(along(hip, o.torso, 20)) };
};
const rope = (h: P) => `<path id="Cable" d="M160 56 L${f1(h[0] + 1)} ${f1(h[1] - 1)}" stroke="#3a3f4a" stroke-width="1.4" stroke-linecap="round"/>`;
const knCue = (cueName: string, good: boolean, k: ReturnType<typeof kneel>, over: string) =>
  cue(`kneeling-${cueName}`, good, "side-view", k.draw, FLOOR + STACK + rope(k.hand), over);
const KN: P = [62, 146];
const kRibsG = kneel({ knee: [62, 146], torso: 4, round: 10 });
const kRibsF = kneel({ knee: [62, 142], hipBack: 24, hipDrop: 12, torso: -8, round: -3 });
const kHandsF = kneel({ knee: KN, torso: -44, round: 2, hands: [102, 112], head: 20 });
const KNEELING: Cue[] = [
  // good: the spine curls, ribs down toward the hips, hips stay over the knees / fault: the hips sit back to the heels
  knCue("curl-ribs", true, kRibsG, arc([kRibsG.back[0] + 4, kRibsG.back[1] + 2], 34, -150, -60, true)),
  knCue("curl-ribs", false, kRibsF, arrow([kRibsF.hip[0] - 4, kRibsF.hip[1] - 30], [kRibsF.hip[0] - 28, kRibsF.hip[1] - 30], false)),
  // good: the hands stay by the head / fault: the arms pull the rope down
  knCue("hands-guide", true, kRibsG, dash([[147, 127], [165, 138]], true)),
  knCue("hands-guide", false, kHandsF, arrow([kHandsF.hand[0] + 22, kHandsF.hand[1] - 26], [kHandsF.hand[0] + 22, kHandsF.hand[1] + 2], false)),
];

// ============ D. Hinge · Face Down (superman, superman pulse, superman pull-down, swimmer, floor back extension) ============
// On the belly, head to the right (torso 0 = flat, - = chest up). The face looks down at the floor, in line with
// the spine. The hip y is set so the belly and thighs rest on top of the floor line.
const PK = 0.85, PAX = 100;
const prone = (o: { hip: P; torso: number; round?: number; leg: number; arm: number; armFar?: number; elbow?: number; head?: number; neck?: number; shrug?: number; hands?: [P, P]; elbowDir?: [P, P] }) => {
  const R = toRig(PK, PAX), Fr = toFrame(PK, PAX);
  const hip = R(o.hip);
  const ank = along(hip, o.leg, 71.6), ank2 = along(hip, o.leg + 1.5, 71.6);
  const sh = along(hip, o.torso, 39), hd = along(sh, o.torso, 18);
  const hands = o.hands ? { hands: [R(o.hands[0]), R(o.hands[1])] as [P, P], elbowDir: o.elbowDir ?? [[-1, -0.5], [-1, -0.5]] as [P, P] } : {};
  const draw = side(PK, PAX, {
    hip, torso: o.torso, round: o.round ?? 0, arm: o.arm, armFar: o.armFar ?? o.arm - 4, elbow: o.elbow ?? 0, ...hands,
    feet: [ank[0], ank[1], ank2[0], ank2[1]], kneeDir: [[0, 1], [0, 1]], footRot: [o.leg + 90 + 80, o.leg + 90 + 80],
    head: o.head ?? 0.9 * (o.torso + 90), neck: o.neck ?? 0, shrug: o.shrug ?? 0,
  } as JeffPose);
  return { draw, hip: Fr(hip), sh: Fr(sh), head: Fr(hd), ank: Fr(ank), back: Fr(along(hip, o.torso, 18)) };
};
const prCue = (cueName: string, good: boolean, q: ReturnType<typeof prone>, over: string) =>
  cue(`face-down-${cueName}`, good, "side-view", q.draw, FLOOR, over);
// arms long by the sides, hands lifted beside the hips (floor back extension / superman with the arms back)
const pHipsG = prone({ hip: [84, 140], torso: -16, leg: 183, arm: -100, armFar: -98 });
const pHipsF = prone({ hip: [84, 127], torso: 10, round: 6, leg: 169, arm: -90, armFar: -88 });
const pFlatG = pHipsG;
const pFlatF = prone({ hip: [84, 140], torso: -16, round: -3, leg: 183, arm: -100, armFar: -98, neck: -36, head: 4 });
// pull-down: the elbows pull back close to the sides, hands up by the head / the arms reach far out in front
const pCloseG = prone({ hip: [84, 140], torso: -16, leg: 183, arm: 0, hands: [[118, 104], [115, 105]], elbowDir: [[-1, 0.3], [-1, 0.3]] });
const pCloseF = prone({ hip: [84, 140.5], torso: -22, round: -5, leg: 186, arm: 142, armFar: 138, shrug: 6 });
const FACE_DOWN: Cue[] = [
  // Hips Back, Chest Up: the hips stay down on the floor, the chest lifts a little / the hips pike up off the floor
  prCue("hips-back", true, pHipsG, arrow([pHipsG.hip[0] + 2, pHipsG.hip[1] - 50], [pHipsG.hip[0] + 2, pHipsG.hip[1] - 28], true)),
  prCue("hips-back", false, pHipsF, arrow([pHipsF.hip[0], pHipsF.hip[1] - 24], [pHipsF.hip[0], pHipsF.hip[1] - 46], false)),
  // Flat Back: head in line with the spine, eyes down / the head cranks up to look forward
  prCue("flat-back", true, pFlatG, dash([along(pFlatG.hip, -16 - 90, 30), along(along(pFlatG.head, -16 - 90, 26), -16, 8)], true)),
  prCue("flat-back", false, pFlatF, dash([along(pFlatF.hip, -16 - 90, 30), along(pFlatF.sh, -16 - 90, 32), [pFlatF.head[0] + 6, pFlatF.head[1] - 44]], false) + zig(pFlatF.sh[0] - 14, pFlatF.sh[1] - 38, -10)),
  // Weight Close (pull-down): the elbows pull in close to the sides / the arms reach far forward, back arched
  prCue("weight-close", true, pCloseG, arrow([pCloseG.sh[0] - 4, pCloseG.sh[1] - 46], [pCloseG.sh[0] - 30, pCloseG.sh[1] - 38], true)),
  prCue("weight-close", false, pCloseF, arrow([pCloseF.sh[0] + 40, pCloseF.sh[1] - 66], [pCloseF.sh[0] + 64, pCloseF.sh[1] - 72], false) + zig(pCloseF.back[0] - 10, pCloseF.back[1] - 26)),
];

// ============ E. Hinge · Back Extension bench (45 degree back extension) ============
// Feet on the foot plate at the low end, heels under the roller, legs up the bench at 45 degrees, the front of the
// thighs on the hip pad, arms crossed on the chest. The bench stands on the floor; the body never reaches it.
const BK = 0.7, BAX = 100;
const BA: P = [44, 124]; // ankle (frame)
const LEGDIR = -45;
const bench = () => {
  const Fr = toFrame(BK, BAX), R = toRig(BK, BAX);
  const a = R(BA);
  const fr: P = [Math.cos(rad(LEGDIR + 90)), Math.sin(rad(LEGDIR + 90))]; // toward his front (down-right)
  const pt = (along_: number, out: number) => Fr([a[0] + Math.cos(rad(LEGDIR)) * along_ + fr[0] * out, a[1] + Math.sin(rad(LEGDIR)) * along_ + fr[1] * out]);
  const line = (q1: P, q2: P, w: number, c: string, id: string) => `<path id="${id}" d="M${f1(q1[0])} ${f1(q1[1])} L${f1(q2[0])} ${f1(q2[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const pad1 = pt(34, 14), pad2 = pt(64, 14);         // hip pad along the front of the thighs
  const plate1 = pt(-10, -7), plate2 = pt(-10, 15);    // foot plate under the soles, across the legs
  const roller = pt(8, -10);                           // ankle roller on the back of the calves
  const beam1 = pt(-12, 22), beam2 = pt(50, 22);       // frame beam under the pad and the plate
  const post = beam2, strut = beam1;
  return `<g id="Bench">` +
    `<rect id="Base" x="${f1(strut[0] - 8)}" y="146" width="${f1(post[0] - strut[0] + 16)}" height="4" rx="2" fill="#46587a"/>` +
    line(post, [post[0], 147], 5, "#5a6e92", "Post") + line(strut, [strut[0], 147], 5, "#5a6e92", "Strut") +
    line(beam1, beam2, 5, "#5a6e92", "Beam") +
    line(pad1, pad2, 11, "#5f6470", "Hip pad") + line(pt(35, 17.5), pt(63, 17.5), 3, "#4c505b", "Pad shade") +
    line(plate1, plate2, 4, "#3a3f4a", "Foot plate") + line(pt(8, -4), pt(8, 18), 3, "#5a6e92", "Roller arm") +
    `<circle id="Roller" cx="${f1(roller[0])}" cy="${f1(roller[1])}" r="4.5" fill="#5f6470"/>` + `</g>`;
};
const bx = (o: { torso: number; round?: number; head?: number; neck?: number }) => {
  const Fr = toFrame(BK, BAX), R = toRig(BK, BAX);
  const a = R(BA), hip = along(a, LEGDIR, 71.6);
  const sh = along(hip, o.torso, 39), hd = along(sh, o.torso, 18);
  const front: P = [Math.cos(rad(o.torso + 90)), Math.sin(rad(o.torso + 90))];
  const chest = along(sh, o.torso + 180, 9);
  const hand: P = [chest[0] + front[0] * 9, chest[1] + front[1] * 9];
  const draw = side(BK, BAX, {
    hip, torso: o.torso, round: o.round ?? 0, arm: 0, hands: [hand, [hand[0] - 1, hand[1] - 1]], elbowDir: [[front[0] - Math.cos(rad(o.torso)), front[1] - Math.sin(rad(o.torso))], [front[0], front[1]]],
    feet: [a[0], a[1], a[0] - 2, a[1] + 1], footRot: [LEGDIR + 45, LEGDIR + 45], head: o.head ?? 0.85 * (o.torso + 90), neck: o.neck ?? 0,
  });
  return { draw, hip: Fr(hip), sh: Fr(sh), head: Fr(hd), ank: BA, back: Fr(along(hip, o.torso, 18)), front };
};
const bxCue = (cueName: string, good: boolean, b: ReturnType<typeof bx>, over: string) =>
  cue(`back-extension-${cueName}`, good, "side-view", b.draw, FLOOR + bench(), over);
const bHipsG = bx({ torso: 44 });
const bHipsF = bx({ torso: 66, round: 7, neck: 34 });
const bTiltG = bx({ torso: 14 });
const bTiltF = bx({ torso: 22, round: 8 });
const bStopG = bx({ torso: -45 });
const bStopF = bx({ torso: -76, round: -7, head: -40 });
const backSide = (q: P, deg: number, d: number): P => along(q, deg - 90, d); // toward his back (up-left of the torso)
const frontSide = (q: P, deg: number, d: number): P => along(q, deg + 90, d);
const BACK_EXT: Cue[] = [
  // Hips Back, Chest Up: fold at the hips, chest open and the back flat / the back rounds, the head hangs
  bxCue("hips-back", true, bHipsG, arc([bHipsG.hip[0], bHipsG.hip[1]], 30, -20, -80, true)),
  bxCue("hips-back", false, bHipsF, arrow([bHipsF.head[0] + 24, bHipsF.head[1] - 22], [bHipsF.head[0] + 24, bHipsF.head[1] + 2], false)),
  // Pelvis tilt back: low back flat / low back rounds over the pad
  bxCue("pelvis-tilt", true, bTiltG, dash([backSide(bTiltG.hip, 14, 16), backSide(along(bTiltG.hip, 14, 44), 14, 16)], true)),
  bxCue("pelvis-tilt", false, bTiltF, dash([backSide(bTiltF.hip, 22, 16), backSide(along(bTiltF.hip, 22, 20), 22, 25), backSide(along(bTiltF.hip, 22, 44), 22, 16)], false) + zig(along(bTiltF.back, 22 - 90, 34)[0], along(bTiltF.back, 22 - 90, 34)[1], 22)),
  // Stop Straight: stop in a straight line from the heels to the head / the back arches past straight
  bxCue("stop-straight", true, bStopG, dash([frontSide(bStopG.hip, -45, 22), frontSide(along(bStopG.hip, -45, 56), -45, 22)], true)),
  bxCue("stop-straight", false, bStopF, dash([frontSide(bStopF.hip, -45, 22), frontSide(along(bStopF.hip, -45, 56), -45, 22)], false) + zig(along(bStopF.back, -76 - 90, 22)[0], along(bStopF.back, -76 - 90, 22)[1], -76)),
];

// ============ F. Core Brace · Side Plank (side plank, knee side plank, lateral plank walk) ============
// Front view: the front rig turned th degrees (clockwise) so it lies on its side b (viewer right of the rig), head
// to the right. Forearm side plank: the side b elbow on the floor straight under the shoulder, the forearm toward
// the camera (short), the bottom foot on the floor, the top arm up to the ceiling.
const SPK = 0.8, SPTH = 76;
type SpIn = { drop?: number; sag?: number; legUp?: number; head?: number; topArm?: number; shrug?: number; effort?: number; at?: P };
const sidePlank = (o: SpIn) => {
  const t = rad(SPTH);
  const shB: P = [96, 33];
  const down: P = [Math.sin(t), Math.cos(t)], right: P = [Math.cos(t), -Math.sin(t)]; // frame down / right in rig units
  const elb: P = [shB[0] + 23 * down[0], shB[1] + 23 * down[1]];
  const dr = o.drop ?? 4.4; // forearm reaches down to the floor (rig units)
  const wrist: P = [elb[0] + 6 * right[0] + (1 + dr) * down[0], elb[1] + 6 * right[1] + (1 + dr) * down[1]];
  const sag = o.sag ?? 0;
  const hip: P = [84 + sag, 72];
  const lean = -Math.asin(Math.max(-1, Math.min(1, sag / 45))) * 180 / Math.PI;
  const lu = o.legUp ?? 0;
  const footA: P = [78 - lu * 0.9, 142 - lu * 0.25];
  const pose: JeffFrontPose = {
    hip, lean, arms: [o.topArm ?? 180 - SPTH, SPTH], hands: [null, wrist], elbowDir: [[-1, 0], [down[0], down[1]]], foreLen: [1, 0.3 + dr / 22],
    feet: [footA[0], footA[1], 90, 142], kneeOut: 0, shadow: null, head: o.head ?? 0, shrug: o.shrug ?? 0,
  };
  const A = o.at ?? [136, 145.5]; // the elbow in the frame
  const tf = `translate(${A[0]} ${A[1]}) scale(${SPK}) rotate(${SPTH}) translate(${f1(-elb[0])} ${f1(-elb[1])})`;
  const W = (q: P): P => {
    const x = q[0] - elb[0], y = q[1] - elb[1];
    return [A[0] + SPK * (x * Math.cos(t) - y * Math.sin(t)), A[1] + SPK * (x * Math.sin(t) + y * Math.cos(t))];
  };
  const draw = <g transform={tf}><F p={pose} effort={o.effort ?? 0} /></g>;
  return { draw, W, hip: W(hip), head: W([84, 4]), mouth: W([84, 12]), footB: W([90, 142]), footA: W(footA), sh: W([84, 33]) };
};
const spCue = (cueName: string, good: boolean, q: ReturnType<typeof sidePlank>, over: string) =>
  cue(`side-plank-${cueName}`, good, "front-view", q.draw, FLOOR, over);
const spG = sidePlank({});
const spSag = sidePlank({ sag: 12, drop: 4.8 });
const spBreF = sidePlank({ shrug: 6, effort: 1, drop: 5.6 });
const spLegG = sidePlank({ legUp: 30 });
const spLegF = sidePlank({ legUp: 30, sag: -12, drop: 3.7 });
const up = (q: P, d: number): P => [q[0], q[1] - d]; // straight up in the frame
const bodyLine = (q: ReturnType<typeof sidePlank>, off: number, good: boolean) => {
  const a = q.W([82, off > 28 ? 96 : 150]), b = q.W([84, 40]);
  const n: P = [-Math.cos(rad(SPTH)), -Math.sin(rad(SPTH))]; // toward the ceiling side of the body
  return dash([[a[0] + n[0] * off, a[1] + n[1] * off], [b[0] + n[0] * off, b[1] + n[1] * off]], good);
};
const SIDE_PLANK: Cue[] = [
  // Pelvis tuck: a straight line from the feet to the head / the hips sag to the floor
  spCue("pelvis-tuck", true, spG, bodyLine(spG, 26, true)),
  spCue("pelvis-tuck", false, spSag, arrow(up(spSag.hip, 46), up(spSag.hip, 26), false)),
  // Breathe: easy breath out / breath held, shoulders up
  spCue("breathe", true, spG, breath(spG.mouth[0] + 26, spG.mouth[1] - 6, -10)),
  spCue("breathe", false, spBreF, held(spBreF.mouth[0] + 22, spBreF.mouth[1] - 10, -10)),
  // Hips still while the top leg lifts / the hips hike up as the leg lifts
  spCue("hips-still", true, spLegG, bodyLine(spLegG, 30, true)),
  spCue("hips-still", false, spLegF, arrow(up(spLegF.hip, 30), up(spLegF.hip, 50), false)),
];

// ============ G. Core Brace · Lying (dead bug, hollow body rock) ============
// Dead bug, head to the left: the near arm up to the ceiling, the far arm reaching back overhead, low over the
// floor; the near leg long and low, the far leg in table top. Low back flat on the floor; the head and the back
// rest on top of the floor line.
const DBH: P = [117, 133.5];
const dbG = lie({ hip: DBH, torso: 180, thigh: -24, legFar: [-92, 0], arms: "over", armNear: 180, armFar: -100 });
const dbBreF = lie({ hip: DBH, torso: 180, thigh: -24, legFar: [-92, 0], arms: "over", armNear: 180, armFar: -100, shrug: 6 });
const dbHipsF = lie({ hip: DBH, torso: 180, round: -7, thigh: -22, legFar: [-92, 0], arms: "over", armNear: 180, armFar: -100 });
const dbCue = (cueName: string, good: boolean, l: ReturnType<typeof lie>, over: string) =>
  cue(`dead-bug-${cueName}`, good, "side-view", l.draw, FLOOR, over);
const DEAD_BUG: Cue[] = [
  // Breathe: easy breath out / breath held, shoulders up to the ears
  dbCue("breathe", true, dbG, breath(dbG.head[0] + 2, dbG.head[1] - 22, -90)),
  dbCue("breathe", false, dbBreF, held(dbBreF.head[0] - 16, dbBreF.head[1] - 24, 0)),
  // Hips still: the low back stays down as the leg reaches long / the low back arches off the floor
  dbCue("hips-still", true, dbG, dash([[dbG.hip[0] - 29, dbG.hip[1] - 22], [dbG.hip[0] - 16, dbG.hip[1] - 22]], true)),
  dbCue("hips-still", false, dbHipsF, arrow([dbHipsF.back[0] - 11, dbHipsF.back[1] - 24], [dbHipsF.back[0] - 11, dbHipsF.back[1] - 44], false)),
];

// ============ H. Core Flexion · Woodchop (cable woodchop) ============
// Front view at the end of a high-to-low chop: the cable runs from a high pulley on the left down to both hands
// at the right hip.
const WK = 0.74, WCX = 104;
const PULLEY: P = [26, 40];
const wood = (o: { lean: number; hands: P; hipX?: number; elbowDir?: [P, P]; head?: number }) => {
  const Fr = (q: P): P => toFrame(WK, WCX)([q[0] + WCX - 84, q[1]]);
  const h = o.hands;
  const pose: JeffFrontPose = { hip: [84 + (o.hipX ?? 0), 72], lean: o.lean, arms: [20, 20], hands: [[h[0] - 2, h[1] - 1], [h[0] + 2, h[1]]], elbowDir: o.elbowDir ?? [[1, 0.3], [1, 0.6]], feet: [72, 142, 96, 142], head: o.head };
  return { draw: front(WK, WCX, pose), hand: Fr(h), hip: Fr([84 + (o.hipX ?? 0), 72]), chest: Fr([84, 40]) };
};
const cable = (h: P) => `<g id="Cable"><rect x="${PULLEY[0] - 12}" y="30" width="7" height="120" rx="2" fill="#5a6e92"/><circle cx="${PULLEY[0]}" cy="${PULLEY[1]}" r="5.5" fill="#8A93A3"/><circle cx="${PULLEY[0]}" cy="${PULLEY[1]}" r="2.2" fill="#6B7482"/><path d="M${PULLEY[0] + 2} ${PULLEY[1] + 4} L${f1(h[0])} ${f1(h[1])}" stroke="#3a3f4a" stroke-width="1.4" stroke-linecap="round"/></g>`;
const wcCue = (cueName: string, good: boolean, w: ReturnType<typeof wood>, over: string) =>
  cue(`woodchop-${cueName}`, good, "front-view", w.draw, FLOOR + cable(w.hand), over);
const wRibsG = wood({ lean: 16, hands: [106, 94] });
const wRibsF = wood({ lean: -4, hands: [106, 94] });
const wHandsF = wood({ lean: 6, hands: [94, 72], elbowDir: [[1, 0.8], [1, 0.8]] });
const WOODCHOP: Cue[] = [
  // Curl Ribs: the ribs curl down toward the hip as the hands chop / the torso stays tall, only the arms move
  wcCue("curl-ribs", true, wRibsG, arc([wRibsG.chest[0] + 4, wRibsG.chest[1] + 10], 34, -40, 20, true)),
  wcCue("curl-ribs", false, wRibsF, dash([[wRibsF.hip[0] + 29, 38], [wRibsF.hip[0] + 29, 100]], false)),
  // Hands Guide: arms long, the hands follow the chest / the elbows bend and the arms pull
  wcCue("hands-guide", true, wRibsG, dash([[wRibsG.hand[0] + 6, wRibsG.hand[1] + 8], [wRibsG.hand[0] + 26, wRibsG.hand[1] + 22]], true)),
  wcCue("hands-guide", false, wHandsF, arrow([wHandsF.hand[0] + 36, wHandsF.hand[1] - 2], [wHandsF.hand[0] + 18, wHandsF.hand[1] - 2], false)),
];

// ============ I. Core Brace · Pallof press (cable Pallof press) ============
// Front view: standing tall, the cable comes in from a pulley on his right (viewer left) at chest height and he
// presses the handle straight out in front of his chest (the arms point at the camera, so they look short).
const PPK = 0.74, PPCX = 108;
const pallof = (o: { lean?: number; hipX?: number; feetTilt?: number; shrug?: number; effort?: number }) => {
  const Fr = (q: P): P => toFrame(PPK, PPCX)([q[0] + PPCX - 84, q[1]]);
  const hip: P = [84 + (o.hipX ?? 0), 72 + (o.feetTilt ?? 0) * 0];
  const pose: JeffFrontPose = { hip, lean: o.lean ?? 0, arms: [20, 20], hands: [[82, 50], [86, 50]], elbowDir: [[-1, 0.4], [1, 0.4]], foreLen: [0.55, 0.55], feet: [72, 142, 96, 142], shrug: o.shrug ?? 0, shadow: null };
  return { draw: <Sc k={PPK} ax={PPCX}><g transform={`translate(${PPCX - 84} 0)`}><F p={pose} effort={o.effort ?? 0} /></g></Sc>, hand: Fr([84, 50]), hip: Fr(hip), mouth: Fr([84, 12]), head: Fr([84, 4]) };
};
const PPY = 50;
const pcable = (h: P) => `<g id="Cable"><rect x="12" y="30" width="7" height="120" rx="2" fill="#5a6e92"/><circle cx="24" cy="${f1(h[1])}" r="5.5" fill="#8A93A3"/><circle cx="24" cy="${f1(h[1])}" r="2.2" fill="#6B7482"/><path d="M28 ${f1(h[1])} L${f1(h[0] - 4)} ${f1(h[1])}" stroke="#3a3f4a" stroke-width="1.4" stroke-linecap="round"/></g>`;
const handle = (h: P) => `<rect id="Handle" x="${f1(h[0] - 7)}" y="${f1(h[1] - 2.5)}" width="14" height="5" rx="2.5" fill="#3a3f4a"/>`;
const ppCue = (cueName: string, good: boolean, q: ReturnType<typeof pallof>, over: string) =>
  cue(`pallof-${cueName}`, good, "front-view", q.draw, FLOOR + pcable(q.hand), handle(q.hand) + over);
const ppG = pallof({});
const ppTilt = pallof({ lean: -10, hipX: 7 });
const ppBreF = pallof({ shrug: 6, effort: 1 });
const ppTurnF = pallof({ lean: -16, hipX: 10 });
const PALLOF: Cue[] = [
  // Ribs down, hips level / the hips tilt, one side drops
  ppCue("hips-level", true, ppG, dash([[ppG.hip[0] - 40, ppG.hip[1] + 4], [ppG.hip[0] - 22, ppG.hip[1] + 4]], true) + dash([[ppG.hip[0] + 22, ppG.hip[1] + 4], [ppG.hip[0] + 40, ppG.hip[1] + 4]], true)),
  ppCue("hips-level", false, ppTilt, dash([[ppTilt.hip[0] - 40, ppTilt.hip[1] - 3], [ppTilt.hip[0] - 22, ppTilt.hip[1] + 1]], false) + dash([[ppTilt.hip[0] + 22, ppTilt.hip[1] + 7], [ppTilt.hip[0] + 40, ppTilt.hip[1] + 11]], false)),
  // Breathe
  ppCue("breathe", true, ppG, breath(ppG.mouth[0] + 21, ppG.mouth[1] + 2, 0)),
  ppCue("breathe", false, ppBreF, held(ppBreF.mouth[0] + 20, ppBreF.mouth[1] - 2, 0)),
  // Hips still: the body stays square while the arms press / the body leans and turns toward the cable
  ppCue("hips-still", true, ppG, dash([[ppG.hip[0] + 30, 40], [ppG.hip[0] + 30, 130]], true)),
  ppCue("hips-still", false, ppTurnF, arc([ppTurnF.hip[0], ppTurnF.hip[1] - 20], 34, -10, 40, false)),
];

export const CUES: Cue[] = [...HANGING, ...LYING, ...KNEELING, ...FACE_DOWN, ...BACK_EXT, ...SIDE_PLANK, ...DEAD_BUG, ...WOODCHOP, ...PALLOF];
