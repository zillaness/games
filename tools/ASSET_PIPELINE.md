# Turning generated art into game-ready sprites (trim & trace)

Generated "transparent" art almost never *is* transparent — the generator bakes the background
(white, dark navy, or a painted checkerboard) into opaque RGB. It also bakes labels, drop shadows,
and soft halos. So every asset needs: **key the background → auto-trim → defringe**. This folder has a
tool that does it, plus recipes for other environments.

## The two problems with a packed "style sheet"
A 12-panel or 4-part reference sheet is a great **style lock** — but it is *not* a source of game
sprites, because:
1. **Each cell is low-res** (16 ships across ~1500 px ≈ 90 px each). Sprites need to be generated
   **individually at high res**.
2. **Backgrounds are baked**, not alpha. Fine rigging and soft edges leave halos when keyed off white.
3. **Baked labels** ("HULL", "SAILS", the "HUBL" typo) sit on the art and must be cropped out.

**Generate each asset as its own high-res image** using the per-item prompts in
`naval_commander_v3.0_raster_assets.md`, with the extra background rules below.

## Generate so trimming is trivial — put this in every prompt
- **Flat pure-chroma background**, not white/black/checkerboard: `solid flat magenta (#FF00FF)
  background` (or pure green `#00FF00`). Pure chroma keys cleanly and never collides with the ship's
  browns/tans/whites — white backgrounds bleed into pale sails, dark backgrounds bleed into hulls.
- **`no drop shadow, no cast shadow`** — a baked shadow fuses with the hull. Generate the shadow
  *separately* (a soft dark blob on white) if you want one; the game can also just draw it.
- **`no text, no labels, no captions, no border, one subject centered, orthographic top-down`**.
- For the **layered** approach (recommended — it matches the engine): generate **hull**, **sails**,
  and **shadow** as *separate* images, each on flat magenta. The game already layers masts/sails over
  the hull and fades them with damage, so a clean hull sprite + a tintable sail sprite is ideal.

## Recipe A — the tool in this folder (works here, needs Node + Playwright/Chromium)
```
# flat-background sprite (magenta/white/navy — it auto-samples the 4 corners):
node tools/sprite_trim.js hull_pirate_frigate.png hull_pirate_frigate_cut.png --tol 60 --pad 6 --erode 1

# slice one cell out of a packed sheet first, then key it:
node tools/sprite_trim.js sheet.png sloop.png --slice 40,60,300,150 --tol 55

# a white-on-dark foam/wake or smoke strip -> alpha = brightness:
node tools/sprite_trim.js wake.png wake_cut.png --luma

# a dark-on-white drop shadow -> alpha = darkness, rgb=black:
node tools/sprite_trim.js shadow.png shadow_cut.png --shadow
```
Flags: `--tol` background color tolerance (raise if halo remains, lower if it eats the subject);
`--pad` transparent margin kept; `--erode` px of alpha shaved to kill fringe; `--slice x,y,w,h` cut a
cell; `--luma` brightness→alpha (foam/smoke); `--shadow` darkness→alpha (shadows). It flood-fills from
the corners, so **interior detail the same color as the background is preserved** (verified: a dark
mast on a dark-navy ground survived at full alpha).

> The `executablePath` at the top of `sprite_trim.js` is this environment's Chromium. On another
> machine, install Playwright (`npm i playwright && npx playwright install chromium`) and delete that
> line so Playwright auto-resolves.

## Recipe B — ImageMagick (most portable, if you have it locally)
```
# flat background -> transparent (flood-fill from a corner), then trim:
magick in.png -fuzz 12% -fill none -draw "alpha 0,0 floodfill" -trim +repage out.png
# global color key (only safe if no interior pixels share the bg color):
magick in.png -fuzz 15% -transparent "#ff00ff" -trim +repage out.png
# defringe a 1px halo:
magick out.png -channel A -morphology Erode Disk:1 +channel out.png
```

## Recipe C — AI background removal (best for organic/soft subjects, e.g. the boss, boarding art)
- **rembg** (U²-Net), local & free: `pip install rembg && rembg i in.png out.png` — great on
  painterly subjects with soft edges; then `--trim` with the tool above.
- **remove.bg** / **Photoroom** (web) for one-offs; **Photopea** (free web Photoshop) for hand cleanup
  of fine rigging.

## On "tracing"
For painted sprites you want a **raster alpha matte** (what the recipes above produce), not a vector
trace — vectorizing (`potrace`/Inkscape) would flatten the painterly detail. Reserve true tracing for
flat emblems (flags, faction jacks, simple icons) if you want them crisp at any size.

## After keying — pack & embed (keep the single-file rule)
1. Downscale each sprite to ~1.3× its in-game size (retina-ish), export PNG (sprites) / JPEG q0.82
   (opaque backgrounds like water/splash).
2. Optionally pack small icons into one atlas PNG + a JSON of cell rects.
3. Base64-encode and embed as `data:` URIs; load once into an `Image`, cache to an offscreen canvas,
   and blit under `rotate()` at each draw site (`Ship.draw`, `drawPlayer`, `drawIsles`, the HUD).
4. Keep sprite **display scale decoupled from `this.sz`** (the hitbox), and keep mast-damage / leak /
   flag overlays procedural on top of the hull sprite.

## Want me to do it?
Drop the real PNGs on disk (save them into this repo folder, or attach them as file uploads — a
pasted-in-chat image reaches me as vision only, not a file I can open) and I'll run the pipeline end
to end: key + trim + defringe every asset, pack an atlas, wire a `loadSprite()` cache into the draw
sites, and hand back the sprite-driven build.
