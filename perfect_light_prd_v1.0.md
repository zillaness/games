---
file: perfect_light_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-10-02
last_updated: 2026-10-02
description: PRD for Perfect Light — a single-file head-to-head NHRA drag racing game built on reaction time at the Christmas tree plus manual shifting, with local 2P on one keyboard and a 1P bot ladder.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Perfect Light — v1.0 PRD

**Target build:** `perfect_light_v1.0.html`
**Base build:** none. New game.
**Status:** Draft. Awaiting sign-off. Not yet implemented.

---

## 1. Problem

### 1.1 What exists today

Every game in this repo is a long-session solo action game. Naval Commander is a
trading-and-combat campaign with a save system. P-51 Dogfight is wave-based
survival. Siege Archer, Gridiron, Warbands — all single-player, all measured in
minutes to hours.

Three gaps follow from that:

1. **No two-player game.** Nothing in the repo can be handed to a second person
   sitting at the same keyboard. Every title is a solo experience.
2. **No short loop.** The shortest round in the repo is a dogfight wave. There is
   nothing you can start, finish, and rematch inside twenty seconds.
3. **No game where the skill is timing.** Existing titles test aim, resource
   management, and positioning. None of them test a single moment of precision.

### 1.2 Where a naive version breaks down

The obvious build of this game is: countdown, press a key, faster key wins. That
fails for a specific reason. A pure reaction test has no ceiling and no texture.
Once a player knows their own reaction time is roughly 180ms, repeated attempts
just sample noise around it. There is no decision to make, nothing to learn, and
no reason to run it twice.

Real NHRA drag racing already solved this, and the solution is the part the naive
version throws away:

- **Rollout makes the perfect light a judgment call, not a reflex.** The clock
  starts at green, but it stops when your front wheel leaves the stage beam. The
  car takes time to get out of the beam. So a 0.000 light means the driver
  released *before* green by exactly their rollout time. The optimal play is to
  anticipate, and the penalty for anticipating too far is disqualification. That
  is a decision under risk, not a reflex test.
- **Staging depth is a tradeoff the player sets before the run.** Roll deeper
  into the beam and your rollout shrinks, so your reaction number improves, but
  you have given up track and your ET gets worse.
- **Reaction and elapsed time both count, and they trade against each other.**
  The win light goes to the first car to the stripe, which is reaction plus ET.
  You can run the quicker car and lose on the tree. Every drag racer knows this
  and it is the entire emotional core of the sport.
- **Red light is instant loss.** The downside is total, which is what makes
  cutting a .010 light feel like something.

The design conclusion: borrow the real ruleset. It is better than anything worth
inventing here, it is already balanced by sixty years of competition, and it
carries built-in depth that a simplified version cannot recover.

---

## 2. Goals

- A complete head-to-head race in **under 20 seconds**, rematch in one keypress.
- **Reaction time is the primary skill**, and it is a decision (anticipate by how
  much?) rather than a reflex measurement.
- **Shifting is the secondary skill**, present on the car classes where it is
  authentic and absent where it is not.
- **Local 2P on one keyboard** that is genuinely fair: both players see the same
  tree at the same instant, one key each, no input advantage.
- **Real numbers.** A Top Fuel run reads 3.6 seconds at 335 mph because that is
  what a Top Fuel run reads. Authenticity is the authority the game runs on.
- **Timing accuracy that survives a timing game.** Reaction time measured to the
  millisecond, independent of frame rate.
- Teach the player the mechanic through the result card, so run two is informed
  by run one.

## 3. Non-Goals

- **No online multiplayer.** Local only. Netcode on a millisecond-timing game is
  a different project.
- **No rubber-banding, ever.** The bot's reaction time is drawn the instant the
  tree arms, before the player touches anything. The bot cannot see player input.
  A reaction game that cheats is worthless, so this is a hard commitment, not a
  tuning preference.
- **No bracket/handicap racing in v1.0.** Dial-ins and breakout are real depth
  but a confusing first contact. Deferred to v1.1.
- **No car tuning garage, no money, no career economy.** Car classes are fixed
  presets.
- **No burnout minigame, no wheelie/chute management, no driveline damage.**
- **No gamepad support in v1.0.** Keyboard and touch only.
- **Not a 3D renderer.** Canvas 2D, top-down.

---

## 4. Core Loop

```
Title → Mode select → Car select → Stage → Tree → Launch → Shift → Stripe → Result card → Rematch
```

A full cycle for a Top Fuel pair: ~4s staging, ~1s tree, 3.65s race, result card.
The race itself is shorter than the staging ritual, which is true to the sport and
is exactly why the tree carries the weight.

### 4.1 Modes

| Mode | Description |
|---|---|
| **Head to Head (2P)** | Two players, one keyboard. Left lane and right lane. |
| **Eliminations (1P)** | Race a bot at a chosen difficulty. Best-of-3 round, session scoreboard. |
| **Practice Tree** | Tree only, no race. Drill reaction time. Running average, best light, red-light rate. |

---

## 5. The Christmas Tree

### 5.1 Tree types

| Tree | Sequence | Green after |
|---|---|---|
| **Pro** | All three ambers flash at once | 0.400s |
| **Sportsman** | Three ambers in sequence, 0.500s apart | 0.500s after the third |

Pro tree is the default. Sportsman is selectable and is the easier tree to learn
on, because the sequence gives you a rhythm to time against.

### 5.2 Staging

Holding your key rolls the car forward.

1. **Pre-stage.** Front wheel breaks the first beam. Pre-stage bulb lights.
2. **Stage.** Roll ~7 inches further. Stage bulb lights.
3. **Staging depth.** Continuing to hold rolls deeper into the beam. Depth is
   shown on a small indicator and ranges from *shallow* to *deep*.
   - Deep staging **shortens rollout** → better reaction number.
   - Deep staging **costs track** → worse ET, roughly +0.005 to +0.015s.
   - This is a real tradeoff with no dominant answer, which is the point.
4. **Both staged** → starter arms the tree → random delay of **0.6s to 1.4s**
   (uniform) → tree runs.
5. **Courtesy clock.** 7 seconds to stage once your opponent has staged. Fail to
   stage and you are red-lighted. Prevents staging wars.

### 5.3 Launch RPM

While staged, each player sets a launch RPM (trans-brake / converter stall). This
is set with a brief pre-race control, not during the tree.

- Too low → **bog.** Car leaves soft, 60-foot time suffers badly.
- Too high → **wheelspin.** Tires break loose, RPM spikes, 60-foot time suffers,
  tire chirp audio.
- In the window → clean launch.

The window is wide enough to be findable and narrow enough to matter. This exists
so the 60-foot split means something; without it that split is decoration.

### 5.4 Reaction time, measured correctly

This is the part the whole game rests on, so it is specified precisely.

```
release_time   = timestamp of the player's key release (event.timeStamp, sub-ms)
green_time     = timestamp of the frame that actually PAINTED the green bulb
rollout        = time for the front wheel to clear the stage beam after release
                 (derived from launch acceleration and staging depth, ~0.04–0.08s)

RT = (release_time + rollout) - green_time

RT <  0  →  RED LIGHT. Instant loss.
RT == 0  →  perfect light.
RT >  0  →  your reaction number.
```

Three correctness requirements fall out of this:

1. **Measure against paint time, not logical time.** The player reacts to the
   green they can see. Scheduling green at a logical timestamp and measuring
   against that charges the player for up to a frame of render latency (16.7ms at
   60Hz), which is enormous when a good light is 0.040. Green time is set to the
   `requestAnimationFrame` timestamp of the frame that drew it.
2. **Use input event timestamps, not frame time.** `event.timeStamp` on the
   keyup, never the render clock. Reaction precision must not be quantized to
   frame boundaries.
3. **Fixed-timestep physics.** 1ms accumulator, decoupled from render. A race
   result must be identical at 60Hz, 120Hz, and 144Hz.

### 5.5 Red light

- Beam broken before green → red bulb in that lane, instant loss.
- **Both red** → whoever went red first loses. (Authentic.)
- A red-lighting player **still runs the race.** The ET is still recorded and
  shown. The win light is simply gone. Losing instantly and also being yanked off
  the track is a worse experience than losing instantly and getting to see what
  your run would have been.

---

## 6. Car Classes

Four presets, each tuned to real published numbers. The calibration table below is
an acceptance criterion, not flavor text: the physics model is wrong if it does
not land inside tolerance.

| Class | Distance | Target ET | Trap MPH | 60 ft | Shifting |
|---|---|---|---|---|---|
| **Street** (turbo 4, 5-spd) | 1320 ft | 11.8s | 120 | 1.75s | Manual, 5 gears |
| **Pro Stock** (NA V8, 5-spd) | 1320 ft | 6.50s | 211 | 0.96s | Manual, 5 gears |
| **Funny Car** | 1000 ft | 3.85s | 330 | 0.85s | Automatic |
| **Top Fuel** | 1000 ft | 3.65s | 335 | 0.80s | Automatic |

Tolerance: ET within ±0.05s, trap MPH within ±5, 60 ft within ±0.03s of target.

### 6.1 Why two classes do not shift

Top Fuel and Funny Car run clutch-managed setups with no driver gear changes.
Modelling a manual shift there would be inauthentic. This turns out to be a
feature rather than a compromise, because it gives the two skills their own
difficulty axis inside one game:

- **Top Fuel** — the race is 3.65 seconds and the driver's only input is the
  release. Nearly the entire margin is reaction time. This is the purest form of
  the game.
- **Street car** — the race is 11.8 seconds with four shifts. Reaction time is a
  small fraction of the margin; the shifting carries it.
- **Pro Stock** — both matter roughly equally. This is the best default.

So the car select screen is also a difficulty and skill-mix select, without
labeling itself one.

---

## 7. Shifting

### 7.1 Model

Longitudinal physics only.

```
rpm       = v · gear_ratio · final_drive · 60 / (2π · tire_radius)
F_drive   = T(rpm) · gear_ratio · final_drive · efficiency / tire_radius
F_drag    = ½ · ρ · CdA · v²
F_roll    = Crr · m · g
F_limit   = μ_eff · m · g · (1 + weight_transfer)     [traction cap]

a = (min(F_drive, F_limit) − F_drag − F_roll) / m
```

`T(rpm)` is a normalized torque curve per class. When `F_drive > F_limit` the
tires slip: thrust is reduced, RPM climbs toward the limiter, and the tire-chirp
sound plays.

### 7.2 Shift mechanics

- A **shift light** illuminates at the class's optimal shift RPM.
- Shifting costs a fixed power interruption (0.05s–0.15s by class).
- **Short shift** → next gear lands low on the torque curve. Lost time.
- **Over-rev** → RPM hits the limiter, fuel cut, no acceleration until you shift.
  The longer you sit on it, the more you lose.
- **Money shift** (badly mistimed) → audible over-rev stutter and a significant
  time penalty. No permanent damage model; the time loss is the punishment.

### 7.3 Shift grading

Every shift is graded on the result card against the optimal RPM window:
`PERFECT` / `GOOD` / `EARLY` / `LATE` / `MONEY SHIFT`, with the actual RPM and the
time cost in seconds. The player should be able to read the card and know exactly
which shift lost them the race.

---

## 8. Controls

One key per player. The key does all three jobs, in the order the real sequence
puts them.

| | Left lane | Right lane |
|---|---|---|
| Roll forward / stage | **hold `A`** | **hold `L`** |
| Launch | **release `A`** | **release `L`** |
| Shift up | **tap `A`** | **tap `L`** |

Hold-and-release mirrors a real trans-brake button, which is the correct muscle
memory and happens to give the cleanest possible 2P keyboard layout: one key each,
no modifier collisions, no reach-across.

- **1P mode** additionally accepts `Space` for the player's lane.
- **Touch**: the screen splits into left and right halves. Press and hold a half
  to stage that lane, release to launch, tap to shift.
- `R` rematch, `Esc` back to menu, `M` mute.

---

## 9. Presentation

### 9.1 View

Top-down, strip running vertically, both lanes always on screen. Camera follows
the lead car with adaptive zoom so a Top Fuel run stays legible at 335 mph. Speed
streaking and track-surface scroll carry the sensation of velocity.

A persistent **lane position bar** down the side of the screen shows both cars'
schematic position on the full distance. At high speed the literal view is a blur,
so the gap has to be readable somewhere that is never ambiguous.

### 9.2 HUD, per lane

Tachometer with shift light, speed, current gear, stage depth indicator during
staging, and split times that latch as they are crossed.

### 9.3 Christmas tree

Drawn between the lanes at the start line, full NHRA bulb layout (pre-stage,
stage, three ambers, green, red) per lane. Once the cars leave the start, the tree
persists as a small HUD element so a red light stays visible.

### 9.4 Audio

Audio is load-bearing here and the repo's existing titles have none, so this is
also a deliberate step forward for the codebase. WebAudio, synthesized, no assets:

- Engine drone pitched to RPM, so **you can shift by ear**. This is how real
  drivers do it, and it gives the shifting skill a second sensory channel.
- Limiter stutter on over-rev.
- Tire chirp on wheelspin.
- Staging beam blip.

**The green light makes no sound.** There is no audio cue on green, in the game or
in the sport. Adding one would let players react to audio latency instead of the
light and would quietly break the core mechanic.

### 9.5 Result card

Shown after every run, both lanes side by side:

| Field | Example |
|---|---|
| Reaction | `0.041` |
| Release (vs green) | `−0.019` |
| Rollout | `0.060` |
| Stage depth | `shallow` |
| Launch RPM | `8,400` |
| 60 ft | `0.96` |
| 330 ft | `2.58` |
| 660 ft / MPH | `4.05 / 168.2` |
| 1000 ft | `5.42` |
| 1320 ft / MPH | `6.51 / 210.8` |
| Shift log | `2nd PERFECT 9,800 · 3rd LATE 10,350 (−0.04)` |
| Result | `WIN` / `LOSE` / `RED LIGHT` |
| Margin | `0.038s (18.4 ft)` |

Showing Release and Rollout next to Reaction is the teaching mechanism. It is how
a player discovers that a 0.000 light requires releasing early, without being
lectured about it.

---

## 10. Persistence

`localStorage`, versioned key, same pattern as the other games in the repo.

- Best reaction time, best ET and best trap MPH, per car class.
- Head-to-head session record (P1 wins / P2 wins).
- Eliminations record per bot difficulty.
- Practice Tree stats: run count, average RT, best RT, red-light rate.
- Settings: tree type, mute, default car.

---

## 11. Bot

Reaction time is drawn from a normal distribution **at the moment the tree arms**,
and stored. The bot's release time is fixed before the player has done anything.

| Difficulty | Mean RT | σ | Red-light rate | Shift error σ |
|---|---|---|---|---|
| Rookie | 0.250 | 0.120 | 2% | high |
| Sportsman | 0.120 | 0.060 | 4% | medium |
| Pro | 0.045 | 0.030 | 6% | low |
| Ace | 0.015 | 0.018 | 10% | very low |

Ace cuts better lights than most humans and red-lights one run in ten, which is a
realistic aggression profile and gives a beatable top difficulty.

---

## 12. Technical Constraints

- **Single file.** One `.html`, no build step, no server, no external requests.
  Double-click to play. Non-negotiable repo convention.
- Canvas 2D. No WebGL, no libraries.
- **Fixed 1ms physics timestep** with an accumulator, decoupled from render.
  Identical results at any refresh rate.
- Reaction timing from `event.timeStamp`; green reference from the painting
  frame's rAF timestamp.
- Metadata header comment and `CHANGELOG` comment before `</html>`, per the repo's
  revision-control convention.
- Must run in Chromium headless so it can be screenshotted for the README the same
  way the other titles were.

---

## 13. Acceptance Criteria

1. All four car classes hit the §6 calibration table within tolerance.
2. A race run at 60Hz and at 144Hz produces identical ET to 1ms.
3. Releasing before green produces a red light and an instant loss in every mode.
4. Both-red resolves to the first offender losing.
5. Deep staging measurably improves RT and measurably worsens ET.
6. Two players can stage, launch, and shift simultaneously with no dropped or
   cross-talked input.
7. The bot's drawn RT is provably independent of player input.
8. Shift grading correctly identifies a deliberate short shift and a deliberate
   over-rev.
9. A win achieved on a worse ET but a better light is possible and is reported
   correctly on the result card.

---

## 14. Deferred to v1.1+

- **Eliminations ladder.** 8-car bracket, lane choice earned by better ET.
- **Bracket / handicap racing.** Dial-in and breakout rules.
- **Gamepad support**, two controllers for 2P.
- **Display latency calibration** so a player on a high-latency panel can offset.
- **Burnout** before staging, affecting traction.
- **More classes**: Pro Mod, Top Alcohol, motorcycle.
- **Ghost replay** of your own best run in the other lane.

---

## 15. Open Questions

1. **Name.** `Perfect Light` is the working title — it is the drag racing term for
   a 0.000 reaction, so it names the thing the game is actually about. Alternatives
   considered: *Launch Control*, *Cut the Light*, *Quarter Mile*, *Redlight*.
2. **Default car class.** Pro Stock is proposed, as the class where both skills
   matter about equally. Top Fuel is the more dramatic first impression but it is
   almost pure reaction and hides half the game.
3. **Launch RPM control.** Proposed as a slider set before staging. The
   alternative is holding your key to rev while staged, which is more tactile but
   collides with the hold-to-stage input.

---

## CHANGELOG

- v1.0 (2026-10-02): Initial draft. Mode set, tree rules, reaction-time
  measurement model, four calibrated car classes, shifting model, one-key-per-
  player control scheme, bot distributions, acceptance criteria.
