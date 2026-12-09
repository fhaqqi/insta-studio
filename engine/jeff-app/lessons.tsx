// Every lesson Jeff (ios/lesson-art, 2026-12-09). One file per group; lessons.mjs --lessons <file> renders one group.
import type { LessonJeff } from "./lesson-render";
import { LESSONS as SAMPLE } from "./lessons-sample";
import { LESSONS as CURLS } from "./lessons-curls";
import { LESSONS as FLOOR } from "./lessons-floor";
import { LESSONS as MACHINES } from "./lessons-machines";
import { LESSONS as GYM } from "./lessons-gym";
import { LESSONS as RASTER } from "./lessons-raster";

export const LESSONS: LessonJeff[] = [...SAMPLE, ...CURLS, ...FLOOR, ...MACHINES, ...GYM, ...RASTER];
