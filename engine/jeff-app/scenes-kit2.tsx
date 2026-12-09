import React from "react";
import fs from "node:fs";
import path from "node:path";
import { Scene, disc, S, F, at, P } from "./lib";
import { Dumbbell } from "./props";
import { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";

// Kit pictures, group 2 (jeff-kit-*). Each one: the app's equipment art (Eq) and Jeff placed on it with at(),
// from pixel points read on the 600 px picture. KIT2_DBG=1 keeps the 600 px frame (no fit) to line up points.
const DBG = !!process.env.KIT2_DBG;
const kit = (n: string, draw: React.ReactNode, fit?: Scene["fit"]): Scene => ({
  name: `jeff-kit-${n}`, bg: disc(`jeff-kit-${n}`),
  draw: DBG ? <g><rect x={0} y={0} width={600} height={600} fill="#fff" opacity={0.004} />{draw}</g> : draw,
  fit: DBG ? { scale: 1 } : fit,
});

// Side Jeff on the 600 px picture. mk gets u(px) -> figure units (mirrored when Jeff faces left).
const side = (x: number, floor: number, s: number, mk: (u: (X: number, Y: number) => P) => JeffPose, o: { flip?: boolean; effort?: number } = {}) => {
  const j = at(x, floor, s);
  const u = o.flip ? (X: number, Y: number): P => { const q = j.u(X, Y); return [172 - q[0], q[1]]; } : j.u;
  return <j.On><S p={mk(u)} flip={o.flip} effort={o.effort} /></j.On>;
};
const front = (x: number, floor: number, s: number, mk: (u: (X: number, Y: number) => P) => JeffFrontPose, effort = 0) => {
  const j = at(x, floor, s);
  return <j.On><F p={mk(j.u)} effort={effort} /></j.On>;
};

// The app's equipment art (ios/assets/ui-large/eq-<name>.svg), drawn as a plain group, not a nested <svg>:
// a nested <svg> makes the export measure its whole square, so the picture would be fitted on empty space.
// bare = no floor shadow at all (the kettlebell's shadow is green, which Eq's shadow={false} keeps).
const eqCache = new Map<string, string>();
const eqInner = (name: string, bare: boolean) => {
  const key = name + bare;
  if (!eqCache.has(key)) {
    const raw = fs.readFileSync(path.join(process.env.KB_ASSETS ?? "", "ui-large", `eq-${name}.svg`), "utf8");
    let inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    inner = inner.replace(/<circle cx="\d+" cy="\d+" r="20"[^>]*\/>/, "").replace(/ clip-path="url\(#[^"]+\)"/g, "");
    if (bare) inner = inner.replace(/<ellipse[^>]*(fill="black"|opacity="0\.25")[^>]*\/>/g, "");
    eqCache.set(key, inner.replace(/id="([^"]+)"/g, `id="k2-${name}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#k2-${name}-$1)`));
  }
  return eqCache.get(key)!;
};
const EqG: React.FC<{ name: string; x: number; y: number; w: number; bare?: boolean }> = ({ name, x, y, w, bare = false }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 40})`}><g fill="none" dangerouslySetInnerHTML={{ __html: eqInner(name, bare) }} /></g>
);

// The art at 600 px with some of its shapes left out (drop: a pattern over the raw SVG elements).
const EqDrop: React.FC<{ name: string; drop: RegExp }> = ({ name, drop }) => (
  <g transform="scale(15)"><g fill="none" dangerouslySetInnerHTML={{ __html: eqInner(name, false).replace(drop, "") }} /></g>
);
// Only some shapes of the art (keep: a pattern over the raw SVG elements), inside the art's own group transform.
const EqPick: React.FC<{ name: string; keep: RegExp }> = ({ name, keep }) => {
  const inner = eqInner(name, false);
  const tr = (inner.match(/<g transform="([^"]+)"/) ?? [])[1] ?? "";
  return <g transform="scale(15)"><g transform={tr} dangerouslySetInnerHTML={{ __html: (inner.match(keep) ?? []).join("") }} /></g>;
};
// A round machine pad (the art's grey roller) drawn again over a limb that it holds down.
const Pad: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g><circle cx={x} cy={y} r={r} fill="#7A7D86" /><circle cx={x} cy={y} r={r * 0.44} fill="#8B8E99" /></g>
);
// A weight plate seen end-on (bar through the middle), for a bar on the back.
const PlateEnd: React.FC<{ x: number; y: number; r: number; c?: string; cs?: string }> = ({ x, y, r, c = "#5a6e92", cs = "#46587a" }) => (
  <g><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x} cy={y} r={r * 0.9} fill={cs} /><circle cx={x} cy={y} r={r * 0.84} fill={c} />
    <circle cx={x} cy={y} r={r * 0.22} fill="#BCBCBC" /><circle cx={x} cy={y} r={r * 0.1} fill="#8C8C8C" /></g>
);
// A weight plate held in both hands, seen at a slant (an upright oval).
const PlateHeld: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g><ellipse cx={x} cy={y} rx={r * 0.42} ry={r} fill="#2F3B4C" /><ellipse cx={x - r * 0.08} cy={y} rx={r * 0.36} ry={r * 0.94} fill="#4E5969" />
    <ellipse cx={x - r * 0.08} cy={y} rx={r * 0.1} ry={r * 0.24} fill="#2F3B4C" /></g>
);
// A long loop band stretched between two hands (front view), the art's green.
const BandLoop: React.FC<{ x0: number; x1: number; y: number; h: number }> = ({ x0, x1, y, h }) => (
  <g>
    <rect x={x0} y={y - h / 2} width={x1 - x0} height={h} rx={h / 2} fill="none" stroke="#1AAC54" strokeWidth={h * 0.26} />
    <line x1={x0 + h / 2} y1={y - h / 2 + h * 0.06} x2={x1 - h / 2} y2={y - h / 2 + h * 0.06} stroke="#89D0A5" strokeWidth={h * 0.07} strokeLinecap="round" />
    <line x1={x0 + h / 2} y1={y + h / 2 - h * 0.06} x2={x1 - h / 2} y2={y + h / 2 - h * 0.06} stroke="#0B6834" strokeWidth={h * 0.08} strokeLinecap="round" />
  </g>
);

// Parallel bars: Jeff between the bars. The near bar is drawn again over him, then his near hand again on top.
// Jeff drawn larger against the bars (Fahad, 2026-12-09: the bars were too big and Jeff too small).
const dip = side(262, 445, 2.9, (u) => ({
  hip: u(270, 214), torso: -85, arm: 0, hands: [u(284, 236), u(278, 226)], elbowDir: [[-1, 0], [-1, 0]],
  feet: [...u(186, 318), ...u(180, 314)] as any, kneeDir: [[1, 0.2], [1, 0.2]], footRot: [55, 55], head: 0, shadow: null,
}));
const NearBar = () => (
  <g>
    <rect x={84} y={219} width={387} height={40.5} rx={20.25} fill="#BFC6D0" />
    <rect x={111} y={223.5} width={333} height={11.25} rx={5.6} fill="#E3E8EE" />
  </g>
);

export const SCENES: Scene[] = [
  // Front raise: arms straight out at shoulder height, the bell hanging from both hands.
  kit("kettlebell", (() => {
    const j = at(215, 555, 3.14);
    return (
      <j.On>
        <EqG bare name="kettlebell" x={113} y={28.5} w={36} />
        <S p={{ hip: [84, 72], torso: -89, arm: 90, hands: [[128, 35], [126, 35]], elbowDir: [[0, 1], [0, 1]], head: 0 }} />
      </j.On>
    );
  })()),

  // Seated, facing the stack, thighs under the pad, reaching up to the handle.
  kit("lat-pulldown", (
    <g>
      <EqG name="lat-pulldown" x={0} y={0} w={600} />
      {side(330, 480, 2.2, (u) => ({
        hip: u(424, 394), torso: -105, arm: 0, hands: [u(378, 240), u(373, 242)], elbowDir: [[-1, 0.3], [-1, 0.3]],
        feet: [...u(330, 462), ...u(320, 462)] as any, head: -14, shadow: null,
      }), { flip: true })}
      <Pad x={381} y={370} r={17} />
    </g>
  )),

  // Seated, back on the pad, shins behind the roller, hands on the seat handles.
  kit("leg-extension", (
    <g>
      <EqG name="leg-extension" x={0} y={0} w={600} />
      {side(460, 485, 3.2, (u) => ({
        hip: u(282, 322), torso: -117, arm: 0, hands: [u(292, 356), u(288, 356)], elbowDir: [[-1, 0.2], [-1, 0.2]],
        feet: [...u(460, 458), ...u(454, 460)] as any, footRot: [-40, -40], head: 0, shadow: null,
      }))}
      <Pad x={355} y={293} r={21} />
      <Pad x={485} y={440} r={22} />
    </g>
  )),

  // Lying face down on the bench, roller on the back of the ankles, hands on the bench front.
  kit("lying-leg-curl", (
    <g>
      <EqG name="lying-leg-curl" x={0} y={0} w={600} />
      {side(452, 360, 1.9, (u) => ({
        hip: u(318, 302), torso: 7, arm: 0, hands: [u(182, 352), u(178, 352)], elbowDir: [[0, -1], [0, -1]],
        feet: [...u(452, 322), ...u(446, 322)] as any, kneeDir: [[0, 1], [0, 1]], footRot: [90, 90], head: 78, shadow: null,
      }), { flip: true })}
    </g>
  )),

  // Overhead hold: arms straight up, the ball above the head.
  kit("medicine-ball", (() => {
    const j = at(270, 555, 2.7);
    return (
      <j.On>
        <EqG bare name="medicine-ball" x={51.5} y={-53.4} w={57} />
        <S p={{ hip: [84, 72], torso: -89, arm: 170, hands: [[80, -11], [77, -11]], elbowDir: [[-1, 0], [-1, 0]], head: -12 }} />
      </j.On>
    );
  })()),

  // Dip support at the top: arms straight, body between the bars, knees bent, feet behind.
  kit("parallel-bars", (
    <g>
      <g transform="translate(282 0) scale(0.62 1) translate(-282 0)"><EqG name="parallel-bars" x={0} y={0} w={600} /></g>
      {dip}
      <g transform="translate(282 0) scale(0.62 1) translate(-282 0)"><NearBar /></g>
      <clipPath id="pb-hand"><rect x={270} y={206} width={32} height={50} rx={10} /></clipPath>
      <g clipPath="url(#pb-hand)">{dip}</g>
    </g>
  )),

  // Seated, back on the pad, forearms on the arm pads, elbows at shoulder height.
  kit("pec-deck", (
    <g>
      <EqG name="pec-deck" x={0} y={0} w={600} />
      {side(395, 472, 1.9, (u) => ({
        hip: u(292, 391), torso: -92, arm: 0, hands: [u(324, 306), u(318, 308)], elbowDir: [[0.6, 1], [0.6, 1]],
        feet: [...u(395, 456), ...u(388, 456)] as any, head: 0, shadow: null,
      }))}
    </g>
  )),

  // Landing on the box: soft knees, hips back, arms forward.
  kit("plyo-box", (() => {
    const j = at(295, 400, 2.0);
    return (
      <g>
        <EqG name="plyo-box" x={117} y={309} w={327} />
        <j.On><S p={{ hip: [66, 97], torso: -55, arm: 78, armFar: 74, feet: [88, 142, 83, 142], shadow: [84, 24], head: 6 }} /></j.On>
      </g>
    );
  })()),

  // Standing at the bench, chest on the top of the pad, upper arms down the pad, curling the dumbbell up.
  // (Seated does not fit this art: the seat is too low and too far from the pad for Jeff's build.)
  kit("preacher-curl-bench", (
    <g>
      <EqG name="preacher-curl-bench" x={0} y={0} w={600} />
      {/* Seated on the seat, chest at the top of the pad, upper arm along the pad, curling up (Fahad, 2026-12-09:
          Jeff sits in the machine, sized to it). */}
      {side(330, 466, 5.0, (u) => ({
        // Fahad, 2026-12-09: Jeff large against the machine (the fit makes the machine smaller), sitting at a moderate lean (not folded over), armpits at the pad top, so both arms lie down along the pad
        // (upper arm and forearm on it, elbow resting), dumbbell at the low end of the pad.
        torsoLen: 54, propOver: true, hip: u(180, 292), torso: -49, arm: 0, hands: [u(496, 300), u(490, 304)], elbowDir: [[0.5, 1], [0.5, 1]],
        feet: [...u(430, 426), ...u(422, 426)] as any, head: 18, shadow: null,
        handProps: [<Dumbbell across={false} r={6} y={3} />, null],
      }))}
    </g>
  )),

  // Pull-up, top: chin over the bar, hands just inside the posts.
  kit("pull-up-bar", (
    <g>
      <EqG name="pull-up-bar" x={0} y={0} w={600} />
      {front(300, 497, 2.2, (u) => {
        const hip = u(298, 0)[0], hipY = u(0, 100)[1] + 68;
        return {
          hip: [hip - 2, hipY], arms: [150, 150], hands: [u(260, 104), u(340, 104)], elbowDir: [[-0.25, 1], [0.25, 1]],
          feet: [hip - 8, hipY + 70, hip + 4, hipY + 70], kneeOut: 0.2, shadow: [84, 22],
        };
      })}
    </g>
  )),

  // Band pull-apart: arms straight out to the sides, the band across the chest.
  kit("resistance-band", (() => {
    const j = at(300, 560, 3.2);
    return (
      <j.On>
        <F p={{ hip: [84, 72], arms: [88, 88], elbows: [0, 0] }} />
        <BandLoop x0={29} x1={139} y={34} h={9} />
      </j.On>
    );
  })()),

  // Seated, thighs under the knee pad, balls of the feet on the plate, heels up.
  kit("seated-calf-raise", (
    <g>
      <EqG name="seated-calf-raise" x={0} y={0} w={600} />
      {side(345, 362, 2.2, (u) => ({
        hip: u(255, 280), torso: -88, arm: 0, hands: [u(332, 236), u(326, 238)], elbowDir: [[-1, 0.4], [-1, 0.4]],
        feet: [...u(342, 340), ...u(336, 340)] as any, footRot: [22, 22], head: 0, shadow: null,
      }))}
    </g>
  )),

  // Seated, back on the pad, hands on the handles in front of the shoulders.
  kit("shoulder-press", (
    <g>
      <EqG name="shoulder-press" x={0} y={0} w={600} />
      {side(432, 465, 2.6, (u) => ({
        hip: u(326, 352), torso: -96, arm: 0, hands: [u(394, 192), u(388, 194)], elbowDir: [[-0.3, 1], [-0.3, 1]],
        feet: [...u(432, 440), ...u(424, 440)] as any, head: 0, shadow: null,
      }))}
    </g>
  )),

  // Pushing the sled: body leaning in, hands on the posts, back leg driving.
  kit("sled", (
    <g>
      {/* The sled drawn smaller next to Jeff (Fahad, 2026-12-09: it was too big), scaled about the floor under its handle. */}
      <g transform="translate(270 426) scale(0.7) translate(-270 -426)"><EqG name="sled" x={185} y={105} w={450} /></g>
      {side(150, 426, 1.7, (u) => ({
        hip: [70, 80], torso: -38, arm: 0, hands: [u(270, 290), u(266, 294)], elbowDir: [[0, 1], [0, 1]],
        feet: [86, 142, 28, 137], footRot: [0, 40], head: 40, shadow: [72, 40],
      }))}
    </g>
  )),

  // Standing in the machine under the bar, bar on the upper back, hands on the bar beside the shoulders.
  // Jeff stands inside the frame (Fahad, 2026-12-09: he is in the machine, not a layer in front of it): the
  // art first, then Jeff, then the near guide rod and its stops again over him. The bar's plate
  // is drawn end-on over his upper back, like the squat rack's (centre 300, 228); the art's own plate is left out.
  kit("smith-machine", (
    <g>
      <EqDrop name="smith-machine" drop={/<circle cx="70" cy="215\.(2|199)"[^>]*\/>/g} />
      {side(290, 490, 2.13, (u) => ({
        hip: u(290, 324), torso: -88, arm: 0, hands: [u(278, 226), u(274, 228)], elbowDir: [[0.3, 1], [0.3, 1]],
        feet: [...u(294, 473), ...u(286, 473)] as any, head: 0, shadow: null,
      }), { flip: true })}
      <EqPick name="smith-machine" keep={/<rect x="(69\.5765|69\.7177|68\.8706|68\.5882" y="(207\.294|231\.576))"[^>]*\/>/g} />
      {/* the same loaded bar as the squat rack (Fahad, 2026-12-09): its near plate end-on, on his upper back */}
      <PlateEnd x={300} y={228} r={38} />
    </g>
  )),

  // Back squat inside the rack: thighs level, the bar on the upper back. Jeff is drawn behind the rack's
  // uprights, the bar's near plate in front of everything, and the art's racked plate is left out (the bar
  // is on Jeff). Sized to fit between the uprights (Fahad, 2026-12-09).
  kit("squat-rack", (() => {
    const j = at(292, 490, 2.0);
    return (
      <g>
        <j.On>
          {/* Jeff faces left (Fahad, 2026-12-09): the squat mirrored across x 86. */}
          <g transform="translate(172 0) scale(-1 1)">
            <S p={{ hip: [64, 101], torso: -47, arm: 0, hands: [[85, 70], [82, 71]], elbowDir: [[-0.4, 1], [-0.4, 1]], feet: [88, 142, 83, 142], shadow: null, head: 6 }} />
          </g>
        </j.On>
        <EqDrop name="squat-rack" drop={/<circle cx="25\.6471"[^>]*\/>/g} />
        <j.On><g transform="translate(172 0) scale(-1 1)"><PlateEnd x={84} y={66} r={18} /></g></j.On>
      </g>
    );
  })()),

  // Climbing: near foot on the higher step, hands on the rail.
  kit("stair-climber", (
    <g>
      <EqG name="stair-climber" x={0} y={0} w={600} />
      {side(290, 372, 2.0, (u) => ({
        hip: u(250, 256), torso: -80, arm: 0, hands: [u(302, 212), u(296, 218)], elbowDir: [[-0.5, 1], [-0.5, 1]],
        feet: [...u(292, 356), ...u(246, 392)] as any, head: -4, shadow: null,
      }))}
    </g>
  )),

  // Trap bar deadlift, bottom: hips back, flat back, arms straight, hands on the handles.
  kit("trap-bar", (
    <g>
      <S p={{ hip: [56, 108], torso: -36, arm: 0, hands: [[89, 129], [86, 129]], elbowDir: [[-1, 0], [-1, 0]], feet: [86, 142, 82, 142], head: 46, shadow: null }} />
      <EqG name="trap-bar" x={30.5} y={71.8} w={115} />
    </g>
  )),

  // Walking on the belt.
  kit("treadmill", (
    <g>
      <EqG name="treadmill" x={0} y={0} w={600} />
      {side(240, 373, 2.0, () => ({
        hip: [84, 73.5], torso: -86, arm: -22, armFar: 22, elbow: 30, elbowFar: 30, feet: [96, 142, 71, 140], footRot: [-14, 22], head: 0, shadow: null,
      }))}
    </g>
  )),

  // Plate front raise next to a stack of plates.
  kit("weight-plates", (() => {
    const j = at(85, 540, 2.9);
    return (
      <g>
        <EqG name="weight-plates" x={286} y={268} w={276} />
        <j.On>
          <PlateHeld x={132} y={35} r={15} />
          <S p={{ hip: [84, 72], torso: -89, arm: 90, hands: [[128, 36], [126, 36]], elbowDir: [[0, 1], [0, 1]], head: 0 }} />
        </j.On>
      </g>
    );
  })()),

  // Sitting tall on the ball, feet flat, arms forward.
  kit("yoga-ball", (
    <g>
      <EqG name="yoga-ball" x={125} y={329} w={259} />
      {side(360, 530, 2.9, (u) => ({
        hip: u(255, 339), torso: -88, arm: 80, armFar: 76, feet: [...u(360, 506), ...u(354, 506)] as any, head: 0, shadow: null,
      }))}
    </g>
  )),

  // Seated forward fold beside the rolled mat: legs straight, reaching for the toes.
  kit("yoga-mat", (
    <g>
      <EqG name="yoga-mat" x={32} y={234} w={260} />
      {side(500, 395, 2.6, () => ({
        hip: [18, 140], torso: -29, arm: 0, hands: [[90, 126], [87, 127]], elbowDir: [[0, -1], [0, -1]],
        feet: [88, 138, 84, 138], kneeDir: [[0, -1], [0, -1]], footRot: [-80, -80], head: 52, shadow: null,
      }))}
    </g>
  )),
];
