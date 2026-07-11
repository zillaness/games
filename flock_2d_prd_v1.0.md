---
file: flock_2d_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-07-11
last_updated: 2026-07-11
description: PRD for Flock 2D — a cozy 2D side-scrolling flight game where wildlife photography is the core loop. Fly a mount left-to-right across a pastoral ribbon of biomes, spot and photograph shy wild birds to fill a photo field guide, and spend photo score on camera upgrades. Trailing-flock herding, charming, and knitting are supporting layers. Single-file HTML, vanilla ES5, Canvas 2D, no assets.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Flock 2D — Photography Flight Game PRD

**Target build:** `flock_2d_v1.0.html`
**Reference build:** `naval_commander_v3.0.html` (house conventions: single-file ES5, Canvas 2D, no assets/deps)
**Status:** Design locked. Not yet implemented.

---

## 1. Vision / Concept

Flock 2D is a cozy, no-fail **2D side-scrolling flight game** in which you are a **wildlife photographer on the wing**. You pilot a flying mount from left to right across a long, unbroken ribbon of pastoral biomes — meadows, uplands, misty forests, high cloud country — with a small flock of hover-sheep trailing behind you like a comet's tail.

The heart of the game is **spotting and photographing shy wild birds**. You raise a camera, frame a bird through a viewfinder, hold your flight steady to pull focus, wait for the bird to strike a pose, and snap. Each good photo fills an entry in your **photo field guide**, earns you film-development rewards, and funds better camera gear — which lets you reach and capture rarer birds deeper in the world.

It is a game about patience, motion, and quiet delight. There is no combat, no death, and no timer. The only "failure" is a spooked bird flitting off — and it will always come back.

**Tone anchors:** the flight-and-flock joy of *Flock* (2024), the patient-lens satisfaction of a nature-photography sim, the palette of a warm children's picture book.

---

## 2. Goals

- Make **photography the compelling core loop.** Framing, focus, patience, and catching a bird mid-pose must feel great on their own — the loop should be satisfying before any progression is layered on.
- Deliver **kinetic flight** as the means to the shot: thermals to climb, boost-ring chaining for speed, flap/altitude control to match a bird's height and hold steady.
- Build **a living world of birds** worth chasing — distinct species at layered altitudes (foreground, mid, far), each with its own silhouette, behavior, and rarity.
- Drive **relaxed, photo-first progression**: better photos → camera upgrades → rarer birds → new regions → a completed field guide. Always forward, never punishing, no fail-state.
- Hold the **single-file, no-asset** technical bar the studio's games are built on.

---

## 3. Non-Goals

- **No multiplayer / co-op.** The original's co-op is explicitly out of scope for v1.0.
- **No combat, no death, no fail-state.** Spooking a bird is the only setback and it is fully recoverable.
- **No audio** in v1.0. It remains the biggest gap for any public release (same as the naval build) and is deferred to a later workstream.
- **Not top-down.** This is a committed side-scroller; the camera does not orbit.
- **Not discrete loaded levels.** The world is one continuous horizontal scroll; "regions" are data ranges, not separate scenes.
- **Charming and herding are supporting, not primary.** They exist to feed the photography loop (unlocks, companionship), not to compete with it.

---

## 4. Core Pillars

Photography is the star. Everything else in this section exists to make the next photo better, easier to reach, or more rewarding.

### 4.1 Photography — the Core Loop (THE FOCUS)

Raise the camera (a button/hold) to enter **viewfinder mode**: a framed overlay drops over the screen while the world keeps gently gliding beneath you (see §7 for the pause-vs-glide decision). Taking a good photo is a skill expression across four axes:

| Axis | What the player does | What it rewards |
|---|---|---|
| **Framing** | Center the bird in the reticle and fill the frame | Centering + subject-size score |
| **Zoom** | Telephoto in/out to size the subject and reach far/background-band birds | Subject-size score; access to distant birds |
| **Focus** | Hold steady so the focus ring settles to sharp (fast/erratic flight blurs it) | Sharpness score |
| **Timing** | Wait for a **peak pose** (wing-spread, call, mid-flap) and snap on it | Pose bonus |

**Snap** captures a still and **scores** it on: subject size-in-frame, centering, focus sharpness, pose quality, species rarity, and a **first-of-species** bonus. The score card is shown immediately and legibly (so the player learns *why* a shot scored what it did).

**Spooking:** flying too close, moving too erratically, or fumbling the approach raises a bird's **spook meter**; at full it **flees off-screen**. This is the only failure in the game and it is non-punitive — the bird (or another of its species) returns later. Calm, steady flight in the sweet-spot range drains spook.

**Identification is folded into photography.** A clear enough photo of a **new** species reveals its field-guide entry outright — there is no separate identification minigame. The camera *is* the way you learn the world.

### 4.2 Side-Scroll Flight & Altitude

Flight exists to **position you for the shot** — match a bird's altitude band and hold steady enough to focus.

- **Forward drive (X):** a throttle you raise/lower, momentum-based, with a gentle always-gliding minimum so the mount never stops dead.
- **Altitude (Y):** gentle gravity pulls you down; you climb with **flap** (rhythmic impulse lifts) and trim with **pitch** (soft continuous up/down).
- **Thermals = updraft columns:** ride them to gain altitude "for free" and chain routes between photo spots.
- **Boost rings = mid-air gates:** thread them to chain a **speed combo**; missing one just drops the combo (non-punitive).
- **Camera lookahead + parallax depth** frame the journey and sell the layered altitude bands the birds live in.

**Key coupling:** holding steady (low speed) is exactly what lets the focus ring settle — so flight skill and photo skill are the same skill at the decisive moment.

### 4.3 The Photo Field Guide & Scoring

Every species has a guide entry, filled and illustrated by your **best photo of it**, carrying a **star rating (1–3)** derived from that photo's score.

- **Guide completion** — photographing every species and pushing star ratings up — is the primary long-term goal.
- Each photo pays out **film-development rewards / currency** scaled by its score, banked toward camera upgrades (§4.4).
- Re-photographing a species only matters if you **beat your best** (raises the star and pays a smaller "improvement" reward), so there's always a reason to try for a better shot without grind pressure.

### 4.4 Camera Upgrades — Primary Progression Axis

Spend photo currency (and certain meadow unlocks) on gear that widens what you can shoot:

| Upgrade | Effect |
|---|---|
| **Lens / zoom range** | Larger, sharper subjects; longer reach |
| **Autofocus speed** | Focus ring settles faster — easier steady shots |
| **Telephoto** | Bring **background-band** (far) birds into frame at all |
| **Steady-cam** | More blur tolerance — shoot while still moving |
| **Film / burst capacity** | More shots before a develop, optional burst mode |

Better gear → better shots → rarer birds → deeper regions. This is the spine that turns "take nice pictures" into a progression.

### 4.5 The Trailing Flock & Herding (Supporting)

You lead a flock of **hover-sheep** rendered as a **lagged-anchor comet-tail chain** — each sheep follows a point behind the one ahead, so the flock reads as a flowing ribbon that sags when you climb and swings under when you dive.

- **Herding to meadows:** descend below `SETTLE_ALT` and hold over a **meadow** (a ground patch) to settle sheep onto grass slots. Filling a meadow's required count uncovers a **Bewl-stolen** unlock: film, camera gear, a cosmetic, or a **region key**.
- **Baubles** (~12, tucked along the route) each raise the **flock cap by 2** (base 6 → max 30).
- A bigger flock means companionship and more unlock throughput — it is not itself the goal.

### 4.6 Charming (Optional, Secondary)

After you've photographed and thereby identified a species, you *may* **charm** it with the matching whistle — a light distance-and-rhythm loop — to add a live one to your trailing flock. This is an optional collector's side-activity for players who want their flock to include the birds they've catalogued. It is deliberately secondary so photography stays the center of gravity. (May defer to v1.1 — see §7.)

### 4.7 Wool, Knitting & Cosmetics

Shear woolier sheep for **wool**; spend it at a knitting bench on **~10 knitting patterns** that craft cosmetics for your mount and flock (hats, cardigans, socks). A pure cozy sink with no mechanical pressure.

### 4.8 Progression & Region Gating

The world is one continuous left→right journey segmented into **regions** (biomes) as data ranges. Each region has a **gate** at its right edge that opens via a **flight or camera upgrade** or a **region key** won from that region's meadow. Rarer, higher-scoring species live in later biomes. Backtracking is always free — fly back for missed baubles, better light, or a species you didn't nail.

---

## 5. Controls

The control surface is small and identical in capability across all three input methods (a single input-abstraction layer feeds gameplay — see the implementation plan).

### Keyboard
| Input | Action |
|---|---|
| ← / → or A / D | Drive throttle down / up |
| ↑ / ↓ or W / S | Pitch up / down |
| Space | Flap (impulse lift) |
| C (hold) | Raise camera / viewfinder |
| Q / E | Zoom out / in (in viewfinder) |
| Shift (hold) | Focus |
| F | Snap photo |
| Z | Whistle (secondary) |
| X | Cycle whistle (secondary) |
| Tab | Open field-guide album |
| P | Save panel |

### Controller
| Input | Action |
|---|---|
| Left stick | Drive (X) + pitch (Y) |
| A / Cross | Flap |
| LT / L2 (hold) | Raise camera / viewfinder |
| Right stick / triggers | Zoom in-viewfinder |
| RT / R2 (hold) | Focus |
| RB / R1 | Snap photo |
| B / Circle | Whistle (secondary) |
| Y / Triangle | Cycle whistle (secondary) |
| Start | Save panel |
| Select | Open field-guide album |

### Touch (mobile)
| Input | Action |
|---|---|
| Left virtual joystick | Drive + pitch |
| Flap pad | Impulse lift |
| Camera button (hold) | Viewfinder; in-viewfinder pinch = zoom, hold = focus |
| Shutter button | Snap photo |
| Action strip | Whistle / cycle whistle / open album |

**Gamepad constraint:** the Gamepad API is blocked inside Claude's artifact viewer (iframe permissions policy). All gamepad reads and any vibration must be wrapped in try/catch and **fail silently**; the game plays fully on keyboard/touch there and gains controller support when hosted standalone.

---

## 6. Technical Constraints

- **Single-file HTML.** Vanilla HTML/CSS/JS, no build step, no server, no external assets, no dependencies. Hard constraint, consistent with every studio build.
- **ES5-compatible JS** (`var`, prototype methods) for maximum browser compatibility, matching the existing codebase idioms.
- **Canvas 2D rendering, all-procedural art.** Pastel parallax layers, sine/blob cloud and hill bands, parameter-driven bird silhouettes, simple mount/sheep shapes. No sprite sheets, no image files.
- **`requestAnimationFrame` loop** with a clamped delta (`dt = min((ts − lastT)/1000, 0.05)`), as in the naval build.
- **localStorage save** (key `flock2d_save`) as versioned JSON with **version-gated rejection** of incompatible/garbage blobs.
- **Gamepad API must fail silently** when blocked by iframe permissions policy.
- **Revision-control conventions apply:** metadata block after the doctype, changelog before `</html>`, filename `flock_2d_vX.Y.html`.

---

## 7. Open Questions

- **Photo-scoring rubric weights.** How to weight subject size vs. centering vs. sharpness vs. pose vs. rarity, and where the 1★/2★/3★ thresholds sit. Needs playtest tuning; should be tunable constants at the top of the photo block.
- **Auto-identify threshold.** Does *any* clear photo reveal a new species, or must it clear a minimum quality first? (Leaning: any in-focus, reasonably-framed shot identifies; quality only affects stars/reward.)
- **Film economy.** Unlimited shots with a develop step, or a finite film/burst pool that upgrades expand? A finite pool adds decision weight but risks feeling un-cozy — playtest.
- **Viewfinder: pause vs. glide.** Freeze the world while framing, or keep gliding? **Default: keep gliding** (cozy flow, and it makes "hold steady" a real choice) — but pause may be gentler for mobile. Confirm in playtest.
- **Spook × zoom interaction.** Does zooming in raise perceived proximity (more spook) even at a safe physical distance? Tuning knob that shapes whether telephoto is "safe distance" or "risky close-up feel."
- **Charming in v1.0 or v1.1?** It is the least essential pillar. If S7 runs long, ship v1.0 photography-complete and defer charming.
- **Bauble → cap curve.** +2 per bauble to a 30 cap is the default; confirm 12 baubles is the right count for the world length.
- **Region-gate difficulty.** How hard should upgrade/key gates be — a light nudge to explore, or a real "come back later" wall? Risk of stalling a relaxed player.

---

## CHANGELOG
- v1.0 (2026-07-11): Initial PRD. Defines Flock 2D as a cozy 2D side-scrolling flight game with **wildlife photography as the core loop** (viewfinder framing/zoom/focus/pose + score → photo field guide → camera upgrades → rarer birds → deeper regions), atop a side-scroll flight-and-altitude model (gravity/flap/thermals/boost rings), a trailing comet-tail flock with descend-to-settle meadow herding, optional secondary charming, and wool/knitting cosmetics. Single-file ES5 Canvas 2D, no assets, localStorage save, gamepad fail-silent. Companion implementation plan: `flock_2d_v1.0_plan.md`.
