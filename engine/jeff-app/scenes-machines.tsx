import React from "react";
import fs from "node:fs";
import path from "node:path";
import { Scene, disc, S, F, at, P } from "./lib";
import { K, Bench, Door, PullBar } from "./props";

// Machine and cable exercise pictures (2026-12-09). Machines use the app's own eq-<name>.svg art drawn at
// 600 px (EqM below); Jeff is placed over it with points read from that drawing (px), via at().u.

// eq-<name>.svg at 600 px without its pale disc (props.tsx Eq only strips the leg press disc), optional mirror.
const eqCache = new Map<string, string>();
const eqInner = (name: string) => {
  if (!eqCache.has(name)) {
    const raw = fs.readFileSync(path.join(process.env.KB_ASSETS ?? "", "ui-large", `eq-${name}.svg`), "utf8");
    let inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    inner = inner.replace(/<circle cx="[\d.]+" cy="[\d.]+" r="20"[^>]*\/>/, "");
    inner = inner.replace(/ clip-path="url\(#[^"]+\)"/g, "");
    inner = inner.replace(/id="([^"]+)"/g, `id="m-${name}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#m-${name}-$1)`);
    eqCache.set(name, inner);
  }
  return eqCache.get(name)!;
};
const EqM: React.FC<{ name: string; flip?: boolean }> = ({ name, flip }) => (
  <g transform={`scale(15)${flip ? " translate(40 0) scale(-1 1)" : ""}`}>
    <g fill="none" dangerouslySetInnerHTML={{ __html: eqInner(name) }} />
  </g>
);

// Mirror figure units for a flipped side Jeff (S flip mirrors about x = 86).
const mx = (p: P): P => [172 - p[0], p[1]];

// A bar seen end-on with its plate (bench press, side view), centred on the wrist.
const PlateEnd: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 15 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={K.steel} />
    <circle cx={x} cy={y} r={r * 0.72} fill={K.steelS} opacity={0.5} />
    <circle cx={x} cy={y} r={r * 0.22} fill={K.chrome} />
  </g>
);

// Front-view bar piece held across the fist: local x across, so a near-vertical forearm gives a level bar.
const FistBar: React.FC<{ l: number; r: number }> = ({ l, r }) => (
  <rect x={-l} y={2.6} width={l + r} height={2.8} rx={1.4} fill={K.chrome} />
);

// Lat pulldown seen from the front: top pulley beam, cable, seat and thigh pads.
const PulldownFrame: React.FC = () => (
  <g>
    <rect x={78} y={-78} width={12} height={228} rx={3} fill={K.navyS} />
    <rect x={60} y={146} width={48} height={4} rx={1.8} fill={K.navy} />
    <rect x={30} y={-82} width={108} height={8} rx={3} fill={K.navy} />
    <circle cx={84} cy={-70} r={6} fill={K.chrome} />
    <circle cx={84} cy={-70} r={2.2} fill={K.navy} />
    <rect x={83.4} y={-70} width={1.2} height={124} fill={K.greyL} />
  </g>
);
const PulldownSeat: React.FC = () => (
  <g>
    <rect x={56} y={110} width={56} height={9} rx={4} fill={K.pad} />
    <rect x={56} y={115} width={56} height={4} rx={2} fill={K.padS} />
  </g>
);

export const SCENES: Scene[] = [
  // ---- free bench ----
  {
    name: "jeff-bench-press", bg: disc("jeff-bench-press"),
    draw: (
      <g>
        <Bench x0={16} x1={124} top={110} />
        <S p={{ hip: [102, 98], torso: 180, arm: 180, hands: [[60, 58], [57, 58]], elbowDir: [[1, 0], [1, 0]], feet: [142, 142, 137, 142], kneeDir: [[0, -1], [0, -1]], head: -90, shadow: null }} />
        <PlateEnd x={60} y={61} />
      </g>
    ),
  },
  // ---- machines on the app's equipment art ----
  {
    name: "jeff-chest-press", bg: disc("jeff-chest-press"),
    draw: (
      <g>
        <EqM name="chest-press" />
        {(() => { const j = at(440, 452, 3.4); return <j.On><S p={{ hip: j.u(300, 298), torso: -97, arm: 80, hands: [j.u(432, 205), j.u(426, 207)], elbowDir: [[0, 1], [0, 1]], feet: [...j.u(440, 425), ...j.u(425, 425)] as any, head: -4, shadow: null }} /></j.On>; })()}
      </g>
    ),
  },
  {
    name: "jeff-leg-extension", bg: disc("jeff-leg-extension"),
    draw: (
      <g>
        <EqM name="leg-extension" />
        {(() => { const j = at(470, 500, 3.6); return <j.On><S p={{ hip: j.u(258, 302), torso: -111, arm: 20, hands: [j.u(305, 345), j.u(297, 345)], feet: [...j.u(500, 456), ...j.u(494, 459)] as any, footRot: [-45, -45], head: 18, shadow: null }} /></j.On>; })()}
        {/* the shin pad roller, redrawn on top of the shin (same circles as eq-leg-extension.svg) */}
        <circle cx={485.5} cy={441.2} r={22.2} fill="#7A7D86" />
        <circle cx={485.5} cy={441.2} r={9.7} fill="#8B8E99" />
      </g>
    ),
  },
  {
    name: "jeff-leg-press", bg: disc("jeff-leg-press"),
    draw: (
      <g>
        <EqM name="leg-press" />
        {(() => { const j = at(300, 450, 2.05); return <j.On><S p={{ hip: j.u(200, 366), torso: -133, arm: 0, hands: [j.u(232, 384), j.u(226, 386)], elbowDir: [[0, 1], [0, 1]], feet: [...j.u(302, 262), ...j.u(292, 270)] as any, kneeDir: [[0.3, -1], [0.3, -1]], footRot: [-135, -135], head: -18, shadow: null }} /></j.On>; })()}
      </g>
    ),
  },
  {
    name: "jeff-lying-leg-curl", bg: disc("jeff-lying-leg-curl"),
    draw: (
      <g>
        <EqM name="lying-leg-curl" />
        {(() => { const j = at(300, 450, 3); const m = (x: number, y: number) => mx(j.u(x, y)); return <j.On><S flip p={{ hip: m(255, 300), torso: 9, arm: 60, hands: [m(165, 372), m(160, 372)], elbowDir: [[1, 0], [1, 0]], feet: [...m(452, 318), ...m(446, 322)] as any, kneeDir: [[0, 1], [0, 1]], footRot: [90, 90], head: 60, shadow: null }} /></j.On>; })()}
      </g>
    ),
  },
  {
    name: "jeff-rower", bg: disc("jeff-rower"),
    draw: (
      <g>
        <EqM name="rowing-machine" flip />
        {(() => { const j = at(365, 392, 3.3); return <j.On><S p={{ hip: j.u(215, 295), torso: -60, arm: 80, hands: [j.u(392, 300), j.u(386, 302)], feet: [...j.u(370, 318), ...j.u(363, 320)] as any, footRot: [-35, -35], head: -15, shadow: null }} /></j.On>; })()}
      </g>
    ),
  },
  {
    name: "jeff-cable-row", bg: disc("jeff-cable-row"),
    draw: (
      <g>
        <EqM name="cable-row" />
        <line x1={292} y1={333} x2={384} y2={344} stroke={K.greyL} strokeWidth={3} />
        {(() => { const j = at(318, 465, 2.7); return <j.On><S p={{ hip: j.u(190, 362), torso: -88, arm: 80, hands: [j.u(292, 330), j.u(286, 332)], feet: [...j.u(318, 412), ...j.u(312, 414)] as any, footRot: [-30, -30], head: 0, shadow: null }} /></j.On>; })()}
      </g>
    ),
  },
  {
    name: "jeff-rope-pushdown", bg: disc("jeff-rope-pushdown"),
    draw: (
      <g>
        <EqM name="cable-station" />
        {(() => { const j = at(165, 505, 2.3); return <j.On><S p={{ hip: j.u(168, 325), torso: -86, arm: 10, hands: [j.u(214, 282), j.u(209, 284)], elbowDir: [[-0.3, 1], [-0.3, 1]], head: 0, shadow: [88, 26] }} /></j.On>; })()}
      </g>
    ),
  },
  // ---- bands on a door ----
  {
    name: "jeff-band-pushdown", bg: disc("jeff-band-pushdown"),
    draw: (
      <g>
        <Door x={150} top={-14} w={70} />
        <rect x={145} y={0} width={9} height={6} rx={2} fill={K.handle} />
        <line x1={150} y1={3} x2={96} y2={80} stroke={K.band} strokeWidth={3.2} strokeLinecap="round" />
        <S p={{ hip: [84, 72], torso: -88, arm: 6, hands: [[95, 80], [92, 80]], elbowDir: [[-1, 0], [-1, 0]], head: 2 }} />
        <rect x={88} y={81} width={11} height={4} rx={2} fill={K.handle} />
      </g>
    ),
  },
  {
    name: "jeff-band-row", bg: disc("jeff-band-row"),
    draw: (
      <g>
        <Door x={150} top={-14} w={70} />
        <rect x={145} y={48} width={9} height={6} rx={2} fill={K.handle} />
        <line x1={150} y1={51} x2={100} y2={51} stroke={K.band} strokeWidth={3.2} strokeLinecap="round" />
        <S p={{ hip: [84, 72], torso: -90, arm: -30, hands: [[100, 50], [97, 50]], elbowDir: [[-1, 0.3], [-1, 0.3]], head: 0 }} />
      </g>
    ),
  },
  // ---- bars, front view ----
  {
    name: "jeff-chin-up", bg: disc("jeff-chin-up"),
    draw: (
      <g>
        <PullBar x0={24} x1={144} y={-6} top={-44} />
        <F p={{ hip: [84, 72], lift: 25, arms: [10, 10], hands: [[64, 19], [104, 19]], elbowDir: [[-0.3, 1], [0.3, 1]], feet: [80, 140, 88, 140], kneeOut: 0.1, head: 0, shadow: [84, 18] }} />
      </g>
    ),
  },
  {
    name: "jeff-pull-up", bg: disc("jeff-pull-up"),
    draw: (
      <g>
        <PullBar x0={14} x1={154} y={-6} top={-44} />
        <F p={{ hip: [84, 72], lift: 25, arms: [40, 40], hands: [[51, 19], [117, 19]], elbowDir: [[-1, 1], [1, 1]], feet: [79, 140, 89, 140], kneeOut: 0.1, head: 0, shadow: [84, 18] }} />
      </g>
    ),
  },
  {
    name: "jeff-lat-pulldown", bg: disc("jeff-lat-pulldown"),
    draw: (
      <g>
        <PulldownFrame />
        <PulldownSeat />
        <F p={{ hip: [84, 104], arms: [40, 40], hands: [[51, 55], [117, 55]], elbowDir: [[-1, 1], [1, 1]], feet: [70, 142, 98, 142], kneeOut: 0.15, head: 0, shadow: [84, 30], handProps: [<FistBar l={34} r={20} />, <FistBar l={20} r={34} />] }} />
      </g>
    ),
  },

];
