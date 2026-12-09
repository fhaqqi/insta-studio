import React from "react";
import { JeffPose } from "../template/src/characters/Jeff";
import { JEFF_FRONT_REST } from "../template/src/characters/Jeff";
import { Scene, S, F, P } from "./lib";
import { Kettlebell } from "./props";

// Jeff pictures outside the exercise list: the body-weight equipment icon, the "Better form" focus card and the
// paywall's squat figure. All three were vector art (SVG); the first two also have a 120 px PNG.
const GREEN = "#159447", MINT = "#dbf2e5", FLOOR = "#d6d2cb";
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const FloorLine: React.FC<{ x0: number; x1: number; y?: number }> = ({ x0, x1, y = 151.2 }) => <rect x={x0} y={y} width={x1 - x0} height={2.6} rx={1.3} fill={FLOOR} />;

// Walking: near leg forward, far leg back, arms swing the other way.
const WALK: JeffPose = { hip: [84, 75], torso: -88, arm: -22, armFar: 24, elbow: 12, elbowFar: 14, feet: [100, 142, 68, 137], footRot: [0, 28], shadow: [84, 34] };

// Hip hinge with a kettlebell: long flat back (the dashed line shows it), soft knees, bell under the shoulders.
const HINGE: JeffPose = { hip: [62, 84], torso: -14, arm: 0, armFar: 0, feet: [80, 142, 76, 142], kneeDir: [[1, 0], [1, 0]], head: 64, shadow: [80, 26] };
const backLine = (p: JeffPose) => {
  const t = rad(p.torso), dir: P = [Math.cos(t), Math.sin(t)], nrm: P = [dir[1], -dir[0]];
  const a = add(add(p.hip, nrm, 18), dir, -6), b = add(add(p.hip, nrm, 18), dir, 50);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GREEN} strokeWidth={2.2} strokeLinecap="round" strokeDasharray="3.4 3.6" />;
};
const Tick: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 10 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={GREEN} />
    <path d={`M ${-0.42 * r},${0.02 * r} L ${-0.1 * r},${0.34 * r} L ${0.45 * r},${-0.3 * r}`} fill="none" stroke="#fff" strokeWidth={0.22 * r} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// The approved squat (scenes-approved.tsx) with the "stand up" arrow of the old paywall figure.
const SQUAT: JeffPose = { hip: [60, 101], torso: -52, arm: 88, armFar: 84, feet: [88, 142, 83, 142], shadow: null, head: 6 };

// Then and now, empty state (900 x 564, no disc): Then = Jeff standing in plain clothes (app neutral 400 and
// 600, with 500 and 700 for the shaded side), Now = Jeff flexing both biceps in his own colours.
const PLAIN = { tee: "#b8b9bb", teeS: "#838991", shorts: "#535d6a", shortsS: "#3b4757" };
// The tee sleeve over the whole flexed upper arm, with the biceps bulge under it (Fahad, 2026-12-09: the shirt
// covers the biceps).
const Sleeve: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => {
  const m = (x0 + x1) / 2, lo = Math.min(x0, x1), w = Math.abs(x1 - x0);
  return (
    <g fill="#2f9fd6">
      <rect x={lo} y={27} width={w} height={12.4} rx={6.2} />
      <ellipse cx={m + (x1 - x0) * 0.12} cy={27.6} rx={7.4} ry={5.6} />
    </g>
  );
};
const FLEX = { hip: [84, 72] as P, arms: [0, 0] as [number, number], hands: [[52, 14], [116, 14]] as [P, P], elbowDir: [[-1, 0.15], [1, 0.15]] as [P, P] };

export const SCENES: Scene[] = [
  {
    name: "art-then-now-empty", bg: null, dest: "art", size: 900, box: [900, 564], fit: { max: 470, diag: 2000, cy: 290 },
    draw: (
      <g>
        <g transform="translate(-62 0)"><F p={JEFF_FRONT_REST} clothes={PLAIN} /></g>
        <g transform="translate(62 0)"><F p={FLEX} /><Sleeve x0={74} x1={55} /><Sleeve x0={94} x1={113} /></g>
      </g>
    ),
  },
  {
    name: "eq-body-weight", bg: MINT, out: "svg", dest: "ui-large", size: 40, extra: [{ out: "png", dest: "ui", size: 120 }],
    fit: { max: 420 }, draw: <S p={WALK} />,
  },
  {
    name: "focus-better-form", bg: MINT, out: "svg", dest: "ui-large", size: 40, extra: [{ out: "png", dest: "ui", size: 120 }],
    fit: { max: 400 },
    draw: (
      <g>
        <FloorLine x0={20} x1={150} />
        <S p={{ ...HINGE, handProps: [<Kettlebell r={7} />, null] }} />
        {backLine(HINGE)}
        <Tick x={140} y={42} />
      </g>
    ),
  },
  {
    name: "squat-figure", bg: null, out: "svg", dest: "paywall", size: 60, box: [600, 500], fit: { max: 470, diag: 900, cy: 245 },
    draw: (
      <g>
        <FloorLine x0={20} x1={150} />
        <S p={SQUAT} />
        <path d="M 86,104 C 96,114 108,110 116,94" fill="none" stroke={GREEN} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M 120,86 L 120.6,99 L 110.5,92.5 Z" fill={GREEN} stroke={GREEN} strokeWidth={1.2} strokeLinejoin="round" />
      </g>
    ),
  },
];
