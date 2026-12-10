# Jeff: the canonical build

Jeff is the Kettlebud beginner. Fahad approved this build on 2026-11-23 ("new Jeff", first used in
`reels/swings-eight-weeks`). **Every video uses this Jeff. Import `Jeff.tsx`; never redraw him.**
If a reel needs a pose he can't do yet, add the pose to the pose library in `Jeff.tsx`, not a new drawing.

Files in this folder (copied into every new reel by `scripts/new-reel.sh`):

| File | What |
|---|---|
| `Jeff.tsx` | Jeff (exported as `Jeff`, also `JeffV2`), the `JeffPose` type, the front view `JeffFront` with `JeffFrontPose`, the form-cue kettlebell `FormBell`, and the pose library |
| `Coach.tsx` + `art.ts` | Kettlebud the coach, drawn only from the exported Figma pose vectors (Idle, Hello, Cheer) |
| `JEFF.md` | this file |

## How he is built

**Style:** flat, filled shapes with no outlines. Each arm and leg is **one smooth outline**
(`limbPath`) through its joints, with tapered sides, a rounded bend at the knee and elbow, and
half-round end caps. Never draw separate joint circles, crease lines, dots or laces: they read as
stray points.

**Rig (figure units).** The floor is at y = 150. He faces right (+x).

| Part | Rule |
|---|---|
| Ankles | near (86, 142) and far (81, 142) by default. Feet never slide. Only `pose.feet` (walk, sit) moves them |
| Knees | two-bone IK from the hip to the ankle, thigh 38 and shin 34; knees bend forward (+x) unless `kneeDir` sets the direction (lying and seated poses) |
| Hip | `pose.hip`, the one point the whole pose hangs on. Both legs start from the same hip |
| Spine | straight from the hip, length 45, at `pose.torso` degrees (-90 upright, -24 deep hinge) |
| Shoulder pivot | 6 units below the top of the spine, so the collar and neck stay visible |
| Arms | upper arm 23, forearm 22; `pose.arm` degrees from straight down (+ forward); far arm 6 degrees behind unless `armFar` sets it. `elbow` / `elbowFar` bend the forearm (degrees, + forward). `hands: [near, far]` puts a wrist on a point instead (two-bone IK; `elbowDir` says which way each elbow points, default back and down) |
| Neck | 15 units long (r 4.2 to 3.8) from the top of the spine, in the shadow skin tone; a short length shows above the collar |
| Head | radius 15, centred 8 units past the neck top (1 unit back). It turns 0.75 x (torso + 90) degrees unless `head` sets the angle |
| Shoes, shadow, props | `footRot` turns each shoe (degrees, + = toes down). `shadow: [cx, rx]` or `null` (off the floor, on a machine). `handProps: [near, far]` draws a node at each wrist in the hand frame (origin at the wrist, +y along the forearm) |

**Widths (radii):** thigh 8.8 to knee 6.3 to ankle 4.6. Upper arm 5.4 to elbow 4.6 to wrist 3.8.
Hands are smooth ovals (4.3 x 5.2) along the arm. The far limbs are 0.2 to 0.6 thinner and use the
darker far skin tone.

**Clothes**
- **Tee** (`#2f9fd6`): one slab from 1.5 units below the hip to the shoulders, 12 wide at the hips
  and 13.2 at the chest. Its bottom corners are rounded, and its rounded shoulders meet a collar
  4 units either side of the neck. The sleeve is a short smooth limb over the top 9 units of the arm.
- **Shorts** (`#33435f`, far leg `#28354c`): a round pelvis piece (r 12.3) under the tee plus a
  leg that ends halfway down the thigh in a **straight hem** (square end, never rounded; Fahad,
  2026-12-09). The tee hem covers the waistband, so the torso and legs line up at the hip.
- **Tee in a squat, hinge or seat:** when the near thigh comes up in front of the belly, the tee ends
  where the thigh's top edge meets the tee's front edge and runs straight back to the seat, so the
  shorts show below it and no tee corner pokes over the thigh (Fahad, 2026-12-09).
- **Sneakers:** white, with a dark sole and the green Kettlebud stripe (`#159447`). The far shoe is
  light grey. No laces.

**Face** (head-local, facing +x):
- brown hair cap (`#4a3a33`) with a smooth fringe, no spikes
- an ear with one inner curve
- one brow line, and one eye with a highlight that blinks (`blink(f, 19)`)
- a soft nose bump with no outline, and a blush
- `effort` 0 = smile; `effort` 1 = lowered brow, squinted eye and a flat mouth. Use effort at the
  hard part of a rep (for example the bottom of a swing: `1 - ramp(k, 0.15, 0.55)`).

**Palette:**
- skin `#f4c9a4` and shadow `#e2ad85`; far limbs `#dcab84`
- tee `#2f9fd6` and shade `#2582b4`; shorts `#33435f` and `#28354c`
- hair `#4a3a33`, ink `#24201e`, blush `#f29a9a`
- shoe `#ffffff` / far shoe `#d9dee6`, sole `#3a3f4a`, stripe `#159447`

## Poses (in `Jeff.tsx`)

| Pose | Values |
|---|---|
| `JEFF_REST` | hip (84, 72), torso -88, arm 4. Standing, bell hanging |
| `JEFF_HINGE` | hip (66, 82), torso -24, arm -28. Hips back, bell between the legs |
| `JEFF_BELL_FORWARD` | hip (84, 72), torso -88, arm 95. Bell at chest height |
| `jeffSwing(k)` | a full kettlebell swing, k 0 to 1 (use a cosine cycle of about 40 frames) |
| `jeffGobletSquat(sq)` | goblet squat, sq 0 to 1 |
| `jeffWalk(ph)` | walk cycle in place, ph 0 to 1 is one stride (about 34 frames). Scroll the world past him (about 7 px a frame at scale 4.4) |
| `jeffSit(slump)` | sitting on a seat about 46 units high (hip (50, 104), feet forward); slump 0 to 1 leans back. Draw the seat behind him |
| Jump | `lift` in figure units. Keep it at 12 or less under a wall board, or his head covers the board |

## Front view (`JeffFront`)

The same Jeff seen from the front, for moves that read best face on (shoulder press, arm circles,
lat pulldown, pull-up, chin-up, farmer's march, jumping jack). Same palette, limb widths and
`limbPath` limbs. Side a (viewer left) is Jeff's right, in the near tones; side b uses the far tones.

| Part | Rule |
|---|---|
| Hip | `pose.hip`, standing (84, 72) (`JEFF_FRONT_REST`); hip joints 6.5 either side |
| Legs | IK to `feet` (default ankles (75, 142) and (93, 142)); knees point out by `kneeOut` (0.35) |
| Torso | 45 up from the hip, tilted by `lean` degrees; shoulder pivots 12 either side, 6 below the top |
| Arms | `arms: [a, b]` degrees out from straight down (0 hanging, 90 out to the side, 180 overhead); `elbows` bend; `hands` sets wrists by IK with `elbowDir` |
| Clothes | tee 13.4 wide at the hips and 14.2 at the chest, short sleeves, a shaded strip on side b; shorts pelvis plus two square-hem legs |
| Face | both ears, hair cap with a fringe, two brows, two eyes with highlights, nose, two blushes; `effort` as in the side view |
| Other | `lift`, `head` (tilt), `shadow`, `handProps`, `footUp` (shoe turned up for a step) |
| Clothes | the `clothes` prop on `<JeffFront>` swaps the tee and shorts colours (`tee`, `teeS`, `shorts`, `shortsS`), e.g. the plain "Then" Jeff of the app's Then and now art |

## App pictures (`engine/jeff-app/`)

Every Jeff picture in the Kettlebud iOS app is drawn by this rig (Fahad, 2026-12-09: "anywhere we
have Jeff, to use the new and improved Jeff"): the 92 `jeff-*` and `jeff-kit-*` thumbnails, the Body
Weight equipment picture, the Better Form focus picture, the paywall squat figure and the empty
Then and now art. `engine/jeff-app/` holds one scene per picture, in groups (`scenes-approved`,
`-floor`, `-standing`, `-machines`, `-kit1`, `-kit2`, `-extras`; `scenes.tsx` lists them all),
helpers in `lib.tsx`, and flat props plus the app's own equipment art `Eq` in `props.tsx`.
`export.mjs` renders them:

```
cd engine/jeff-app && npm install
node export.mjs --assets "<app repo>/ios/assets" --out out [--scenes scenes-floor.tsx] [--only jeff-squat] [--install]
```

It measures each drawing, fits it on the picture's pale disc (600 x 600 PNG, colour from
`discs.json`), and with `--install` copies the result over the app file (`ios/assets/ui/jeff-*.png`;
the SVG scenes go to `ui-large/` and `paywall/`, with a 120 px PNG copy where the app has one).
Then run the app's `ios/scripts/import-assets.mjs`. Needs `resvg` (`brew install resvg`).
Kit pictures (`jeff-kit-*`) draw the equipment from the app's `ios/assets/ui-large/eq-<name>.svg`
at full size and place Jeff on it with `at()`. Draw that art as a plain `<g>` with its disc removed
(as `Eq` does): a nested `<svg>` makes the fit measure the whole 40 x 40 square, and the picture
comes out small. With `at()`, set `shadow: null` unless the floor passed to `at()` is the real floor.
A scene may set `bg: null` (no disc), `box` (a canvas other than 600 x 600), `out: "svg"` with
`dest`, and `extra` (more PNG sizes). Never redraw Jeff in a scene; if a pose needs a new
joint control, add it to `JeffPose` or `JeffFrontPose` as an optional field.

**Form cue pictures.** The 128 `ios/assets/cues/cue-*.png` (400 x 320, good and fault pairs) also
show this Jeff. `cues-squat`, `cues-a` to `cues-d` and `cues-x.tsx` hold one Jeff per cue;
`cue-render.tsx` draws the old Figma art from `cue-overlays/` (`index.json` maps each cue to its
under and over cell: floor, machine, arrows, badge, label), then Jeff between them.

```
node cues.mjs --assets "<app repo>/ios/assets" --out out --scenes cues-a.tsx [--only cue-bridge-glutes-lift-good] [--install]
```

It also writes `<name>.cmp.png` (old | new | old over new) and `<name>.jeff.svg` (Jeff alone, in
the 200 x 160 Figma frame, for the Form Cue masters). The top views, hand close-ups and the pace
gauge have no rig Jeff and keep the old art.

**Lesson pictures.** The Jeff in the app's lesson art blocks (`ios/lesson-art/<lesson>/A_*.svg`, SVG
exports from Figma) is also this rig (Fahad, 2026-12-09). `lessons.mjs` keeps each block, cuts the
old Jeff layers and draws the rig's Jeff in the same layer position. The `lessons-*.tsx` groups
(`lessons.tsx` lists them all) give per block the old layers to cut (`cut`: Figma id, `@g:N` or
`@kids:N:a-b`), layers inside the cut to keep (`keep`; green `#159447` arrows are kept by
themselves), the drawing, and the place: `auto` fits the old figure's box, `page` uses the block
units; `floor` (a rect id) stands an `auto` drawing on that rect, e.g. the treadmill belt. Gym-goers keep their own tee colour (`recolor`). Flat image blocks use `cover` and `box`. Hands and feet must touch what holds them (floor, belt, box): check this after each change (Fahad, 2026-12-10).
`lesson-lib.tsx` has the shared helpers (`page`, `side`, `pushUp`).

```
node lessons.mjs --art "<app repo>/ios/lesson-art" --assets "<app repo>/ios/assets" --out out [--lessons lessons-curls.tsx] [--only A_s4-l1_1_0] [--from <original lesson-art>] [--install]
```

The lesson Form cue frames are scaled copies of the 200 x 160 Form Cue frame. `lesson-cues.mjs`
puts the approved cue art from `cues.mjs` (its `<name>.svg` output) into each frame's `Figure`
group, without the view label (`LESSON_CUES` maps block and frame to cue):

```
node lesson-cues.mjs --cues <cues.mjs out> --art "<app repo>/ios/lesson-art" --out out [--from <original lesson-art>] [--install]
```

A fresh Figma export of a lesson block brings the old Jeff back: run both tools with `--install`
after each export. Use `--from` with an untouched export, because the tools cut the old Jeff by its
Figma layers.

## Scale and placement

- On a 1080 x 1920 reel, use scale **4.4** (about 710 px tall when upright), with the floor at y 1450.
- Keep his head below wall boards that end at y 670.
- The coach (`Coach.tsx`) uses scale 3.0, and his origin is the middle of his base.

## Rules that come with him

- Jeff does the exercise. The coach only coaches, and appears only on lines that say "coach".
- The kettlebell is the form-cue yellow bell (`FormBell`, r 10 standard, 7 light, 14 heavy).

## Pose changelog

- 2026-12-09: front view `JeffFront`; optional `armFar`, `elbow`, `elbowFar`, `hands` (arm IK), `elbowDir`, `kneeDir`, `footRot`, `head`, `shadow`, `handProps` in `JeffPose`; square shorts hems and the tee cut at the thigh (Fahad); `engine/jeff-app` renders the app pictures. `clothes` on `JeffFront`. Reels that set none of the new fields look the same except the hems.
  Later the same day: `round` (back curve, |round| 6 at most), `shrug`, `neck` (head and neck turn in degrees, for bridges), `torsoLen` (one picture only, the preacher curl), `propOver` (near hand prop drawn over the hand).

- 2026-11-29: optional `eyes` prop on `<Jeff>` (0 = closed, asleep; 1 = open). Default still blinks. First used in `reels/sleep-gains`.
- 2026-11-26: `feet` override in `JeffPose` (ankle positions, used by walk and sit), plus `jeffWalk` and `jeffSit`. First used in `reels/after-dinner-walk`. The look is unchanged.
