# Flock 2D v1.0 — Implementation Plan (for review)

**Target:** `flock_2d_v1.0.html` (single-file, vanilla ES5, Canvas 2D, no build/assets/deps)
**Reference:** `naval_commander_v3.0.html` (~2,888 lines) — the house-style source for every idiom below.
**Scope:** the photography-first side-scroller specified in `flock_2d_prd_v1.0.md`. Single-player. Co-op is a **non-goal**.
**Status:** ⏳ DESIGN — not yet implemented. This is the plan of record a build should follow.

**Perspective:** 2D side-scroller — the mount flies **left → right** through a long horizontal ribbon of biomes, free vertical movement, parallax depth. **Wildlife photography is the core loop**; flight positions the shot, and the trailing flock / herding / charming / knitting are supporting layers.

Match the reference idioms exactly: capitalized global singletons, `var` / prototype methods, one `loop(ts)` with `dt = Math.min((ts − lastT)/1000, .05)`, DOM overlays for menus, `localStorage` JSON saves with version-gated rejection, `pollGamepad(dt)` wrapped in try/catch, touch joystick + action pads, a `camX/camY` draw contract.

---

## 1. Recommended Sequence & Milestones

The binding constraint: **you cannot photograph a bird that does not exist, and you cannot frame it without a moving camera to frame from.** So flight (the moving frame) and creatures (the subjects) must both exist before the photography core — the game's centerpiece — can be built and tuned. Everything after photography (guide, upgrades, flock, meadows, charming, save) hangs off it.

### Ordering rationale (dependency-driven)

- **Flight is the movement keystone and comes first.** The camera reticle, the "hold steady to focus" coupling, parallax, and active-window culling all assume a mount with real momentum and altitude. Ship S1 as a standalone, good-feeling flight toy before anything rides on it.
- **Creatures precede photography.** The photo loop scores a *subject*; birds need to exist with altitude bands, wander behavior, and the `pose`/`spook` state machines the camera reads. Build the subjects, then the lens.
- **Photography (S3) is the centerpiece and must be shippable standalone.** Viewfinder, zoom, focus, pose-timing, spook, snap, and live frame-quality scoring form the loop the whole game is judged on. It must be fun with zero progression attached, so it is built and tuned in isolation before the guide/economy layer.
- **Guide + scoring payout + camera upgrades (S4) turn the loop into a game.** They depend on `snap()` existing to produce scores and on species identity existing to key the album.
- **Flock, meadows, charming are supporting layers (S5–S7)** and come after the core is proven. The flock needs a moving leader (S1); herding is a flock-state override; charming needs identified species (S3) and a flock to join (S5).
- **Save (S8) freezes last** — the schema can only be final once every persisted field (camera upgrades, album, region gates, roster) exists.
- **Polish (S9) is cross-cutting** and hooks events that stabilize only after all systems exist.

### Stages

| Stage | Delivers | Why here |
|---|---|---|
| **S0 — Scaffolding** | File + metadata block, canvas/resize, `loop(ts)` + clamped `dt`, seeded RNG, subsystem stubs, `INTENT` input abstraction (incl. camera intents), `node --check` harness | De-risk the shell; establish the single input reader all later stages write through |
| **S1 — Side-scroll flight + parallax** | Forward drive, gravity + flap + pitch altitude, thermal updrafts, boost-ring gates + combo, parallax layers, camera lookahead, horizontal draw-cull + active-window | Movement keystone; everything rides on a moving leader — nail feel standalone |
| **S2 — Creatures at altitude bands** | Wild-bird wander AI in `fg/mid/bg` bands, active-window spawn/freeze, `pose` cycle + `spook` meter | Subjects must exist before the lens; feeds S3 directly |
| **S3 — Photography core (THE FOCUS)** | Viewfinder overlay, zoom, focus-settle, pose-timing bonus, steady/spook, `snap()` + live frame-quality scoring + score card | The game's centerpiece; ship as a satisfying standalone photo loop |
| **S4 — Field guide + scoring payout + camera upgrades** | Best-of-species album + 1–3★, currency payout, upgrade shop (lens/AF/telephoto/steady/film) | Turns the loop into progression; needs S3 scores + species identity |
| **S5 — Trailing flock** | Lagged-anchor comet-tail chain + separation + soft sheep-gravity + obstacle/ceiling/ground avoidance; baubles → flock cap | Supporting companion/traversal layer; needs the S1 leader |
| **S6 — Meadows + descend-to-settle herding + region gating** | Ground meadows, descend-below-`SETTLE_ALT` settle → Bewl unlocks; region `gate` barriers opened by upgrade/key | Settling is a flock-state override (S5); introduces region unlock keys |
| **S7 — Wool/knitting/cosmetics + optional charming** | Shear → knit cosmetics; optional whistle distance+rhythm charm → flock follower | Cozy sink + least-essential pillar; charming needs S3 identity + S5 flock |
| **S8 — Save/load + version gate** | `getSaveData`/`applySaveData` v1, seed + region-progress restore, version-gated rejection, Resume/New-Game IIFE, autosave | Schema freezes once every persisted field (S1–S7) is final |
| **S9 — Visual style pass + input parity + polish** | Pastel parallax polish, viewfinder UI, mount pitch/flap anim, FX, gamepad fail-silent verify in iframe, touch tuning | Cross-cutting; hooks events stable only after all systems exist |

Each stage ends at a **buildable, playable checkpoint** (`node --check` clean + a manual/headless smoke test) before the next begins.

---

## 2. Per-Pillar Implementation Detail

State lives in capitalized module-global singletons/arrays, initialized once at boot from a **seeded RNG** so the horizontal ribbon is deterministic and needs zero external assets. Naming mirrors the naval file (`P`, `CAM`, `PROG`, `FLOCK`, `CREATURES`).

### 2.0 System Decomposition

| Subsystem | Responsibility | Key data structures |
|---|---|---|
| **World & seeding** | Long horizontal ribbon of regions; place meadows/thermals/rings/obstacles/baubles/bird-spawners per-region at boot | `WORLD={w:40000,h:2000,seed}`; `REGIONS[]` of `{x0,x1,biome,gate}`; per-region `MEADOWS[]`, `THERMALS[]`, `RINGS[]`, `OBSTACLES[]`, `BAUBLES[]` |
| **Camera / parallax** | Track mount left→right with velocity lookahead; free vertical follow w/ soft clamp; drive parallax; provide cull rect | `CAM={x,y,tx,ty,shake}`; `camX/camY`; `PARALLAX=[{k:.2},{k:.5},{k:1},{k:1.4}]` |
| **Flight & movement** | Forward drive + altitude (gravity/flap/pitch); integrate thermals + ring combo | `P={x,y,vx,vy,heading,drive,flapT,boostT,combo,comboT,whistleSel,upgrades{}}` |
| **Photography (centerpiece)** | Viewfinder, zoom/focus/steady, live frame-quality, snap + score | `PHOTO={active,zoom,focus,steady,subject,quality,film}` |
| **Field guide / album** | Best-of-species photo + star + payout bookkeeping | `GUIDE={ <speciesId>:{ided,bestScore,stars,poseen{}} }`; `ALBUM[]` recent shots |
| **Creatures / birds** | Wild flyers at altitude bands; wander; `pose`/`spook`; charmed convert | `CREATURES[]` of `{x,y,vx,vy,band,family,species,state,pose,poseT,spook,wanderT,id}` |
| **Trailing flock** | Comet-tail chain behind leader; settling on meadows | `FLOCK[]` ordered `[0..n-1]`, each `{x,y,vx,vy,wool,sheared,state,id}` |
| **Charm (secondary)** | Whistle distance+rhythm loop → add follower | `CHARM={active,target,dxBand,dyBand,spook,beatPos,hits,need}` |
| **Progression & unlocks** | Currency, camera/flight upgrades, whistles, baubles, patterns, cosmetics, region progress | `PROG={currency,camera{zoom,af,telephoto,steady,film},flight{flap,thermal},whistles{},baubles,baublesFound[],patterns[],cosmetics{},wool,flockCap}` |
| **Wool & knitting** | Shear → wool → cosmetics | `PROG.wool`, `PATTERN_DEFS[]`, `PROG.cosmetics` |
| **HUD / journey ribbon** | Flock count/cap, film, currency, selected whistle; **horizontal progress ribbon** (position + region markers) not a top-down minimap | canvas ribbon + DOM `#status` (reuse naval `.srow/.sbg/.sfill`) |
| **Save / load** | Serialize `PROG` + guide + roster + player X/altitude + region progress; version gate | `getSaveData()/applySaveData()`, key `flock2d_save` |
| **Input abstraction** | Fold keyboard `K`, touch `JOY`+pads, gamepad `GP` into one per-frame `INTENT` | `INTENT={drive,pitch,flap,raiseCam,zoom,focus,snap,whistle,cycle,guide,confirm}` |
| **Rendering / style** | Layered pastel parallax procedural draw + viewfinder overlay + FX | `X` (2d ctx); FX arrays `PUFFS[]`, `FLOAT_TXT[]`, `SPARKLE[]` |

**Input abstraction is the load-bearing convention** (naval's known weak spot — d-pad, keys, and touch each called gameplay directly). Define **one `readInput(dt)`** that writes a single `INTENT` struct; keyboard/touch/gamepad are three *writers*, gameplay is the *sole reader*. This makes controller/touch/keyboard parity a non-issue. For a side-scroller `INTENT` reduces to `drive/pitch/flap` + the camera buttons — even easier to keep at parity than an omnidirectional scheme.

---

### PILLAR A — Side-Scroll Flight & Parallax (Stage S1)

**Goal (PRD 4.2):** kinetic left→right flight where altitude matters and holding steady is meaningful.

- **Two decoupled axes.** X: momentum drive — `P.vx += (targetDrive − P.vx)*ACCEL`, light drag, clamp to a gentle glide minimum so the mount never stops. Y: `P.vy += GRAV*dt` (natural sink) countered by **flap** (`P.vy −= FLAP_IMPULSE` on `INTENT.flap`, short cooldown → rhythmic wingbeats) and **pitch** (soft continuous bias for trim/dive).
- **Thermals** = X-band updraft columns: while `P.x` inside, apply upward `LIFT` (exceeds gravity) + small forward assist; drawn as rising translucent particle columns.
- **Boost rings** = mid-air gates: threading the mount's Y through a ring's window at its X refreshes `P.boostT`, `P.combo++`, bumps the forward cap; a miss just drops the combo (non-punitive).
- **Heading/tilt** eases toward `atan2(vy,vx)` for pitch animation; optional tiny drive penalty on steep climbs.
- **Camera:** `CAM.tx = P.x + P.vx*LOOKAHEAD`, `CAM.ty` softly follows altitude but clamps so ground and sky ceiling stay framed; smooth `CAM.x += (CAM.tx − CAM.x)*k`. **Parallax:** each layer draws at `worldX*k − camX*k` (far sky `.2`, clouds `.5`, gameplay plane `1`, near foreground `1.4`) — all procedural bands/blobs.
- **Culling:** draw only objects with `x ∈ [camX−PAD, camX+viewW+PAD]`; the active-window (§Pillar C) governs update culling.
- Constants (`GRAV`, `FLAP_IMPULSE`, flap cooldown, `LIFT`, `ACCEL`, drag, `LOOKAHEAD`) live at the top of the flight block, tuned at the S1 checkpoint.

**Design note:** low speed → focus can settle (Pillar D). This is the deliberate coupling of flight skill and photo skill.

---

### PILLAR B — Continuous World & Region Gating (spans S1/S6)

**Goal (PRD 4.8):** one continuous scroll of gated biomes, not discrete levels.

**Recommendation: continuous horizontal scroll over a single virtual ribbon; regions are X-range data.**
- The whole 40000×2000 ribbon is generated at boot from `WORLD.seed` — it costs bytes only as array entries, so there is no memory reason to segment/stream from disk, and continuous scroll gives the cozy uninterrupted-journey feel hard level breaks would fight.
- `REGIONS[i]={x0,x1,biome,gate}` change palette/parallax content and can carry a **gate** at `x1` (a barrier — cliff updraft needing a stronger-flap/thermal upgrade, or a windwall parting only when a **region-key whistle** is owned). Coordinate space stays one continuum → gated biomes without a loading seam.
- **"Streaming" = viewport draw-cull + active-window update-cull** (creatures/flock outside `[P.x − BEHIND_R, P.x + AHEAD_R]` freeze; creatures ahead wake as they approach, those left behind despawn past `BEHIND_R`). Static POIs (meadows/rings/thermals) are cheap; only their draw is culled.

Region gates are implemented at S6 (they need upgrades/keys from S4/S6 to exist); the region data and palette scaffold land at S1.

---

### PILLAR C — Creatures at Altitude Bands (Stage S2)

**Goal (PRD 4.1 subjects):** birds worth photographing exist with pose/spook behavior.

- **Spawn ahead** of the mount inside the active window at an assigned **altitude band** (`band:'fg'|'mid'|'bg'`); `bg` birds draw on a parallax layer and require **telephoto** (Pillar E) to frame at all. Each wanders inside a local X/Y box until engaged, then freezes/despawns when it leaves the active window.
- **`pose` cycle:** `idle → peak-action → idle` on a per-species `poseT` timer (wing-spread / call / mid-flap) — the timing target the camera rewards.
- **`spook` meter (0..1):** rises with proximity below a safe band, with erratic/fast mount motion, and on fumbled approaches; **drains** while the mount is calm and in-band. At `1.0` the bird **flees** (accelerates out of the active window, `state:'fled'`, returns later).
- Per-species params (silhouette shape, size, band bias, rarity, pose cadence, skittishness) live in a `SPECIES_DEFS[]` table, naval-`SHIP_TIERS`-style.

---

### PILLAR D — Photography Core (Stage S3) — THE FOCUS

**Goal (PRD 4.1):** a satisfying viewfinder loop that is fun before any progression.

`PHOTO={active,zoom,focus,steady,subject,quality,film}`.

- **Viewfinder mode** (`INTENT.raiseCam` hold): draw a framing overlay — reticle, focus ring, zoom framing — over the **still-gliding** world (PRD default; pause is an open question). Darken/vignette outside the frame.
- **Subject pick:** the in-frame creature nearest the reticle center becomes `PHOTO.subject`.
- **Live frame quality** each frame from: **subject size-in-frame** (from `PHOTO.zoom` × proximity), **centering** (reticle offset), **focus-settle** (`PHOTO.focus` rises toward sharp while `INTENT.focus` held *and* mount speed < `CALM_SPD`, else blurs — gated by `PROG.camera.af`/`steady`), and the subject's current **pose** state. Show it as an on-screen **quality readout** so the player learns the rubric live.
- **`snap()` (`INTENT.snap`):** freeze a scored still; compute final score = weighted sum of size/center/sharpness/pose/rarity + **first-of-species** bonus; render a **score card**; consume 1 film; write to `ALBUM` and update `GUIDE` best-of-species (Pillar E pays out). A too-close/too-fast/fumbled approach spikes the subject's `spook` → it flees.
- **Identification folded in:** a snap whose quality clears `IDENT_MIN` sets `GUIDE[species].ided=true` and reveals the entry (no separate identify minigame).
- Rubric weights + star thresholds + `CALM_SPD` + `IDENT_MIN` are tunable constants at the top of the photo block.
- **Input parity:** raise/zoom/focus/snap are all `INTENT` fields → identical across keyboard/touch/gamepad. The "photo" is a captured canvas region + score card — **fully procedural, no assets.**

---

### PILLAR E — Field Guide, Scoring Payout & Camera Upgrades (Stage S4)

**Goal (PRD 4.3/4.4):** the loop becomes progression.

- **Album/guide:** `GUIDE[species]` stores `{ided,bestScore,stars,poseen}`; a snap updates it only if it **beats the best** (raises star, pays a smaller improvement reward). Album overlay (DOM, reuse naval menu pattern) shows entries + stars + completion %.
- **Payout:** each snap awards `PROG.currency` scaled by score (first-of-species pays most). Improvement snaps pay a reduced delta.
- **Camera upgrade shop** (DOM overlay, naval `buildPort`-style): spend `PROG.currency` on `PROG.camera` fields — `zoom` (size/reach), `af` (focus settle speed), `telephoto` (unlocks `bg`-band framing), `steady` (blur tolerance while moving), `film` (capacity/burst). These read back into Pillar D's quality math and Pillar C's `bg` visibility.
- **Stars → guide completion** is the long-term goal surfaced in the HUD/album.

---

### PILLAR F — Trailing Flock (Stage S5)

**Goal (PRD 4.5):** a comet-tail ribbon, not a swarm.

- **Lagged-anchor chain:** `FLOCK` is ordered; `FLOCK[0]` follows the **mount**, `FLOCK[i]` follows a **lagged point behind `FLOCK[i−1]`** sampled from a **mount/sheep position ring-buffer** (cheap, no per-sheep history arrays). Seek force: gentle inside `SPACING`, strong catch-up beyond `SPACING*2.5` so a fast/climbing mount never sheds the tail.
- **Separation** (`SEP_R≈22`, weight `1.4`) against the 1–2 nearest so the ribbon doesn't collapse on tight turns; **gentle cohesion/alignment** (weight `.3`) so it flows; **soft sheep-gravity** (< mount's) so the tail sags on climb and swings under on dive.
- **Obstacle/ground/ceiling avoidance** (weight `2.2`, safety-critical): radial push from `OBSTACLES` within `r+PAD`; borders clamp + push inward. Damping `v*=.9`; clamp `|v| ≤ P.speed*1.2`.
- **Perf:** anchor-seek is **O(n)** (each sheep looks at one predecessor); separation is chain-local (`i±1`). **No spatial hash needed ≤30 agents** — documented threshold ~50 before a hash is warranted.
- **Baubles** raise `PROG.flockCap` (+2 each, base 6 → max 30); new followers spawn into the tail up to the cap.

---

### PILLAR G — Meadows, Herding & Region Gating (Stage S6)

**Goal (PRD 4.5/4.8):** descend-to-settle unlocks + gated biomes.

- **Meadows** are ground patches at region-specific X-ranges with grass **drop slots** and a `requiredSheep` count (scales by region tier).
- **Descend-to-settle:** when the mount is within a meadow's X-range **and** below `SETTLE_ALT` (≈ bottom 20% of world height), trailing sheep peel off and land on grass slots (`state:'settling'→'settled'`) — a glowing drop-zone indicator shows where to hover. Filling `requiredSheep` uncovers a **Bewl-stolen** unlock: film, camera gear, cosmetic, or **region key**. Default: settled sheep **rejoin** the tail on departure (so the flock isn't depleted) — tunable.
- **Region gates** (Pillar B): each `REGION.gate` blocks passage until the required **flight/camera upgrade** or **region-key whistle** is owned, then `gateOpen=true` (persisted). Backtracking always allowed.

---

### PILLAR H — Wool/Knitting & Optional Charming (Stage S7)

**Goal (PRD 4.6/4.7):** cozy sink + optional collector activity.

- **Wool/knitting:** shear woolier sheep → `PROG.wool`; a knitting-bench overlay spends wool on `PATTERN_DEFS[]` cosmetics rendered on mount/flock.
- **Charming (secondary, may defer to v1.1):** only after a species is `ided` (via photo). `CHARM` runs a light in-world loop — a **2D proximity band** (`|P.x−c.x| ∈ [dxMin,dxMax]` **and** `|P.y−c.y| ≤ dyBand`, i.e. pull alongside at altitude), a **spook** meter, and a short **rhythm** (press the matching whistle in the green zone, `need=3`). Success converts the bird to a trailing follower (respects `flockCap`). Single-button, non-punitive (spook → flee). If S7 runs long, ship v1.0 photography-complete and defer charming.

---

### PILLAR I — Save Schema v1 + Migration Gate (Stage S8)

**Goal (PRD 6):** version-gated localStorage save that restores the journey.

**Schema** (`getSaveData` → key `flock2d_save`):
```
{
  version: 1,
  ts: <epoch ms>,
  seed: WORLD.seed,                     // regenerate regions/POIs identically
  player: { x, y, drive, whistleSel },  // X along the journey + altitude
  progression: {
    currency, flockCap:<6..30>,
    camera: { zoom, af, telephoto, steady, film },
    flight: { flap, thermal },
    whistles: { <id>:true },
    baubles:<0..12>, baublesFound:[id,...],
    patterns:[id,...], cosmetics:{hat,cardigan,socks}, wool
  },
  guide:   { <speciesId>:{ ided, bestScore, stars, poseen } },
  regions: { <regionId>:{ done, gateOpen, meadowsDone } },
  meadows: { <meadowId>:{ done, settled, itemTaken } },
  flock:   [ { type:'sheep'|'<species>', wool, sheared }, ... ],  // roster; re-formed as a tail on load
  creatures: { <creatureId>: 'charmed'|'fled' }
}
```
- **`applySaveData`** rejects `version<1`/non-numeric with the naval-style red `setSaveStatus` message; a version-aware **Resume/New-Game IIFE** guards a stale blob under the shared key so it can't half-apply.
- Persist **`seed`** (deterministic ribbon), **player X + altitude** (resume mid-journey), **per-region `gateOpen`** (unlocked barriers stay open), roster **not** live positions (re-form the comet-tail near the player on load, mirroring naval `initShips()` after apply). Autosave to localStorage; support export/import + quick-save as the naval build does.

---

### PILLAR J — Visual Style, Input Parity & Polish (Stage S9)

**Goal (PRD 4/6):** ship-quality feel, all procedural.

- Pastel parallax rendering polish (gradient sky, sine/blob cloud & hill bands per layer, near-foreground fronds), mount pitch/flap animation, viewfinder UI (reticle/focus-ring/vignette/score card), FX arrays (`PUFFS`/`SPARKLE`/`FLOAT_TXT`) with age-splice caps (naval pattern).
- **Gamepad fail-silent:** `pollGamepad(dt)` fully try/catch-wrapped, re-query `navigator.getGamepads()` per poll, no-op on absence (exact naval pattern) — verified not to throw inside the artifact iframe.
- Touch pad tuning; confirm every action is reachable on keyboard/touch/gamepad via `INTENT`.

---

## 3. Risk Register & Open-Question Defaults

### 3.1 What each change endangers + mitigation

| Risk | Endangers | Mitigation |
|---|---|---|
| **Photo-loop feel** (framing/focus fiddly, not satisfying) | The entire game — photography *is* the game | Ship S3 standalone and tune the rubric/`CALM_SPD` before layering progression; generous focus/steady defaults |
| **Scoring fairness / legibility** (player can't tell why a shot scored low) | Motivation, trust in the loop | Live on-screen frame-quality readout + explicit post-snap **score card** breaking down each axis |
| **Viewfinder while gliding vs pause** | Cozy flow vs mobile comfort | Default keep-gliding (makes "hold steady" a real choice); pause is an open question, gate on playtest |
| **Birds too easy/hard to catch** | Core loop pacing | Tune `spook` accrual/drain + safe-band + zoom interaction as constants; non-punitive flee so mistakes never hard-stall |
| **Side-view flight feel** (gravity/flap/thermals floaty or twitchy) | S1, which everything rides on | Ship S1 standalone-playable; top-of-block tunables; always-gliding min drive; generous thermals; rhythmic (not spammy) flap |
| **Trailing-chain perf & readability** (ribbon vs swarm) | Frame budget + the intended look | O(n) anchor-seek; chain-local separation (`i±1`); mount-trail ring-buffer; no hash ≤30; active-window freezes offscreen creatures |
| **Zero-asset procedural parallax art** | Deliverability in one file | All-procedural: gradient sky, sine/blob bands, param-driven bird silhouettes, simple mount/sheep; parallax = draw-offset math, not art |
| **Save / seed / region-gate drift** | Reload restoring a different ribbon or lost gate state | Persist `seed` + per-region `gateOpen`/progress + player X/altitude; roster not positions; version-gate + clean reject, no half-apply |
| **Gamepad blocked in artifact iframe** | Controller code throwing | `pollGamepad(dt)` fully try/catch-wrapped, re-query per poll, no-op on absence |
| **Controller vs touch vs keyboard parity** | Three divergent input paths (naval's weak spot) | Single `readInput→INTENT`; side-scroller reduces control to drive/pitch/flap + camera buttons → trivially 1:1 |
| **40000-wide world in one file + "cozy no-fail still has goals"** | File leanness; player direction | Procedural ribbon = tiny bytes; concrete non-timed goals (guide completion, camera upgrades, ~12 baubles, region keys) give direction without pressure |
| **Charming scope creep** | S7 overrunning; photography dilution | Charming is explicitly optional/secondary; defer to v1.1 if S7 runs long |

### 3.2 Open-Question Defaults (need sign-off — see PRD §7)

1. **Scoring rubric weights / star thresholds:** start subject-size and pose as the heaviest terms, centering and sharpness medium, rarity as a multiplier; 1★/2★/3★ at rough 40/65/85% of the achievable max. Tunable constants; playtest.
2. **Auto-identify:** *any* photo clearing `IDENT_MIN` (in-focus + reasonably framed) identifies and reveals the entry; quality only affects stars/reward. (Alt: require 1★.)
3. **Film economy:** start **unlimited shots** for coziness, with `film` upgrades reserved for an optional **burst mode**; revisit a finite pool only if the loop needs more decision weight.
4. **Viewfinder pause vs glide:** *keep gliding* by default (couples flight+photo, stays cozy); expose a mobile "pause-to-frame" accessibility toggle if playtest wants it.
5. **Spook × zoom:** zooming in adds a **small** perceived-proximity spook term so telephoto still feels like a risky close-up, but never as much as real physical proximity. Tunable.
6. **Charming in v1.0 vs v1.1:** *keep in v1.0* if S7 fits; otherwise defer. Not on the critical path.
7. **Bauble → cap:** +2 per bauble, 12 baubles → 30 cap; confirm 12 suits the world length at playtest.
8. **Region-gate difficulty:** light nudges, not walls — a gate should be openable within the region it's introduced by, so a relaxed player is never hard-stalled. Tunable per gate.

---

## 4. Testing & Validation (single-file, no-build)

- **Syntax gate (every stage/commit):** extract the `<script>` body to a temp `.js` and run `node --check`. Zero errors is the merge gate.
- **Dangling-reference sweep (after any deletion stage):** grep every removed symbol for zero live callers (naval discipline).
- **Headless browser smoke test per stage** (open the file directly, no server):
  - **S0:** loop runs, 0 console errors, canvas sized, `INTENT` populated from a synthetic keydown.
  - **S1:** drive builds `P.vx`; no flap → altitude decays under gravity; flap/pitch climb; entering a thermal lifts; threading a ring increments `P.combo`; parallax layers offset at differing rates; offscreen objects culled.
  - **S2:** birds spawn ahead in their bands, wander, cycle `pose`, and freeze when they leave the active window; over-close approach raises `spook`.
  - **S3:** viewfinder opens; zoom + focus change the live quality readout; a peak-pose snap beats an idle snap; `snap()` writes `ALBUM`, produces a score card, consumes film; a clear shot sets `GUIDE[species].ided`; too-close/too-fast → spook → flee.
  - **S4:** best-of-species updates only on a beat; currency pays out (first-of-species highest); a camera upgrade purchase changes the quality math / unlocks `bg` framing.
  - **S5:** spawn 30 sheep → form a trailing comet-tail; none overlap past `SEP_R`; none tunnel obstacles/ground/ceiling; fast climb/dive doesn't shed the tail; bauble pickup raises `flockCap` by 2 (cap 30).
  - **S6:** descend below `SETTLE_ALT` over a meadow → sheep land, `settled` reaches `requiredSheep` → item uncovered; a region gate blocks passage until the upgrade/region-key is owned, then opens.
  - **S7:** shear → `wool`; knit spends wool → cosmetic equipped + rendered; (if enabled) in-band + calm + 3 timed hits with correct whistle → charmed bird joins the tail (respects cap).
  - **S8:** save → reload round-trip (quick-save, file export/import, Resume prompt — all three paths) preserves currency, camera upgrades, guide, baubles, region gate-open flags, player X/altitude; a `version:0`/garbage blob is cleanly rejected, not half-applied.
- **Gamepad/rumble parity:** confirm `pollGamepad` fail-silent in the artifact iframe (no throw); real input/vibration only standalone.

---

*Companion doc: a procedural parallax + viewfinder-UI visual list should live in a future `flock_2d_v1.0_graphics.md` (following the `naval_commander_v3.0_graphics.md` precedent). Out of scope for this pass.*
