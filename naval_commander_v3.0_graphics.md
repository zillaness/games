# Naval Commander v3.0 — Graphics Asset & Visual Improvement List

All items obey the hard constraint: **procedural canvas art, offscreen-canvas cached sprites, or
inline data-URI SVG/PNG**. ES5, single-file, no external assets. Line refs are to
`naval_commander_v2.0.html`.

> **Status (v3.0 shipped):** the mechanic-critical UI and several quick wins are **done** — 3-bar
> HUD, leak droplet, ammo icons + role label, powder/range gauge with landing reticle, bidirectional
> reputation bar, backup-ship HUD indicator, boarding outcome menu, per-tier player silhouette,
> chain-tattered sails, waterline leak spray, muzzle flash, screen shake, in-world storm rendering,
> faction ship colors/flags + minimap colors, and distinct in-flight ammo shapes. The remaining
> items below (offscreen sprite caching, animated ocean swell, bespoke legendary hull, sinking
> animation, boarding-combat flourish, moon/night-in-canvas) are the next polish pass.

## 💡 Future ideas (parked — not built)

- **Sniper Elite–style X-ray impact cam** — on a well-ranged killing/critical cannonball hit, briefly
  cut to a slow-motion close-up of the ball punching through the hull (splintering timbers / snapping
  a mast / scattering the crew), à la Sniper Elite's X-ray kill-cam. Single-file-doable as a
  procedural canvas overlay (freeze the sim, draw a stylized cross-section + the ball's path, ease
  back). High "wow" payoff; sizable effort (L). Parked as a stretch goal, not part of v3.0.

---

## ★ HIGH-IMPACT QUICK WINS (do these first)

1. **Wire the dead SHIP_TIERS visual data into `drawPlayer`** — per-tier silhouette for near-zero
   cost. `SHIP_TIERS` (2202-2207) already defines color/deck/sz but `drawPlayer` (1610) hardcodes
   `s=25`, `#50281a`, `#7a5028`. Just read the tier fields. Instant "my ship grew" payoff every
   upgrade. **S, glow-up.**
2. **Muzzle flash on fire** — net-new. A 2-frame radial-gradient burst + 3 spark lines at the gun
   muzzle. Pairs with rumble-on-fire. Also patch `fireSingle` (985), which emits *no* smoke today.
   **S, glow-up.**
3. **Leak droplet + waterline spray visual** — required anyway by the 3-bar model (4.2); the single
   clearest "your ship is dying slowly" read. **S–M, new-for-v3.0.**
4. **Distinct ammo-in-flight shapes** — ball/chain/grape are three identical circles differing only
   in color (`Ball.draw` 619). Chain = spinning barbell, grape = pellet cluster teaches ammo-role
   separation (4.1) for free. **S, new-for-v3.0.**
5. **Draw the storm in the world** — `WIND.stormX/Y/R` are computed but never rendered
   (`updateWeather` 2234). A dark cloud disk + rain streaks at the real world position is a huge
   atmosphere win from data that already exists. **M, glow-up.**

---

## 1. Ships & Tiers

- **1.1 Per-tier player/enemy silhouettes** — Sloop = small single-mast; Brigantine = 2 masts,
  wider; Frigate = 3 masts, tall stern; Man-o'-War = massive, double gun-row, ornate stern. Cache
  one offscreen sprite per (tier × faction × damage-state) at load, blit with `drawImage` under
  `rotate()`. **M–L.** Required to render the Man-o'-War at all. ⚠ Add a `manowar` entry to the enemy
  `S` map (417) — enemies cap at frigate. ⚠ Keep visual scale **decoupled** from `this.sz` (the hitbox).
- **1.2 Mast/sail rigging per tier** — multi-mast ships get 2–3 sail clusters. Procedural loop over
  a per-tier mast array. **S** (once 1.1 exists). glow-up.
- **1.3 Legendary boss bespoke hull (Daemon's Fury)** — today a recolored frigate + purple halo
  (2548). Give it a black oversized hull, tattered sails, skull flag, ember trail. Keep `sz=46`
  hitbox. **M.** glow-up.
- **1.4 Faction flags atop the mast** — pirate = skull, ally = blue ensign, **merchant = white/trade
  pennant, patrol = red naval jack**. Tiny cached sprites or procedural rects. **S.** new-for-v3.0
  (merchant/patrol have no visual today). ⚠ Faction color threads through Ship.draw + minimap (1771)
  + bigmap (1707) + targeting — update all four together.
- **1.5 Merchant & patrol ship bodies** — merchant = fat cargo hull, crates on deck, low guns;
  patrol = crisp naval lines, more gun-ports. Two more cached variants. **M.** new-for-v3.0.

## 2. Damage / State Visuals (ties to 3-bar health + leaks + chain + fire)

- **2.1 Leak indicator on ship + HUD** — below-waterline blue spray jets escalating with leak %; a
  pulsing droplet icon. **S–M.** new-for-v3.0. ⚠ Read the new leak status field, not the removed
  `#lbar`.
- **2.2 Chain-tattered sails** — sails shred/hole as masts%. Today only sail **alpha** fades
  (1628-1633); shape stays intact. Punch triangular tears; snap a mast diagonal at masts≈0. **M.**
  new-for-v3.0 (reinforces chain = disable).
- **2.3 Crew-loss deck cue** — grape-thinned ships show fewer deck figures. N dot-figures =
  crew/maxCrew. **S.** new-for-v3.0 (grape = crew).
- **2.4 Escalating hull fire** — `drawShipFire` (2455) already does 3 flames at hull<30%; extend to
  smoke column + charring as hull→0. **S.** glow-up.
- **2.5 Sinking animation** — replace the instant 💀 emoji swap (549) with a 1s bow-down tilt +
  foam ring + debris. **M.** glow-up (emphasizes 4.3 "sinking = waste").

## 3. Water & World

- **3.1 Animated ocean swell** — `drawOcean` (1509) is a flat fill + static grid. Add slow-scrolling
  sine bands / caustic shimmer. **M.** glow-up.
- **3.2 Shoreline foam rings** — animated white foam at island edges. **S–M.** glow-up.
- **3.3 Offscreen-cached island sprites** — `drawIsles` (1529) rebuilds a radial gradient + full
  polygon set for **every island every frame**. Pre-render each island's static base once; blit +
  overlay dynamic bits only. **M.** glow-up (perf + fidelity). ⚠ Invalidate cache on
  owner/hp/staff/crewPool/raided/found change.
- **3.4 Enhanced player wake & foam** — wake is tiny white dots today. Make it a V-shaped foam trail
  widening with speed. **S.** glow-up.

## 4. Combat VFX

- **4.1 Muzzle flash** *(quick win #2)* — burst + sparks + recoil smoke at each firing gun. Add to
  **both** `fireBroadside` (2472) and `fireSingle` (985). **S.** glow-up. ⚠ Drawn on `#c` under
  `#nightoverlay` (z2) — draw bright or it dims at night.
- **4.2 Directional smoke plumes** — broadside smoke (single puff today, 2472) → a drifting bank of
  3-4 puffs pushed by `WIND.ang`. **S.** glow-up.
- **4.3 Ammo-specific impact effects** — ball = wood-splinter burst; chain = snapped-rope/canvas
  shred near masts; grape = red spark spray. Branch `addSplash`/impact by ammo type. **M.**
  new-for-v3.0.
- **4.4 Distinct in-flight ammo shapes** *(quick win #4)* — ball = solid circle; chain = rotating
  barbell; grape = pellet cluster. Branch in `Ball.draw` (615-621). **S.** new-for-v3.0.
- **4.5 Screen shake on heavy events** — camera kick on own broadside, hits, sinkings. Add
  `shakeT`/`shakeMag` offset in `updCam` (1506), decaying. **S.** glow-up (pairs with rumble).
- **4.6 Splash upgrade** — `drawSplashes` (1655) is a ring + fill. Add arcing droplet particles for
  sea-misses. **S.** glow-up.

## 5. Weather & Day/Night

- **5.1 In-world storm rendering** *(quick win #5)* — dark cloud disk at `WIND.stormX/Y` radius
  `stormR`, rain streaks, in-world lightning bolt — instead of only the full-screen `#stormflash`.
  Insert into `loop()` draw order after islands. **M.** glow-up. ⚠ Reconcile with `#stormflash`/
  `#nightoverlay` to avoid double-darkening.
- **5.2 Ship lanterns / running lights at night** — warm glow points on ships + player, alpha ramped
  by the day/night value from `updateDayNight` (2280). **S–M.** glow-up. ⚠ Glow on `#c` is dimmed by
  `#nightoverlay` — brighten or do 5.4.
- **5.3 Moon + richer night sky** — moon disc + soft halo added to the 120-star night field. **S.**
  glow-up.
- **5.4 (Optional, larger) Move night/storm into the world canvas** — reconcile the DOM
  `#nightoverlay`/`#stormflash` layers into `#c` so world-space glow punches through correctly.
  **L.** glow-up (enables 4.1/5.2 to look right at night).

## 6. UI / HUD & Icons

- **6.1 Three-bar HUD rework: Crew / Hull / Masts** — replace Hull/Leaks/Masts (190-193); each with
  an icon. DOM+CSS + `updHUD` (1140-1141) in **lockstep**. Crew needs `P.maxCrew` denominator.
  **M.** new-for-v3.0 (4.2). ⚠ Delete `#lbar` writes with the Leaks row.
- **6.2 Leak droplet indicator on the Hull bar** — blue droplet + "%" overlay, pulsing while
  leaking. Inline SVG data-URI droplet. **S.** new-for-v3.0.
- **6.3 Ammo-role icons (HUD + buttons)** — ball / chain / grape icons on the ammo buttons (219-221)
  and mobile chip (321), with a one-word role label (Sink / Disable / Board). **S.** new-for-v3.0.
- **6.4 Powder / range gauge (replaces the deleted aim canvas)** — `drawAim`/`#aimcvs` are deleted;
  replace with a compact powder gauge: charge (1–max), range readout, a "reach" tick that grows with
  Range upgrades. **M.** new-for-v3.0 (5.2). ⚠ Scrub every `drawAim` caller when removing it.
- **6.5 World fire-direction/range cone** — the dashed aim arc on `#c` (1642-1651) uses `br()` (being
  deleted). Repoint to `powderRange(pwd)`, render as a cleaner range-ring/cone. **S.** new-for-v3.0.
- **6.6 Reputation tier badge + bidirectional bar** — rebuild the one-directional gold fill (169-172,
  193) as a **center-zero** signed bar (red left = Hated…Feared, gold right = Respected…Hero) + a
  tier crest. Rework `updRepBar` (2333) for negatives. **M.** new-for-v3.0 (6.1).
- **6.7 Backup-ship HUD indicator** — small ship-tier icon showing the banked backup (4.5); empty
  state = ghosted outline. **S.** new-for-v3.0.
- **6.8 Faction color pass on minimap + world map** — add merchant/patrol colors to minimap (1771)
  and bigmap (1707). **S.** new-for-v3.0.
- **6.9 Bounty-hunter / allied-patrol on-map markers** — distinct glyphs for hostile hunters (low
  rep) and friendly patrols (high rep). **S.** new-for-v3.0 (6.3/7.2).

## 7. Boarding

- **7.1 Boarding outcome menu with option icons** — the 4-choice menu (Ransom / Recruit / Spare /
  Kill+Scuttle) needs icons (coin-purse, handshake, dove, skull) + per-option gold/rep/crew readouts,
  color-coded rep effect. Extends `buildBoard` (1412). **M.** new-for-v3.0 (4.4).
- **7.2 Boardable-ship highlight** — a pulsing golden outline + `[E] Board` prompt only on floating,
  disabled ships (not wrecks). Drive off the new floating-boardable gate. **S.** new-for-v3.0.
- **7.3 Boarding-combat flourish** — grappling-line + clash spark animation + floating crew-loss
  numbers when boarding resolves. **M.** new-for-v3.0 (4.4).

---

## Effort roll-up

| Theme | Quick wins (S) | Medium (M) | Large (L) |
|---|---|---|---|
| Ships & tiers | 1.2, 1.4 | 1.3, 1.5 | 1.1 |
| Damage/state | 2.3, 2.4 | 2.1, 2.2, 2.5 | — |
| Water & world | 3.2, 3.4 | 3.1, 3.3 | — |
| Combat VFX | 4.1, 4.2, 4.4, 4.5, 4.6 | 4.3 | — |
| Weather/night | 5.3 | 5.1, 5.2 | 5.4 |
| UI/HUD | 6.2, 6.3, 6.5, 6.7, 6.8, 6.9 | 6.1, 6.4, 6.6 | — |
| Boarding | 7.2 | 7.1, 7.3 | — |

**v3.0 minimum bar (mechanic-critical, cannot ship without):** 6.1 (3-bar HUD), 6.2 (leak droplet),
6.3 (ammo icons), 6.4 (powder gauge), 6.6 (rep bar), 6.7 (backup indicator), 7.1 (boarding menu),
2.1 (leak visual), 2.2 (chain sails), 1.1 + `manowar` entry (tier silhouettes). Everything else is
glow-up polish layered on top.

**Two cross-cutting cautions:** (1) keep every new visual scale decoupled from `this.sz` (it's the
hitbox); (2) `#nightoverlay`/`#stormflash` are DOM layers above `#c`, so all new world-space glow
(muzzle, fire, lanterns) either draws bright or waits on item 5.4.
