---
file: carrier_command_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-07-11
last_updated: 2026-07-11
description: Product requirements for a mission-based aircraft carrier flight operations game where the player commands the deck and CPU aircraft execute.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Carrier Command (working title)

**Status:** Concept PRD, awaiting sign-off. No code written.

---

## 1. Problem / Premise

Carrier games almost always put you in a cockpit. The interesting job on a carrier is not flying. It is the deck: a runway the length of a parking lot that has to launch and recover the same aircraft, with a finite number of spots, one or two catapults, elevators that jam, and a ship that has to turn into the wind to do any of it.

The player is the air boss, not a pilot. The question the game asks, over and over, is: **what do I have airborne right now, and what is on the deck when the next thing goes wrong?**

Aircraft are CPU-controlled. Once launched, they fly their tasking and report back. The player never steers a plane.

---

## 2. Core Design Thesis

**The deck is the bottleneck. Everything competes for it.**

Every mechanic below exists to make that true:

- A plane cannot launch instantly. Fuel, arming, spotting, and catapult cycle all take time.
- A carrier with a straight deck cannot launch and recover at the same time. You must choose.
- Launching and recovering both require turning into the wind. That locks your heading.
- A locked heading is a predictable heading, and a predictable heading is how you eat a torpedo.

The result: **anticipation beats reaction.** If you wait for the raid to appear before launching fighters, you have already lost. The player who wins is the one who kept a Combat Air Patrol up at the cost of burning fuel and pilot fatigue on nothing.

That tension is the game. If the design ever lets the player fully react in real time, the game is dead.

---

## 3. Success Criteria

The concept works if a playtester, unprompted, says something like:

- "I had nothing on the deck when the bombers came in."
- "I launched the strike too early and they came back dry right when the sub showed up."
- "I couldn't turn into the wind because the torpedoes were coming from that side."
- "I lost my best pilot because I recovered him last in bad weather."

The concept has failed if the loop reduces to "threat appears, click matching plane, threat resolves." That is a lookup table, not a game.

Measurable targets:

| Metric | Target |
|---|---|
| Time to understand the core loop | Under 3 minutes, no tutorial wall |
| Meaningful decisions per minute | 2 to 5 |
| Mission length | 8 to 15 minutes |
| Failure attributable to a specific player decision | Over 80% of losses |

---

## 4. Player Model

The player is the air boss and the captain merged into one seat. Direct controls:

**Deck / air operations**
- Order an aircraft armed for a specific role (takes time, ordnance is a limited store)
- Spot an aircraft to a launch position
- Launch (catapult or deck run)
- Recall aircraft
- Set the recovery order for the aircraft in the pattern
- Set an aircraft's tasking: patrol a sector, escort, intercept a contact, strike a contact, search a pattern

**Ship**
- Heading and speed
- General quarters, damage control priority (fires vs flooding vs deck repair)
- Radar on/off (radar sees further but announces you)

**What the player does not control**
- Aircraft flight, maneuvering, or weapon release. Pilots execute tasking and report.
- Escort ships beyond a broad posture (screen tight / screen wide / hunt the sub)

---

## 5. Systems

### 5.1 The Deck

The deck is a grid of **spots**. Each aircraft occupies one. Spots are typed:

| Zone | Function |
|---|---|
| Catapult | Launch position. 1 to 2 per carrier. Cycle time per launch. |
| Foul deck | Anything sitting here blocks recovery. |
| Landing area | Must be clear for any recovery. |
| Elevator | Moves aircraft to and from the hangar. Slow. Can jam when damaged. |
| Hangar | Storage. Aircraft here are safe from strafing but are not available fast. |

Consequences that fall out of this for free:
- A full deck of armed strike aircraft cannot recover a fighter that is out of fuel.
- Ranging a strike takes minutes. During those minutes, the deck is fouled and you are blind to nothing but very committed.
- A bomb hit that craters the landing area means every plane you have airborne is now going in the water.

### 5.2 Wind and Heading

Wind has a direction and a speed, and it shifts slowly over the mission.

- Launch and recovery both require the carrier's heading to be within a tolerance of the wind, and above a minimum speed over the deck.
- Wind speed adds to speed over deck. Low wind means the carrier must steam faster to generate it, burning fuel and making a bigger wake.
- Rough weather narrows the recovery tolerance and adds a chance of a landing accident, which fouls the deck.

This turns a weather system into a tactical constraint instead of a visual filter.

### 5.3 Aircraft Types

Each type does one thing well and is nearly useless at the others. No generalists. That is what forces the "what did I bring, what is up right now" decision.

| Type | Role | Key trait |
|---|---|---|
| **Fighter** | Combat Air Patrol, intercept incoming raids, shoot down shadowers | Short endurance. Must be **already airborne** to intercept in time. |
| **Dive bomber** | Strike surface targets, accurate, needs to survive the approach | Slow, needs escort |
| **Torpedo bomber** | Ship killer, devastating, extremely vulnerable on the run-in | Suicide without fighter cover |
| **ASW patrol** | Hunt submarines, sonobuoys and dipping sonar, depth charges | Long endurance, useless against anything else |
| **Scout / AEW** | Extends detection radius massively, finds threats before they find you | Unarmed. Loses you the plane that could have been a fighter. |
| **Tanker** | Refuels airborne aircraft, extends a CAP's time on station | Burns a launch slot and a deck spot to buy time |
| **Rescue helo** | Recovers downed pilots from the water | Only matters because pilots are a resource. See 5.5. |

Arming is a **conversion cost**, not a mode toggle. Switching an aircraft from anti-ship ordnance to anti-sub ordnance takes real time on the deck, and the ordnance you unload does not vanish, it sits on the deck as a fire hazard.

### 5.4 Aircraft State

Every airborne aircraft tracks fuel, ordnance, damage, and pilot fatigue.

- **Fuel** is a hard timer. An aircraft at bingo fuel is coming back whether the deck is clear or not.
- **Ordnance** is expended per attack. An empty strike plane is a target.
- **Damage** slows an aircraft and can prevent it from landing cleanly, which fouls the deck on recovery.
- The player sees fuel and ordnance as reported by the pilot, which means it is accurate but delayed if the aircraft is out of radio range.

### 5.5 Pilots

Pilots are named, persistent within a mission, and carry an experience level and a fatigue level.

- Experienced pilots hit more, survive more, and land in worse weather.
- Fatigue accumulates with time airborne and drops during rest on deck. A tired ace lands worse than a fresh rookie.
- A pilot shot down over water can be rescued if a helo gets there before the timer runs out. That is the entire justification for spending a deck spot on a rescue helo.

Pilots are what make a loss hurt. Losing an airframe is a number. Losing Vasquez, who has been flying CAP for you all mission, is a cost.

**Open question, flagged:** do pilots persist across missions (campaign) or reset per mission? Campaign persistence makes them matter far more but adds save state and roster management. See section 9.

### 5.6 The Carrier

The carrier itself has:
- Hull damage and flooding, causing list, which affects deck operations
- Fires, which spread and must be fought, competing with other damage control
- Deck damage, taking specific spots offline
- Elevator status
- Ordnance and fuel stores that are finite and, when hit, catastrophic

Damage control is a priority queue, not a repair button. You have a fixed number of crew parties. Fighting a hangar fire means not patching the flooding.

### 5.7 Detection and Contacts

The player does not see the enemy. The player sees **contacts**, which are uncertain.

| Contact quality | What you know |
|---|---|
| **Unknown** | Something is out there. A bearing. Nothing else. |
| **Classified** | Type known: air, surface, or subsurface. |
| **Tracked** | Position, heading, speed. Refreshes only while something is watching it. |

Contacts **decay**. A tracked contact that nobody is watching degrades back to an estimate and then to a stale marker with a growing uncertainty circle.

Detection sources:
- Ship radar: medium range, sees air well, surface poorly, subs not at all. Emitting radar makes you detectable at longer range than it detects.
- Escort sonar: short range, sees subs
- Scout aircraft: long range, wide, but one plane can only look at one place
- Radio intercept: a shadower reporting your position tells you a raid is inbound and roughly when

The scout aircraft decision is the sharpest one in the game: the plane that finds the enemy is the plane that is not defending you.

---

## 6. Mission Structure

A mission is 8 to 15 minutes of **continuous real-time operations** containing 3 to 5 overlapping **situations**. Situations do not queue politely. They deliberately overlap, and the overlap is the difficulty.

**Situation types:**

| Situation | Correct response | What it costs you |
|---|---|---|
| **Air raid inbound** | Fighters already airborne on CAP | You had to burn CAP fuel on nothing to be ready |
| **Enemy shadower** | Launch a fighter to kill it before it reports | If you miss it, a raid is coming and you now know it |
| **Surface raider located** | Range a strike, escort it, launch it | Deck is fouled for minutes. You are defenseless during that window. |
| **Submarine contact** | Vector ASW aircraft, run search patterns, escorts prosecute | Sub is not confirmed until you find it. You may be chasing a whale. |
| **Downed aircrew** | Launch the rescue helo | A deck spot and a recovery cycle, for a person, not a capability |
| **Weather closing** | Recover everything now, before the tolerance window shuts | Forces you to end operations on the weather's schedule, not yours |
| **Battle damage** | Damage control triage | Deck spots go offline. Your capacity shrinks mid-fight. |

**Deliberate cruelties in the design:**
- The strike is launched when the sub contact appears.
- The weather closes while the strike is still outbound.
- The raid arrives while the deck is fouled with the strike being ranged.
- The rescue helo request comes in when you need that spot for a fighter.

Mission ends on objective complete, objective failed, or carrier lost.

---

## 7. Scope

### In scope, v1.0

- Single-player, PvE
- Single carrier, player-controlled
- 2 to 3 escort ships with basic AI
- Top-down 2D map view with a separate always-visible deck panel
- Real-time with a **pause-and-issue-orders** function. This is not optional. Without a pause, the game is a clicking speed test, which is the exact opposite of the design intent.
- 5 to 7 aircraft types
- 3 to 5 hand-authored missions of escalating complexity
- Named pilots within a mission
- Full damage model for the carrier
- Contact uncertainty and decay

### Out of scope, v1.0

- Campaign, persistent pilot roster, ship upgrades
- Multiplayer
- 3D anything
- Player-flyable aircraft. Permanently out of scope. This is the design.
- Multiple carriers under player control
- Historical accuracy as a goal. Historically *plausible*, yes. A simulator, no.

---

## 8. Constraints

- Single-file vanilla HTML / CSS / JS. No assets, no build step, no server. Hard constraint.
- Canvas rendering, same architecture as prior projects.
- Must run on desktop and touch.
- The deck panel and the map must both be legible at once on a phone screen. This is the hardest UI constraint in the project and it should be prototyped first.

---

## 9. Open Questions

1. **Do pilots persist across missions?** Campaign persistence is where the emotional weight lives, but it pulls in save state, roster screens, and replacement pilots. Recommend: no in v1.0, design the data model so it can be added.
2. **How hard is the pause?** Full stop with orders queued, or a slow-motion tactical time? Full stop is cleaner. Slow-motion keeps pressure on. Recommend full stop for v1.0.
3. **Are escorts orderable in detail, or posture only?** Detail multiplies the control surface. Recommend posture only.
4. **Does the player see enemy aircraft counts, or only "a large raid"?** Uncertainty is better. Confirm.
5. **Fail-forward or hard fail?** Does a lost carrier end the mission instantly, or do you play out the last recovery of the aircraft that now have nowhere to land? The second is more interesting and more brutal.

---

## 10. Build Plan

Nothing here starts until this PRD is signed off.

| Phase | Deliverable | Proves |
|---|---|---|
| 0 | Deck panel prototype. Spots, elevators, arming timers. No combat, no map. | That the deck alone is interesting |
| 1 | Wind, heading, launch and recovery cycles | That the wind constraint bites |
| 2 | Aircraft as CPU agents with fuel, tasking, and reporting | That hands-off aircraft feel good, not passive |
| 3 | Contacts, detection, decay, scouting | That fog of war creates real decisions |
| 4 | Threat situations and the overlap engine | That the game is hard for the right reasons |
| 5 | Carrier damage and damage control | That losing hurts in a legible way |
| 6 | Missions, pilots, polish | Ship |

Phase 0 is a **kill gate**. If the deck panel is not interesting on its own with no enemies in the game, the premise is wrong and the concept should be reworked before anything else is built.

---

## CHANGELOG
- v1.0 (2026-07-11): Initial concept PRD.
