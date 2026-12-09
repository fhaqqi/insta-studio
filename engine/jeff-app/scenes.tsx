// Every app picture. One file per group, so the groups can be posed apart; export.mjs --scenes picks one file.
import { Scene } from "./lib";
import * as approved from "./scenes-approved";
import * as floor from "./scenes-floor";
import * as standing from "./scenes-standing";
import * as machines from "./scenes-machines";
import * as kit1 from "./scenes-kit1";
import * as kit2 from "./scenes-kit2";
import * as extras from "./scenes-extras";
export type { Scene };
export const SCENES: Scene[] = [approved, floor, standing, machines, kit1, kit2, extras].flatMap((m) => m.SCENES);
