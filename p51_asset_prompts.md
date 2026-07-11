# P-51 Dogfight — image-generation prompts for optional PNG/JPG assets

Ready-to-paste prompts for an image model (Midjourney / DALL·E / SDXL / Flux /
Firefly — adapt phrasing as needed). The game is currently 100% canvas paths;
these are optional upgrades. To stay single-file + double-clickable, embed the
results as **base64 data-URIs** — still no external files or network.

**Shared style anchor — prepend or keep in mind for every prompt:**
> Top-down (bird's-eye) WWII arcade dogfight game asset. Clean painted game-art
> illustration, crisp readable silhouette at small size, consistent soft top-down
> lighting, subtle contact shadow. Warm cinematic sunset palette: deep navy
> `#0b1020` → burnt orange `#c85a28`, gold accents `#e8a838`. Player aircraft are
> olive-drab with US Army Air Forces white-star roundels; enemies wear red
> markings. **Transparent background (PNG)** unless a full scene is specified.
> Negative: no text, no watermark, no drop-shadow baked far from the object, no
> photorealistic clutter, no busy background.

Where a sprite needs multiple frames, generate them on a consistent center so
they drop into an animation without re-registration.

---

## Highest impact

### 1. Player P-51 Mustang (hero sprite)
> Top-down bird's-eye view of a WWII P-51 Mustang fighter, nose pointing straight
> up. Olive-drab green fuselage, US white-star roundels on the wings, yellow
> spinner, faint spinning-propeller disc, bubble canopy catching light. Painted
> arcade sprite, crisp edges, gentle top light, small soft shadow directly under
> it. Centered, transparent background, ~96×96px.
> **Variants (same plane, same scale/center):** (a) level flight, (b) banking
> left — left wing dipped, (c) banking right, optionally (d)/(e) sharper banks.

### 2a. Boss — Heavy Bomber
> Top-down view of a menacing WWII heavy bomber. Four propeller engines on long
> straight wings, twin tail, dark grey-green fuselage, hostile red markings, gun
> turrets, four faint spinning-prop discs. Ominous, heavy, nose up. Painted boss
> sprite, transparent background, ~220×220px, higher detail than fighters.

### 2b. Boss — Ace Interceptor
> Top-down view of a sleek, hostile WWII interceptor fighter. Swept wings, glossy
> crimson-and-black paint, red-tinted canopy, twin exhaust glow, aggressive
> forward-swept lines. Nose up, painted boss sprite, transparent background,
> ~140×140px.

### 3. Explosion animation
> Horizontal sprite strip, 8 frames, of a top-down aerial explosion: frame 1 a
> tight white-hot flash, growing to a billowing orange-yellow fireball, then
> darkening to smoke and dissipating by frame 8. Painted game VFX, bright additive
> fire, dark rolling smoke, each frame centered on transparent background, 128×128px
> cells, consistent center point.

---

## Medium

### 4. Enemy fighter variants (3 sprites, top-down, transparent)
- **Grunt:** > drab brown-grey WWII enemy fighter, small red roundel, worn paint,
  nose up, painted sprite, ~72×72px.
- **Ace:** > elite blood-red WWII fighter, sharp black trim, polished, faster
  look, nose up, ~80×80px.
- **Gunship:** > bulky twin-engine grey WWII attack plane, heavier and wider,
  visible gun pods, nose up, ~110×110px.

### 5. Cloud puffs (parallax)
> Soft cumulus cloud puff seen from above, painted, fluffy with wispy
> semi-transparent edges, warm sunset underside glow, cool top. Isolated on
> transparent background, ~256px. Generate 3–4 differently-shaped puffs.

### 6. Title hero illustration
> Dramatic painted illustration of a WWII P-51 Mustang banking hard over a
> burnt-orange sunset sky with high clouds and a low sun. Cinematic, warm 1940s
> recruitment-poster energy, deep-navy-to-orange gradient sky. Landscape
> 1200×500, with calm negative space on the left third for a game title overlay.
> (Full scene — background wanted here, not transparent.)

### 7. Powerup + rank icons (transparent, ~64px, crisp glossy game icons)
- **Smart Bomb:** > round bomb with a lit fuse, vivid red glow, circular badge.
- **Overdrive:** > bold lightning bolt, electric cyan glow, circular badge.
- **Shield:** > heater shield with a soft blue energy sheen, circular badge.
- **Rank medals (set of 5, escalating):** > military medals/ribbons rising in
  prestige — Rookie ribbon → bronze → silver → gold → gold laurel-wreath star.
  Painted game icons, matching set, transparent, 64px each.

---

## Low / nice-to-have

### 8. Additive VFX textures (render on PURE BLACK for additive blending)
- **Muzzle flash:** > bright yellow-white radial muzzle-flash burst, hot core,
  spiky rays, on solid black, 64×64px.
- **Laser glow:** > vertical cyan energy-beam glow, bright white core fading to
  translucent cyan edges, on solid black, tall thin strip ~32×256px.

### 9. Gold coin pickup
> Shiny gold coin game pickup, slight top-down 3D tilt, warm rim glint, bold and
> readable, transparent background, ~48px. Optional 4-frame spin (edge-on to face).

### 10. Sky backdrop (JPG, full scene)
> Painted WWII dogfight sky at sunset: deep navy zenith fading to burnt-orange
> horizon, soft high cirrus clouds, a low warm sun glow toward the lower-right,
> atmospheric haze, no aircraft. 1320×520, tileable-ish horizontally.

---

## Wiring notes (for whoever integrates them)
- Embed as `data:image/png;base64,…` (or jpeg) in the single HTML file.
- Draw with `ctx.drawImage`; keep the current canvas-path version as a **fallback**
  if an asset fails to load, so the game still runs asset-free.
- Match each sprite's *pivot* to the current draw origin (planes rotate about their
  center; explosions about center; coins about center) so no gameplay code changes.
- Sprites should be generated at 2× the target px for crisp rendering on hi-dpi,
  then drawn at logical size.
