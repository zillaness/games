---
file: naval_commander_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-07-11
last_updated: 2026-07-11
description: PRD for the Naval Commander v3.0 redesign — ammo role separation, three-bar health model, boarding outcome menu, powder-only aiming, reputation system, neutral faction, and controller rumble.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Naval Commander — v3.0 Redesign PRD

**Target build:** `naval_commander_v3.0.html`
**Base build:** `naval_commander_v2.0.html` (shipped, working)
**Status:** Design locked. Not yet implemented.

---

## 1. Problem

The v2.0 combat loop is degenerate. Three ammo types exist, but cannonball is strictly better than chain and grape in nearly every situation, so the optimal play is to spam ball until the enemy sinks. The other two ammo types are decorative.

Four root causes:

1. **Ammo roles overlap.** Ball damages hull, causes leaks, and (via hull destruction) kills the ship. Chain damages masts *and* hull. Grape damages crew *and* hull. Every ammo type is a worse cannonball.
2. **Sinking is rewarded.** A sunk ship can still be boarded for full gold. There is no incentive to disable rather than destroy, so the tactical layer (cripple → board) never activates.
3. **Hull and Leaks are redundant.** Two separate bars both communicate "ship integrity." Players cannot tell what the difference means or why they should care.
4. **Aiming is a chore, not a decision.** The elevation + powder ballistic system requires two inputs to solve one problem, and the simple/advanced toggle papers over the complexity rather than removing it. The mechanic is more fiddly than fun.

The reputation system exists in v2.0 but does almost nothing — it only affects whether pirates flee. It is a stat with no strategy attached.

---

## 2. Goals

- Make each ammo type the **only** answer to a specific problem, so ammo selection is a real decision every engagement.
- Make **boarding a floating ship** the primary way to profit, and **sinking** the wasteful outcome. Reward skill.
- Collapse hull/leaks into a single, legible health model with three distinct meanings.
- Replace two-axis ballistic aiming with a **single-axis powder decision**. Keep aim as a skill, remove the fiddliness.
- Turn reputation into a **load-bearing strategic axis** with a real honorable path and a real villainous path, both viable, both with consequences.
- Add controller rumble for combat feedback.

---

## 3. Non-Goals

- Not adding multiplayer.
- Not adding audio (still a known gap; deferred).
- Not rebuilding the world map, island layout, fort staffing, trade goods, ship tiers, day/night, weather, or save system. Those v2.0 systems ship forward as-is unless explicitly listed below.
- Not keeping the elevation/ballistic aiming system. It is being **removed**, not hidden behind a toggle.

---

## 4. Core Redesign

### 4.1 Ammo Role Separation

Each ammo type does exactly one thing and nothing else. No bleed-over.

| Ammo | Affects | Does NOT affect | Purpose |
|---|---|---|---|
| **Cannonball** | Hull damage. Chance to start a leak. | Masts, crew | The only way to sink a ship |
| **Chain shot** | Masts only | Hull, crew, leaks | Disable escape. Cannot sink. |
| **Grapeshot** | Crew only | Hull, masts, leaks | Clear defenders before boarding |

**Design intent:** the intended kill chain becomes *chain (stop them fleeing) → grape (thin the crew) → board (take the prize)*. Ball is the impatient, wasteful option — it works, but it destroys the loot.

**Leak behavior:** cannonball hits below the waterline have a chance to start a leak. Leaks are a **slow** status effect (see 4.2). They must be slow — the v2.0 leak drain was punishing and made combat feel like a timer. Target: a fresh leak should take a long time to become fatal, giving the player time to disengage and reach a friendly port or village.

### 4.2 Three-Bar Health Model

Replace the current Hull / Leaks / Masts trio. Leaks stop being a bar and become a status effect.

| Bar | Meaning | Damaged by | Repaired at |
|---|---|---|---|
| **Crew** | Boarding strength, fort staffing, combat resilience | Grapeshot, failed boardings | Villages (recruit), ports (hire) |
| **Hull** | Sink threshold. Reaching 0 = ship sinks. | Cannonball (direct), leaks (slow drain over time) | Ports, friendly forts |
| **Masts** | Speed. 0 masts = crippled, cannot flee. | Chain shot | Ports, friendly forts |

**Leaks** render as an indicator/icon on the Hull bar (e.g. a droplet icon + percentage), not as an independent bar. A leaking ship loses hull slowly until the leak is patched. Villages patch leaks for free (already implemented in v2.0 — keep). Ports and staffed friendly forts patch leaks fast.

**Rationale:** three bars, three unambiguous meanings. A player glancing at the HUD immediately knows: can I fight (crew), can I survive (hull), can I run (masts).

### 4.3 Sinking Destroys the Prize

**A ship sunk by cannonfire yields nothing.** No gold, no cargo, no crew, no boarding option. The wreck is just a wreck.

**Gold is only obtained by boarding a ship that is still afloat.**

This single rule is the keystone of the redesign. It converts sinking from "the goal" into "the failure state," and makes the disable-and-board loop the profitable path.

### 4.4 Boarding Outcome Menu

When the player boards a **floating** ship, gold is always taken. Then the player chooses one outcome for the **surviving crew** aboard:

| Option | Gold | Reputation | Other effect | Gated by |
|---|---|---|---|---|
| **Ransom the prisoners** | **Highest** | **+rep (good)** | — | Requires surviving crew aboard |
| **Recruit the survivors** | Standard | Small +rep | Survivors join your crew pool | Requires decent reputation — hated captains cannot recruit |
| **Spare the ship** | **Reduced** | Small +rep | Ship sails away intact | Always available |
| **Kill the crew & scuttle** | **Bonus gold** | **−rep (bad)** | **Bank the ship as a backup vessel** | Always available |

**Boarding risk:** the more surviving crew aboard, the harder the boarding fight and the more of your own crew you lose. This is what makes grapeshot valuable — clear the defenders first and the boarding is safe. But grape-ing them all means there are no survivors left to ransom or recruit, forfeiting the biggest gold payout and the crew bonus.

**The core tension:** safety vs. reward.
- Grape everyone → safe boarding, guaranteed gold, but no ransom, no recruits.
- Board with survivors alive → risky fight, but ransom pays the most and recruits fill your crew.
- Ball them to death → fast, but you get nothing.

### 4.5 Backup Ship

Choosing **Kill the crew & scuttle** banks the boarded ship's tier as a **backup vessel**.

- The player holds **one** backup at a time.
- Capturing a higher-tier ship overwrites a lower-tier bank. Capturing a lower-tier ship does not overwrite a higher-tier bank (or prompts to confirm).
- If the player's own ship sinks and a backup is banked, they respawn in the backup ship instead of seeing the raise/fresh-start panel. The bank is then consumed.
- The backup should be surfaced in the HUD so the player knows they have a safety net.

This gives the villainous path a real mechanical payoff: scuttling ships is how you build a fleet insurance policy.

---

## 5. Aiming Redesign

### 5.1 Remove

- Elevation control (slider, `[` / `]` keys, D-pad up/down)
- The trajectory arc canvas / ballistic visualization
- The simple/advanced (SIM/ADV) toggle — **delete it entirely**, do not keep as a stub
- Any lock-on or auto-targeting
- Any auto-pick of powder

### 5.2 Replace With

**Powder is the only aim input. More powder = longer shot.**

- The player points the ship and fires. The broadside travels a distance determined by the current powder setting.
- The player manually manages powder per shot. Over-powder and you overshoot; under-powder and you fall short.
- No lock-on, no assist, no auto-range. Eyeballing the range is the skill.

**Controls:**
- **Bumpers (LB / RB)** adjust powder down / up
- **Keyboard `-` / `=`** mirror the bumpers
- The current powder setting and its resulting range should be clearly displayed

**Range upgrades** (already in v2.0) continue to extend the maximum powder / maximum reach.

**Rationale:** one axis, one decision, immediate feedback. Powder management replaces angle management. Ammo economy (powder is consumed per shot, scaled by charge) is now directly coupled to aiming — a long shot costs more powder than a close one, which is a genuinely interesting resource tension that the old system never had.

---

## 6. Reputation System (Full Build-Out)

Reputation becomes a **bidirectional, recoverable** axis running from hated to heroic.

### 6.1 Scale

A signed score. Negative = feared/hated. Positive = respected/heroic. Zero = neutral/unknown.

Suggested tiers (naming flexible):

| Range | Tier | Character |
|---|---|---|
| Very negative | **Hated** | The sea wants you dead |
| Negative | **Feared** | Doors close, prices gouge |
| ~Zero | **Unknown / Neutral** | Nobody cares who you are |
| Positive | **Respected** | Discounts, easier recruiting |
| Very positive | **Hero of the Seas** | Allied patrols fight for you |

### 6.2 Actions That Move Reputation

**Gains (+):**
- Ransoming prisoners (**largest single gain**)
- Sparing a boarded ship
- Recruiting survivors (small)
- Capturing a pirate fort
- Sinking pirate ships
- Destroying the legendary ship
- Protecting/holding friendly territory over time
- Honest trading (selling cargo)

**Losses (−):**
- Killing the crew & scuttling a boarded ship
- Raiding neutral villages
- **Attacking neutral merchant ships**
- Sinking ships with crew still aboard (as opposed to disabling and boarding)

### 6.3 Effects of Reputation

**Good reputation (Respected → Hero):**
- **Cheaper prices** at villages and ports — repairs, ammo, powder, trade goods, crew hire
- **Better trade margins** when selling cargo
- **More crew available** per village visit; faster crew regeneration
- **Villages pay higher protection income**
- **Friendly patrol ships spawn** and actively assist you against pirates
- Pirates are more likely to flee on sight (already in v2.0 — keep and extend)

**Neutral:**
- Standard prices, standard recruiting
- Neutral ships ignore you unless provoked

**Bad reputation (Feared → Hated):**
- **Higher prices everywhere** — merchants gouge a known butcher
- **Cannot recruit crew from villages** (or severely limited) — nobody will serve you
- **Villages may refuse the protection arrangement** (no passive income from them)
- **Bounty hunter ships spawn to hunt you**, scaling in number and quality with how hated you are
- Neutral ships turn hostile on sight

### 6.4 Recovery

Reputation is **fully recoverable in both directions.** A player who tanks their reputation can grind back to neutral and beyond by ransoming, sparing, protecting territory, and trading honestly.

**Recovery must be slow enough to be a real commitment** — a single good deed should not undo a massacre. The intent is that switching playstyles is possible but costly, so the choice of path has weight.

---

## 7. Neutral Faction (New)

A third faction alongside pirates and allies.

### 7.1 Ship Types

**Merchant ships**
- Carry **lootable cargo and gold** — this is what makes the villainous path actually pay
- Lightly armed, will flee rather than fight when possible
- Attacking one is a **reputation hit**, but the cargo/gold is real and immediate
- Boardable using the same boarding outcome menu as pirates

**Patrol ships**
- Armed law-enforcement vessels
- Behavior keys entirely off player reputation (see below)

### 7.2 Reputation-Driven Behavior

| Player reputation | Merchant behavior | Patrol behavior |
|---|---|---|
| **Good** | Friendly, non-hostile, may offer trade | **Actively assist you** in fights against pirates |
| **Neutral** | Mind their own business, carry cargo, flee if attacked | Ignore you; patrol independently |
| **Bad** | Flee on sight or fight defensively | **Become bounty hunters** — actively hunt the player, scaling with how hated |

This creates the strategic fork:
- **Honorable privateer:** ransom, spare, protect. Earn discounts, recruits, and allied patrol support. The sea works with you.
- **Feared pirate:** sink, scuttle, raid merchants. Get rich fast, bank backup ships — but the entire sea turns against you and bounty hunters never stop coming.

Both paths must be **viable and fun.** The evil path should not be a trap; it should be a genuinely rewarding high-risk playstyle.

---

## 8. Controller Rumble

Add haptic feedback via the Gamepad Vibration API (`gamepad.vibrationActuator.playEffect`).

**Trigger events (suggested intensities):**
- Firing a broadside — sharp, scaled by number of guns fired
- Taking a hit — sharp, scaled by damage
- Ship sinking — long, heavy
- Boarding combat — pulsing
- Storm — low continuous rumble while inside the storm radius
- Ship collision with an island — sharp
- Legendary ship appearing — distinctive pattern

**Constraint:** rumble will not function inside Claude's artifact viewer (the Gamepad API is blocked by iframe permissions policy — same block that already affects gamepad input). It must **fail silently** — wrap all vibration calls in try/catch. It will work correctly when the game is hosted standalone.

---

## 9. Controls (Post-Redesign)

### Controller
| Input | Action |
|---|---|
| Left stick | Sail / steer |
| Right stick | Select which cannon to fire (up=bow, left=port, right=starboard, down=stern) |
| **RT / R2** | **Fire selected cannon** |
| **LB / L1** | **Powder down** |
| **RB / R1** | **Powder up** |
| A / Cross | Interact |
| B / Circle | Cycle ammo type |
| X / Square | (freed — was aim toggle, now available) |
| Y / Triangle | (freed — reassign as needed) |
| Start | Save panel |
| Select | Cycle minimap |

### Keyboard
| Input | Action |
|---|---|
| Arrow keys | Sail |
| A / D | Fire port / starboard broadside |
| W / S | Fire bow / stern cannon |
| **`-` / `=`** | **Powder down / up** |
| E | Interact |
| Tab | Toggle HUD panel |
| P | Save panel |

Elevation keys (`[` / `]`) are **removed**.

---

## 10. What Ships Forward Unchanged from v2.0

These systems are working and are **not** in scope for this redesign:

- 8400×8400 world map, island layout, 4 neutral ports, 6 forts, 8 villages, 4 treasure islands
- Fort capture, staffing (levels 1–3), fort cannons, ally ship deployment
- Village capture, crew recruitment, passive gold income
- Treasure island dig mini-game
- 4 ship tiers (Sloop / Brigantine / Frigate / Man-o'-War)
- Wind and weather, storms
- Day/night cycle with elevated night spawns
- 4 crew specialists (Master Gunner, Navigator, Surgeon, Quartermaster)
- Trade goods economy and cargo hold
- Legendary boss ship (Daemon's Fury)
- Pirate respawn waves with fort-retake missions
- Smoke, wake, and fire visual effects
- Minimap with resize + fullscreen world map
- Attack alerts on friendly territory
- JSON save/load: export file, quick save, localStorage autosave, resume prompt
- Mobile touch controls: virtual joystick, fire pad, action strip

**Save compatibility:** the save schema will need a version bump and migration handling, since the health model, ammo semantics, reputation scale, and boarding state all change. Old v2.0 saves should either migrate cleanly or be rejected with a clear message.

---

## 11. Technical Constraints

- **Single-file HTML.** Vanilla HTML/CSS/JS. No build step, no server, no external assets, no dependencies. This is a hard constraint and has held across all versions.
- **ES5-compatible JS** (`var`, prototype methods) for maximum browser compatibility. The existing codebase follows this.
- **Gamepad API must fail silently** when blocked by iframe permissions policy.
- **No browser storage beyond localStorage** for saves (already in use).
- **Revision control conventions apply.** Metadata block after the doctype, changelog before `</html>`, filename `naval_commander_vX.Y.html`.
- Current file is ~144KB / ~2,600 lines. It is large but manageable. Consider whether the move to Claude Code is a good moment to split into logical modules, though the single-file constraint means any split must be recombined for delivery.

---

## 12. Open Questions

- **Backup ship overwrite rule:** should capturing a lower-tier ship prompt before overwriting a higher-tier bank, or silently refuse?
- **Rep recovery rate:** how slow is "slow enough to be a real commitment"? Needs playtest tuning.
- **Bounty hunter scaling:** how aggressive should hunting get at maximum hatred? Risk of unplayable difficulty.
- **Merchant cargo value:** how lucrative should merchant raiding be relative to pirate boarding? Must be worth the rep hit but not strictly dominant.
- **Does grape-ing every last crew member make boarding trivially safe?** May need a floor (e.g. a skeleton crew always resists) so grape isn't a pure "I win" button.
- **Should there be a rep-gated ship tier or upgrade?** (e.g. the Man-o'-War requires Respected+, or a special hull only available to the Hated). Would deepen the path commitment.
- **Audio.** Still the biggest gap for any public release. Out of scope here, but should be the next major workstream.

---

## CHANGELOG
- v1.0 (2026-07-11): Initial PRD. Captures the full v3.0 redesign spec developed in the S1 design conversation: ammo role separation, three-bar health model, sinking destroys the prize, boarding outcome menu, backup ship, powder-only aiming (elevation removed), full reputation build-out, neutral merchant/patrol faction, controller rumble. Design locked, not yet implemented.
