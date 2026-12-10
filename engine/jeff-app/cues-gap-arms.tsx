import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { S, F } from "./lib";
import { Dumbbell, CableHandle, Bench, Mat, Wall, K } from "./props";
import { label, badge, dash, GREEN, RED } from "./cues-own";
import type { Cue } from "./cue-render";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";

// FORM CUE GAPS · Arms and shoulders (2026-12-10, for Fahad's review in Figma). The Isolation family showed a
// biceps curl for every exercise; these pictures show each group's own move. Poses are written in FRAME units
// (200 x 160, floor y 150); side() and front() scale Jeff by k about (100, 150).
type Pt = [number, number];
const C0 = 100;
const rad = (d: number) => (d * Math.PI) / 180;
const Sc: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <g transform={`translate(${(C0 * (1 - k)).toFixed(2)} ${(150 * (1 - k)).toFixed(2)}) scale(${k})`}>{children}</g>
);
const conv = (k: number) => (q: Pt): Pt => [C0 + (q[0] - C0) / k, 150 + (q[1] - 150) / k];
// A foot y of 142 in frame units means "standing on the floor": the ankle goes where the sole (8.2 below the
// ankle in Jeff units) meets the floor line at y 150 exactly, at any scale.
const gnd = (q: Pt, y: number): Pt => (y === 142 ? [q[0], 150 - 8.2] : q);
const back = (k: number) => (q: Pt): Pt => [C0 + (q[0] - C0) * k, 150 + (q[1] - 150) * k];

type SideSpec = Omit<JeffPose, "hip" | "feet" | "hands"> & { hip: Pt; feet?: [number, number, number, number]; hands?: [Pt | null, Pt | null] };
const side = (k: number, s: SideSpec, effort = 0) => {
  const u = conv(k);
  const fl = (v: Pt | null | undefined) => (v ? u(v) : null);
  const p: JeffPose = {
    shadow: null, ...s, hip: u(s.hip),
    feet: s.feet ? ([...gnd(u([s.feet[0], s.feet[1]]), s.feet[1]), ...gnd(u([s.feet[2], s.feet[3]]), s.feet[3])] as any) : undefined,
    hands: s.hands ? [fl(s.hands[0]), fl(s.hands[1])] : undefined,
  };
  return <Sc k={k}><S p={p} effort={effort} /></Sc>;
};
type FrontSpec = Omit<JeffFrontPose, "hip" | "feet" | "hands"> & { hip: Pt; feet?: [number, number, number, number]; hands?: [Pt | null, Pt | null] };
const front = (k: number, s: FrontSpec, effort = 0) => {
  const u = conv(k);
  const fl = (v: Pt | null | undefined) => (v ? u(v) : null);
  const p: JeffFrontPose = {
    shadow: null, ...s, hip: u(s.hip),
    feet: s.feet ? ([...gnd(u([s.feet[0], s.feet[1]]), s.feet[1]), ...gnd(u([s.feet[2], s.feet[3]]), s.feet[3])] as any) : undefined,
    hands: s.hands ? [fl(s.hands[0]), fl(s.hands[1])] : undefined,
  };
  return <Sc k={k}><F p={p} effort={effort} /></Sc>;
};
// side-view joint points in frame units (for the marks): shoulder pivot, elbow, wrist from angles
const sideJoints = (k: number, hip: Pt, torso: number, arm: number, elbow = 0, shrug = 0) => {
  const u = conv(k), b = back(k), H = u(hip), t = rad(torso), d: Pt = [Math.cos(t), Math.sin(t)];
  const SH: Pt = [H[0] + d[0] * (39 + shrug), H[1] + d[1] * (39 + shrug)];
  const ua = (a: number): Pt => [Math.sin(rad(a)), Math.cos(rad(a))];
  const E: Pt = [SH[0] + ua(arm)[0] * 23, SH[1] + ua(arm)[1] * 23];
  const W: Pt = [E[0] + ua(arm + elbow)[0] * 22, E[1] + ua(arm + elbow)[1] * 22];
  const HD: Pt = [H[0] + d[0] * 68, H[1] + d[1] * 68];
  return { sh: b(SH), el: b(E), wr: b(W), head: b(HD), hip: b(H) };
};

// ---- marks (same colours, widths and dashes as the approved cue art) ----
const FLOOR = `<rect x="10" y="150" width="180" height="4" rx="2" fill="#D6D2CB"/>`;
const f1 = (n: number) => n.toFixed(1);
const arrow = (x1: number, y1: number, x2: number, y2: number, good: boolean) => {
  const c = good ? GREEN : RED, a = Math.atan2(y2 - y1, x2 - x1), h = 5.5;
  const p = (t: number) => `${f1(x2 + h * Math.cos(a + t))} ${f1(y2 + h * Math.sin(a + t))}`;
  return `<path d="M${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${p(Math.PI * 0.78)} L${f1(x2)} ${f1(y2)} L${p(-Math.PI * 0.78)}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
};
const zig = (x: number, y: number, rot = 0) =>
  `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})" d="M0 0 L3 -4.5 L6 0 L9 -4.5 L12 0" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
// arc about c, radius r, from angle a0 to a1 (degrees, svg sense); dashed, optional arrow head at the end
const arcPts = (c: Pt, r: number, a0: number, a1: number): Pt[] => {
  const n = 24, out: Pt[] = [];
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); out.push([+(c[0] + r * Math.cos(a)).toFixed(1), +(c[1] + r * Math.sin(a)).toFixed(1)]); }
  return out;
};
const arc = (c: Pt, r: number, a0: number, a1: number, good: boolean, head = false) => {
  const p = arcPts(c, r, a0, a1);
  let s = dash(p, good);
  if (head) { const q = p[p.length - 2], e = p[p.length - 1]; s += arrowHead(q, e, good); }
  return s;
};
const arrowHead = (q: Pt, e: Pt, good: boolean) => {
  const c = good ? GREEN : RED, a = Math.atan2(e[1] - q[1], e[0] - q[0]), h = 5.5;
  const p = (t: number) => `${f1(e[0] + h * Math.cos(a + t))} ${f1(e[1] + h * Math.sin(a + t))}`;
  return `<path d="M${p(Math.PI * 0.78)} L${f1(e[0])} ${f1(e[1])} L${p(-Math.PI * 0.78)}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
};
// a solid curved arrow (rolling shoulders)
const roll = (c: Pt, r: number) => {
  const p = arcPts(c, r, 200, 480);
  const d = `M${p.map((q) => q.join(" ")).join(" L")}`;
  return `<path d="${d}" stroke="${RED}" stroke-width="3" stroke-linecap="round" fill="none"/>` + arrowHead(p[p.length - 2], p[p.length - 1], false);
};
// Layers named like the approved Form Cue art: Floor, Setting (bench, mat, wall, machine), Body (Jeff), Marks, Badge.
const SETTING: Record<string, () => React.ReactNode> = {};
const mk = (group: string, cue: string, good: boolean, view: "side-view" | "front-view", draw: React.ReactNode, over: string, under = ""): Cue => {
  const set = SETTING[group] ? renderToStaticMarkup(<g>{SETTING[group]()}</g>) : "";
  return {
    name: `cue-gap-${group}-${cue}-${good ? "good" : "fault"}`,
    under: `<g id="Floor">${FLOOR}</g><g id="Setting">${under}${set}</g>` + label(view), draw,
    over: `<g id="Marks">${over}</g><g id="Badge">${badge(good)}</g>`,
  };
};

// ---- props ----
const DBF = <Dumbbell across={false} r={8.5} y={11} />; // front view, end-on, beyond the fist
const DBS = <Dumbbell across={false} r={7.5} y={5} />; // side view, end-on
const HANDLE = <CableHandle />;

// =====================================================================================================
// 1. RAISE: front and lateral raises (front view lateral raise; side view front raise for the body cue)
// =====================================================================================================
const RK = 0.9, RHIP: Pt = [100, 80], RFEET: [number, number, number, number] = [89, 142, 111, 142];
const raiseF = (arms: number, o: Partial<FrontSpec> = {}) => front(RK, { hip: RHIP, arms: [arms, arms], feet: RFEET, kneeOut: 0, head: 0, handProps: [DBF, DBF], ...o });
const SHY = 80 - 39 * RK; // shoulder pivot height in the frame
// Shoulder height pair: Jeff a little smaller, so the raised hands stay clear of the badge
const RK2 = 0.8, RHIP2: Pt = [100, 150 - (70 * RK2) / RK], SHY2 = RHIP2[1] - 39 * RK2;
const raiseS = (arms: number, o: Partial<FrontSpec> = {}) => front(RK2, { hip: RHIP2, arms: [arms, arms], feet: [90, 142, 110, 142], kneeOut: 0, head: 0, handProps: [DBF, DBF], ...o });
const raiseSide = (torso: number, hipX: number, arm: number) =>
  side(0.9, { hip: [hipX, 78], torso, arm, armFar: arm - 4, feet: [100, 142, 96, 142], head: 0, handProps: [DBS, null] });
const RAISE: Cue[] = [
  // Only the working joint moves: arms long, elbows soft and fixed. Fault: the elbows bend, a row instead of a raise.
  mk("raise", "elbow-still", true, "front-view", raiseF(86), dash([[52, SHY + 14], [84, SHY + 14]], true) + dash([[116, SHY + 14], [148, SHY + 14]], true)),
  mk("raise", "elbow-still", false, "front-view", raiseF(84, { elbows: [-62, -62] }), zig(54, SHY - 10, 0) + zig(134, SHY - 10, 0)),
  // Still body: side view front raise. Fault: leans back and pushes the hips forward to heave the weight up.
  mk("raise", "still-body", true, "side-view", raiseSide(-90, 100, 90), dash([[78, 12], [78, 84]], true)),
  mk("raise", "still-body", false, "side-view", raiseSide(-112, 107, 104), arrow(72, 82, 89, 82, false)),
  // Lift to shoulder height, no higher (raise-shoulder-height)
  mk("raise", "shoulder-height", true, "front-view", raiseS(88), dash([[8, SHY2], [23, SHY2]], true) + dash([[177, SHY2], [192, SHY2]], true)),
  mk("raise", "shoulder-height", false, "front-view", raiseS(104, { shrug: 3 }), dash([[8, SHY2], [23, SHY2]], false) + dash([[177, SHY2], [192, SHY2]], false) + arrow(15.5, SHY2 - 6, 15.5, SHY2 - 20, false) + arrow(184.5, SHY2 - 6, 184.5, SHY2 - 20, false)),
];

// =====================================================================================================
// 2. UPRIGHT ROW (front view barbell; side view for the body cue)
// =====================================================================================================
const UK = 0.9, UHIP: Pt = [100, 80];
const bar = (a: Pt, b: Pt, ext = 13) => {
  const y = (a[1] + b[1]) / 2 + 1.5;
  const seg = (x0: number, x1: number) => (x1 > x0 ? `<rect x="${f1(x0)}" y="${f1(y - 1.6)}" width="${f1(x1 - x0)}" height="3.2" rx="1.6" fill="#B9C0CB"/>` : "");
  return seg(a[0] - ext, a[0] - 3.6) + seg(a[0] + 3.6, b[0] - 3.6) + seg(b[0] + 3.6, b[0] + ext);
};
const urow = (hw: number, handY: number, o: Partial<FrontSpec> = {}) => {
  const a: Pt = [100 - hw, handY], b: Pt = [100 + hw, handY];
  // the bar is part of Jeff's layer (Body), not a mark
  return { draw: <g>{front(UK, { hip: UHIP, arms: [0, 0], hands: [a, b], elbowDir: [[-1, -0.1], [1, -0.1]], feet: RFEET, kneeOut: 0, head: 0, ...o })}<g dangerouslySetInnerHTML={{ __html: bar(a, b) }} /></g>, bar: "" };
};
const USHY = 80 - 39 * UK;
const BAREND = <g><rect x={-3.4} y={1} width={6.8} height={6.8} rx={3.4} fill="#B9C0CB" /></g>; // bar seen end-on in the fist
const urowSide = (torso: number, hipX: number, hand: Pt) =>
  side(0.9, { hip: [hipX, 78], torso, arm: 0, hands: [hand, [hand[0] - 2, hand[1] + 1]], elbowDir: [[-0.4, -1], [-0.4, -1]], feet: [100, 142, 96, 142], head: 0, handProps: [BAREND, null], propOver: true });
const uG = urow(22, 60), uF = urow(22, 60, { shrug: 6 }), uN = urow(16, 60); // Fahad 2026-12-10: same elbows as good, grip slightly narrower than the shoulders
const UROW: Cue[] = [
  // Only the working joint moves: shoulders stay down while the elbows lift. Fault: the shoulders shrug to the ears.
  mk("upright-row", "elbow-still", true, "front-view", uG.draw, uG.bar + arrow(64, USHY - 28, 64, USHY - 14, true) + arrow(136, USHY - 28, 136, USHY - 14, true)),
  mk("upright-row", "elbow-still", false, "front-view", uF.draw, uF.bar + arrow(64, USHY - 14, 64, USHY - 30, false) + arrow(136, USHY - 14, 136, USHY - 30, false)),
  mk("upright-row", "still-body", true, "side-view", urowSide(-90, 100, [111, 60]), dash([[78, 12], [78, 84]], true)),
  mk("upright-row", "still-body", false, "side-view", urowSide(-112, 107, [113, 58]), arrow(72, 82, 89, 82, false)),
  // Hands wider than your shoulders (upright-row-wide-hands): dashed lines down from the hands, outside the body
  mk("upright-row", "wide-hands", true, "front-view", uG.draw, uG.bar + dash([[78, 70], [78, 100]], true) + dash([[122, 70], [122, 100]], true)),
  mk("upright-row", "wide-hands", false, "front-view", uN.draw, uN.bar + dash([[78, 70], [78, 100]], false) + dash([[122, 70], [122, 100]], false)),
];

// =====================================================================================================
// 3a. TRICEPS PUSHDOWN (side view, cable from a high pulley in front)
// =====================================================================================================
const PK = 0.9, PX = 84;
const STAND = (hipX: number, torso: number) => ({ hip: [hipX, 78] as Pt, torso, feet: [hipX, 142, hipX - 4, 142] as [number, number, number, number], head: 0 });
const PULLEY: Pt = [134, 12];
const pushdownUnder = (hand: Pt) =>
  `<rect x="137" y="0" width="10" height="150" fill="${K.navyS}"/><rect x="132" y="146.6" width="22" height="3.4" rx="1.4" fill="${K.navy}"/><circle cx="${PULLEY[0]}" cy="${PULLEY[1]}" r="5" fill="${K.grey}"/>` +
  `<line x1="${PULLEY[0] - 4}" y1="${PULLEY[1] + 2}" x2="${f1(hand[0] + 1)}" y2="${f1(hand[1] + 3)}" stroke="${K.greyL}" stroke-width="1.2"/>`;
const pushdown = (torso: number, hipX: number, arm: number, elbow: number) => {
  const s = STAND(hipX, torso);
  const j = sideJoints(PK, s.hip, torso, arm, elbow);
  return { draw: side(PK, { ...s, arm, armFar: arm - 3, elbow, handProps: [HANDLE, null] }), j };
};
const pdMid = pushdown(-90, PX, 0, 75), pdFwd = pushdown(-90, PX, 40, 50), pdBot = pushdown(-90, PX, 2, 0), pdHalf = pushdown(-90, PX, 2, 80);
const pdLean = pushdown(-60, PX - 8, 34, 14);
const bk = PX - 22; // a line just behind the back
const PUSHDOWN: Cue[] = [
  // Only the working joint moves: the upper arm stays at the side, only the forearm moves. Fault: elbows drift forward.
  mk("pushdown", "elbow-still", true, "side-view", pdMid.draw, dash([[bk, pdMid.j.sh[1] - 4], [bk, pdMid.j.el[1] + 8]], true), pushdownUnder(pdMid.j.wr)),
  mk("pushdown", "elbow-still", false, "side-view", pdFwd.draw, dash([[bk, pdMid.j.sh[1] - 4], [bk, pdMid.j.el[1] + 8]], false) + arrow(101, pdFwd.j.el[1] + 13, 117, pdFwd.j.el[1] + 13, false), pushdownUnder(pdFwd.j.wr)),
  // Still body: stand tall. Fault: leans over the bar and pushes down with the body.
  mk("pushdown", "still-body", true, "side-view", pdBot.draw, dash([[bk, 24], [bk, 84]], true), pushdownUnder(pdBot.j.wr)),
  mk("pushdown", "still-body", false, "side-view", pdLean.draw, dash([[bk, 24], [bk, 84]], false) + arrow(bk + 6, 22, bk + 22, 34, false), pushdownUnder(pdLean.j.wr)),
  // Full range: arm straight at the bottom, the dashed arc shows the whole path. Fault: half reps.
  mk("pushdown", "full-range", true, "side-view", pdBot.draw, arc(pdBot.j.el, 34, -14, 64, true), pushdownUnder(pdBot.j.wr)),
  mk("pushdown", "full-range", false, "side-view", pdHalf.draw, zig(pdHalf.j.wr[0] - 6, pdHalf.j.wr[1] + 14, 0), pushdownUnder(pdHalf.j.wr)),
];

// =====================================================================================================
// 3b. OVERHEAD TRICEPS EXTENSION: front view (the elbows and the top), side view for the back
// =====================================================================================================
const OSK = 0.82, OHX = 104;
const ohSide = (arm: number, elbow: number, torso = -90, hipX = OHX, round = 0) => {
  const hip: Pt = [hipX, 84];
  const j = sideJoints(OSK, hip, torso, arm, elbow);
  return { draw: side(OSK, { hip, torso, round, arm, armFar: arm - 3, elbow, feet: [OHX, 142, OHX - 4, 142], head: 0, handProps: [DBS, null] }), j };
};
const OB = 100; // Fahad 2026-12-10: open the elbows to an 80 degree angle (the forearm turns 100 degrees off the upper arm line)
const oBent = ohSide(208, OB), oDrop = ohSide(246, OB), oTop = ohSide(202, 0), oHalf = ohSide(208, 85), oArch = ohSide(212, OB, -106, OHX + 6, -6);
// the upper arm's line, carried on above the elbow
const upLine = (o: typeof oBent, good: boolean) => {
  const d: Pt = [oBent.j.el[0] - oBent.j.sh[0], oBent.j.el[1] - oBent.j.sh[1]], L = Math.hypot(d[0], d[1]);
  // the line runs parallel to the upper arm, 9 units behind it, so it clears the head
  const n: Pt = [-Math.abs(d[1] / L), (d[0] / L) * -Math.sign(d[1] / L) * -1];
  const p = (t: number): Pt => [oBent.j.el[0] + (d[0] / L) * t + n[0] * 9, oBent.j.el[1] + (d[1] / L) * t + n[1] * 9];
  void o; return dash([p(6), p(34)], good);
};
const OVERHEAD: Cue[] = [
  // Only the working joint moves: the upper arms point up and stay; only the forearms move. Fault: the elbows drift.
  mk("overhead-extension", "elbow-still", true, "side-view", oBent.draw, upLine(oBent, true)),
  mk("overhead-extension", "elbow-still", false, "side-view", oDrop.draw, upLine(oBent, false) + arrow(oDrop.j.el[0] - 5, oDrop.j.el[1] - 15, oDrop.j.el[0] - 19, oDrop.j.el[1] - 5, false)),
  mk("overhead-extension", "still-body", true, "side-view", oBent.draw, dash([[81, 66], [81, 104]], true)),
  mk("overhead-extension", "still-body", false, "side-view", oArch.draw, arrow(76, 92, 93, 92, false)),
  mk("overhead-extension", "full-range", true, "side-view", oTop.draw, arc(oBent.j.el, 31, 122, 228, true)),
  mk("overhead-extension", "full-range", false, "side-view", oHalf.draw, zig(oHalf.j.wr[0] - 20, oHalf.j.wr[1] - 10, 0)),
];

// =====================================================================================================
// 3c. LYING TRICEPS (skull crusher on a flat bench, head on the left)
// =====================================================================================================
const LK = 0.92, BTOP = 108;
const BENCH = <Bench x0={34} x1={111} top={BTOP} />; // ends under the hips, so the thighs drop clear of it
const lie = (arm: number, elbow: number, hipLift = 0, footX = 140) => {
  const lift = (Math.asin(hipLift / (45 * LK)) * 180) / Math.PI;
  const hip: Pt = [104 - (hipLift ? 3 : 0), BTOP - 12.2 - hipLift]; // the back and the shorts rest on the pad
  const torso = 180 - lift;
  const j = sideJoints(LK, hip, torso, arm, elbow);
  return {
    draw: <g>{side(LK, { hip, torso, arm, armFar: arm + 3, elbow, feet: [footX, 142, footX - 4, 142], kneeDir: [[0, -1], [0, -1]], head: -90, neck: 9 + lift, handProps: [DBS, null] })}</g>,
    j,
  };
};
SETTING["lying-triceps"] = () => BENCH;
const lyBent = lie(180, 75), lyDrift = lie(218, 60), lyTop = lie(180, 0), lyHalf = lie(180, 38), lyBridge = lie(180, 75, 14, 123); // feet nearer the bench so the knees stay bent (Fahad, 2026-12-10)
const LYING: Cue[] = [
  mk("lying-triceps", "elbow-still", true, "side-view", lyBent.draw, dash([[lyBent.j.el[0] + 10, lyBent.j.el[1] - 6], [lyBent.j.el[0] + 10, BTOP - 28]], true)),
  mk("lying-triceps", "elbow-still", false, "side-view", lyDrift.draw, dash([[lyBent.j.el[0] + 10, lyBent.j.el[1] - 6], [lyBent.j.el[0] + 10, BTOP - 28]], false) + arrow(lyDrift.j.el[0] + 6, lyDrift.j.el[1] - 12, lyDrift.j.el[0] - 9, lyDrift.j.el[1] - 12, false)),
  mk("lying-triceps", "still-body", true, "side-view", lyBent.draw, dash([[102, BTOP - 28], [150, BTOP - 28]], true)),
  mk("lying-triceps", "still-body", false, "side-view", lyBridge.draw, arrow(137, BTOP - 16, 137, BTOP - 32, false)),
  mk("lying-triceps", "full-range", true, "side-view", lyTop.draw, arc(lyTop.j.el, 27, 184, 246, true)),
  mk("lying-triceps", "full-range", false, "side-view", lyHalf.draw, zig(lyHalf.j.el[0] + 9, lyHalf.j.el[1] - 1, 0)),
];

// =====================================================================================================
// 3d. KICKBACK (hinged over, flat back; the pelvis cue replaces Still body)
// =====================================================================================================
const KK = 0.9, KT = -26;
const kick = (arm: number, elbow: number) => {
  const hip: Pt = [76, 82];
  const j = sideJoints(KK, hip, KT, arm, elbow);
  return { draw: side(KK, { hip, torso: KT, arm, armFar: 8, elbowFar: 0, elbow, feet: [90, 142, 86, 142], head: 0.87 * (KT + 90), handProps: [DBS, null] }), j };
};
const kMid = kick(-80, 80), kDrop = kick(-25, 25), kTop = kick(-96, 0), kHalf = kick(-80, 40);
const KICKBACK: Cue[] = [
  mk("kickback", "elbow-still", true, "side-view", kMid.draw, dash([[kMid.j.sh[0] - 4, kMid.j.sh[1] - 20], [kMid.j.el[0] - 8, kMid.j.el[1] - 16]], true)),
  mk("kickback", "elbow-still", false, "side-view", kDrop.draw, dash([[kMid.j.sh[0] - 4, kMid.j.sh[1] - 20], [kMid.j.el[0] - 8, kMid.j.el[1] - 16]], false) + arrow(56, 76, 56, 92, false)),
  mk("kickback", "full-range", true, "side-view", kTop.draw, arc(kMid.j.el, 36, 118, 190, true)),
  mk("kickback", "full-range", false, "side-view", kHalf.draw, zig(kHalf.j.el[0] - 8, kHalf.j.el[1] - 16, 0)),
];

// =====================================================================================================
// 4a. PRONE RAISES (face down on a mat, head on the right; a Y raise drawn for the whole group)
// =====================================================================================================
const NK = 0.8, MAT = <Mat x0={14} x1={190} />;
// Face down on the mat (mat top y 146.8). Jeff units are frame units / NK. The shorts (r 12.3 about the hip) and
// the tops of the shoes (6 below the ankle when the toes point back) rest on the mat; the legs are straight.
const PMAT = 146.8, PMATJ = 150 + (PMAT - 150) / NK;
const fr = (yJ: number) => 150 + (yJ - 150) * NK; // Jeff y -> frame y
const PHIP: Pt = [90, fr(PMATJ - 12.4)];
const prone = (o: { torso?: number; arm: number; elbow?: number; head?: number; legs?: number }) => {
  const torso = o.torso ?? -8, hip = PHIP;
  const legL = 71.8 * NK, ay = fr(PMATJ - 6.1) - (o.legs ?? 0);
  const ank: Pt = [hip[0] - Math.sqrt(legL * legL - (ay - hip[1]) ** 2), ay];
  const j = sideJoints(NK, hip, torso, o.arm, o.elbow ?? 0);
  return {
    draw: <g>{side(NK, { hip, torso, arm: o.arm, armFar: o.arm - 4, elbow: o.elbow, feet: [ank[0], ank[1], ank[0], ank[1]], kneeDir: [[0, -1], [0, -1]], footRot: [180, 180], head: o.head ?? 82 })}</g>,
    j,
  };
};
SETTING["prone"] = () => MAT;
const pY = prone({ arm: 126 }), pBent = prone({ arm: 166, elbow: -78 }), pHeave = prone({ torso: -28, arm: 132, legs: 16, head: 50 }), pLow = prone({ arm: 112, torso: -6 }), pHigh = prone({ arm: 156, head: 40, torso: -18 });
const PRONE: Cue[] = [
  mk("prone", "elbow-still", true, "side-view", pY.draw, dash([[pY.j.sh[0] + 6, pY.j.sh[1] - 26], [pY.j.wr[0] - 2, pY.j.wr[1] - 16]], true)),
  mk("prone", "elbow-still", false, "side-view", pBent.draw, zig(pBent.j.el[0] - 4, pBent.j.el[1] - 8, 0)),
  mk("prone", "still-body", true, "side-view", pY.draw, dash([[20, 128], [80, 118.5]], true)),
  mk("prone", "still-body", false, "side-view", pHeave.draw, arrow(26, 113, 26, 97, false) + arrow(pHeave.j.sh[0] - 14, pHeave.j.sh[1] - 18, pHeave.j.sh[0] - 14, pHeave.j.sh[1] - 34, false)),
  mk("prone", "full-range", true, "side-view", pY.draw, arc(pY.j.sh, 46, -6, -40, true)),
  mk("prone", "full-range", false, "side-view", pLow.draw, zig(pLow.j.wr[0] - 2, pLow.j.wr[1] - 14, 0)),
  // raise-shoulder-height, for the Y and I raises: arms lift a little, in line with the head, no higher
  mk("prone", "shoulder-height", true, "side-view", pY.draw, dash([[pY.j.wr[0] + 13, pY.j.wr[1] - 1], [192, pY.j.wr[1] - 1]], true)),
  mk("prone", "shoulder-height", false, "side-view", pHigh.draw, dash([[pY.j.wr[0] + 13, pY.j.wr[1] - 1], [192, pY.j.wr[1] - 1]], false) + arrow(pHigh.j.wr[0] + 17, pY.j.wr[1] - 6, pHigh.j.wr[0] + 12, pY.j.wr[1] - 22, false)),
];

// =====================================================================================================
// 4b. WALL ANGEL / WALL SLIDE (front view with the wall behind; side view for the back on the wall)
// =====================================================================================================
const WK = 0.76, WHIP: Pt = [100, 88], WSHY = 88 - 39 * WK;
const WALLF = `<rect x="0" y="0" width="200" height="150" fill="#F1EFEA"/>`;
const wallF = (arms: number, elbows: number, shrug = 0) => front(WK, { hip: WHIP, arms: [arms, arms], elbows: [elbows, elbows], feet: [91, 142, 109, 142], kneeOut: 0, head: 0, shrug });
const WALLS = `<rect x="0" y="0" width="70" height="150" fill="${K.wall}"/><rect x="67" y="0" width="3" height="150" fill="${K.wallS}"/>`;
const wallSide = (round: number, torso: number, hipX: number) =>
  side(0.78, { hip: [hipX, 86.5], torso, round, arm: 186, armFar: 184, feet: [hipX + 6, 142, hipX + 2, 142], head: 0 });
const WALL: Cue[] = [
  mk("wall", "elbow-still", true, "front-view", wallF(90, 88), arrow(62, WSHY - 26, 62, WSHY - 12, true) + arrow(138, WSHY - 26, 138, WSHY - 12, true), WALLF),
  mk("wall", "elbow-still", false, "front-view", wallF(90, 88, 6), arrow(62, WSHY - 12, 62, WSHY - 28, false) + arrow(138, WSHY - 12, 138, WSHY - 28, false), WALLF),
  mk("wall", "still-body", true, "side-view", wallSide(0, -90, 83), dash([[62, 34], [62, 140]], true), WALLS),
  mk("wall", "still-body", false, "side-view", wallSide(-6, -82, 84), dash([[62, 34], [62, 140]], false) + arrow(106, 88, 121, 88, false), WALLS),
  mk("wall", "full-range", true, "front-view", wallF(168, 0), arc([100, WSHY], 42, 180, 230, true) + arc([100, WSHY], 42, 0, -50, true), WALLF),
  mk("wall", "full-range", false, "front-view", wallF(96, 76), zig(44, WSHY - 12, 0) + zig(144, WSHY - 12, 0), WALLF),
];

// =====================================================================================================
// 4c. REAR FLY (reverse fly and reverse pec deck): front view, arms open wide from in front; side view seated
// =====================================================================================================
const HJ = (x: number, y: number) => `<rect x="${f1(x - 1.8)}" y="${f1(y - 10)}" width="3.6" height="22" rx="1.8" fill="${K.handle}"/>`;
const flyF = (arms: number, elbows: number, fore?: number) => {
  const d = front(RK, { hip: RHIP, arms: [arms, arms], elbows: [elbows, elbows], foreLen: fore ? [fore, fore] : undefined, feet: RFEET, kneeOut: 0, head: 0 });
  // wrist points, for the machine handles behind the fists
  const L = (23 + 22 * (fore ?? 1)) * RK, a = rad(arms);
  const w = (s: number): Pt => [100 + s * (12 * RK + Math.sin(a) * L), SHY - Math.cos(a) * L];
  return { draw: d, handles: elbows ? "" : HJ(w(-1)[0] - 2, w(-1)[1]) + HJ(w(1)[0] + 2, w(1)[1]) };
};
// flattened arcs at shoulder height: the hands travel from in front of the chest out to the sides
const sweep = (s: number, good: boolean) => {
  const pts: Pt[] = [];
  for (let i = 0; i <= 20; i++) { const t = rad(90 - 80 * (i / 20)); pts.push([+(100 + s * 48 * Math.cos(t)).toFixed(1), +(SHY + 22 + 10 * Math.sin(t)).toFixed(1)]); }
  const out = pts.filter((q) => Math.abs(q[0] - 100) > 27); // starts outside the body
  return dash(out, good) + arrowHead(pts[pts.length - 2], pts[pts.length - 1], good);
};
const flyHandles = (arms: number, fore: number) => {
  const L = (23 + 22 * fore) * RK, a = rad(arms);
  const w = (s: number): Pt => [100 + s * (12 * RK + Math.sin(a) * L), SHY - Math.cos(a) * L];
  return HJ(w(-1)[0] - 2, w(-1)[1]) + HJ(w(1)[0] + 2, w(1)[1]);
};
const SEAT = 116;
const pecUnder = `<rect x="58" y="${SEAT}" width="34" height="6" rx="2.5" fill="${K.pad}"/><rect x="72" y="${SEAT + 6}" width="7" height="${150 - SEAT - 6}" fill="${K.navyS}"/><rect x="60" y="147" width="30" height="3.4" rx="1.4" fill="${K.navy}"/>` +
  `<rect x="137" y="30" width="7" height="120" fill="${K.navyS}"/><rect x="130" y="147" width="21" height="3.4" rx="1.4" fill="${K.navy}"/>`;
const PECPAD = `<rect x="112" y="54" width="9" height="40" rx="4" fill="${K.pad}"/>`;
const pecSide = (torso: number, hipX: number) =>
  side(0.9, { hip: [hipX, SEAT - 11.6], torso, arm: 90, hands: [[128, 52], [126, 53]], elbowDir: [[0, 1], [0, 1]], feet: [112, 142, 108, 142], kneeDir: [[1, 0], [1, 0]], head: 0, handProps: [HANDLE, null] });
const fG = flyF(86, 0), fB = flyF(80, -72), fH = flyF(88, 0, 0.25);
const REARFLY: Cue[] = [
  mk("rear-fly", "elbow-still", true, "front-view", fG.draw, dash([[52, SHY + 14], [84, SHY + 14]], true) + dash([[116, SHY + 14], [148, SHY + 14]], true), fG.handles),
  mk("rear-fly", "elbow-still", false, "front-view", fB.draw, zig(58, SHY - 8, 0) + zig(130, SHY - 8, 0)),
  mk("rear-fly", "still-body", true, "side-view", pecSide(-90, 84), dash([[62, 28], [62, 100]], true), pecUnder),
  mk("rear-fly", "still-body", false, "side-view", pecSide(-114, 86), arrow(58, 100, 42, 92, false), pecUnder),
  mk("rear-fly", "full-range", true, "front-view", fG.draw, sweep(-1, true) + sweep(1, true), fG.handles),
  mk("rear-fly", "full-range", false, "front-view", fH.draw, zig(52, SHY - 10, 0) + zig(136, SHY - 10, 0), flyHandles(88, 0.25)),
];
void PECPAD;

// =====================================================================================================
// 5. SHRUG (front view, dumbbells at the sides)
// =====================================================================================================
const shrugF = (shrug: number, elbows = 0) => front(RK, { hip: RHIP, arms: [7, 7], elbows: [elbows, elbows], feet: RFEET, kneeOut: 0, head: 0, shrug, handProps: [DBF, DBF] });
const updown = (x: number, y0: number, y1: number, good: boolean) => dash([[x, y0], [x, y1]], good) + arrowHead([x, y1 + 4], [x, y1], good) + arrowHead([x, y0 - 4], [x, y0], good);
const SHRUG: Cue[] = [
  mk("shrug", "elbow-still", true, "front-view", shrugF(6), dash([[70, 62], [70, 118]], true) + dash([[130, 62], [130, 118]], true)),
  mk("shrug", "elbow-still", false, "front-view", shrugF(6, 42), zig(62, 62, 0) + zig(126, 62, 0)),
  // Straight up and down, no rolling (shrug-straight)
  mk("shrug", "straight", true, "front-view", shrugF(6), updown(70, SHY + 4, SHY - 24, true) + updown(130, SHY + 4, SHY - 24, true)),
  mk("shrug", "straight", false, "front-view", shrugF(6), roll([70, SHY - 12], 9) + roll([130, SHY - 12], 9)),
  mk("shrug", "full-range", true, "front-view", shrugF(6), dash([[66, SHY + 10], [66, SHY - 14]], true) + arrowHead([66, SHY - 8], [66, SHY - 14], true) + dash([[134, SHY + 10], [134, SHY - 14]], true) + arrowHead([134, SHY - 8], [134, SHY - 14], true)),
  mk("shrug", "full-range", false, "front-view", shrugF(1.5), zig(60, SHY - 6, 0) + zig(128, SHY - 6, 0)),
];

export const GROUPS: Record<string, Cue[]> = { RAISE, UROW, PUSHDOWN, OVERHEAD, LYING, KICKBACK, PRONE, WALL, REARFLY, SHRUG };
export const CUES: Cue[] = Object.values(GROUPS).flat();
