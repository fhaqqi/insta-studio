import React from "react";
import { blink } from "../kit/helpers";

// JEFF, the Kettlebud beginner. Canonical build, approved by Fahad 2026-11-23 ("new Jeff").
// Read JEFF.md in this folder before using or changing him. Do not redraw him per reel: import this file.
// Figure units: floor at y = 150, near ankle at (86, 142), far ankle at (81, 142); he faces +x (right).
// Place him with: <g transform={`translate(${x - 86 * s} ${floorY - 150 * s}) scale(${s})`}><Jeff ... /></g>

export type JeffPose = {
  hip: [number, number]; // hip joint in figure units
  torso: number; // degrees, -90 = upright, -28 = form-cue hinge
  arm: number; // degrees from straight down, + = forward
  lift?: number; // whole figure up (jumps), figure units
  bellR?: number; // kettlebell ball radius (form cue = 10), 0 = no bell
  armsUp?: boolean; // both arms overhead (flex)
  feet?: [number, number, number, number]; // ankle override: near x, near y, far x, far y (walk, sit). Default (86,142) (81,142)
  // ---- optional extras (2026-12-09, app export). Leave them out and he looks exactly as before. ----
  armFar?: number; // far arm angle, degrees from straight down. Default arm - 6
  elbow?: number; // near forearm bend from the upper arm, degrees (+ = forearm swings further forward/up). Default 0
  elbowFar?: number; // far forearm bend. Default = elbow
  hands?: [P | null, P | null]; // wrist targets (near, far) in figure units: arm IK from the shoulder (plank, push-ups, bars)
  elbowDir?: [P, P]; // which way each IK elbow points (near, far). Default [-1, 0.4] (back and down)
  kneeDir?: [P, P]; // which way each knee bends (near, far). Default [1, 0] (forward). [0, -1] = knees up when lying
  footRot?: [number, number]; // sneaker turn in degrees (near, far): -90 = toes up, 90 = toes down
  head?: number; // head turn override in degrees. Default 0.75 x (torso + 90)
  shadow?: [number, number] | null; // floor shadow centre x and half width. Default (88, 30). null = none
  propOver?: boolean; // draw the near hand prop over the hand (hand hidden behind it). Default false
  handProps?: [React.ReactNode, React.ReactNode]; // drawn at each wrist (near, far), local +y along the forearm (like FormBell)
  round?: number; // back curve, figure units at mid-spine: + = rounded back (bulges toward the back), - = arched. Default 0
  shrug?: number; // shoulders lifted toward the ears, figure units (about 0..6). Default 0
  torsoLen?: number; // hip-to-shoulder length, figure units. Default 45 (longer only where one picture needs it)
  neck?: number; // neck bend from the spine line, degrees (same turn sense as torso): lets the head lie flat while the torso slopes (bridge). Default 0
};


// Form-cue kettlebell: yellow ball with a darker half and a ring handle, hung along the arm.
export const FormBell: React.FC<{ r: number }> = ({ r }) => (
  <g>
    <circle cx={0} cy={0.3 * r} r={0.6 * r} fill="none" stroke="#d8ae2e" strokeWidth={0.32 * r} />
    <circle cx={0} cy={1.2 * r} r={r} fill="#ffcc2f" />
    <path d={`M 0,${0.2 * r} A ${r},${r} 0 0 1 0,${2.2 * r} Z`} fill="#d8ae2e" />
  </g>
);

type P = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const L_THIGH = 38, L_SHIN = 34, L_TORSO = 45, L_ARM_U = 23, L_ARM_F = 22;
const ANKLE: P = [86, 142], ANKLE_FAR: P = [81, 142];

const C = {
  skin: "#f4c9a4", skinS: "#e2ad85", skinFar: "#dcab84", skinFarS: "#c8946c",
  tee: "#2f9fd6", teeS: "#2582b4", teeFar: "#2582b4", shorts: "#33435f", shortsS: "#28354c",
  hair: "#4a3a33", hairHi: "#5e4b42", ink: "#24201e", blush: "#f29a9a",
  shoe: "#ffffff", shoeS: "#d9dee6", stripe: "#159447", sole: "#3a3f4a",
};

const perp = (d: P): P => { const L = Math.hypot(d[0], d[1]) || 0.001; return [-d[1] / L, d[0] / L]; };
const lerpP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pt = (q: P) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`;

// One smooth outline through 2 or 3 joints (hip-knee-ankle, shoulder-elbow-wrist): tapered sides,
// a rounded bend at the middle joint and half-round end caps. No separate joint circles.
const limbPath = (pts: P[], r: number[]) => {
  const n: P[] = pts.map((q, k) => {
    if (k === 0) return perp([pts[1][0] - q[0], pts[1][1] - q[1]]);
    if (k === pts.length - 1) return perp([q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]]);
    const a = perp([q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]]), b = perp([pts[k + 1][0] - q[0], pts[k + 1][1] - q[1]]);
    return perp([-(a[1] + b[1]), a[0] + b[0]]).map((v) => -v) as P;
  });
  const Ls = pts.map((q, k) => add(q, n[k], r[k])), Rs = pts.map((q, k) => add(q, n[k], -r[k]));
  const side = (S: P[]) => S.length === 2 ? `L ${pt(S[1])}` : `L ${pt(lerpP(S[0], S[1], 0.75))} Q ${pt(S[1])} ${pt(lerpP(S[1], S[2], 0.25))} L ${pt(S[2])}`;
  const last = pts.length - 1;
  return `M ${pt(Ls[0])} ${side(Ls)} A ${r[last]} ${r[last]} 0 0 0 ${pt(Rs[last])} ${side([...Rs].reverse())} A ${r[0]} ${r[0]} 0 0 0 ${pt(Ls[0])} Z`;
};
const Limb: React.FC<{ pts: P[]; r: number[]; c: string }> = ({ pts, r, c }) => <path d={limbPath(pts, r)} fill={c} />;
// A straight-ended piece from a to b (half widths r0, r1): shorts legs with a square hem.
const slab = (a: P, b: P, r0: number, r1: number, roundTop = false) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001, d: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: P = [-d[1], d[0]];
  return `M ${pt(add(a, n, r0))} L ${pt(add(b, n, r1))} L ${pt(add(b, n, -r1))} L ${pt(add(a, n, -r0))}${roundTop ? ` A ${r0} ${r0} 0 0 0 ${pt(add(a, n, r0))}` : ""} Z`;
};

// Two-bone IK: the middle joint (knee, elbow) between root a and end b, bent toward `pref`.
// Out of reach: the limb points at b at full length.
const ik2 = (a: P, b: P, l1: number, l2: number, pref: P): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.max(Math.abs(l1 - l2) + 0.05, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.05));
  const base = Math.atan2(dy, dx);
  const al = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const k1: P = [a[0] + l1 * Math.cos(base - al), a[1] + l1 * Math.sin(base - al)];
  const k2: P = [a[0] + l1 * Math.cos(base + al), a[1] + l1 * Math.sin(base + al)];
  return k1[0] * pref[0] + k1[1] * pref[1] > k2[0] * pref[0] + k2[1] * pref[1] ? k1 : k2;
};
const knee = (h: P, a: P, pref: P = [1, 0]): P => ik2(h, a, L_THIGH, L_SHIN, pref);
const unit = (d: P): P => { const L = Math.hypot(d[0], d[1]) || 0.001; return [d[0] / L, d[1] / L]; };
const angDown = (d: P) => (Math.atan2(d[0], d[1]) * 180) / Math.PI; // degrees from straight down, + = toward +x
// Shoulder, elbow, wrist: from an angle and a forearm bend, or by IK to a wrist target.
const armChain = (o: P, phi: number, bend: number, target: P | null | undefined, pref: P): P[] => {
  const ua = (a: number): P => [Math.sin(rad(a)), Math.cos(rad(a))];
  if (target) {
    const e = ik2(o, target, L_ARM_U, L_ARM_F, pref);
    return [o, e, add(e, unit([target[0] - e[0], target[1] - e[1]]), L_ARM_F)];
  }
  const e = add(o, ua(phi), L_ARM_U);
  return [o, e, bend ? add(e, ua(phi + bend), L_ARM_F) : add(o, ua(phi), L_ARM_U + L_ARM_F)];
};

const Sneaker: React.FC<{ x: number; y?: number; near: boolean; rot?: number }> = ({ x, y = 142, near, rot = 0 }) => (
  <g transform={`translate(${x} ${y})${rot ? ` rotate(${rot})` : ""}`}>
    <path d="M -7,-3 C -7,-6 -2,-7 2,-6 C 8,-5 15,-1 17,3 C 18,5 17,7 15,7 L -7,7 C -9,7 -9,5 -9,3 Z" fill={near ? C.shoe : C.shoeS} />
    <path d="M -9,6 L 17,6 C 17.5,7.5 16.5,8.2 15,8.2 L -7,8.2 C -8.5,8.2 -9.3,7.5 -9,6 Z" fill={C.sole} />
    {near && <path d="M -3,2 C 2,0 7,1 11,4" fill="none" stroke={C.stripe} strokeWidth={2} strokeLinecap="round" />}
  </g>
);

// Head drawn facing +x, centred on (0,0), radius 15. effort 0 = relaxed smile, 1 = working hard.
const Head: React.FC<{ effort: number; eyes: number }> = ({ effort, eyes }) => (
  <g>
    <circle r={15} fill={C.skin} />
    <path d="M -15.5,3 C -17,-10 -8,-17.5 2,-17 C 10,-16.5 15.5,-11.5 16,-5 C 12,-8.2 6,-9.2 1.5,-8.6 C -3.5,-8 -7.5,-5.5 -9.5,-2.5 C -10.6,-0.6 -11.4,2 -12.8,4.6 Z" fill={C.hair} />
    <ellipse cx={-3.5} cy={1.5} rx={3.4} ry={4.4} fill={C.skin} />
    <path d="M -4.5,-0.5 C -2.5,0 -2.5,3 -4.5,3.5" fill="none" stroke={C.skinS} strokeWidth={1.1} strokeLinecap="round" />
    <path d={`M 5.5,${-5.5 + effort * 1.2} L 11.5,${-6.2 + effort * 2.2}`} stroke={C.hair} strokeWidth={1.8} strokeLinecap="round" />
    <g transform={`translate(9 -0.5) scale(1 ${Math.max(0.12, eyes * (1 - effort * 0.45))})`}>
      <ellipse rx={2.1} ry={2.8} fill={C.ink} />
      <circle cx={0.8} cy={-1} r={0.75} fill="#fff" />
    </g>
    <ellipse cx={14.6} cy={2.8} rx={2.3} ry={2.6} fill={C.skin} />
    <ellipse cx={8} cy={5.2} rx={2.8} ry={1.6} fill={C.blush} opacity={0.55} />
    {effort < 0.5 ? (
      <path d="M 9,8.6 Q 11.8,10.8 14,8.4" fill="none" stroke={C.ink} strokeWidth={1.3} strokeLinecap="round" />
    ) : (
      <path d="M 9.5,9 L 13.5,8.6" stroke={C.ink} strokeWidth={1.4} strokeLinecap="round" />
    )}
  </g>
);

// Shorts: a round pelvis piece (fills the hip joint in every pose, sits under the tee) plus the leg,
// from the hip to a straight hem halfway along the thigh (square hem, Fahad 2026-12-09).
const shortsLeg = (H: P, K: P, r: number) => slab(H, lerpP(H, K, 0.5), r - 0.5, 10.2, true);
const Shorts: React.FC<{ H: P; K: P; dir: P; r: number; c: string; leg?: boolean }> = ({ H, K, dir, r, c, leg = true }) => {
  const P0 = add(H, dir, 1.5);
  return (
    <g fill={c}>
      <circle cx={P0[0]} cy={P0[1]} r={r} />
      {leg && <path d={shortsLeg(H, K, r)} />}
    </g>
  );
};

export const JeffV2: React.FC<{ p: JeffPose; f: number; effort?: number; hingeOn?: number; hinge?: React.ReactNode; backGlow?: number; glowCol?: string; eyes?: number }> = ({ p, f, effort = 0, hingeOn = 0, hinge, backGlow = 0, glowCol = "#159447", eyes: eyesOverride }) => {
  const H = p.hip;
  const t = rad(p.torso);
  const dir: P = [Math.cos(t), Math.sin(t)];
  const nrm: P = [dir[1], -dir[0]]; // toward Jeff's back
  const S: P = add(H, dir, p.torsoLen ?? L_TORSO); // shoulder joint, straight above the hip joint along the spine
  const shr = p.shrug ?? 0, rnd = p.round ?? 0;
  const nk = rad(p.neck ?? 0);
  const ndir: P = [Math.cos(t + nk), Math.sin(t + nk)], nnrm: P = [ndir[1], -ndir[0]]; // neck line (= spine unless neck bends)
  const neckTop: P = add(S, ndir, 15 - shr * 0.6);
  const headC: P = add(add(neckTop, ndir, 8), nnrm, 1);
  const headRot = p.head ?? 0.75 * (p.torso + 90) + (p.neck ?? 0);
  const HF: P = H;
  const AN: P = p.feet ? [p.feet[0], p.feet[1]] : ANKLE, AF: P = p.feet ? [p.feet[2], p.feet[3]] : ANKLE_FAR;
  const K = knee(H, AN, p.kneeDir?.[0]), KF = knee(HF, AF, p.kneeDir?.[1]);
  const SH: P = add(S, dir, -6 + shr); // shoulder pivot sits below the collar so the neck shows
  const eD = p.elbowDir ?? [[-1, 0.4], [-1, 0.4]];
  const aN = armChain(SH, p.arm, p.elbow ?? 0, p.hands?.[0], eD[0]);
  const aF = armChain(add(SH, nrm, 3), p.armFar ?? p.arm - 6, p.elbowFar ?? p.elbow ?? 0, p.hands?.[1], eD[1]);
  const dN = unit([aN[1][0] - aN[0][0], aN[1][1] - aN[0][1]]); // upper arm (sleeve)
  const fN = unit([aN[2][0] - aN[1][0], aN[2][1] - aN[1][1]]), fF = unit([aF[2][0] - aF[1][0], aF[2][1] - aF[1][1]]); // forearms
  const lift = p.lift ?? 0;
  const sh = p.shadow === undefined ? [88, 30 - lift * 0.2] : p.shadow;
  const hipW = 12, chestW = 13.2;
  const tee = (() => {
    const bot = add(H, dir, -1.5);
    const Bb = add(add(bot, nrm, hipW + 0.6), dir, 3), Bf = add(add(bot, nrm, -hipW + 0.4), dir, 3);
    const cBb = add(bot, nrm, hipW + 0.6), cBf = add(bot, nrm, -hipW + 0.4);
    const Tb = add(add(S, dir, -5), nrm, chestW), Tf = add(add(S, dir, -5), nrm, -chestW + 1.5);
    const collarB = add(add(S, dir, 2 + shr * 0.4), nrm, 4), collarF = add(add(S, dir, 2 + shr * 0.4), nrm, -4);
    const shB = add(add(S, dir, 1 + shr * 0.8), nrm, chestW - 1.5), shF = add(add(S, dir, 1 + shr * 0.8), nrm, -chestW + 3);
    // round: both long edges bow toward the back (+) or the belly (-); a quadratic's control at twice the offset.
    const bow = (a: P, b: P) => (rnd ? `Q ${pt(add(lerpP(a, b, 0.5), nrm, 2 * rnd))} ${pt(b)}` : `L ${pt(b)}`);
    const mid = add(bot, dir, -0.8);
    // Squat, hinge, sitting: the near thigh comes up in front of the belly. The tee then ends where the
    // thigh's top edge meets the tee's front edge and runs straight back to the seat, so the shorts show
    // below it (Fahad, 2026-12-09).
    const td = unit([K[0] - H[0], K[1] - H[1]]);
    let tn: P = [-td[1], td[0]];
    if (tn[0] * dir[0] + tn[1] * dir[1] < 0) tn = [-tn[0], -tn[1]];
    const Q0 = add(H, tn, 9.6), fe = unit([Tf[0] - Bf[0], Tf[1] - Bf[1]]);
    const det = fe[0] * -td[1] + td[0] * fe[1];
    if (Math.abs(det) > 0.05) {
      const rx = Q0[0] - Bf[0], ry = Q0[1] - Bf[1];
      const tt = (rx * -td[1] + td[0] * ry) / det; // distance up the front edge from Bf
      if (tt > -2 && tt < 24) {
        const X = add(Bf, fe, Math.max(tt, 0));
        return `M ${pt(Bb)} ${bow(Bb, Tb)} Q ${pt(shB)} ${pt(collarB)} Q ${pt(add(S, dir, 0.5 + shr * 0.4))} ${pt(collarF)} Q ${pt(shF)} ${pt(Tf)} ${bow(Tf, X)} L ${pt(lerpP(cBb, mid, 0.5))} Q ${pt(cBb)} ${pt(Bb)} Z`;
      }
    }
    return `M ${pt(Bb)} ${bow(Bb, Tb)} Q ${pt(shB)} ${pt(collarB)} Q ${pt(add(S, dir, 0.5 + shr * 0.4))} ${pt(collarF)} Q ${pt(shF)} ${pt(Tf)} ${bow(Tf, Bf)} Q ${pt(cBf)} ${pt(lerpP(cBf, mid, 0.5))} Q ${pt(mid)} ${pt(lerpP(mid, cBb, 0.5))} Q ${pt(cBb)} ${pt(Bb)} Z`;
  })();
  const bellR = p.bellR ?? 10;
  const eyes = eyesOverride ?? blink(f, 19); // eyes: 0 = closed (asleep), 1 = open; default blinks
  const handAt = (pts: P[], d: P, c: string) => (
    <ellipse cx={pts[2][0] + d[0] * 2} cy={pts[2][1] + d[1] * 2} rx={4.3} ry={5.2} fill={c} transform={`rotate(${-Math.atan2(d[0], d[1]) * 180 / Math.PI} ${pts[2][0] + d[0] * 2} ${pts[2][1] + d[1] * 2})`} />
  );
  return (
    <g transform={`translate(0 ${-lift})`}>
      {sh && <ellipse cx={sh[0]} cy={150.5 + lift} rx={sh[1]} ry={3.6} fill="#000" opacity={0.22} />}
      {/* far side */}
      <Limb pts={[HF, KF, AF]} r={[8.2, 6, 4.4]} c={C.skinFar} />
      <Sneaker x={AF[0]} y={AF[1]} near={false} rot={p.footRot?.[1]} />
      <Shorts H={HF} K={KF} dir={dir} r={11.5} c={C.shortsS} />
      <Limb pts={aF} r={[5, 4.2, 3.5]} c={C.skinFar} />
      {p.handProps?.[1] && <g transform={`translate(${aF[2][0]} ${aF[2][1]}) rotate(${-angDown(fF)})`}>{p.handProps[1]}</g>}
      {handAt(aF, fF, C.skinFar)}
      {/* near leg */}
      <Limb pts={[H, K, AN]} r={[8.8, 6.3, 4.6]} c={C.skin} />
      <Sneaker x={AN[0]} y={AN[1]} near rot={p.footRot?.[0]} />
      <Shorts H={H} K={K} dir={dir} r={12.3} c={C.shorts} />
      {/* neck, tee, head */}
      <Limb pts={[add(S, dir, -2), neckTop]} r={[4.2, 3.8]} c={C.skinS} />
      {backGlow > 0 && <line x1={add(H, nrm, 15)[0]} y1={add(H, nrm, 15)[1]} x2={add(add(S, dir, -4), nrm, 16)[0]} y2={add(add(S, dir, -4), nrm, 16)[1]} stroke={glowCol} strokeWidth={6} strokeLinecap="round" opacity={backGlow} />}
      <path d={tee} fill={C.tee} />
      <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${headRot})`}>
        <Head effort={effort} eyes={eyes} />
      </g>
      {hingeOn > 0 && hinge}
      {/* near arm, sleeve, bell, hand */}
      <Limb pts={aN} r={[5.4, 4.6, 3.8]} c={C.skin} />
      <Limb pts={[add(SH, dN, -0.5), add(SH, dN, 9)]} r={[7.2, 6.6]} c={C.tee} />
      {bellR > 0 && (
        <g transform={`translate(${aN[2][0]} ${aN[2][1]}) rotate(${-angDown(fN)})`}><FormBell r={bellR} /></g>
      )}
      {p.handProps?.[0] && !p.propOver && <g transform={`translate(${aN[2][0]} ${aN[2][1]}) rotate(${-angDown(fN)})`}>{p.handProps[0]}</g>}
      {handAt(aN, fN, C.skin)}
      {p.handProps?.[0] && p.propOver && <g transform={`translate(${aN[2][0]} ${aN[2][1]}) rotate(${-angDown(fN)})`}>{p.handProps[0]}</g>}
    </g>
  );
};


// ---------- JeffFront: Jeff seen from the front (2026-12-09) ----------
// The same build as the side view: palette C, the same limb widths, one limbPath per limb, flat shapes, no outlines.
// Figure units: floor at y = 150, body centre x = 84. "a" is the limb on the viewer's left (Jeff's right),
// "b" the limb on the viewer's right. Arm angles are degrees from straight down, + = out to the side, 180 = overhead.
export type JeffFrontPose = {
  hip: [number, number]; // pelvis centre. Standing (84, 72)
  lean?: number; // side bend of the spine, degrees (+ = toward the viewer's right). Default 0
  arms: [number, number]; // upper arm angles (a, b)
  elbows?: [number, number]; // forearm bend from the upper arm (a, b), + = further out/up. Default 0
  hands?: [P | null, P | null]; // wrist targets (a, b): arm IK from the shoulder
  elbowDir?: [P, P]; // which way each IK elbow points. Default out and down
  feet?: [number, number, number, number]; // ankles: a x, a y, b x, b y. Default (75, 142) (93, 142)
  kneeOut?: number; // how far the knees bow out when the legs bend (front view of a forward knee). Default 0.35
  lift?: number; // whole figure up (jumps)
  head?: number; // head tilt, degrees. Default lean x 0.5
  shadow?: [number, number] | null; // floor shadow centre x and half width. Default (84, 30)
  handProps?: [React.ReactNode, React.ReactNode]; // at each wrist (a, b), local +y along the forearm
  footUp?: [number, number]; // raise one shoe's toe to the viewer (march): 0..1. Default 0
  shrug?: number; // shoulders lifted toward the ears, figure units (about 0..6). Default 0
  foreLen?: [number, number]; // forearm length factor (a, b): < 1 = forearm toward the camera (top views). Default 1
};

const FrontHead: React.FC<{ effort: number; eyes: number }> = ({ effort, eyes }) => {
  const sq = Math.max(0.12, eyes * (1 - effort * 0.45));
  return (
    <g>
      <ellipse cx={-14.4} cy={2.4} rx={2.6} ry={3.4} fill={C.skin} />
      <ellipse cx={14.4} cy={2.4} rx={2.6} ry={3.4} fill={C.skin} />
      <path d="M -14.6,2.8 C -13.8,1.6 -13.8,3.8 -14.4,4.6" fill="none" stroke={C.skinS} strokeWidth={0.9} strokeLinecap="round" />
      <path d="M 14.6,2.8 C 13.8,1.6 13.8,3.8 14.4,4.6" fill="none" stroke={C.skinS} strokeWidth={0.9} strokeLinecap="round" />
      <circle r={15} fill={C.skin} />
      <path d="M -15.4,3.2 C -17,-10.5 -8.5,-17.6 0.5,-17.4 C 9.5,-17.2 17,-11 15.4,3.2 C 14.6,-1.4 13.4,-4.6 11.2,-6.6 C 6.5,-8.6 0,-8.8 -5.5,-7.6 C -10,-6.4 -13.4,-2.6 -15.4,3.2 Z" fill={C.hair} />
      <path d={`M -7.6,${-5 + effort * 1.4} L -3.4,${-5.4 + effort * 0.6}`} stroke={C.hair} strokeWidth={1.8} strokeLinecap="round" />
      <path d={`M 7.6,${-5 + effort * 1.4} L 3.4,${-5.4 + effort * 0.6}`} stroke={C.hair} strokeWidth={1.8} strokeLinecap="round" />
      {[-5.4, 5.4].map((x) => (
        <g key={x} transform={`translate(${x} -0.2) scale(1 ${sq})`}>
          <ellipse rx={2.1} ry={2.8} fill={C.ink} />
          <circle cx={0.8} cy={-1} r={0.75} fill="#fff" />
        </g>
      ))}
      <ellipse cx={0} cy={4} rx={1.7} ry={1.3} fill={C.skinS} opacity={0.7} />
      <ellipse cx={-9} cy={5.4} rx={2.7} ry={1.6} fill={C.blush} opacity={0.55} />
      <ellipse cx={9} cy={5.4} rx={2.7} ry={1.6} fill={C.blush} opacity={0.55} />
      {effort < 0.5 ? (
        <path d="M -3.2,8.4 Q 0,11 3.2,8.4" fill="none" stroke={C.ink} strokeWidth={1.3} strokeLinecap="round" />
      ) : (
        <path d="M -2.6,9 L 2.6,9" stroke={C.ink} strokeWidth={1.4} strokeLinecap="round" />
      )}
    </g>
  );
};

// A sneaker seen from the front: rounded white toe box, dark sole, a green stripe on the outer side.
const FrontShoe: React.FC<{ x: number; y: number; side: -1 | 1; up?: number }> = ({ x, y, side, up = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${1 + up * 0.5})`}>
    <path d="M -6.6,6 C -7.4,1 -5.6,-3.4 0,-3.6 C 5.6,-3.4 7.4,1 6.6,6 Z" fill={C.shoe} />
    <path d="M -7,5.6 L 7,5.6 C 7.4,7.4 6.4,8.2 5,8.2 L -5,8.2 C -6.4,8.2 -7.4,7.4 -7,5.6 Z" fill={C.sole} />
    <path d={`M ${side * 3.2},4.4 C ${side * 5},2.6 ${side * 5.6},0.8 ${side * 5.4},-0.6`} fill="none" stroke={C.stripe} strokeWidth={1.6} strokeLinecap="round" />
  </g>
);

// clothes: optional colours for the tee and shorts (tee, teeS, shorts, shortsS), e.g. a plain "before" Jeff.
export const JeffFront: React.FC<{ p: JeffFrontPose; f?: number; effort?: number; eyes?: number; clothes?: Partial<Record<"tee" | "teeS" | "shorts" | "shortsS", string>> }> = ({ p, f = 0, effort = 0, eyes: eyesOverride, clothes }) => {
  const CL = { tee: C.tee, teeS: C.teeS, shorts: C.shorts, shortsS: C.shortsS, ...clothes };
  const H = p.hip;
  const lean = rad(p.lean ?? 0);
  const up: P = [Math.sin(lean), -Math.cos(lean)]; // along the spine
  const side: P = [Math.cos(lean), Math.sin(lean)]; // toward the viewer's right
  const S = add(H, up, L_TORSO);
  const shr = p.shrug ?? 0;
  const neckTop = add(S, up, 15 - shr * 0.6);
  const headC = add(neckTop, up, 8);
  const hipA = add(H, side, -6.5), hipB = add(H, side, 6.5);
  const ft = p.feet ?? [75, 142, 93, 142];
  const AA: P = [ft[0], ft[1]], AB: P = [ft[2], ft[3]];
  const ko = p.kneeOut ?? 0.35;
  // Knee: IK bent outward, then pulled back toward the straight line (a forward knee seen from the front).
  const kneeF = (h: P, a: P, s: -1 | 1): P => {
    const k = ik2(h, a, L_THIGH, L_SHIN, [s, 0]);
    const t = L_THIGH / (L_THIGH + L_SHIN), mid = lerpP(h, a, t);
    return lerpP(mid, k, ko);
  };
  const KA = kneeF(hipA, AA, -1), KB = kneeF(hipB, AB, 1);
  const shA = add(add(S, up, -6 + shr), side, -12), shB = add(add(S, up, -6 + shr), side, 12);
  const ed = p.elbowDir ?? [[-1, 0.6], [1, 0.6]];
  const el = p.elbows ?? [0, 0];
  // Front arm angles: mirror the side for limb a, then reuse the side-view chain.
  const armF = (o: P, phi: number, bend: number, target: P | null | undefined, pref: P, s: -1 | 1): P[] => {
    const tilt = (p.lean ?? 0) * s; // the shoulders turn with the lean
    const a = armChain(o, s * (phi + tilt), s * bend, target, pref);
    const k = p.foreLen?.[s < 0 ? 0 : 1] ?? 1;
    return k === 1 ? a : [a[0], a[1], add(a[1], [a[2][0] - a[1][0], a[2][1] - a[1][1]], k)];
  };
  const aA = armF(shA, p.arms[0], el[0], p.hands?.[0], ed[0], -1);
  const aB = armF(shB, p.arms[1], el[1], p.hands?.[1], ed[1], 1);
  const fd = (a: P[]) => unit([a[2][0] - a[1][0], a[2][1] - a[1][1]]);
  const ud = (a: P[]) => unit([a[1][0] - a[0][0], a[1][1] - a[0][1]]);
  const eyes = eyesOverride ?? blink(f, 19);
  const lift = p.lift ?? 0;
  const sh = p.shadow === undefined ? [84, 30 - lift * 0.2] : p.shadow;
  const hand = (a: P[], c: string) => {
    const d = fd(a), q = add(a[2], d, 2);
    return <ellipse cx={q[0]} cy={q[1]} rx={4.3} ry={5.2} fill={c} transform={`rotate(${-angDown(d)} ${q[0]} ${q[1]})`} />;
  };
  const prop = (a: P[], node: React.ReactNode) => node ? <g transform={`translate(${a[2][0]} ${a[2][1]}) rotate(${-angDown(fd(a))})`}>{node}</g> : null;
  // Tee: one slab from below the hips to the shoulders, rounded shoulders meeting a collar.
  const tee = (() => {
    const bot = add(H, up, -1.5);
    const at = (base: P, u: number, s: number) => add(add(base, up, u), side, s);
    const Ba = at(bot, 3, -13.4), Bb = at(bot, 3, 13.4), cBa = at(bot, 0, -13.4), cBb = at(bot, 0, 13.4), mid = at(bot, -0.8, 0);
    const Ta = at(S, -5 + shr * 0.5, -14.2), Tb = at(S, -5 + shr * 0.5, 14.2), sA = at(S, 1 + shr * 0.8, -13), sB = at(S, 1 + shr * 0.8, 13);
    const cA = at(S, 2 + shr * 0.4, -4.8), cB = at(S, 2 + shr * 0.4, 4.8), dip = at(S, -0.6 + shr * 0.4, 0);
    return `M ${pt(Ba)} L ${pt(Ta)} Q ${pt(sA)} ${pt(cA)} Q ${pt(dip)} ${pt(cB)} Q ${pt(sB)} ${pt(Tb)} L ${pt(Bb)} Q ${pt(cBb)} ${pt(lerpP(cBb, mid, 0.5))} Q ${pt(mid)} ${pt(lerpP(mid, cBa, 0.5))} Q ${pt(cBa)} ${pt(Ba)} Z`;
  })();
  const shadeStrip = (() => { // the tee's shaded side (Jeff's left, viewer right), like the side view's far tone
    const bot = add(H, up, -1.5);
    const at = (base: P, u: number, s: number) => add(add(base, up, u), side, s);
    const u = shr * 0.7;
    return `M ${pt(at(bot, 3, 9))} L ${pt(at(S, -5 + u, 9.6))} Q ${pt(at(S, 0.4 + u, 10.4))} ${pt(at(S, 1.4 + u, 8.4))} L ${pt(at(S, 1.4 + u, 12.4))} Q ${pt(at(S, 1 + u, 13))} ${pt(at(S, -5 + u, 14.2))} L ${pt(at(bot, 3, 13.4))} Q ${pt(at(bot, 0, 13.4))} ${pt(at(bot, -0.4, 10))} Z`;
  })();
  const frontLeg = (h: P, k: P) => slab(h, lerpP(h, k, 0.5), 9.8, 9.4);
  const pelvis = (() => {
    const at = (u: number, s: number) => add(add(H, up, u), side, s);
    return `M ${pt(at(6, -13.6))} L ${pt(at(6, 13.6))} L ${pt(at(-5, 14))} Q ${pt(at(-9, 14))} ${pt(at(-9, 10))} L ${pt(at(-9, -10))} Q ${pt(at(-9, -14))} ${pt(at(-5, -14))} Z`;
  })();
  return (
    <g transform={`translate(0 ${-lift})`}>
      {sh && <ellipse cx={sh[0]} cy={150.5 + lift} rx={sh[1]} ry={3.6} fill="#000" opacity={0.22} />}
      {/* legs */}
      <Limb pts={[hipA, KA, AA]} r={[8.8, 6.3, 4.6]} c={C.skin} />
      <Limb pts={[hipB, KB, AB]} r={[8.8, 6.3, 4.6]} c={C.skinFar} />
      <FrontShoe x={AA[0]} y={AA[1]} side={-1} up={p.footUp?.[0]} />
      <FrontShoe x={AB[0]} y={AB[1]} side={1} up={p.footUp?.[1]} />
      {/* shorts */}
      <path d={pelvis} fill={CL.shorts} />
      <path d={frontLeg(hipA, KA)} fill={CL.shorts} />
      <path d={frontLeg(hipB, KB)} fill={CL.shortsS} />
      {/* neck, tee, head */}
      <Limb pts={[add(S, up, -2), neckTop]} r={[4.2, 3.8]} c={C.skinS} />
      <path d={tee} fill={CL.tee} />
      <path d={shadeStrip} fill={CL.teeS} opacity={0.55} />
      <g transform={`translate(${headC[0]} ${headC[1]}) rotate(${p.head ?? (p.lean ?? 0) * 0.5})`}>
        <FrontHead effort={effort} eyes={eyes} />
      </g>
      {/* arms, sleeves, props, hands */}
      {[{ a: aA, c: C.skin, s: CL.tee, n: 0 }, { a: aB, c: C.skinFar, s: CL.teeS, n: 1 }].map(({ a, c, s, n }) => (
        <g key={n}>
          <Limb pts={a} r={[5.4, 4.6, 3.8]} c={c} />
          <Limb pts={[add(a[0], ud(a), -0.5), add(a[0], ud(a), 8.5)]} r={[6.6, 6]} c={n === 0 ? s : CL.tee} />
          {prop(a, p.handProps?.[n])}
          {hand(a, c)}
        </g>
      ))}
    </g>
  );
};

export const JEFF_FRONT_REST: JeffFrontPose = { hip: [84, 72], arms: [8, 8] };


export { JeffV2 as Jeff };

// ---------- pose library (figure units) ----------
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const eioN = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const JEFF_REST: JeffPose = { hip: [84, 72], torso: -88, arm: 4 };
export const JEFF_HINGE: JeffPose = { hip: [66, 82], torso: -24, arm: -28 }; // hips back, bell between the legs
export const JEFF_BELL_FORWARD: JeffPose = { hip: [84, 72], torso: -88, arm: 95 };
// k: 0 = bell back between the legs, 1 = bell forward at chest height. Effort face: 1 - ramp(k, 0.15, 0.55).
export const jeffSwing = (k: number, bellR = 10): JeffPose => ({
  hip: [lerpN(66, 84, k), lerpN(82, 72, k)], torso: lerpN(-24, -88, eioN(k)), arm: lerpN(-28, 95, eioN(k)), bellR,
});
export const jeffGobletSquat = (sq: number, bellR = 14): JeffPose => ({
  hip: [lerpN(84, 70, sq), lerpN(72, 100, sq)], torso: lerpN(-87, -68, sq), arm: lerpN(6, 22, sq), bellR,
});

// Walk cycle in place (the world scrolls past). ph 0..1 = one full stride (about 34 frames).
export const jeffWalk = (ph: number): JeffPose => {
  const a = ph * Math.PI * 2, sw = Math.sin(a);
  return {
    hip: [84, 73.5 + 1.2 * Math.abs(Math.cos(a))], torso: -86, arm: -20 * sw, bellR: 0,
    feet: [85 + 11 * sw, 142 - 5 * Math.max(0, Math.cos(a)) * (sw > 0 ? 1 : 0.3), 82 - 11 * sw, 142 - 5 * Math.max(0, -Math.cos(a)) * (sw < 0 ? 1 : 0.3)],
  };
};
// Sitting on a seat about 46 units high (hip down and back, feet forward). slump 0..1 leans back.
export const jeffSit = (slump = 0): JeffPose => ({ hip: [50, 104], torso: -82 - 14 * slump, arm: 14 + 10 * slump, bellR: 0, feet: [90, 142, 85, 142] });
