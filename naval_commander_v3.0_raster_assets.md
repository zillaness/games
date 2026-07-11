# Naval Commander — Raster (PNG/JPG) Asset Candidates + Generation Prompts

The game is **100% procedural canvas** today (single-file constraint). These are the elements where
hand-painted / AI-generated raster art would raise fidelity the most — while still embedding as
base64 **data URIs** inside the one HTML file, so the single-file rule holds.

## How to use this
- **Prepend the STYLE ANCHOR** (below) to every prompt so all assets read as one game.
- **Generate at ~4× target size, then downscale** for embedding. Keep one consistent light direction.
- **Export**: transparent **PNG** for sprites/icons/flags; seamless **JPG** for tiles & big backgrounds.
- **Budget**: keep the whole embedded set to roughly **400–600 KB** — downscale each sprite to its
  in-game size, JPEG the big art at ~0.82, and pack small icons into one sprite sheet.
- **Integration**: load each data URI into an `Image`, cache it to an offscreen canvas once, then
  `drawImage` under `rotate()` — the existing draw sites (`Ship.draw`, `drawIsles`, `drawPlayer`,
  the HUD) swap their procedural paths for a blit. Keep damage/leak/flag overlays procedural on top.

---

## ⚓ STYLE ANCHOR (prepend to every prompt)
> Cohesive hand-painted age-of-sail game art. Moody maritime palette: deep teal-navy sea, weathered
> oak and pitch-brown hulls, tan sandstone islands, brass/gold highlights, muted-but-rich saturation.
> Soft painterly rendering, strong readable silhouettes, dramatic single light source from the
> upper-left. No text, no UI, no watermark, no border, game-ready asset.

---

## ★ 1. Ship hull sprites — per tier × faction  *(biggest single win)*
**Why raster:** procedural polygons can't do plank seams, wood grain, weathering, deck clutter, gun-port
rows, or rigging shadow. **Spec:** top-down orthographic, **bow pointing right (+X)**, transparent PNG,
consistent scale (sloop ~128 px long → man-o'-war ~320 px), sails drawn light so procedural
mast-damage/tatter still layers on top. 4 tiers × 4 factions = 16 sprites (one sheet per faction).

**Prompt (pirate frigate):**
> [anchor] Top-down orthographic sprite of an 18th-century pirate frigate, bow pointing right, three
> masts with furled tan sails, weathered dark-oak hull with a row of open gun-ports and protruding
> cannons down each side, cluttered deck (capstan, hatches, coiled rope), black-and-charcoal pirate
> colors, salt-spray weathering. Centered, transparent background, crisp silhouette.

**Tier variants:** *sloop* — small, sleek, single mast · *brigantine* — two masts, broader beam ·
*frigate* — three masts, tall stern · *man-o'-war* — massive, three masts, **double gun-row**, ornate
stern gallery. **Faction reskins:** *ally* — navy-blue trim, clean lines, ensign · *merchant* —
fat-bellied cargo hull, tan/brown, deck crates, few guns · *patrol* — crisp white/blue naval livery,
extra gun-ports.

## ★ 2. Legendary boss — "Daemon's Fury"
**Why raster:** it's the set-piece; today it's a recolored frigate + purple halo. **Spec:** top-down,
bow right, transparent PNG, ~360 px, hero detail.
> [anchor] Top-down orthographic sprite of a cursed ghost man-o'-war, bow pointing right, blackened
> skeletal hull wreathed in faint violet ember-glow, tattered black sails full of holes, a grinning
> skull figurehead, green witch-fire licking along the gun-ports, trailing spectral mist. Menacing,
> centered, transparent background.

## ★ 3. Water / ocean — seamless tile + storm variant
**Why raster:** the flat fill + sine bands read as placeholder; a painted swell adds enormous mood.
**Spec:** **seamless tileable** JPG, 512×512, subtle so ships stay readable.
> [anchor] Seamless tileable top-down deep-ocean water texture, dark teal-navy, gentle painterly
> swells and foam flecks, soft caustic shimmer, faint upper-left highlight, no horizon, no objects.
> Tiles perfectly on all edges.

**Storm variant:** same, darker, choppier, rain-pocked, whitecaps — swap under the storm disc.

## 4. Island & terrain — top-down tiles
**Why raster:** islands are radial gradients + blob ellipses now. Painted sand/foliage/rock reads far
richer. **Spec:** transparent PNG discs (or a small tile set: beach, jungle canopy, rock), ~256 px.
> [anchor] Top-down painted tropical island, ring of pale sandstone beach fading to turquoise
> shallows, dense green jungle canopy with individual tree-crowns and shadow, a few grey rocks and a
> sandy clearing. Circular, transparent background outside the water ring.

## 5. Structures — fort / village / neutral port (top-down)
**Why raster:** forts/villages are simple shapes today; painted buildings sell "territory."
**Spec:** transparent PNG, top-down, ~200 px, one per type + an owned/ruined variant.
> [anchor] Top-down painted stone sea-fort on a rocky islet: star-shaped bastion walls, cannon
> emplacements, a central keep, a fluttering flag pole, cobbled courtyard. Weathered grey stone,
> transparent background. *(Variants: fishing village — thatched huts, docks, nets; neutral port —
> stone quay, warehouses, moored boats, harbor crane.)*

## ★ 6. UI icon set — one sprite sheet
**Why raster:** crisp painted icons beat glyphs for the ammo roles, rep tiers, factions, specialists.
**Spec:** transparent PNG, uniform 64×64 cells on one sheet, flat-ish with a soft bevel so they read at
HUD size. Groups:
- **Ammo (3):** iron round-shot; linked bar-shot (two balls + chain); grape cluster in a canvas bag.
- **Leak droplet (1):** a blue water droplet with a stress-crack behind it.
- **Reputation crests (7):** a heraldic badge per tier — *Hated* skull, *Feared* broken sword,
  *Distrusted* closed eye, *Unknown* blank shield, *Known* rope-knot, *Respected* laurel, *Hero* a
  gold sunburst compass.
- **Specialists (4):** gunner (crossed cannons), navigator (compass rose), surgeon (mortar & pestle),
  quartermaster (coin scale).
- **Backup ship (1):** a small anchor-and-hull emblem.
> [anchor] A set of matching age-of-sail game UI icons on one sheet, 64×64 each, painted metal-and-wood
> emblems with a soft brass rim and dark navy backing, flat top-down readability: an iron cannonball,
> a chain bar-shot, a grapeshot bag, a blue leak droplet, seven heraldic reputation crests (skull,
> broken sword, closed eye, blank shield, rope knot, laurel wreath, gold sunburst compass), four crew
> crests (crossed cannons, compass rose, mortar & pestle, coin scale), an anchor emblem. Transparent
> background, consistent lighting.

## 7. Faction flags / ensigns
**Why raster:** the little procedural rects could be painted cloth ensigns. **Spec:** transparent PNG,
~48×32, slight wave.
> [anchor] Four small painted naval ensign flags on a thin pole, gently waving, top-down-ish: a black
> pirate skull-and-bones jack; a blue royal-navy ally ensign; a white/gold merchant trade pennant; a
> red-and-white patrol jack. Transparent background, each isolated.

## 8. Sail cloth texture
**Why raster:** sails are flat quads; a canvas texture + painted seams lifts every ship.
**Spec:** transparent PNG, a single billowed sail, ~128 px, tintable (mostly white/greyscale).
> [anchor] A single billowed square-rigged sail of weathered off-white canvas, painted panel seams and
> reef points, soft upper-left light and a faint shadow in the belly, a few salt stains. Greyscale-warm
> so it can be tinted, transparent background.

## 9. Boarding scene illustration + crew faces
**Why raster:** the boarding menu is text-only; a painted banner sells the drama and the choice.
**Spec:** wide JPG banner (~900×320) for the menu header, plus 3–4 small crew portrait PNGs (~96 px).
> [anchor] Wide painterly illustration banner: two age-of-sail ships lashed together with grappling
> lines, silhouetted boarders swinging across on ropes under cannon smoke at dusk, dramatic backlight,
> cinematic. No text. *(Portraits: a grizzled pirate quartermaster; a frightened merchant sailor; a
> stern navy officer — bust, painted, transparent background.)*

## 10. Title / main-menu splash
**Why raster:** gives the game a real front door. **Spec:** JPG, 1600×900, letterbox-safe center for a
title overlay (drawn in canvas, so leave room).
> [anchor] Epic key-art of a lone frigate cresting a moonlit swell toward a distant burning fort,
> storm clouds parting, a shaft of gold light on the water, a few gulls, cinematic wide composition,
> painterly. Space at the top for a title. No text.

## 11. Cargo & treasure item icons
**Why raster:** the trade goods (Spices, Timber, Silk, Rum, Gunpowder, Coffee) + treasure chest are
just names now. **Spec:** transparent PNG, 48×48 sheet.
> [anchor] A set of matching 48×48 painted goods icons on one sheet: a spice sack, a timber bundle, a
> silk bolt, a rum barrel, a gunpowder keg, a coffee sack, plus an open treasure chest spilling gold.
> Soft top light, transparent background, consistent style.

## 12. Effects — smoke / explosion / splash sprite sheets  *(optional; procedural is decent)*
**Why raster:** painted puffs beat flat circles; but current procedural VFX are acceptable, so this is
lower priority. **Spec:** transparent PNG frame strips (e.g., 6 frames × 64 px).
> [anchor] A 6-frame top-down animation strip of a grey cannon-smoke puff expanding and dissipating,
> soft painterly volumes, transparent background, evenly spaced frames. *(Also: a water-splash column
> strip; a fiery hull-explosion strip.)*

---

## Priority order (fidelity per KB)
1. **Ship hull sprites** (§1) — transforms every frame of play.
2. **Legendary boss** (§2) — the set-piece.
3. **Water tile** (§3) — mood, cheap (one tile).
4. **UI icon sheet** (§6) — teaches ammo roles & rep at a glance.
5. **Islands/structures** (§4–5) — world richness.
6. Everything else is polish; **§10 title** and **§9 boarding banner** add production value if you go
   for a store page.

## Caveats
- **Rotation**: top-down sprites must be authored bow-right so `rotate(this.angle)` works; verify the
  generator kept a clean orthographic top-down (not a 3/4 view) or the ships will look tilted.
- **Scale/hitbox**: keep sprite scale decoupled from `this.sz` (the collision radius) — draw the art at
  display size, keep the hitbox as-is.
- **Consistency**: generate each category in a single batch/seed so lighting and palette match; mixed
  seeds will read as a patchwork.
- **Weight**: 16 ship sprites + boss + icons + a water tile, downscaled and JPEG/PNG-optimized, fit in
  a few hundred KB. The title splash and boarding banner are the heavy items — JPEG them hard.
