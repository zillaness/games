# Age of Warbands — PRD v1.0 (design only, no code)

**Status:** Draft for sign-off. *No code will be written until Sam approves.*
**Date:** 2026-07-11
**Author:** design pass by Claude (Opus) for Sam
**One-liner:** An *Age of War*–style side-view base-vs-base tug-of-war, built by
merging **Warbands** (unit roster, counter triangle, faction passives, auto-battle
AI) with **Siege Archer** (the base, the turrets, the gold economy, and the
drag-and-release bow). The four Warbands factions become the four playable ages.

> This PRD **resolves the open questions with recommendations** and lays out the
> full loop, age/stat tables, economy, win/lose, and enemy AI. Every number is a
> *starting point* — the plan is to tune it the same way P-51 was tuned: an
> autonomous bot-harness that plays hundreds of games and reports.

---

## 0. Resolved open questions (please confirm / override)

| # | Question | Recommendation | Why |
|---|----------|----------------|-----|
| 1 | **Do Siege Archer & Warbands survive as standalone games?** | **Yes — keep both.** Age of Warbands is a *new third game*, not a replacement. | The two ports (now on their own branches, with the 1066 re-skins) are finished, good, and independently fun. Cannibalising them loses two shipped titles to gain one. |
| 2 | **One lane or three?** | **One lane**, with vertical jitter inside a ~90px corridor. | True Age of War reads as one front line. Warbands units already have Y-movement AI, so the jitter is free and stops it looking like a conga line. |
| 3 | **Continuous tug-of-war or waves?** | **Continuous.** Base HP is the clock; no waves. | This *is* the genre. Waves are Siege Archer's model and fight against the evolve spine. |
| 4 | **Four ages or a fifth?** | **Four** to ship; design a **silly optional 5th** ("Age of Gunpowder", Napoleonic) as a post-launch unlock. | Four maps cleanly onto the four factions and stays historically tight. Age of War's beloved 5th age was a *reward*, so it can come later. |
| 5 | **One currency or two?** | **Two: Gold + XP.** Kills grant both. Gold is spent; XP fills the EVOLVE bar. | The classic loop. One currency collapses the "spend now vs advance" tension that makes the genre tick. |
| 6 | **Turret slots?** | **3 fixed pads** on your base. Upgrade in place each age (free re-tier on evolve, or pay to pre-empt); **sellable** for 60% refund. | Small, legible, and turns turrets into a real placement decision rather than spam. |
| 7 | **Special attack per age?** | **Confirm all four**, on a charge-that-refills meter. Spartan **Spear Volley**, Viking **Berserker Charge**, English **Arrow Rain (Agincourt)**, Samurai **Divine Wind**. | Gives each age a screen-clearing "oh no" button and a distinct identity beyond bigger numbers. |
| 8 | **Enemy base evolution?** | **XP-mirrored with a soft rubber-band.** The AI earns XP from *its* kills and evolves ~10–15% behind the player, but never more than one age behind or ahead. | Keeps the enemy scaling with you (so late game stays tense) without a runaway or a pushover. |

---

## 1. Core loop

```
        YOUR BASE ────────────  one lane  ──────────── ENEMY BASE
        (HP clock)         units walk toward each other        (HP clock)
```

1. **Spawn units with Gold.** Click a unit in your roster; it costs gold and
   walks right, auto-fighting the first enemy it meets (Warbands AI).
2. **Kills pay out Gold + XP.** Gold funds more units, turrets, and bow ammo.
   XP fills the **EVOLVE** bar.
3. **Evolve** when the bar is full → advance one age. Your whole army, passive,
   turret tier, bow ammo, and special attack upgrade. Evolving is **always**
   strictly better (see §3 balance fix).
4. **The bow is always in your hand.** Drag-and-release to fire at anything on
   the field. Ammo tiers unlock by age. *You are never a spectator* — the single
   most important departure from the original.
5. **Turrets** (max 3) on your base auto-fire down the lane.
6. **Special attack** charges over time / on kills; fire it to clear a push.
7. **Win** by destroying the enemy base. **Lose** if yours falls. The enemy base
   does all of the above back at you.

**Session length target:** 6–12 minutes per match.

---

## 2. The four ages

| Age | Faction (era) | Identity | Passive (whole army) | Bow ammo unlocked | Turret tier | Special attack |
|----|----------------|----------|----------------------|-------------------|-------------|----------------|
| **1** | Spartans, 480 BC | Defensive wall | **Phalanx** +28% DEF | Arrow (free, pierce 2) | **Tower Guard** | **Spear Volley** — a line of spears sweeps the near third |
| **2** | Vikings, 872 AD | Aggressive rush | **Berserk** +35% ATK under 50% HP | + Flame (burn DOT) | **Fire Cauldron** (AOE burn) | **Berserker Charge** — your front units gain +100% spd/atk for 4s |
| **3** | English, 1346 AD | Ranged dominance | **Longbow** archers +65% rng, +45% atk | + Frost (slow 60%) | **Ballista** (heavy single-target) | **Arrow Rain** — Agincourt volley across the whole lane |
| **4** | Samurai, 1560 AD | Elite / crit / fast | **Bushido** 22% crit ×1.65, 80% cooldown | + Bomb (AOE) & Triple (fan) | **Ballista mk.II** (+ Spike Trap at base foot) | **Divine Wind** — a storm that damages + scatters all enemies on screen |

Each age unlocks that faction's version of **all four unit classes**
(warrior / spearman / archer / cavalry) at that age's multiplier.

---

## 3. The balance fix (already diagnosed — do not re-derive)

Warbands' faction multipliers are **sideways, not ascending**. Chained naively,
several units get *worse* on evolve (worst case Viking→English warrior = 0.66×).
That breaks the genre's core promise.

**Fix:** a flat per-age multiplier stacked on the faction multiplier.

```
finalATK = baseATK × factionMult.a × ageMult
finalDEF = baseDEF × factionMult.d × ageMult
finalHP  = baseHP  ×               ageMult      (HP had no faction mult in Warbands)
finalSPD = baseSPD × factionMult.s              (speed does NOT scale by age — see note)
cost     = baseCost ×              ageMult       (rounded to 5g)
```

Worst regression is 0.66×, so each age step must exceed 1/0.66 = **1.52×**.
Use **1.6× per step**:

| Age | ageMult |
|----|---------|
| 1 | ×1.00 |
| 2 | ×1.60 |
| 3 | ×2.60 |
| 4 | ×4.20 |

*Speed note:* do **not** age-scale speed, or late units teleport and the lane
stops reading. Faction speed mult only. Cavalry stays the fast class across ages.

*Counter triangle is untouched* — it multiplies on top and is why unit choice
still matters at every age:
`spear→cavalry ×1.70, cavalry→archer ×1.42, archer→spear ×1.28, warrior balanced`
(full table carried verbatim from Warbands).

*Damage formula is untouched:*
`max(1, round((atk − def×0.38) × counter × crit × variance))`, `variance 0.82–1.18`.

### Worked stat block (illustrative)

Base warrior atk 22. Spartan warrior mult a=1.30, Samurai warrior mult a=1.48.

| Unit | Age 1 Spartan | Age 2 Viking | Age 3 English | Age 4 Samurai |
|------|:-------------:|:------------:|:-------------:|:-------------:|
| warrior ATK | 22×1.30×1.0 = **29** | 22×1.58×1.6 = **56** | 22×1.05×2.6 = **60** | 22×1.48×4.2 = **137** |
| warrior HP | 100×1.0 = **100** | 100×1.6 = **160** | 100×2.6 = **260** | 100×4.2 = **420** |
| warrior cost | 30×1.0 = **30g** | 30×1.6 = **50g** | 30×2.6 = **80g** | 30×4.2 = **125g** |

Every column strictly ≥ the last for HP and (with the ×1.6 step) for ATK too.
Verify the full 4 classes × 4 ages grid in-harness before shipping; the ×1.6
step is the floor, bump to ×1.7 if any single cell still regresses after the
faction mults.

---

## 4. Economy

**Two currencies, both from kills.**

- **Gold** — spend on units, turret builds/upgrades, and paid bow ammo.
- **XP** — accrues automatically from kills; fills the EVOLVE bar; cannot be spent.

**Kill payout** (per enemy killed, scaled so the economy keeps pace with costs):

```
gold_reward = round(enemyCost × 0.45)      // ~45% of what the enemy cost to field
xp_reward   = round(enemyCost × 0.60)
```

Plus a **passive gold trickle** so you're never fully stalled: `+2g/sec × age`.

**Evolve thresholds (XP):**

| Evolve to | XP needed |
|-----------|:---------:|
| Age 2 | 500 |
| Age 3 | 1,500 |
| Age 4 | 4,000 |

**Unit costs** = base × ageMult (§3). Turret builds: Tower Guard 40g, Fire
Cauldron 45g, Ballista 60g, mk.II 90g (existing Siege Archer numbers as the
tier-0 anchor; scale the same ×1.6 curve if they feel weak late). Bow ammo keeps
Siege Archer's per-shot costs (Flame 4g, Frost 5g, Bomb 10g, Triple 7g); Arrow
free.

**Design intent:** early game is gold-starved (choose units *or* a turret);
mid game you can afford to bank XP toward an evolve while defending; late game is
a firepower flex. The bot-harness tunes the exact coefficients.

---

## 5. Win / lose & the base

- Each base has **HP with progressive visual cracking** (Siege Archer's castle
  art, re-used and re-skinned per age).
- A unit that reaches the enemy base with no defender attacks it directly
  (base takes `unit.atk` on its cooldown). Same for the enemy reaching yours.
- **Win:** enemy base HP → 0. **Lose:** your base HP → 0.
- Suggested base HP: **1,500**, flat (the clock is meant to be long; pushes
  chip it down). Tune in-harness.

---

## 6. Enemy AI model

A lightweight "director" mirroring the player:

1. **Economy:** the AI earns gold/XP from its kills on the same rules.
2. **Spawn policy:** every N frames it spends available gold on a unit, weighted
   by the **counter triangle vs. what the player fielded most recently** (so it
   answers your archers with cavalry, your cavalry with spears, etc.). This makes
   the counter system matter on *defense*, not just offense.
3. **Evolve:** on its own XP, targeting **~10–15% behind** the player's XP pace,
   clamped to **within one age** of the player.
4. **Turrets / special:** builds a turret when it can afford one and has an empty
   pad; fires its special when its meter is full and ≥3 player units are on the
   field.
5. **Difficulty modes** (ship with them, like P-51): Squire / Knight / Warlord
   scale the AI's income multiplier, spawn cadence, and evolve pace.

No pathfinding needed — it's one lane. Reuse Warbands' target-nearest-foe combat
AI verbatim for every unit on both sides.

---

## 7. Player agency layer (the differentiator)

- **Drag-and-release bow** (Siege Archer's, verbatim incl. touch) is always
  available and always free to *aim*; paid ammo costs gold per shot.
- **Turret placement** on 3 base pads; upgrade/sell.
- **Special attack** button (charges on kills + time).
- **Evolve** button (lights up when XP bar is full).

Net: even a passive player can buy-and-watch, but a skilled player *out-bows*,
*out-places*, and *times specials* to win from behind. That skill ceiling is the
whole point.

---

## 8. Build constraints (unchanged, hard)

- Single-file vanilla HTML/CSS/JS. No build, server, npm, or assets. Runs by
  double-clicking. Everything canvas paths.
- Desktop + mobile (the bow already works on touch).
- `localStorage` is legal here — persist best time / highest age / difficulty.
- Revision control: `age_of_warbands_v1.0.html`, metadata block after doctype,
  changelog at the bottom. Its own branch (`claude/age-of-warbands`).
- Visual identity: carry the **1066 silhouette + blood** language already built
  into the Warbands/Siege re-skins, so it feels of a piece with its parents.

---

## 9. Build plan once approved (for reference, not now)

1. **Skeleton:** one-lane field, two bases with HP, the game loop, gold/XP HUD.
2. **Units:** port Warbands' unit factory + combat AI; apply the age×faction
   stat model (§3); spawn buttons.
3. **Evolve:** XP bar, evolve button, per-age roster/passive/turret/ammo/special
   swaps; re-skinned bases.
4. **Bow + turrets + ammo:** port Siege Archer's bow, turret placement, ammo.
5. **Specials:** the four screen-effects.
6. **Enemy director** (§6) + difficulty modes.
7. **Tune with the bot-harness** (the P-51 approach) until each age transition
   feels like a power spike and the AI is beatable-but-tense.
8. Verify headless, screenshot each age, commit per milestone.

**Rough size estimate:** ~1,400–1,800 lines single-file. Larger than any of the
ports because it's genuinely a new game, but every subsystem has a working donor.

---

*Sign-off needed on:* the eight recommendations in §0 (especially #1 keep-both,
#3 continuous, #5 two-currency), the ×1.6 age step, and the evolve thresholds.
Say the word and I'll build it on `claude/age-of-warbands`.
