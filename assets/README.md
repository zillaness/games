# P-51 Dogfight — image assets

Sprite/art assets for `p51_dogfight_v5.0.html`. They are **base64-embedded** in the
HTML (still single-file, still double-clickable, still zero network) — these files
are the source-of-truth masters and the reproducible build step, not runtime deps.

## Layout

- `full/` — **full-resolution cut-out masters** (real alpha). Keep these; re-derive
  everything else from them.
  - `title.png` — 2000×1091 sunset Mustang scene, Gemini sparkle + artist
    signature inpainted out. (No transparency — it's a full scene.)
  - `player_0.png` … `player_4.png` — silver/orange P-51: level + 4 banking frames.
    Only `player_0` (level) is wired into the game; the banks are bonus assets.
  - `enemy_camo.png` — camo top-down fighter (used for all normal bogeys, tinted).
  - `boss_bomber.png` / `boss_ace.png` — the two boss sprites.
  - `explosion_0.png` … `explosion_6.png` — 7-frame explosion flipbook
    (flash → fireball → smoke).
  - `cloud_0.png` … `cloud_3.png` — soft-alpha cloud puffs.
- `game/` — **downscaled, game-ready** versions actually embedded into the HTML.
  PNG for the alpha assets, JPEG for the opaque title.

## How the art was cleaned

Every source came from an image model as painted-checkerboard **"fake transparency"**
(a grey checkerboard baked into RGB, no alpha channel). It was cut to real alpha:

- **Hard sprites** (planes, bosses): border **flood-fill** — clears only
  background-*connected* pixels, so grey areas *inside* a plane (canopy, panels)
  survive; then edge-feather + connected-component split + tight crop.
- **Soft VFX** (explosions, clouds): per-pixel **alpha keying** vs the checker greys
  (luminance key for clouds, deviation key for fire) with background colour un-mix,
  then grid split.
- **Title**: no transparency to fix — the Gemini sparkle and artist signature were
  removed by seamless per-row horizontal-interpolation inpainting over the sea.

## Rebuilding the single-file game

`game/` → embedded HTML is fully reproducible:

```
node tools/build_v5.mjs   # reads p51_dogfight_v4.7.html + assets/game/, writes v5.0
```

Every sprite draw in v5.0 falls back to the original v4.7 canvas-path renderer if an
image fails to decode, so the game still runs asset-free.
