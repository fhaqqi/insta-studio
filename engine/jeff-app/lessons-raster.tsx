import { SCENES } from "./scenes-machines";
import type { LessonJeff } from "./lesson-render";

// s3-l7g seated cable row: these two blocks are one flat image each (Jeff baked into the machine picture).
// The old machine and Jeff are hidden and the app's seated cable row picture (jeff-cable-row: the app's
// machine art with the rig's Jeff, no disc) is drawn in the same place, the same height.
const row = SCENES.find((s) => s.name === "jeff-cable-row")!.draw;

export const LESSONS: LessonJeff[] = [
  { file: "s3-l7g/A_s3-l7g_1_0", cut: [], draw: row, cover: [134, 206, 135, 126, "clear"], box: [137, 211, 128.5, 118] },
  { file: "s3-l7g/A_s3-l7g_7_0", cut: [], draw: row, cover: [134, 12, 134, 122, "#ffe7de"], box: [139, 16, 124.5, 114] },
];
