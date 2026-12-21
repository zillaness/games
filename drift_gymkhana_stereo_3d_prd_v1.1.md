---
file: drift_gymkhana_stereo_3d_prd_v1.1.md
version: 1.1
author: Sam Cao
created: 2026-12-20
last_updated: 2026-12-20
description: PRD for a playable third-person stereoscopic 3D demo of Drift Gymkhana on the PlayStation 3D Display, box car first, Blender cars second; signed off, with build notes for demo v0.1.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# PRD: Drift Gymkhana stereo 3D demo (chase cam)

Status: SIGNED OFF (Sam: "go", 2026-12-20). Phase 0 is built as `drift_gymkhana_3d_demo_v0.1.html`. The kill gate is open: Sam has not tried it on the display yet.

## Sam's asks (2026-12-20)

- Try the drifting in 3D, using Blender assets, as a demo.
- Camera behind the car, third-person point of view.
- Attached: the stereoscopic 3D spec for the Sony PlayStation 3D Display (Half-SBS, 1920x1080, 60 FPS).
- Answers to the three forks: playable stereo game; placeholder box car first; motion from the game.

## Where things stood before the demo

- The game is one HTML file (v1.22, 7,721 lines, 621 KB). Everything is drawn with canvas 2D through one top-down camera transform in `render()`.
- Physics is 2D with a height channel already in place: `car.z`, `car.vz`, jump launch and landing, decks at a height.
- The ground is painted into 512 px tiles and skid marks are stroked into those tiles. Cones, the grass island, the donut pylon and the lot walls are plain data.
- Smoke and sparks are lists of particles with world positions.
- There are no 3D car models. The 3D cars brief (v1.0, Dec 14) is not started, and it assumed the camera is always above the car, so it asks for nothing on the tail or sides.
- The stereo spec describes an offline pipeline (render two eyes, encode an MP4). Its camera rules and its disparity formula carry over to a real-time shader.

## Problem

Sam wants to find out whether Drift Gymkhana's drifting is fun and readable from behind the car in real stereoscopic depth on his 3D display, before spending effort on car models.

## What Phase 0 is

A fork of v1.22 whose gymkhana lot runs as a free drive drawn in real time as Half-SBS: left eye in the left 960 x 1080, right eye in the right 960 x 1080, each squeezed 50% so the display's Side-by-Side mode restores 16:9.

### Stereo

- Two parallel cameras with off-axis projection, same orientation and height, no toe-in. Only the horizontal projection differs between the eyes.
- The spec's disparity formula in the vertex shader as written: `shift = 0.019 * tanh(1.08 * (1 - convergence / d))`, `x = focalScale * x + eye * d * shift`. Total disparity is capped at about 1.9% of the width (36.5 px on 1920).
- Default convergence: the car sits at screen depth. The lot recedes behind the screen. Cones, smoke and sparks between the camera and the car come forward of it.
- Live tuning keys with an on-screen readout: convergence, depth strength, swap eyes, stereo on/off.
- Stereo off draws one full-width view, for an ordinary monitor and GitHub Pages.

Known comfort risk: the ground between the camera and the car is in front of the screen and is cut by the bottom edge of the frame. Measured at the defaults: 0.96% of the width, crossed, at the bottom edge; the horizon sits 1.5% behind. Pulling the convergence closer (`[`) removes the bottom-edge pop-out at the cost of things coming out of the screen. That trade is Sam's to make on the display.

### Chase camera

- About 6.5 m behind and 2.4 m above the car (a little further and higher with speed), aimed 2 m ahead of it. No roll.
- Three follow modes on `B`: Velocity (default: the camera looks where the car is travelling, so the car visibly rotates in a slide), Heading (locked to the tail), Blend.
- Smoothed yaw. Convergence follows the car's distance smoothly, never in a step.

### Scene

- Ground: the game's own painted tiles as textures, refreshed when skids land on them.
- Lot walls, the grass island's tire wall and the donut pylon as simple shapes; cones as 3D cones that lie where the game puts them once hit.
- Car: a box car at the game's footprint for the chosen body and paint, with wheels (fronts steer, all spin), tail lamps that light under braking, and a wing on the bodies that have one.
- Smoke and sparks as camera-facing quads. A sky gradient, light poles, shipping containers and warehouses outside the lot for far parallax.
- One directional light, flat shading, a blob shadow under the car and cones. No bloom, no reflections.

### HUD and input

- A small HUD in both eyes at screen depth, kept to the top of the picture where the scene behind it is far: speed, drift score and chain, popups, and the stereo readout.
- Controls unchanged (keyboard and gamepad with rumble).
- Menus are 2D. Esc returns to the normal 2D title menu over the top-down view.

## Success criteria

1. On the PlayStation 3D Display in Side-by-Side mode with the glasses: the car reads as a solid object at the screen, the lot recedes, cones and smoke pass in front of the car, and the eyes are the right way round at default settings. **Open: Sam's check.**
2. Five minutes of driving at the default depth without eye strain, or a comfortable setting within reach of the tuning keys. **Open: Sam's check.**
3. 60 FPS at 1920 x 1080 on the workstation (RTX 3090). **Open: not measurable in the cloud (no GPU).**
4. The car drives exactly as v1.22 does. **Met:** same inputs and random stream, 3,300 steps on each of the five physics models: car and cone states identical to v1.22 to the last bit, with the 3D view on and off.
5. Automated stereo checks pass. **Met** (see Tests).

## Kill gate

Is drifting from behind fun with a box car on the gymkhana lot? If it is not, stop here: no car models, no other maps.

## Out of scope for Phase 0

Blender car models; every map except the gymkhana lot (they still run in 2D); CPUs, races, traffic, weather and night in the 3D view, damage; decks and ramps; stereo menus and the full HUD; replays and attract mode; a pre-rendered video; touch controls; sound changes.

## Constraints

- Single HTML file, vanilla JS, no build step, no external assets. WebGL2 is a browser API, so it fits.
- Gamepad calls stay inside try/catch.
- Revision control naming and metadata.
- Builds go to `zillaness/games` on `claude/drift-gymkhana`, and to its own path on gh-pages for testing.
- The browser must be fullscreen at exactly 1920 x 1080 device pixels for the halves to line up. The HUD warns when the picture is any other size.

## Decisions (approved by Sam's "go", 2026-12-20)

1. **Renderer:** hand-written WebGL2 inside the file, no library. Consequence: in Phase 1 the Blender cars reach the game through a Blender export script that writes compact mesh data into the HTML, not through glTF files.
2. **Where it lives:** a separate demo file forked from v1.22. Consequence: if the demo passes, merging it into the main game is its own piece of work.
3. **Motion:** the car is driven live by the game's real physics. No recorded run, replay or attract loop in Phase 0.

## Build notes (demo v0.1, 2026-12-20)

What differs from the draft, and why:

- **It opens on the title menu, not straight into driving.** The fork is the whole game. The title screen opens on the gymkhana lot and says what the 3D demo does; Start (Enter) begins the free drive in 3D. This keeps car, paint and physics selection for free. Other maps still play in 2D.
- **Ground sharpness.** The draft said the tiles nearest the car would be re-baked at a higher scale. Re-baking as the car moves would hitch every few metres, so the whole lot paints at 16 px per metre (was 8) and the shader adds fine grain that is fixed to the ground. Painted lines are still soft from 2.4 m up.
- **The box car is 9 cm narrower each side than the footprint** so the tyres show past the body. Collisions are unchanged (they never used the drawing).
- **START lettering turned round.** It was painted to read from the far side, which is upside down from behind the car. The 2D view now shows it rotated the other way.
- **Own save.** The demo stores its settings under its own key, so it never changes the real game's settings or records. The 3D settings (depth, convergence, camera, eye order) are remembered too.
- **In 3D the lot is a free drive:** the course objectives are skipped and the drift score counts from the first metre. `3` switches to the normal 2D view, where the timed course runs as usual.
- Field of view is about 67 degrees across (focal scale 1.5). Fog starts at 20 m.

Keys: `3` 3D/2D, `1` stereo/mono, `[` `]` convergence (0.30x to 3x of the car's distance), `-` `=` depth (0 to 3.0%, default 1.9%), `X` swap eyes, `B` camera, `H` readout, `F` fullscreen.

A bug the stereo test caught before release: the ground outside the lot overlapped the lot's last 6 m, and the two surfaces flickered against each other differently in each eye. Fixed; the test now holds the two halves to the same picture when depth is 0.

## Plan

**Phase 0:** done, waiting for Sam's kill-gate call.

**Phase 1 (only after the kill gate passes): Blender assets**
- Amend the 3D cars brief for a chase camera: tail, rear glass, wing, lamps and sides now matter.
- Build the Rotary Coupe in Blender (needs Blender open with its MCP server started), write the export script, replace the box car.

**Later, each with its own PRD if wanted:** circuits with walls, decks and jumps; CPUs; the full HUD and menus in stereo; a pre-rendered Half-SBS clip of a recorded run through the spec's offline pipeline.

## Tests (in `harness/`)

- `d3_phys.py v1.22.html demo.html`: the same seeded random stream and scripted inputs in v1.22, the demo in 2D and the demo in 3D, on five physics models. Result: identical.
- `d3.py demo.html tests/d3_stereo.js`: coloured markers at known depths, measured in the rendered pixels of each half.
  - both eyes see every marker; vertical disparity under 0.5 px;
  - 0 px at the convergence distance, on and off the axis;
  - nearer is crossed, farther is uncrossed;
  - largest measured disparity 1.895% of the width (marker 0.7 m from the lens);
  - every marker within 0.6 px of the spec's formula;
  - swapping eyes swaps the halves; depth 0 is flat;
  - full scene: with depth 0 the halves are the same picture (17 of 1,036,800 pixels differ by more than a few levels, single pixels on edges); with depth on they differ.
- `d3.py demo.html tests/d3_drive.js`: a scripted drift with frames saved for a look.
- `tests/ui_d3.py demo.html`: keyboard walkthrough with the live loop (start, tune, mono, pause, resume, 2D and back, restart, settings kept after a reload): no page errors.
- `tune.js` and `touge.js` from the existing harness run on the demo with every car finishing (they are random run to run, so they are a smoke test, not a comparison).
- Not tested: frame rate on real hardware, and anything on the physical display.

## Open questions

- Chase distance, height and field of view are first guesses.
- Whether the ground near the bottom edge is comfortable at the default convergence.
- Whether the box car should lean and squat. Left out.
- Gamepad buttons for the 3D settings: none yet, keyboard only.

## CHANGELOG
- v1.0 (2026-12-20): First draft from Sam's ask and his answers to the three forks.
- v1.1 (2026-12-20): Signed off ("go"). Build notes, test results and the deviations from the draft for demo v0.1.
