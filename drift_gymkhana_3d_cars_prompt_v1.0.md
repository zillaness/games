---
file: drift_gymkhana_3d_cars_prompt_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-14
last_updated: 2026-12-14
description: Brief for building Blender 3D versions of Drift Gymkhana's seven cars from the game's 2D top-down art, for pre-rendered sprites and a possible top-down 3D view.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Brief: 3D Blender models of the Drift Gymkhana cars

## What this is

Drift Gymkhana is a top-down driving game (drifting, racing, rallycross, a drag strip) that runs as one HTML file in a browser. Its seven cars are drawn in 2D with canvas code, seen straight from above. I want a 3D Blender model of each car that looks like its 2D drawing from above and has a believable shape from the side. The models will be used two ways, both still looking down on the car:

1. **Pre-rendered sprites.** Render each car from directly above to replace the flat canvas drawings with shaded 3D-looking ones.
2. **A possible 3D top-down view later.** The game may draw real-time models with a camera above the car, possibly tilted a little. The models must be light enough to embed in a single HTML file.

The camera is always above the car. The roof, hood, deck, glass, wings and wheel arches matter most. The underside needs nothing, and the sides only need to read well at a slight tilt.

## What's in this package

| File | What it is |
|---|---|
| `sprites/<id>.png` | Each car drawn by the game at 160 px per metre, stock paint, wheels straight, nose pointing right, transparent background. The soft dark rectangle under each car is the game's drop shadow, not part of the body. |
| `sprites/<id>_steer.png` | The same with the front wheels steered (0.45 rad), to show which wheels steer and where they pivot. |
| `sprites/meta.json` | Per car: name, half length `hl` and half width `hw` (metres), wheel track `wheelY`, front axle `a` and rear axle `b` (metres from the centre), stock colours, and the sprite's pixel size. |
| `source/car_drawing_v1.21.js` | The game's drawing code for every car, with exact coordinates in metres. Treat it as the blueprint when a sprite is ambiguous. |
| `contact_sheet.png` | All seven cars on one page. |

Car ids: `fd` Rotary Coupe, `hatch` Hatch, `muscle` Muscle Coupe, `roadster` Roadster, `rsedan` Rally Sedan, `rhatch` Rally Hatch, `truck` Stadium Truck.

## Rules

- **Original designs only.** No manufacturer badges, logos, model names, sponsor marks or number plates with real text. Match the sprite's proportions and features, not any real car, even where a car's look is inspired by a type of real car.
- Footprints must match the game exactly (table below). Heights are yours to set; the game has none. Suggested heights are given.
- One Blender unit = 1 metre. Z is up. **+X is forward (the nose)**, matching the game. The car's left side is +Y and its right side is -Y. Origin of each car at its centre on the ground plane (z = 0 where the tyres touch).
- Keep the drawing's flat, clean look: solid colours, soft bevels, no grime, no texture photos.

## Footprints and wheels (from the game)

Wheel positions are wheel centres in the car frame (x forward, |y| out to the side). "Tyre" is the sprite's wheel rectangle: its length is the tyre's diameter as seen from above and its width is the tread width.

| Car | Body L x W (m) | Front axle x | Rear axle x | Front wheel y | Rear wheel y | Front tyre | Rear tyre | Suggested roof height |
|---|---|---|---|---|---|---|---|---|
| Rotary Coupe (`fd`) | 4.30 x 1.80 | +1.25 | -1.35 | ±0.82 | ±0.86 | 0.66 x 0.26 | 0.66 x 0.30 | 1.23 |
| Hatch (`hatch`) | 4.40 x 1.90 | +1.25 | -1.35 | ±0.86 | ±0.86 | 0.68 x 0.28 | 0.68 x 0.28 | 1.40 |
| Muscle Coupe (`muscle`) | 4.90 x 1.96 | +1.25 | -1.35 | ±0.88 | ±0.90 | 0.72 x 0.28 | 0.72 x 0.36 | 1.30 |
| Roadster (`roadster`) | 3.90 x 1.72 | +1.125 | -1.161 | ±0.80 | ±0.80 | 0.64 x 0.28 | 0.64 x 0.28 | 1.05 at the windscreen top, open top |
| Rally Sedan (`rsedan`) | 4.50 x 1.80 | +1.25 | -1.35 | ±0.86 | ±0.86 | 0.68 x 0.30 | 0.68 x 0.30 | 1.42 |
| Rally Hatch (`rhatch`) | 4.30 x 1.80 | +1.25 | -1.35 | ±0.86 | ±0.86 | 0.68 x 0.30 | 0.68 x 0.30 | 1.45 |
| Stadium Truck (`truck`) | 5.00 x 2.20 over the tyres | +1.60 | -1.55 | ±0.98 | ±0.98 | 0.96 x 0.48 | 0.96 x 0.48 | 1.75, high ride, long-travel suspension |

Check the code for small extras outside the body (wings, bumper tubes, mud flaps); keep them where the code puts them.

## The cars

Colours are the stock paint (hex). "Paint" is the body colour, "Dark" its shade, "Stripe" the livery colour. In the game the player can repaint body and stripe in 12 colours or any colour, so these must stay recolourable (see Materials).

- **Rotary Coupe** (`fd`), paint #f2c318, dark #c4960a. A stylized 90s rotary sports coupe: long low nose with closed pop-up lamp lids, a nose intake and front indicators, a double-bubble roof (two shallow bulges with a dip between), bubble rear glass, a full-width tail-light bar, and a carbon wing on two stands past the tail.
- **Hatch** (`hatch`), paint #e8412c, dark #a82a1a, stripe #f2f2f2. A boxy hot hatch: twin white stripes nose to tail over the roof, square headlamps, a roof spoiler at the top of the hatch, upright tail.
- **Muscle Coupe** (`muscle`), paint #5b2a86, dark #3d1b5c, stripe #f2f2f2. Long hood with a dark scoop, twin stripes nose to tail, the cabin set well back, a short deck, wider rear tyres than front.
- **Roadster** (`roadster`), paint #1f9aa8, dark #136873, stripe #f4f4f4. Small, rounded, open two-seater: dark cockpit with two brown seats (#3a2a22), a silver roll hoop behind them, a low windscreen, round headlamps and round tail lights, one stripe running nose to tail off-centre on the left side.
- **Rally Sedan** (`rsedan`), paint #1d4fb8, dark #143a8a, stripe #f3c623. Three-box rally car: twin stripes nose to tail plus side flashes, a hood scoop, a roof vent, a four-lamp light pod on the nose, red mud flaps behind every wheel, a tall rear wing on the boot.
- **Rally Hatch** (`rhatch`), paint #f1f2f4, dark #c9ccd2, stripe #1f6fd6. Hatchback rally car: same livery layout as the sedan, twin hood vents instead of a scoop, a roof spoiler instead of a boot wing, light pod, mud flaps.
- **Stadium Truck** (`truck`), paint #2f9e44, dark #1f6e2f, stripe #f2f2f2. Short-wheelbase off-road race truck: a short cab, an open bed with a tube frame, four big tyres standing out past the body on visible suspension arms, a curved front bumper tube, hood vents, a stripe from the nose over the roof, a white number panel on the roof, and a wide deck wing on stands at the back. Leave the number panel blank: the game prints each truck's number itself.

## Model requirements

- **Objects per car**, in a collection named after the car id: `<id>_body` (everything that doesn't move), `<id>_wheel_FL`, `_FR`, `_RL`, `_RR`. Each wheel's origin is at its centre so it can spin and the fronts can steer about a vertical axis. Wings, mirrors and the truck's tube frame can be part of the body.
- **Polygon budget** for the 3D view: about 4,000 triangles per car including wheels, about 300 per wheel. Keep a modifier stack (bevel, subdivision) in the .blend if you like, but the exported mesh must have modifiers applied and stay within budget.
- **Materials** (names exactly as written; flat colours, no image textures):
  `Paint` (body colour), `Paint_Dark` (the shade colour, used where the drawing uses "dark"), `Stripe`, `Glass` (#18202b, a little gloss), `Trim` (near-black plastics, #121418), `Carbon` (`fd` wing only, dark with a fine pattern only if it costs nothing), `Head_Lamp` (#fff3b0), `Tail_Lamp` (#8a1010, emissive strength 0 by default), `Tyre` (#111214), `Rim` (#9aa1ab), plus `Seat` for the roadster. Paint, Paint_Dark and Stripe must be the only places those colours appear, so the game can recolour them.
- Shade smooth with auto-smooth or weighted normals; no shading seams on the roof and hood.

## Renders (for the sprites)

Write one Blender Python script, `render_sprites_v1.0.py`, that renders every car so reruns are one command. For each car:

- Orthographic camera straight down, nose pointing right (+X to the right of the image), **160 px per metre**, canvas the same size as that car's sprite in `meta.json` so old and new sprites line up pixel for pixel. Transparent background, no ground, no shadow on the ground (the game draws its own shadow).
- Lighting that reads from above: a soft key from slightly forward and to the left plus a gentle fill, so the roof and hood show curvature. Aim for the drawings' look: clean, bright, a soft highlight down the middle of the roof.
- Output per car, named `<id>_<pass>_v1.0.png`:
  - `full`: the whole car in stock colours.
  - `body`: everything except the four wheels.
  - `wheel`: one front wheel alone, centred, same scale (the game rotates it to steer).
  - `mask_paint`, `mask_dark`, `mask_stripe`: white where that material shows from above, black elsewhere, with alpha, so the game can tint the body and stripe to the player's colour.
  - `shade`: the body rendered with Paint, Paint_Dark and Stripe all set to a mid grey (#808080), so the game can multiply its own colours by the lighting.
  - `preview`: a 3/4 view from about 35 degrees up, front left, for review only.

## Exports (for a 3D view)

- One `.glb` per car, `<id>_v1.0.glb`: modifiers applied, transforms applied, the five objects kept separate with their names, the materials above, no cameras or lights. Use the glTF exporter's default +Y up conversion. Keep each file small (aim under 150 KB; Draco compression is fine). It would be embedded in the game's HTML as text.
- One `drift_gymkhana_cars_v1.0.blend` with all seven collections, the render script, the camera and the lights.

## Check your work

For every car, overlay the `full` render on the game's `sprites/<id>.png` at 50% and confirm that the outline, axle and wheel positions, glass edges, stripes, wing and lamps line up within about 3 cm (5 px). List anything you changed on purpose and anything that doesn't line up. Send the overlay images, the `preview` renders and triangle counts per car with the files.

## CHANGELOG
- v1.0 (2026-12-14): First brief, with sprites, dimensions and drawing code from Drift Gymkhana v1.21.
