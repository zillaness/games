---
file: silent_grid_prd_v1.1.md
version: 1.1
author: Sam Cao
created: 2026-07-11
last_updated: 2026-07-11
description: Product requirements for a simultaneous-turn naval tactical game where ships move, take system damage, and hunt each other through sonar and search patterns.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Silent Grid (working title)

**Status:** Concept PRD, awaiting sign-off. No code written.

---

## 1. Problem / Premise

Battleship is a game about guessing. It has no movement, no sensors, no reason to be one ship rather than another, and no decision that follows from any previous decision. It is a coin flip with a grid.

This is the game Battleship implies but never delivers: **ships that move, ships that break, ships that are different from each other, and a fog of war you have to actively work to pierce.**

The core question is not "where are they?" It is: **"what am I willing to give away to find out?"**

---

## 2. Core Design Thesis

**Every act of detection is an act of exposure.**

- An active sonar ping tells you where they are. It also tells them exactly where you are.
- Passive listening reveals nothing about you. It only hears things that are being loud, which means fast.
- Speed is your best defense and your worst tell. Going fast makes you hard to hit and easy to hear.
- Firing your guns gives away your position from the muzzle flash and the shell splashes.
- Launching a scout plane extends your eyes across the map and costs you the plane if it gets intercepted.

If a mechanic in this game does not sit on the exposure axis, it should be cut. This is the spine.

---

## 3. Turn Structure: Simultaneous Plotted Orders

**Locked per Sam's decision.** Each round:

1. **Plot phase.** Both sides secretly issue orders to every ship. Movement, speed, sensor use, weapons, special abilities. Neither side sees the other's orders.
2. **Resolve phase.** Everything happens at once, in a fixed sub-order (see below), animated on the map.
3. **Report phase.** Each side sees only what its sensors detected during resolve.

**Why this and not alternating turns:** with alternating turns, whoever moves second has strictly more information, which means the correct strategy is to move as little as possible. Simultaneous plotting means you are committing to a guess about what your opponent is about to do. Every plot is a prediction. That is the game.

**Resolve sub-order (fixed, published to the player, no hidden ordering):**

1. Movement, all ships, simultaneously
2. Aircraft movement and strikes
3. Sensor sweeps (active pings, passive listen, radar)
4. Torpedo and gunnery resolution
5. Damage application
6. Reports generated

Movement resolving before sensors means you can outrun a ping. Sensors resolving before weapons means this turn's contact can be shot at this turn, but only if you plotted a shot at where it would be.

**Design consequence to test hard:** this rewards leading a target. You do not shoot where the contact is. You shoot where the contact will be. That is the correct feel.

---

## 4. Success Criteria

The concept works if a playtester says:

- "I knew he was there but I couldn't ping without giving myself away."
- "I ran silent for three turns and he sailed right over me."
- "I lost a boiler and now I can't outrun anything."
- "I fired and immediately regretted it."

The concept fails if the winning strategy is to ping every turn and shoot at whatever appears. If that works, the exposure cost is too cheap and the numbers need to change.

---

## 5. Units and Abilities

Every unit is defined by **what it can see, what it can be seen by, and what it can hurt.** No unit is good at everything.

### 5.1 Battleship
- **Guns:** longest range on the map, heavy damage, slow to reload
- **Ability, Spotting Plane:** launches a float plane that extends gunnery range and spots the fall of shot, improving accuracy. The plane is visible to the enemy. Launching it announces that a battleship is out there.
- Slow. Enormous. Extremely tough. Cannot detect submarines at all.
- **The tension:** its guns outrange everything, but it cannot see that far unaided. It needs the plane. The plane tells everyone it is coming.

### 5.2 Aircraft Carrier
- **Ability, Air Wing:** the carrier's weapon is its planes. Player launches CPU aircraft with a tasking. Planes fly, execute, and return, exactly as in the carrier game, but simplified.
  - **Search plane:** reveals a wide area, no attack
  - **Strike package:** attacks a known contact at long range
  - **CAP:** intercepts enemy aircraft near the carrier
- Reaches further than any gun. Cannot defend itself. Dies immediately to anything that gets close.
- Planes take turns to reach the target and turns to come back. **A carrier is committed to a decision several turns before it pays off.**
- **The tension:** the only unit that can hit at long range with certainty, and the only unit that dies to a single destroyer that finds it.

### 5.3 Submarine
- **Ability, Submerged:** while submerged, the sub is invisible to radar, to visual spotting, and to gunfire. It can only be found by sonar.
- Slow when submerged. Fast on the surface, but on the surface it is just a very fragile ship.
- **Torpedoes:** devastating. Long run time, so they must be aimed where the target *will be*, not where it is.
- Limited submerged endurance. Must surface eventually, and the moment it surfaces it is a target.
- Cannot see much. A submerged sub is nearly blind, running on passive sonar only.
- **The tension:** the sub is the hardest unit to find and the hardest unit to play, because it is fighting blind.

> **Note on the "underwater aircraft carrier."** Sam's line read as "sub is underwater, aircraft carrier has airplanes," and this PRD assumes that. The I-400 style **submarine carrier**, a sub that surfaces to launch a small strike, is a real historical unit and an excellent optional third-tier unit. Flagged as an open question, not built into the core.

### 5.4 Destroyer
- Fast. Fragile. Cheap.
- **Ability, Sonar and Depth Charges:** the only reliable submarine killer. Active sonar with the shortest range on the map, which means the destroyer must get close enough to be in torpedo range to do its job.
- **Ability, Torpedo Spread:** a fan of torpedoes, deadly at close range against anything.
- **Ability, Smoke:** lays a smoke screen, blocking visual and gunnery line of sight through it. Does not block sonar or radar.
- **The tension:** a destroyer hunting a sub and a sub hunting a destroyer are the same situation viewed from two ends. Whoever finds the other first, wins.

### 5.5 Cruiser
- The generalist. Decent guns, decent speed, decent radar, no specialty.
- **Ability, Radar Picket:** best surface search radar in the fleet. Sees far. **Emitting radar is detectable at roughly twice the range at which it detects.** Turning it on is announcing yourself to the entire map.
- **The tension:** the cruiser is the unit that finds things, and finding things is how it dies.

---

## 6. Movement and Damage

### 6.1 Movement

Ships plot a **heading and a speed** each round, not a destination. Turning has a radius. A ship at flank speed cannot turn sharply.

This matters because torpedoes have run times. A ship that committed to flank speed on a straight heading is a ship that cannot dodge.

### 6.2 Speed Is Noise

| Speed | Effect |
|---|---|
| **Silent** | Barely moves. Nearly undetectable on passive sonar. |
| **Cruise** | Standard. Moderate noise. |
| **Flank** | Fast. Loud. Detectable on passive sonar at long range. Wide turning radius. |

The speed choice is a sensor choice. It should be presented to the player that way.

### 6.3 Damage Is Systems, Not Hit Points

**This is the single most important departure from Battleship and it is not negotiable.** A ship does not have a health bar. A ship has systems, and hits break systems.

| System | When damaged |
|---|---|
| **Propulsion** | Max speed drops. A crippled ship cannot run away and cannot dodge torpedoes. |
| **Steering** | Turning radius widens. In the worst case, the ship can only go straight. |
| **Main guns** | Turrets go offline one at a time. Firepower degrades in steps. |
| **Sensors** | Radar or sonar goes dead. The ship goes blind and becomes a liability. |
| **Hull** | Flooding. Progressive. Left alone, it sinks the ship. Slows the ship as it floods. |
| **Fire** | Spreads. Damages adjacent systems. Makes the ship visible at night and through smoke. |

Consequences that fall out for free:
- A ship at 20% speed with working guns is a fortress that cannot leave.
- A ship at full speed with no guns is a scout that cannot fight.
- **A damaged ship slows down, which means it cannot escape, which means it dies.** The death spiral is real and the player will feel it coming three turns out. That dread is the point.
- Damage control can be assigned each turn, but only to one system per ship. Fight the fire or stop the flooding. Not both.

---

## 7. Detection

### 7.1 Contacts, Not Ships

The player never sees an enemy ship. The player sees a **contact**, and contacts have quality.

| Quality | What the player gets |
|---|---|
| **Bearing only** | A line from your ship. Something is somewhere along it. That is all. |
| **Bearing and range** | A position estimate with an uncertainty circle. |
| **Classified** | Type is known. Battleship, sub, destroyer. |
| **Firing solution** | Position, heading, speed. You can shoot with confidence. |

**Contacts decay.** Every turn a contact is not refreshed, the uncertainty circle grows. Track it long enough without a refresh and it becomes useless. A three-turn-old contact on a destroyer at flank speed is a circle the size of the map.

### 7.2 Sensor Methods

| Method | Detects | Reveals you? |
|---|---|---|
| **Passive sonar** | Underwater and surface noise. Only hears things going fast. | No. Free. Always on. |
| **Active sonar (ping)** | Everything underwater, precisely. | **Yes. Loudly. Your exact position, to everyone.** |
| **Radar** | Surface and air. Long range. Blind to submerged subs. | Yes. Detectable at roughly double its own detection range. |
| **Visual** | Short range. Blocked by smoke, night, and weather. | No. |
| **Aircraft** | Wide area, long range. | The aircraft is visible, and its presence implies a carrier or a battleship. |

The player is choosing, every single turn, between knowing and being known.

### 7.3 Search Patterns

The player does not micromanage a hunting ship. The player assigns a **search pattern** and lets it run. Real patterns, named as such:

| Pattern | Use |
|---|---|
| **Expanding square** | You know roughly where the contact was. Start there, spiral outward. |
| **Parallel track / ladder** | Sweep a large area systematically. Slow, thorough. |
| **Sector search** | You have a bearing but no range. Sweep the wedge. |
| **Barrier patrol** | Sit across a likely transit route and wait. Passive only. |

A pattern is a **standing order.** It executes each turn automatically until the player changes it or the ship gets a contact. This is what makes multi-ship play manageable in a plotted-turn game: your destroyers hunt on their own while you make the decisions that matter.

---

## 8. Modes

### 8.1 CPU Opponent
The AI must run its own search patterns, manage its own exposure, and make real decisions about pinging. It should not cheat by seeing through the fog. If the AI knows where the player is without earning it, the entire design collapses.

AI difficulty is tuned by **the quality of its guesses and how much exposure it is willing to accept**, not by giving it free information or damage bonuses.

### 8.2 Two-Player, Same Device
Hidden information plus one screen means a **handoff screen** between plot phases. This is unavoidable and it is friction.

The mitigation: the plot phase is fast, and the resolve phase is shared. Both players watch the same resolution animation together, seeing only their own reports. The shared "oh no" moment when the torpedo track appears is the reason to play this way at all. Design the handoff to be a two-second tap, not a menu.

**Flagged risk:** if the handoff kills the pace, cut 2P from v1.0 and ship CPU only. Prototype it early enough to make that call cheaply.

---

## 9. Scope

### In scope, v1.0
- Simultaneous plotted turns
- 5 unit types: battleship, carrier, submarine, destroyer, cruiser
- Movement with heading, speed, and turning radius
- Systems damage model
- Full detection model: passive, active, radar, visual, air
- Contact quality and decay
- Search patterns as standing orders
- CPU opponent that plays honestly under fog
- 2P hotseat with handoff
- 3 to 5 scenarios with fixed fleets

### Out of scope, v1.0
- Fleet building and points costs
- Campaign
- Networked multiplayer
- Air combat detail beyond simple resolution
- Historical fleets or accuracy as a goal
- Real-time anything

---

## 10. Constraints

- Single-file vanilla HTML / CSS / JS. No assets, no build step, no server. Hard constraint.
- Canvas rendering.
- Desktop and touch.
- The map must display contact uncertainty legibly. Uncertainty circles, bearing lines, and decayed contacts all need to read at a glance without a legend. This is the primary UI risk.

---

## 11. Open Questions

1. **Submarine carrier unit.** Add the I-400 style sub that surfaces to launch a small strike? It is a great unit and it is a scope addition. Recommend: no in v1.0, add in v1.1 if the core holds.
2. **Fleet size.** How many ships per side? Recommend 3 to 5. More than that and the plot phase becomes a chore.
3. **Map size and grid.** Continuous positions or a coarse hex/square grid? Continuous is better for turning radius and torpedo leading. Grid is easier to read on a phone. This is a load-bearing architecture decision and needs an explicit call before anything is built.
4. **Is there a hard turn limit?** A timer forces aggression. Without one, two cautious players could plausibly hide from each other forever.
5. **Night and weather.** Real system or cut from v1.0? It fits the exposure spine perfectly. It is also more surface area.
6. **How much does the CPU know?** Confirm the standing rule: **the CPU sees exactly what its sensors give it, and nothing more.** No exceptions, at any difficulty.

---

## 12. Build Plan

Nothing here starts until this PRD is signed off.

| Phase | Deliverable | Proves |
|---|---|---|
| 0 | Two ships, simultaneous plot, movement, passive sonar only. No weapons. | That the plot-and-resolve loop and the fog feel good with **nothing else in the game** |
| 1 | Active sonar, radar, exposure costs | That the "knowing versus being known" tradeoff bites |
| 2 | Weapons, torpedo run times, leading a target | That committing to a prediction feels correct |
| 3 | Systems damage and the death spiral | That losing a boiler is scarier than losing hit points |
| 4 | Unit abilities: all five types | That the units feel genuinely different |
| 5 | Search patterns and standing orders | That multi-ship play is manageable |
| 6 | CPU opponent | That an honest AI is beatable and threatening |
| 7 | 2P hotseat, scenarios, polish | Ship |

Phase 0 is a **kill gate.** Two blind ships moving through fog, with no guns, must already be tense. If it is not, the exposure spine is not real and the whole design needs rethinking before a single weapon is added.

---

## CHANGELOG
- v1.0 (2026-07-11): Initial concept PRD.
- v1.1 (2026-07-11): Metadata maintenance pass per the `ai_update` house convention — version bumped to 1.1, `last_updated` refreshed, the `file:` field and physical filename synced to `silent_grid_prd_v1.1.md`, and this changelog line added. Ingested into the `games` repo as the working record for Silent Grid, alongside the Naval Commander PRDs. No design-content changes; Silent Grid remains a concept PRD awaiting sign-off.
