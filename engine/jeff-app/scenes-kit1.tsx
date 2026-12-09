import React from "react";
import fs from "node:fs";
import path from "node:path";
import { Scene, disc, S, F, at, plank, P } from "./lib";
import { K, Dumbbell, BarInHand, CableHandle, BandEnd, Kettlebell, Floor, Bench, Box, Wall, Door, Chair, Mat, PullBar } from "./props";
import type { JeffPose, JeffFrontPose } from "../template/src/characters/Jeff";

// Kit pictures, group 1 (2026-12-09). Equipment = the app's eq-<name>.svg drawn at 600 px; Jeff placed over it
// with points read from that drawing (px), converted to figure units by at().u.

// The app's equipment art at 600 px without its own pale disc. (props.tsx Eq only strips the disc at
// cx=370 cy=220, the leg press one; every eq svg has its disc at a different spot.)
const eqCache = new Map<string, string>();
const eqInner = (name: string) => {
  if (!eqCache.has(name)) {
    const raw = fs.readFileSync(path.join(process.env.KB_ASSETS ?? "", "ui-large", `eq-${name}.svg`), "utf8");
    let inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    inner = inner.replace(/<circle cx="[\d.]+" cy="[\d.]+" r="20"[^>]*\/>/, "");
    inner = inner.replace(/ clip-path="url\(#[^"]+\)"/g, "");
    inner = inner.replace(/id="([^"]+)"/g, `id="${name}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`);
    eqCache.set(name, inner);
  }
  return eqCache.get(name)!;
};
const EqK: React.FC<{ name: string; x?: number; y?: number; w?: number }> = ({ name, x = 0, y = 0, w = 600 }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 40})`}>
    <g fill="none" dangerouslySetInnerHTML={{ __html: eqInner(name) }} />
  </g>
);

// Only some shapes of the art (keep: a pattern over the raw SVG elements), at 600 px in the art's own transform.
const EqPickK: React.FC<{ name: string; keep: RegExp }> = ({ name, keep }) => {
  const inner = eqInner(name);
  const tr = (inner.match(/<g transform="([^"]+)"/) ?? [])[1] ?? "";
  return <g transform="scale(15)"><g transform={tr} dangerouslySetInnerHTML={{ __html: (inner.match(keep) ?? []).join("") }} /></g>;
};
// A barbell seen straight from the front: chrome bar, and on each end a red plate seen edge-on and its collar.
const FlatBarbell: React.FC<{ y: number; x0: number; x1: number }> = ({ y, x0, x1 }) => (
  <g>
    <rect x={x0} y={y - 6} width={x1 - x0} height={12} rx={6} fill="#BFC6D0" />
    <rect x={x0} y={y - 6} width={x1 - x0} height={4} rx={2} fill="#E3E8EE" />
    {[x0 + 40, x1 - 40].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 22} y={y - 84} width={44} height={168} rx={14} fill="#CF2E31" />
        <rect x={cx - (i ? -12 : 22)} y={y - 84} width={10} height={168} rx={5} fill="#B73A3C" />
        <rect x={cx + (i ? -34 : 22)} y={y - 16} width={12} height={32} rx={4} fill="#8C8C8C" />
      </g>
    ))}
  </g>
);
type U = (X: number, Y: number) => P;
// Jeff (side) on the 600 px picture at scale s. pose(u) gets the px -> figure-unit converter.
const JS = (s: number, pose: (u: U) => JeffPose, effort = 0) => {
  const j = at(0, 0, s);
  return <j.On><S p={pose(j.u)} effort={effort} /></j.On>;
};
// Same, facing left: u gives mirrored figure units, so the points stay in picture px.
const JSL = (s: number, pose: (u: U) => JeffPose, effort = 0) => {
  const j = at(0, 0, s);
  const u: U = (X, Y) => { const q = j.u(X, Y); return [172 - q[0], q[1]]; };
  return <j.On><S p={pose(u)} effort={effort} flip /></j.On>;
};
const JF = (s: number, pose: (u: U) => JeffFrontPose, effort = 0) => {
  const j = at(0, 0, s);
  return <j.On><F p={pose(j.u)} effort={effort} /></j.On>;
};
const ft = (a: P, b: P) => [a[0], a[1], b[0], b[1]] as [number, number, number, number];
const kit = (n: string, jeff: React.ReactNode, eq: { x?: number; y?: number; w?: number } | null = {}): Scene => ({
  name: "jeff-kit-" + n, bg: disc("jeff-kit-" + n),
  draw: <g>{eq && <EqK name={n} {...eq} />}{jeff}</g>,
});

export const SCENES: Scene[] = [
  kit("ab-crunch-machine", JS(2.4, (u) => ({
    hip: u(300, 350), torso: -60, arm: 0, hands: [u(352, 236), u(346, 238)], elbowDir: [[1, 0.6], [1, 0.6]],
    feet: ft(u(410, 442), u(402, 442)), shadow: null, head: 5,
  }), 0.6)),
  // Jeff faces left, toward the weight stack (Fahad, 2026-12-09). He kneels on the knee pad, shins hanging back
  // off its end, and both hands grip the pull-up handles that hang from the top beam (grip at 405, 148).
  // The near dip handle is drawn again over him, so he is in the machine, not in front of it.
  kit("assisted-pull-up-and-dip", <g>{JSL(2.0, (u) => ({
    hip: u(380, 292), torso: -90, arm: 0, hands: [u(404, 150), u(400, 152)], elbowDir: [[-1, 0], [-1, 0]],
    feet: ft(u(436, 380), u(430, 380)), footRot: [80, 80], shadow: null, head: 8,
  }))}<EqPickK name="assisted-pull-up-and-dip" keep={/<rect x="(216\.636|224\.71|225\.047|223\.903|224\.307)"[^>]*\/>/g} /></g>),
  kit("back-extension", JS(2.75, (u) => {
    // Feet planted flat on the slanted foot plate (its top runs at 45 degrees), calves under the roller,
    // thighs on the hip pad (Fahad, 2026-12-09).
    const H = u(261, 191), A = u(124, 329);
    const d = [H[0] - A[0], H[1] - A[1]], L = Math.hypot(d[0], d[1]), t = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
    const dir = [d[0] / L, d[1] / L], fr = [-dir[1], dir[0]];
    const SH: P = [H[0] + dir[0] * 39, H[1] + dir[1] * 39];
    const hand = (k: number): P => [SH[0] + fr[0] * 15 - dir[0] * (4 + k), SH[1] + fr[1] * 15 - dir[1] * (4 + k)];
    return {
      hip: H, torso: t, arm: 0, hands: [hand(0), hand(2)], elbowDir: [[fr[0] - dir[0], fr[1] - dir[1]], [fr[0] - dir[0], fr[1] - dir[1]]],
      feet: ft(A, [A[0] - 2, A[1] - 2]), footRot: [45, 45], head: (t + 90) * 0.85, shadow: null,
    };
  })),
  kit("cable-row", JS(2.6, (u) => ({
    hip: u(252, 378), torso: -80, arm: 0, hands: [u(360, 340), u(355, 342)], elbowDir: [[0, 1], [0, 1]],
    feet: ft(u(322, 418), u(316, 420)), kneeDir: [[0.3, -1], [0.3, -1]], footRot: [-70, -70], shadow: null,
  }))),
  kit("cable-station", JS(2.16, (u) => ({
    hip: u(127, 335), torso: -90, arm: 0, hands: [u(222, 252), u(218, 254)], elbowDir: [[0, 1], [0, 1]],
    feet: ft(u(130, 490), u(120, 490)), shadow: null,
  }))),
  kit("captain-s-chair", JS(2.2, (u) => ({
    hip: u(322, 253), torso: -90, arm: 0, elbow: 90, armFar: 0, elbowFar: 90,
    feet: ft(u(404, 330), u(398, 332)), kneeDir: [[1, 0], [1, 0]], footRot: [15, 15], shadow: null,
  }))),
  kit("chest-press", JS(2.75, (u) => ({
    hip: u(300, 330), torso: -95, arm: 0, hands: [u(428, 200), u(424, 202)], elbowDir: [[0, 1], [0, 1]],
    feet: ft(u(420, 424), u(410, 424)), shadow: null,
  }))),
  kit("dumbbell-rack", JS(2.8, (u) => ({
    hip: u(35, 152), torso: -90, arm: 2, elbow: 140, armFar: -4, elbowFar: 10,
    handProps: [<Dumbbell across={false} />, null], feet: ft(u(37, 353), u(27, 353)), shadow: null,
  }))),
  kit("elliptical", JS(2.5, (u) => ({
    hip: u(258, 240), torso: -88, arm: 0, hands: [u(360, 142), u(355, 146)], elbowDir: [[0, 1], [0, 1]],
    feet: ft(u(300, 382), u(185, 408)), footRot: [-10, 0], shadow: null,
  }))),
  kit("exercise-bike", JS(3.3, (u) => ({
    hip: u(262, 188), torso: -52, arm: 0, hands: [u(402, 166), u(396, 168)], elbowDir: [[0, 1], [0, 1]],
    feet: ft(u(276, 428), u(236, 362)), footRot: [10, 15], shadow: null, head: -8,
  }))),
  kit("hack-squat", JS(2.4, (u) => ({
    hip: u(310, 262), torso: -133, arm: 0, hands: [u(322, 262), u(316, 264)], elbowDir: [[-0.3, 1], [-0.3, 1]],
    feet: ft(u(427, 316), u(420, 322)), kneeDir: [[0.3, -1], [0.3, -1]], footRot: [-41, -41], shadow: null, head: -25,
  }))),
  kit("hip-abductor-and-adductor", JS(2.2, (u) => ({
    // Knees bent, the outside of the knees against the moving pad, feet down (Fahad, 2026-12-09).
    hip: u(316, 372), torso: -105, arm: 10, elbow: 50, armFar: 4, elbowFar: 50,
    feet: ft(u(418, 440), u(412, 442)), kneeDir: [[1, -0.6], [1, -0.6]], shadow: null,
  }))),
  // Barbell: back squat from the front, the bar across the upper back.
  // A flat, straight-on barbell behind his shoulders (Fahad, 2026-12-09: the art's bar was drawn at a slant).
  kit("barbell", <g><FlatBarbell y={302} x0={70} x1={530} />{JF(3.0, (u) => ({
    hip: u(300, 437), arms: [40, 40], hands: [u(222, 300), u(378, 300)], elbowDir: [[-1, 1], [1, 1]],
    feet: ft(u(255, 575), u(345, 575)), kneeOut: 0.6, shadow: null,
  }), 0.3)}</g>, null),
  // Battle ropes: half squat, waves with one hand up and one down. Picture coords = the old picture's.
  kit("battle-ropes", JS(2.6, (u) => ({
    hip: u(55, 330), torso: -35, arm: 0, hands: [u(193, 355), u(188, 300)], elbowDir: [[0, 1], [0, 1]],
    feet: ft(u(95, 374), u(85, 374)), shadow: null, head: 44,
  }), 0.5), { x: 96, y: 24, w: 550 }),
  // Bench: seated dumbbell press on the end of a flat bench (old picture coords).
  kit("bench", JS(3.0, (u) => ({
    hip: u(300, 370), torso: -90, arm: 155, armFar: 150,
    handProps: [<Dumbbell across={false} />, <Dumbbell across={false} />],
    feet: ft(u(420, 525), u(410, 527)), shadow: null,
  })), { x: 42, y: 201, w: 516 }),
  // Dumbbell: lateral raise from the front (the old picture has no floor dumbbells).
  kit("dumbbell", <F p={{ hip: [84, 72], arms: [90, 90], handProps: [<Dumbbell />, <Dumbbell />] }} />, null),
  // Exercise mat: crunch, reaching to the knees (old picture coords).
  kit("exercise-mat", JS(3.0, (u) => ({
    hip: u(345, 318), torso: -150, arm: 0, hands: [u(340, 262), u(334, 266)], elbowDir: [[0, -1], [0, -1]],
    feet: ft(u(420, 330), u(412, 332)), kneeDir: [[0.3, -1], [0.3, -1]], shadow: null, head: -40,
  }), 0.5), { x: -50, y: 23, w: 700 }),
  // Foam roller: legs on the roller, hands on the floor behind (old picture coords).
  kit("foam-roller", JS(2.6, (u) => ({
    hip: u(330, 350), torso: -151, arm: 0, hands: [u(200, 405), u(193, 405)], elbowDir: [[-1, 0], [-1, 0]],
    feet: ft(u(510, 315), u(505, 318)), footRot: [-80, -80], shadow: null, head: -60,
  })), { x: 214, y: 192, w: 398 }),
  // Folded towel: lunge, back knee down on the towel (old picture coords).
  kit("folded-towel", JS(3.0, (u) => ({
    hip: u(290, 363), torso: -90, arm: 2, armFar: -2,
    feet: ft(u(430, 521), u(180, 492)), footRot: [0, 50], kneeDir: [[1, 0], [0, 1]], shadow: null,
  })), { x: 178, y: 435, w: 171 }),
  // Hip thrust machine: upper back on the pad, hips up under the pad, feet on the base.
  // Bottom of the thrust: hips resting on the seat, upper back on the pad (Fahad, 2026-12-09: as the old one).
  kit("hip-thrust-machine", JS(2.8, (u) => ({
    hip: u(302, 290), torso: -163, arm: 0, hands: [u(300, 270), u(294, 272)], elbowDir: [[0, -1], [0, -1]],
    feet: ft(u(430, 323), u(422, 323)), kneeDir: [[0.3, -1], [0.3, -1]], shadow: null, head: -80,
  }))),
  // Incline bench: dumbbell press, arms straight up.
  kit("incline-bench", JS(2.8, (u) => ({
    hip: u(333, 321), torso: -143, arm: 178, armFar: 174,
    handProps: [<Dumbbell across={false} />, <Dumbbell across={false} />],
    feet: ft(u(472, 433), u(464, 433)), shadow: null, head: -40,
  }))),
];
