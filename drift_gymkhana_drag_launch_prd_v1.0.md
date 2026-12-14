---
file: drift_gymkhana_drag_launch_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-14
last_updated: 2026-12-14
description: Draft PRD for the drag strip's second pass: fair bot lights, teaching the tree, launching (brake, revs, two-step) and an H-pattern shifter on the right stick. Awaiting Sam's sign-off.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana: drag strip launch and fair bots (PRD v1.0, draft)

Status: **draft, nothing built.** Sam (2026-12-14): "drag race is super hard to beat because the reaction time of the bot is too good ... maybe i don't understand the starting tree rules, also are we able to launch? is that a thing, brake, neutral, and revving?. also it would be fun if right stick was an h pattern".

## 1. How the drag strip works today (v1.21)

- You hold throttle to creep into the beams and let go once you're staged. Holding longer rolls you deeper (up to 0.15 m), which shortens your rollout.
- The tree arms 0.6 to 1.4 s after both cars are staged. **Pro** (default): all three ambers light together and the green comes 0.4 s later. **Sportsman**: the ambers count down 0.5 s apart and the green comes 0.5 s after the third.
- Your **light** is the time from the green to your front wheel leaving the beam. It includes your reaction and the rollout, which takes about 0.2 s deep staged (0.28 s shallow) in the Rotary Coupe. Leaving the beam before the green is a red light, which loses on the spot. Otherwise the lower light plus ET wins.
- There is no launch technique. Pressing throttle launches the car at full traction, and the brake does nothing on the line. Revs, clutch, wheelspin and bogging don't exist.
- The bot draws its light when the tree arms (it never sees your input): Easy 0.24 ±0.07, Medium 0.12 ±0.045, Hard 0.06 ±0.03, Alien 0.024 ±0.014. It shifts at 92 to 97% of redline. You shift at 88% on Auto.

## 2. What's wrong (measured, 20,000 simulated runs, Rotary Coupe, quarter mile)

The bots' numbers are real drag racers' lights, from racers who leave on the ambers. The game never says that, and the menu's "average light about 0.120 s" reads like a reaction time.

Model of a person on a keyboard: reaction 0.24 ±0.035 s plus 0.025 s of display lag.

| You leave on | Your light | Red lights | Win vs Easy | Medium | Hard | Alien |
|---|---|---|---|---|---|---|
| the green | 0.46 | 0% | 0% | 1% | 2% | 4% |
| the ambers (Pro) | 0.06 | 5% | 94% | 73% | 33% | 9% |

Smaller items: Auto shifts at 88% and the bot at about 95%, worth 0.02 s of ET to the bot. On Sportsman, leaving on the third amber is about 0.3 s too early here, so a person can only use the green there.

## 3. Proposal

### 3.1 Teach the tree
- One line under the Tree option: "Your light counts from the green until your front wheel leaves the beam. Going on the green gives about 0.45. On Pro, go when the ambers light."
- On the results screen, add "you pressed 0.xx s after the green (or before it), rollout 0.xx s" for you (and for the bot).
- Optional: a Practice tree with no opponent, which shows your press time after each tree (the original PRD's Practice Tree).

### 3.2 Fair bots (first guesses)
| Level | Leaves on | Light (incl. rollout) | You on the green win | You on the ambers win |
|---|---|---|---|---|
| Easy | green, reaction 0.34 ±0.05 | 0.53 | 85% | 95% |
| Medium | green, reaction 0.28 ±0.035 | 0.47 | 48% | 96% |
| Hard | ambers, sloppy: 0.15 ±0.06 | 0.15 | 1% | 81% |
| Alien | ambers, as now | 0.024 | 4% | 8% |

Win rates come from the same simulation (20,000 runs per cell, before any launch model) and get re-measured in the game after the change. On Sportsman, Easy to Hard react to the green and Alien times the rhythm.

### 3.3 Launching
In real drag racing, an automatic holds the brake and builds revs (brake-torquing), a manual holds the clutch in and drops it at a chosen rpm, and many cars have a two-step limiter that holds the launch rpm. Too few revs bogs the car and too many spins the tyres.

Proposed:
- Once staged, **hold brake and throttle together** (S + W, or LT + RT). The car stays put and the tach climbs. **Releasing the brake launches.** A plain throttle press still works and gives a soft launch with low revs.
- Each car has a launch window on the tach. Below it the car bogs for a moment (less pull for about 0.3 s). Inside it you get the full launch. Above it the tyres spin (less traction and smoke until they hook up). The window is shown as a band on the tach.
- **Two-step** option (Off / On): holds the revs in the window for you while brake and throttle are held.
- **Neutral revving:** in Manual, the car starts in neutral and you rev freely. Putting it in first is the launch (a "neutral drop"). On Auto this isn't offered.
- Burnout box (heat the tyres for more grip): listed as a candidate, not proposed.
- Bots get a launch skill per level (how far from the window their revs land).

### 3.4 H-pattern on the right stick (gamepad, Manual)
- The right stick is unused today. Gates for 5 gears: 1 up-left, 2 down-left, 3 up-centre, 4 down-centre, 5 up-right. Centre is neutral.
- A shift happens when the stick enters a gate after passing through neutral. Moving the stick takes real time, so a quick, clean throw is the skill.
- No clutch by default (auto-clutch). The sequential shift (Space / D / RB) keeps working.
- A small H on screen shows the stick position and the current gear.

## 4. Success criteria
- A first-time player who reads the Tree line can beat Easy within a few tries by going on the green.
- Measured in the game with the human model as a scripted press (`tests/drag.js`) after the change, the win rates are within 10 points of the table in 3.2.
- A launch inside the window is worth roughly 0.1 to 0.2 s of ET over a plain throttle press. A bad launch costs about that much.
- The right-stick H shifts every gear on a standard gamepad, and a pad without a right stick still plays (try/catch, sequential shift).
- Existing tests stay green: lights match a scripted press to the millisecond, early presses are red, deep staging gives a shorter rollout and a slower ET.

## 5. Constraints
- Single-file HTML, vanilla JS, no assets. Gamepad calls wrapped in try/catch.
- The light measurement doesn't change, so best-light records stay valid. ETs change with the launch model, so ET records may need a new key.
- Two players on one keyboard need launch keys for both lanes (left lane S + W, right lane Down + Up).

## 6. Plan (after sign-off)
1. Tree line, results press readout, bot rescale; harness win-rate check; push to the beta.
2. Launch model: brake hold, tach window, bog and wheelspin, two-step, bot launch skill; drag.js extended; beta.
3. Manual neutral and the right-stick H with its on-screen H; ui_drag.py with a scripted pad; beta.
4. Practice tree if wanted.

## 7. Open for Sam
1. Bot levels: the table in 3.2, or other targets?
2. Launch: brake + throttle hold as the main launch, with the plain throttle press kept as a soft launch?
3. Neutral drop in Manual: in, or brake-hold only?
4. Two-step: an option, or always on?
5. H-pattern: drag strip only, or also on the circuits? The circuit physics have no gears today, so the circuits would need a gearbox first (a much bigger change).
6. Clutch: auto-clutch only, or an optional clutch on a button (LB is the physics-model button today)?
7. Burnout box: later, or never?
8. Practice tree: in this pass?
9. ET records: keep or start fresh with the launch model?

## CHANGELOG
- v1.0 (2026-12-14): Draft from Sam's drag strip feedback; measured light gap; launch and H-pattern proposal.
