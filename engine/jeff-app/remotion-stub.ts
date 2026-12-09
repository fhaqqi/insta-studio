// Stand-in for remotion's random() so Jeff.tsx bundles outside a reel (stills only: no blinking).
export const random = (seed: string | number) => {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 100000) / 100000;
};
