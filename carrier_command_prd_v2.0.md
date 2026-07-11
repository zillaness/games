---
file: carrier_command_prd_v2.0.md
version: 2.0
author: Sam Cao
created: 2026-07-11
last_updated: 2026-07-11
description: Concept PRD for a modern carrier strike group command game. The player commands the carrier and its escort group at the operational level, composing and sequencing air packages (strike, SEAD, air defense, ASW) while the deck remains the bottleneck. CPU aircraft and escorts execute; the player never flies and never micro-commands a flight. v2.0 elevates the role from single-carrier air boss to strike group commander, modernizes the setting to the jet age, and adds a mission/operations catalog.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Carrier Command — v2.0 Redesign PRD

**Base concept:** `carrier_command_prd_v1.0.md` (single-carrier air-boss concept)
**Status:** Concept PRD, awaiting sign-off. No code written.

---

## 0. What changed from v1.0, and the decisions I locked

v1.0 put the player in one seat — the air boss of a single carrier's deck — fighting a mostly defensive Pacific-style fight. This redesign keeps the soul of that (the deck is the bottleneck; anticipation beats reaction) and grows it in three directions the design brief called for:

1. **The seat goes up, not down.** You are the **Strike Group Commander**, not just the air boss. You command the carrier *and* its escorts as one force. You still never fly a plane, and — new hard line — you never command an individual flight of jets on a mission either. Your granularity floor is the **package/tasking**, and your ceiling is the **whole group**.
2. **The setting modernizes to the jet age.** SEAD and precision ground strike do not exist with dive and torpedo bombers, so the roster, threats, and sensors move to the modern era: strike fighters, jammers, anti-radiation missiles, SAM belts, AEW, buddy tankers, Aegis escorts, land-attack cruise missiles.
3. **Operations become plural.** Not one "defend the carrier" loop but a **catalog** of operation types — strike, SEAD, air defense, anti-surface, ASW, recon, personnel recovery — that missions are assembled from and that deliberately overlap.

**Decisions locked in this pass** (each is reversible — this is a concept doc, push back on any):

| Decision | Choice | Why |
|---|---|---|
| Setting / era | **Modern (roughly 1990s–present)** | SEAD-against-SAMs and precision ground strike require it. Cold War is a viable grittier alternative; see §11. |
| Player granularity | **Package and group, never the individual flight, never the cockpit** | Directly from the brief. This is now a load-bearing non-goal, not just "no flying." |
| Escort control | **Tasking-level** (posture, weapon-release authority, stationing, land-attack) — never steering ships | Honors "in charge of the carrier group" without becoming a full-fleet RTS. Carrier deck stays central. |
| Primary seat | **The carrier and its deck remain the beating heart** | Per the brief: the group extends around the carrier; it does not replace it. |
| Pause | **Full stop with orders queued** (resolves v1.0 open Q2) | Cleaner than slow-mo, and the planning layer needs a real stop. |
| Pilots | **Per-mission, data model built campaign-ready** (resolves v1.0 open Q1) | Emotional weight without save-state scope creep yet. |
| Enemy strength | **Shown as uncertain bands, never exact counts** (resolves v1.0 open Q4) | Fog of war is the point. |
| Loss handling | **Fail-forward** — play out the last recovery when the carrier is lost (resolves v1.0 open Q5) | More interesting and more brutal, as v1.0 suspected. |

Everything below is the full redesigned spec, self-contained. Where a v1.0 system carries forward unchanged, it is marked **(from v1.0)**.

---

## 1. Premise

Carrier games put you in a cockpit. The interesting job on a carrier is not flying — and the interesting job in a *battle group* is not flying either. It is deciding what the group does next, and paying for it in the one currency that never stretches: **deck time and launch cycles.**

You command a **Carrier Strike Group**. At its center is a single carrier — one runway the length of a parking lot that has to launch and recover the entire air wing through a handful of catapults and arresting wires, on a deck that must be pointed into the wind to do any of it. Around it steams the group: air-defense escorts with long-range missiles, land-attack shooters, a submarine screen, the fuel and the ordnance that make the whole thing move.

You are the commander of all of it and the pilot of none of it. You do not fly. You do not lead a flight of four jets through a target run. You **task** — compose packages, set the group's posture, decide what launches and what waits — and the CPU wing and escorts execute and report.

The question the game asks, over and over, is now bigger than v1.0's but the same shape:

> **What do I have airborne, what is ranging on the deck, what is my group postured for — and what breaks when the next thing goes wrong?**

---

## 2. Core Design Thesis

Three pillars. The first is inherited from v1.0 and stays central. The other two are what the group and the operations catalog add.

### Pillar 1 — The deck is the bottleneck. Everything competes for it. **(from v1.0, unchanged and still central)**

- A plane cannot launch instantly. Fuel, arming, spotting, catapult cycle — all take time.
- A carrier cannot launch and recover a straight stream at once. You choose.
- Launch and recovery both need the deck into the wind. That locks your heading.
- A locked, predictable heading is how the group eats a missile or a torpedo.

### Pillar 2 — You fight the whole group, but only through the carrier's tempo.

The escorts give you reach and a shield: SAM umbrellas, Tomahawks that hit a target ashore without fouling your deck, sonar and torpedoes for the sub. But every escort magazine is finite, and the carrier's deck rhythm is still what rations air power. The group multiplies your options; it does not remove the bottleneck. A commander who leans on Tomahawks because the deck is fouled is making exactly the trade the game is about.

### Pillar 3 — A mission is a *package*, and the deck can only build one so fast.

Modern strike is not one plane. To put bombs on a defended target you need, in sequence: AEW up first for the picture, SEAD/jammers ahead to beat down the SAMs, fighters escorting, strikers with the actual ordnance, a tanker on station so nobody recovers at bingo. That package takes **many launch cycles** to assemble and get feet-dry. Composing it, sequencing it, and getting it out the door before the window closes is the new decision layer — and it sits directly on top of the deck bottleneck.

**The result is the same as v1.0, only sharper: anticipation beats reaction.** If you wait for the SAMs to light up before you launch SEAD, your strikers are already dead. If you wait for the raid before you launch CAP, the group is already hit. The winning commander spends fuel, deck cycles, and pilot fatigue on packages that might not be needed, because the alternative is being caught flat.

**If the design ever lets the player fully react in real time, the game is dead.**

---

## 3. Success Criteria

The concept works if a playtester, unprompted, says something like:

- "My SEAD package was late, and the strikers flew into a live SAM belt."
- "I fired Tomahawks instead of ranging an air strike because my deck was still fouled recovering the CAP."
- "I pushed my AEW too far forward for the picture and lost it when a fighter chased it off — then I was blind."
- "I had the strike outbound when the sub contact popped, and my ASW helo was still in the hangar."
- "I lost Vasquez over the beach and had to decide whether to spend a package on CSAR into a defended area."

It has failed if the loop reduces to "threat appears, click the matching asset, threat resolves." That is a lookup table, not a game.

Measurable targets:

| Metric | Target |
|---|---|
| Time to understand the core loop | Under 3 minutes, no tutorial wall |
| Meaningful decisions per minute | 2 to 5 |
| Mission length | 10 to 20 minutes (up from v1.0 — the planning layer adds depth) |
| Failure attributable to a specific player decision | Over 80% of losses |
| Distinct operation types a player touches across the first-build missions | At least 4 |

---

## 4. Player Model

You are the Strike Group Commander: the carrier's air-operations boss, the air wing commander who writes the tasking, and the group's warfare commanders (air defense, surface, subsurface, strike), merged into one seat.

### 4.1 What you control directly

**The carrier deck (the core loop, moment to moment) — (from v1.0)**
- Order an aircraft configured (armed/fueled) for a specific role. Ordnance is a limited store; configuration takes deck time.
- Spot aircraft to launch positions; range a package on deck.
- Launch (catapult) and set recovery order.
- Recall aircraft; manage the pattern.

**Air tasking (the planning layer — new)**
- Compose a **package**: which airframes, armed for what, tasked to what operation (see §7). E.g. "SEAD package: 2 HARM shooters + 1 jammer, tasked to suppress the coastal SAM ring."
- Set each package's **mission**: strike a target, sweep a sector for CAP, escort another package, hunt a sub datum, recon an area.
- Sequence the launch: the deck can only push the package out in cycles, and order matters (AEW and SEAD before strikers).

**The group (tasking-level — new, never steering ships)**
- **Air-defense posture** for the escorts: weapons tight / tight-hold / free, and where the missile-engagement zone sits.
- **Land-attack**: authorize a Tomahawk salvo from an escort against a fixed ground target.
- **ASW posture**: screen tight / screen wide / hunt the datum; authorize escort torpedo prosecution.
- **Stationing**: place an escort as a forward **radar/EW picket** on a bearing, or hold it close as a shield.
- **The submarine** (if the group includes an SSN): tasked broadly — scout a lane, screen an axis — and it reports intermittently, not continuously (comms constraint; see §6.4).

**The ship / group navigation — (from v1.0, extended)**
- Group heading and speed (the carrier and its screen move together).
- EMCON — emissions posture (see §6.4). The v1.0 "radar on/off" grows into a real quiet-or-see lever across the group.
- General quarters and damage-control priority on the carrier (fires vs flooding vs deck repair).

### 4.2 What you do NOT control (hard non-goals)

- **You never fly an aircraft.** Permanent. This is the design.
- **You never command an individual flight/4-ship on a mission.** New in v2.0 and equally permanent. You task a package and set its mission; the flight lead (CPU) flies the run, makes the tactical calls, and reports. If you find yourself wanting to steer the four jets through the SAM belt, the design has failed.
- **You never steer an escort or the submarine.** You set posture, stationing, and weapon-release authority. Ship handling is the CPU's.
- **Weapon release is the CPU's.** Pilots and weapons officers shoot; you set the authority and the tasking.

The granularity band is deliberate and narrow: **package at the floor, group at the ceiling.** Everything the player does lives in that band.

---

## 5. The Carrier and the Deck **(from v1.0, core retained)**

The carrier is the heart of the game and the center of the UI. Its systems are unchanged from v1.0 except where modern ops touch them.

### 5.1 The Deck

A grid of typed **spots**, each holding one aircraft:

| Zone | Function |
|---|---|
| Catapult | Launch position. 1–2 per carrier. Cycle time per launch. The throughput limit on every package. |
| Foul deck | Anything here blocks recovery. |
| Landing area | Must be clear for any recovery. |
| Elevator | Moves aircraft to/from the hangar. Slow. Jams when damaged. |
| Hangar | Storage. Safe from strafing, but not available fast. |

Consequences fall out for free (as v1.0), now with teeth from the package system:
- A deck ranged with a full strike package cannot recover a fighter at bingo fuel. You committed the deck; the fighter goes in the water.
- Ranging a package takes many minutes and fouls the deck the whole time — the window in which the group is most committed and most exposed.
- A single hit on the landing area strands everything airborne.

### 5.2 Wind and Heading **(from v1.0)**

Wind has direction and speed and shifts slowly over the mission. Launch and recovery require heading within tolerance of the wind and a minimum speed over the deck; wind speed adds to it. Low wind forces you to steam faster — more fuel, bigger wake, louder to sonar. Rough weather narrows the recovery window and risks a landing accident that fouls the deck. Weather is a tactical constraint, not a visual filter. **The whole group turns with the carrier when it comes into the wind — locking the group's heading, not just the ship's.**

### 5.3 The Carrier's Own State **(from v1.0)**

Hull/flooding (causes list, degrades deck ops), fires (spread, must be fought), deck damage (takes specific spots offline), elevator status, and finite fuel/ordnance stores that are catastrophic when hit. **Damage control is a priority queue, not a repair button** — a fixed number of crew parties, so fighting the hangar fire means not patching the flooding.

---

## 6. Modern Systems (new / modernized)

### 6.1 Aircraft — role by loadout, not by airframe

v1.0's "no generalists" rule survives, but modern airframes are multirole, so the specialization moves to the **loadout**. A strike fighter armed for air-to-air *is* a fighter and cannot also strike; armed for ground attack it *is* a striker and is nearly defenseless in a dogfight. **Loadout is the modern "type," and switching it is a deck conversion cost** — real time, and the offloaded ordnance sits on deck as a fire hazard (the v1.0 arming rule, intact).

| Airframe | Configured as | Does | Key tension |
|---|---|---|---|
| **Strike fighter** (multirole) | **Air-to-air** | CAP, intercept, escort | Short legs on afterburner; must be *airborne* to intercept in time |
| | **Air-to-ground** (JDAM/LGB) | Strike land or surface targets | Defenseless if bounced; needs escort and SEAD ahead |
| **Electronic attack / SEAD** | Jammer + anti-radiation missiles (HARM) | Suppress/kill enemy radars and SAMs | The enabler. The strike lives or dies on it going in first. |
| **AEW** (airborne early warning) | Radar + battle control | Massive detection radius; runs the fight | Unarmed. Every AEW up is a fighter that isn't. Lose it and you go blind. |
| **Tanker** (buddy or dedicated) | Fuel | Extends time on station; saves aircraft from bingo recoveries | Burns a cat cycle and a spot to buy time |
| **ASW helo / MPA** | Dipping sonar, sonobuoys, torpedoes | Hunt subs | Long endurance, useless against anything else |
| **CSAR / rescue helo** | — | Recover downed aircrew | Now often *over hostile land* — a rescue can need its own SEAD/escort |

The v1.0 scout tension is intact and sharper: **the AEW that gives you the picture is the fighter that isn't defending the group, and if you push it forward for range you can lose it.**

### 6.2 Ordnance and the strike problem

Modern ordnance makes the package matter:
- **Air-to-air missiles** — CAP/escort.
- **HARM (anti-radiation)** — homes on emitting radars; the SEAD weapon.
- **JDAM / LGB (precision ground)** — the strike payload; needs the target found and the defenses down.
- **Standoff / anti-ship missiles** — reach out at surface targets without overflying them.
- **ASW torpedoes** — air- and escort-launched.
- **Tomahawk land-attack** — carried by escorts, not the air wing (see §6.3).

A striker with an empty rack is a target (v1.0 rule). Ordnance is a finite store on the carrier, and reconfiguring between air-to-air and air-to-ground is deck time you may not have.

### 6.3 The Escort Group (new — tasking-level)

The escorts turn the single carrier into a strike group. You employ them by tasking, never by steering.

| Escort role | You control | The trade |
|---|---|---|
| **Air-defense (Aegis-type) escort** | Weapons posture (tight/hold/free), missile-engagement zone | The group's shield against leakers your CAP missed. Finite SAM magazine — it runs dry. |
| **Land-attack shooter** | Authorize a **Tomahawk salvo** at a fixed ground target | Hits ashore *without fouling the deck* — but slow to arrive, limited magazine, and it announces the group's presence/axis. |
| **ASW escort** | Screen posture; authorize torpedo prosecution of a datum | Your close-in sub defense; pulling it out to prosecute opens a hole in the screen. |
| **Radar / EW picket** | Station it forward on a bearing | Extends detection on that axis — but a forward, emitting picket is exposed and can be targeted first. |
| **Submarine (own SSN)** | Broad tasking only; intermittent reports | Silent scout and killer, but you cannot talk to it freely — the fog-of-war asset (see §6.4). |

**Tomahawk vs air strike** is a signature decision: cruise missiles don't touch your deck cycle, so they're the answer when the deck is committed or the defenses are too hot to overfly — but the magazine is small, the flight time is long, and you've just told the enemy where you are.

### 6.4 Detection, Contacts, and EMCON **(from v1.0, modernized)**

The player never sees the enemy — only **contacts**, which are uncertain and **decay** when nobody is watching (v1.0 model retained):

| Contact quality | What you know |
|---|---|
| **Unknown** | Something's out there. A bearing. |
| **Classified** | Air, surface, or subsurface. |
| **Tracked** | Position, heading, speed — refreshes only while something watches it. |

**Enemy strength is always a band, never a count** ("a large raid," "multiple emitters"), resolving v1.0's open Q4.

Modern detection sources:
- **Group radar** — good on air, poor on surface, blind on subs. **Emitting is detectable at longer range than it detects** — the EMCON tension.
- **AEW** — the long, wide, decisive picture; one aircraft still looks one place.
- **ESM (passive)** — detects enemy *radar emissions*. You can find a SAM site or a shadower by its radar before you ever see it — and this is what feeds SEAD targeting. A new, load-bearing sensor.
- **Escort / helo sonar** — short range, sees subs.
- **Datalink** — the group shares one picture, but only of what *someone* is currently sensing. Lose the sensor, lose the track.

**EMCON (emissions control)** is the group-wide quiet-or-see lever: go dark to stay hidden and hunt passively with ESM and the sub, or radiate to see clearly and be seen. This is v1.0's radar on/off grown into a persistent strategic posture.

### 6.5 Pilots **(from v1.0, retained; per-mission for now)**

Pilots are named, persistent within a mission, with experience and fatigue. Experienced crews hit more, survive more, recover in worse weather; fatigue accrues airborne and drains on deck (a tired ace lands worse than a fresh rookie). A downed aircrew can be recovered by CSAR before a timer runs out — and over hostile land that recovery may itself need a package. **Losing an airframe is a number; losing Vasquez is a cost.**

Pilots are **per-mission in the first build**, with the data model built so a persistent campaign roster can be added later (resolves v1.0 open Q1).

---

## 7. Operations Catalog

A mission is assembled from **operation types**. Each is a distinct problem with a distinct package and a distinct failure mode. Missions combine several, overlapping.

| Operation | The job | The package it demands | The trade / failure mode |
|---|---|---|---|
| **Air defense (DCA)** | Protect the group / a defended asset from air raids and cruise missiles | CAP already airborne + escort SAMs + AEW | Fuel/cycles burned on CAP that may see nothing; miss the shadower and the raid comes anyway |
| **Strike (land)** | Destroy targets ashore | AEW + SEAD + escorting fighters + strikers + tanker — in sequence | Many launch cycles to build; deck fouled and group exposed the whole time |
| **SEAD / DEAD** | Suppress (SEAD) or destroy (DEAD) the enemy air-defense network | ESM/AEW to find emitters + HARM shooters + jammers | Usually phase 1 of a strike; if it's late or thin, the strikers die |
| **Anti-surface (ASuW)** | Find and sink an enemy surface group | Recon + strikers with anti-ship missiles, or Tomahawks, or both | Find them first; a stale track sends the strike to empty water |
| **ASW** | Detect and prosecute a submarine threatening the group or a lane | ASW helo/MPA + escort sonar + screen posture | The sub isn't confirmed until found; you may be prosecuting a whale while the deck sits idle |
| **Recon / ISR** | Build the picture; find mobile targets before the strike | AEW / recon asset / the SSN | The asset that finds the enemy is the asset not defending you (the sharpest v1.0 decision, extended) |
| **Personnel recovery (CSAR)** | Get a downed aircrew out, often from defended airspace | Rescue helo + escort + maybe on-call SEAD | A package and a recovery cycle spent on a person, not a capability — into a threat |

### 7.1 Mission Structure

A mission is **10–20 minutes of continuous real-time operations**, opening with a **planning beat** (compose your first packages and set group posture under a soft clock) and then running live with **3–6 overlapping situations** drawn from the catalog. Situations do not queue politely — the overlap is the difficulty.

**Deliberate cruelties (v1.0's, extended to the group):**
- The strike package is ranged on deck when the pop-up SAM lights and your SEAD is still in the pattern.
- The weather closes while the strike is feet-dry and the tanker is the only thing keeping the CAP up.
- The sub datum appears the moment the deck is fouled ranging the strike.
- The CSAR call comes in over the beach exactly when you need those cycles for a second SEAD push.
- Your Aegis escort's SAM magazine runs dry on the first raid, and the second raid is inbound.

A mission ends on **objective complete, objective failed, or carrier lost** — and per the fail-forward decision (§0), a lost carrier does not cut to black: you **play out the last recovery** of the aircraft that now have nowhere to land.

### 7.2 Time Model **(resolves v1.0 open Q2)**

- **Real-time, continuous**, paced so 2–5 decisions/minute is comfortable, not frantic.
- **Full-stop pause** (SPACE / tap): the sim freezes; orders issued during pause **queue** and execute on resume. This is the tactical spine and it is not optional — without it the game is a clicking speed test.
- **Skip-to-next-event** time advance: because packages transit for minutes, the player can fast-forward, but it **auto-halts on any decision-worthy event** — new contact, weapon release, SAM launch, bingo fuel, weather shift, package feet-wet/feet-dry. This removes dead air *without* ever letting the player react late: it always stops *before* the window, never after. It preserves the anticipation thesis rather than undermining it.

### 7.3 After-Action Report **(new — serves the >80% metric)**

On mission end, a short report reconstructs the **pivotal decisions** on a timeline: "SEAD launched 06:12 — coastal SAM active 06:14 — strikers feet-dry 06:15 into a live threat." It names the choice that won or lost the mission and lists the pilots' fates (recovered, lost, rescued). This is what makes the failure legible and attributable, and it doubles as the emotional payoff of the pilot system.

---

## 8. Interface

The carrier is primary, so the deck is primary on screen. This is also the **hardest technical constraint** (§10) and the **Phase 0 kill gate** (§12): the deck panel and the group map must both be legible at once, on a phone.

### 8.1 Reference layout (words, not final)

**Phone (portrait):**
```
┌───────────────────────────────┐
│ STATUS RAIL                    │  heading · speed · wind ·
│  hdg 070 · 22kt · SOA 28 ·     │  speed-over-deck · EMCON ·
│  EMCON: silent · ⏸ PAUSED      │  pause state
├───────────────────────────────┤
│                               │
│         GROUP MAP             │  ~50% — contacts (with
│   (contacts, wind arrow,      │  uncertainty circles), own
│    own group, escorts,        │  group, escort stations,
│    packages in transit)       │  packages, threat rings
│                               │
├───────────────────────────────┤
│         DECK PANEL            │  ~40% — always visible,
│   [cat1][cat2] spots grid     │  never behind a tab. Spot
│   elevators · arming timers   │  grid, catapults, elevators,
│   package being ranged        │  conversion/arming clocks
└───────────────────────────────┘
```
**Desktop / landscape:** group map left, deck panel right, status rail across the top, planning overlay on pause.

**Rules:**
- The **deck panel is never hidden behind a tab.** It is the game; it is always on screen. (Violating this fails the kill gate.)
- Tap a contact, a spot, a package, or an escort to select; the order menu is contextual to the selection.
- Everything the player needs to make the next decision is visible without a menu dive; the planning layer (package composition) is the one thing that lives in the pause overlay.

---

## 9. Scope

### In scope — first build

- Single-player, PvE.
- **One player carrier + a full escort group** (2–4 escorts with tasking-level control, plus optionally one friendly SSN).
- Modern setting (jet age).
- **Package/tasking planning layer** and **group posture** control.
- Top-down 2D group map + always-visible deck panel; real-time with **full-stop pause** and skip-to-event.
- **Aircraft by loadout:** strike fighter (A/A and A/G configs), SEAD/EA, AEW, tanker, ASW helo, CSAR helo (≈5 airframes, more roles via loadout).
- **A curated operations set** proving both power projection and sea control: **Strike, SEAD, Air Defense, and one of ASW/ASuW** — woven with Recon and (at least once) CSAR. At least 4 distinct operation types touched across the missions.
- 3–5 hand-authored missions of escalating complexity.
- Named pilots within a mission; full carrier damage model; contact uncertainty + decay + ESM/EMCON.
- After-action report.

### Out of scope — first build

- **Player-flyable aircraft.** Permanent. This is the design.
- **Player command of an individual flight/4-ship on a mission.** Permanent. You task packages; the flight flies itself.
- **Steering escorts or the submarine.** Tasking only.
- Campaign, persistent pilot roster, ship/wing upgrades (data model built to allow it later).
- Multiplayer; 3D anything; multiple player-controlled carriers.
- Full-spectrum operations catalog at once (recon-heavy and CSAR-heavy dedicated missions can wait; the *types* are defined now).
- Historical accuracy as a goal. Historically **plausible**, yes; a simulator, no.

---

## 10. Constraints **(from v1.0)**

- **Single-file vanilla HTML / CSS / JS.** No assets, no build step, no server. Hard constraint, consistent across all projects in this repo (`naval_commander` holds the same line).
- **Canvas rendering**, same architecture as prior projects.
- Must run on desktop and touch.
- **The deck panel and the group map must both be legible at once on a phone.** This is the hardest UI constraint in the project and it must be prototyped first (§12, Phase 0).

---

## 11. Open Questions

The five v1.0 open questions are resolved in §0. What this redesign opens:

1. **How much of the group is enough?** Does the first build need the friendly SSN and the radar picket, or do those wait? They deepen the fog-of-war and stationing decisions but add asset types. Recommend: include the picket, defer the SSN to the second build unless it proves cheap.
2. **Tomahawk economy.** How lucrative should land-attack-from-escort be relative to an air strike? It must be a real alternative when the deck is fouled, but never strictly better than ranging a package — or the deck loop gets bypassed. Needs playtest tuning.
3. **Skip-to-event granularity.** What counts as a "decision-worthy event" that halts fast-forward? Too sensitive and it never advances; too coarse and it skips past a launch window. Tuning question.
4. **Setting: Modern vs Cold War.** Locked to Modern in §0, but Cold War (cruder sensors, more attrition, a grittier feel) is a legitimate reskin of the same systems. Confirm before art/terminology is set.
5. **Does the planning layer need a persistent "ATO" board,** or is per-package tasking on pause enough? A board is more powerful and more intimidating; per-package is lighter and phone-friendlier. Recommend starting per-package.
6. **Working title.** "Carrier Command" still fits (you command the carrier *and* the group). Alternatives if a subtitle helps: *Carrier Command: Strike Group*. Non-blocking.

---

## 12. Build Plan

Nothing starts until this PRD is signed off. The plan front-loads the v1.0 kill gate, then layers the group and the operations on top.

| Phase | Deliverable | Proves |
|---|---|---|
| **0** | **Deck panel prototype** — spots, elevators, arming/conversion timers, ranging a package. No combat, no map, no enemies. | **KILL GATE.** That the deck alone is interesting. |
| 1 | Wind, heading, launch/recovery cycles, group-turns-into-wind | That the wind constraint bites the whole group |
| 2 | CPU aircraft as agents: fuel, loadout, tasking, reporting; packages assemble and transit | That hands-off aircraft feel active, not passive |
| 3 | Contacts, detection, decay, ESM, EMCON, AEW/recon | That fog of war creates real decisions |
| 4 | Escort group: air-defense posture, Tomahawk, ASW, picket stationing | That commanding the group is a tasking game, not an RTS |
| 5 | **SEAD + Strike operations and the overlap engine** | That the package/sequence layer is the marquee mechanic and the game is hard for the right reasons |
| 6 | Carrier damage and damage-control triage | That losing hurts in a legible way |
| 7 | Missions, pilots, after-action report, polish | Ship |

**Phase 0 kill-gate criterion (measurable):** a playtester given *only* the deck panel — no map, no enemies — should voluntarily keep playing for 5+ minutes and be able to state a deck goal they set themselves ("get the full strike package armed and ranged before the recovery window"). If the deck needs enemies to be interesting, the premise is wrong and the concept is reworked before anything else is built.

---

## CHANGELOG
- v2.0 (2026-07-11): Concept redesign per direction to command the carrier **and** the escort group across varied operations, without ever flying or commanding an individual flight. Elevated the player from single-carrier air boss to **Strike Group Commander** (granularity band: package at the floor, group at the ceiling). Modernized the setting to the jet age (SEAD, precision strike, SAM threats, AEW, tankers, Aegis escorts, Tomahawk land-attack, ESM/EMCON). Added the **escort group as a tasking-level system**, the **package/planning layer** (Pillar 3), and the **operations catalog** (strike, SEAD, air defense, ASuW, ASW, recon, CSAR). Resolved all five v1.0 open questions (per-mission pilots, full-stop pause, tasking-level escorts, uncertainty bands, fail-forward). Added time model with skip-to-event, after-action report, and a phone-first reference layout. Preserved v1.0's core intact: the deck is the bottleneck, anticipation beats reaction, contact uncertainty and decay, full carrier damage model, named pilots, single-file HTML/Canvas constraint.
- v1.0 (2026-07-11): Initial concept PRD — single-carrier air-boss concept. See `carrier_command_prd_v1.0.md`.
