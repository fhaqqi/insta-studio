import React from "react";
import { S, F, P } from "./lib";
import { Dumbbell } from "./props";
import type { JeffPose } from "../template/src/characters/Jeff";

// Helpers for the lesson Jeff files (lessons-*.tsx). See lesson-render.tsx and lessons.mjs.
export const DBend = <Dumbbell across={false} />;

// Page placement: Jeff drawn at scale k with his origin at (ox, oy) in the block's own units; mir = faces left.
// u() turns block units into figure units, so poses can be read straight off the old picture.
export type U = (x: number, y: number) => P;
export const page = (k: number, ox: number, oy: number, mir = false) => {
  const m = mir ? -1 : 1;
  const u: U = (x, y) => [(x - ox) / (m * k), (y - oy) / k];
  const wrap = (n: React.ReactNode) => <g transform={`translate(${ox} ${oy}) scale(${m * k} ${k})`}>{n}</g>;
  return { u, wrap };
};
export const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
export const side = (k: number, ox: number, oy: number, mir: boolean, f: (u: U) => JeffPose) => {
  const { u, wrap } = page(k, ox, oy, mir);
  return wrap(<S p={{ shadow: null, ...f(u) }} />);
};
// Push-up on a raised surface or the floor: body line from the ankle through the hip, hands under the shoulder
// on the surface top (block units). k from the old leg length.
export const pushUp = (k: number, mir: boolean, ankle: P, hip: P, top: number, handX?: number) =>
  side(k, hip[0], hip[1], mir, (u) => {
    const H0 = u(...hip), A = u(...ankle);
    const L = Math.hypot(H0[0] - A[0], H0[1] - A[1]); const d: P = [(H0[0] - A[0]) / L, (H0[1] - A[1]) / L];
    const H: P = [A[0] + 71.6 * d[0], A[1] + 71.6 * d[1]]; // straight legs: the hip sits one leg length up the old body line
    const SH: P = [H[0] + 39 * d[0], H[1] + 39 * d[1]];
    const ty = u(0, top)[1] - 2; const hx = handX === undefined ? SH[0] + 1 : u(handX, 0)[0];
    return {
      hip: H, torso: deg(H, SH), arm: 0, hands: [[hx, ty], [hx - 4, ty]], elbowDir: [[-1, 0], [-1, 0]],
      feet: [A[0], A[1], A[0] - 3, A[1]], footRot: [65, 65], head: 0.85 * (deg(H, SH) + 90),
    };
  });
