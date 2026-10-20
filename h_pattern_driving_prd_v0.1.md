---
file: h_pattern_driving_prd_v0.1.md
version: 0.1
author: Sam Cao
created: 2026-10-20
last_updated: 2026-10-20
description: Draft concept PRD for a controller-first manual-transmission driving game where the right stick is an H-pattern shifter, the triggers are analog pedals, and LB is the clutch.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# H-Pattern (working title): Concept PRD

**Status:** DRAFT. Not signed off. Nothing gets built until the decisions in section 11 are made.
**Target build:** a new single-file HTML game in this repo (filename set once the title is chosen)
**Input brief (from Sam):** right stick is an H-pattern shifter, analog LT brake, analog RT gas, left stick steering, maybe LB clutch.

---

## 1. Problem

A gamepad player who wants to drive stick today gets a sequential gearbox on two buttons. Shifting becomes a timing tap: there is no gate to aim for, no way to skip from 5th to 3rd, no missed shift, and the clutch (where it exists at all) is on/off. The H-pattern, the tactile part of manual driving people actually love, sits behind extra hardware: a separate shifter peripheral, usually bolted next to a wheel and pedals.

The brief closes that gap by turning the right stick into the gate. A controller has an 8-way analog stick, and an H-pattern is 6 gear slots plus a neutral lane on each side. Those are the same eight directions (section 4.1). That fit is the whole pitch.

## 2. Current state (what this replaces)

| How it's done today | What breaks |
|---|---|
| **Sequential on buttons.** Mainstream controller layouts put gears on face buttons (FH5's default layout per its community is triggers for pedals, A/X for gear up/down, B for handbrake). | Gear choice disappears. You only ever pick "up" or "down," so shifting is rhythm, not driving. |
| **Clutch on a digital button.** Forza's manual-with-clutch on a pad is reported as strictly on/off. | No bite point and no slip. You can't feather a launch or stall on a hill; the clutch is a speed bump on the way to the next tap. |
| **Physical H-shifter hardware** (Logitech Driving Force Shifter, Thrustmaster TH8S, etc.). | Costs money and desk space, and in practice it assumes a wheel rig. Controller players never get here. |
| **Remap hacks**, e.g. an AutoHotkey script that turns H-shifter positions into up/down keypresses. | The author lists gear desync and dropped keystrokes as unavoidable. Translating positions into taps is fragile at its root. |

**Prior-art check.** Several searches turned up no shipped game that uses the right stick as a true H-pattern gate. Mods for GTA V offered shifting on a bumper or on left-stick up/down (one player disliked shifting on the stick they steer with). Assetto Corsa's Gamepad FX scripts improve pad steering and auto-shifting but not H-pattern input. This is not proof that nothing exists, but nothing turned up that covers the need, so custom work is justified.

**Lesson taken from the remap hacks:** the game must own gear state and read absolute stick position every frame. It never converts positions into up/down events. That makes desync impossible by construction.

## 3. Goals and success criteria

**Goals**
- Make H-pattern shifting on a stock gamepad feel deliberate, physical, and fast.
- Make the drivetrain honest: real launches, stalls, grinds, rev-matching, money shifts.
- Make heel-toe downshifting possible on a controller (section 5.3 shows the finger map).
- Ship as one HTML file that runs from a double-click, like everything else in this repo.

**Success criteria** (starting targets; playtest will move the numbers)

| # | Criterion | Target |
|---|---|---|
| S1 | Hit rate in the gate drill (game calls a gear, player shifts to it), new player after 10 min | ≥ 95% at calm pace; ≥ 90% under a time limit |
| S2 | Adjacent shift latency (stick move to gear engaged, clutch in, default shifter) | ≤ ~120 ms. A button tap is ~1 frame, so the stick has to feel close. |
| S3 | Displayed gear vs. actual gear | Never differs. Structural, not tuned. |
| S4 | Standing start without stalling, new player, default assists | Within 3 tries |
| S5 | Heel-toe downshift on a standard Xbox or DualSense pad with the default grip | Sam can do it after practice |
| S6 | Runs from a local file in Chrome with an Xbox controller | Zero network requests, zero external assets |

## 4. Core mechanic: the right stick is the gate

### 4.1 The 8-way stick is an H-pattern

```
   right stick (8 directions)          H gate (5-speed + R)

     NW     N     NE                     1     3     5
        \   |   /                        |     |     |
   W ----(  .  )---- E        ==>        +-----+-----+    <- neutral lane
        /   |   \                        |     |     |
     SW     S     SE                     2     4     R
```

A **5-speed with reverse in the bottom-right slot** maps one-to-one onto the stick's six diagonals and verticals, with W and E as the neutral lane. That's why section 11 recommends 5-speed for v1.

A **6-speed** fills SE with 6th, so reverse needs a lockout. Proposal: **hold R3 (click the stick) while moving to SE**, the same idea as the push-down reverse on hardware shifters. It's deliberately awkward, which is the point of a lockout.

### 4.2 The hard problem: a stick springs back, a shifter doesn't

Let go of a real shift lever and it stays in gear. Let go of a thumbstick and it snaps to center. If center means neutral, the player has to hold the stick deflected for the entire drive. That's tiring, it's imprecise, and it's not how anyone drives. **Rejected.**

There's a second mismatch. A real gate is a cross, so going 2nd to 3rd *forces* you up through the neutral lane, across, and up. A stick's gate is a circle. Slide around the rim from SW to N and you pass straight over NW, which is 1st. At speed that's a money shift caused by the controller, not by the player.

### 4.3 Proposed model: a virtual knob inside a virtual gate

The stick doesn't select gears directly. It **drags a virtual shift knob that can only move along an H-shaped track.**

- **Hand on / hand off.** Below a small "grab" radius (~0.3 deflection), the hand is off the lever and **the knob stays exactly where it was.** That's the latch: release the stick and you stay in gear.
- **Target.** Past the grab radius, the stick position becomes the knob's target (stick diagonals map to the outer column ends).
- **The track enforces the path.** The knob can only travel vertically inside a column and horizontally along the neutral lane. Heading from 2nd to a target at 3rd, it goes up the left column, across the lane, and up the center column. Fast stick sweeps past 1st on the rim don't matter: the knob never enters a column it isn't aiming for.
- **Knob speed is the shift speed.** The knob moves at a fixed rate (full throw in roughly 80 to 120 ms, tuned in P0). A target the stick only brushes past doesn't engage, because the knob reroutes before it arrives. This rate becomes a per-car stat; a "short-shifter" upgrade makes it faster.
- **Neutral** is deliberate: push the stick into the lane (W or E). The knob parks in the lane.
- **Engagement** happens when the knob reaches the end of a column. Whether it goes in depends on the clutch and synchros (section 5.2).

On the HUD, a small H-gate overlay shows the knob (solid dot) and the stick's target (ghost dot). It teaches the model in seconds and can be toggled off.

**Why this over simpler options:** sector-angle detection ("whatever direction you're pointing is your gear") is simpler but inherits the rim-slide money shift. Requiring the stick to return to center between shifts fixes that but breaks a straight 1-to-2 pull down the left edge, which barely dips toward center. The knob model handles both cases. It's also a small amount of code: a point constrained to five line segments.

## 5. Pedals, clutch, and the drivetrain

### 5.1 Triggers

LT = brake, RT = throttle, both analog 0 to 1. Response curves are tunable (a slight expo on throttle helps launches). A calibration screen at first launch reads each trigger's rest and full values, because some browser and controller combinations expose triggers as axes resting at -1 instead of buttons resting at 0.

### 5.2 Clutch on LB: pushback

**LB is digital on every mainstream controller** (Xbox, DualSense, Switch Pro, and Elite paddles too). A real clutch is analog, and the skill lives in the bite point. A straight LB-equals-clutch mapping reproduces Forza's on/off clutch, which is exactly the thing section 2 says is broken.

Options:

| Option | How it works | Trade-off |
|---|---|---|
| **A. LB with a modeled pedal (recommended)** | Hold LB: pedal goes down in ~60 ms. Release: pedal comes up over a fixed engagement ramp (~400 ms, per car). During the ramp the clutch slips, and **RT governs the launch.** Too little gas stalls, too much bogs or spins the wheels. | Keeps one finger on one button and still makes launches a skill. You can't hold the bite point indefinitely. |
| B. Analog clutch on left-stick Y | Steering only uses left-stick X, so Y is free. Pull down = pedal depth. | True analog clutch, but steering inputs bleed into it. Worth an "experimental" toggle, not the default. |
| C. Auto-clutch | No clutch input. Shifting out of gear disengages automatically; engaging requires rev-matching or it grinds. | Most accessible. Loses launches and heel-toe as skills. |

**Synchro rule (applies to all options):** with the clutch in, the knob slides into gear. With the clutch out, it slides in only if engine RPM is within a tolerance of the RPM the target gear needs (a clean clutchless shift is a reward). Outside the tolerance it grinds: the knob is blocked at the column mouth, with rumble and a grind sound.

**Assist tiers**

| Tier | Clutch | Stall | Grind | Money-shift damage |
|---|---|---|---|---|
| Easy | Auto-clutch (option C) | Off | Off | Off |
| Standard | LB required to launch; clutchless shifts allowed if rev-matched | On | On | Warning only |
| Sim | LB required for every shift unless rev-matched tightly | On | On | On |

### 5.3 Heel-toe on a gamepad

The showcase skill. A braking downshift uses every input at once, but each one lands on a different finger:

| Finger | Input | Doing |
|---|---|---|
| Left thumb | Left stick | Steering into the corner |
| Left middle | LT | Holding brake pressure |
| Left index | LB | Clutch in |
| Right index | RT | Blipping the throttle to match revs |
| Right thumb | Right stick | 4th to 3rd |

**Ergonomics risk:** this needs the "index on bumper, middle on trigger" grip on the left hand. Players who rest their index finger on LT will have to change grips. Playtest it in P1 before building a game around it.

### 5.4 Drivetrain model (minimum honest version)

Engine torque curve, idle, redline, rev limiter, flywheel inertia. Clutch with slip. Gear ratios plus final drive. Stall when engine RPM drops under a threshold with the clutch engaged. Money shift: a downshift that drags the engine past redline by a margin engages anyway (as in a real car, the wheels drive the engine) and costs engine health.

**Principle:** the drivetrain has to be honest because it *is* the game. Tire grip and handling can stay arcade-simple.

## 6. Game concept

The brief defines controls, not a loop. Three candidates:

| Loop | Uses | Build cost | Risk |
|---|---|---|---|
| **Drag strip:** reaction lights, launch, perfect shifts, quarter mile | Clutch, gas, shifter | Lowest (1-D physics) | Shallow on its own: no steering, no brake |
| **Canyon / touge time attack:** downhill mountain road, braking zones, hairpins, ghost car | Everything, including heel-toe | Medium to high (road rendering, steering) | Bigger build |
| **Stick-shift driving school:** hill starts, stop-and-go traffic, parking, errands | Clutch skill most of all | Medium | Charming but slow-paced; less replay |

**Recommendation:** the canyon time attack is the game, because it's the only loop that rewards every input in the brief. Build toward it through the drag strip, because the shifter is the unproven part, and the drag strip tests it with nothing else in the way (section 9).

## 7. Controls

| Input | Action |
|---|---|
| Left stick X | Steer (deadzone, response curve, speed-sensitive reduction) |
| Left stick Y | Unused (reserved for clutch option B) |
| **LT (analog)** | **Brake** |
| **RT (analog)** | **Throttle** |
| **LB** | **Clutch** (see 5.2) |
| **Right stick** | **Shifter** (virtual knob, section 4.3) |
| R3 | Reverse lockout (6-speed cars only) |
| RB | Handbrake (reachable by the right index finger while the thumb stays on the shifter) |
| A (hold) | Ignition: restart after a stall |
| D-pad | Camera views, look back |
| View / Select | Toggle gate overlay |
| Menu / Start | Pause |

**Note:** the right stick is the camera in nearly every driving game. Taking it means a fixed chase camera with D-pad views. That's a deliberate trade.

**Nice accident of the layout:** the right thumb *is* your right hand. It can work the shifter or press a face button, never both, which is also true in a real car.

## 8. Feedback

- **Audio is in scope for v1.** People drive stick by ear, so a silent manual-transmission game is not playable in any real sense. Engine sound comes from WebAudio oscillators keyed to RPM and load, plus grind, stall, and limiter sounds, all synthesized with no external files. (Naval Commander deferred audio. This game can't.)
- **Tach and shift light,** with a gear readout fed from the knob state.
- **Gate overlay** (section 4.3).
- **Rumble** through `vibrationActuator.playEffect`. Dual-rumble for engine shake near redline, grind, stall shudder, and kerbs. Trigger-rumble (impulse triggers) for ABS pulse in LT and wheelspin in RT where the browser supports it; MDN lists the API as limited availability and HTTPS-only in some browsers. Every call is wrapped in try/catch and fails silently.

## 9. Plan (phased, each phase ends at a go/no-go)

| Phase | Build | Go/no-go question |
|---|---|---|
| **P0: Gate Lab** | Calibration screen, virtual knob plus gate render, telemetry (intended vs. actual gear, shift time), a "call the gear" drill. No car. | Does the shifter feel good, and does it hit S1 and S2? If not, rethink the input model before writing any physics. |
| **P1: Drivetrain + drag strip** | Engine, clutch, gearbox, stall, grind, money shift, synthesized audio, rumble. Quarter mile with reaction lights. | Do launches and shifts feel physical? Does the LB clutch (option A) earn its place? Is heel-toe comfortable (5.3)? |
| **P2: Canyon run** | Road rendering, steering, braking, one course, time attack with a ghost saved in localStorage, heel-toe scoring. | Is it fun for ten runs in a row? |
| **P3: Content and polish** | More cars (gear count, ratios, shifter speed), assist tiers, more courses, records. | Scoped after P2. |

Each phase ships as its own versioned HTML file, matching the repo's convention.

## 10. Constraints and non-goals

**Technical constraints (carried from this repo's conventions)**
- Single-file HTML, vanilla JS, ES5 style, no build step, no external assets, no dependencies.
- **The Gamepad API is blocked inside Claude's artifact viewer** (same iframe-permissions block noted in the Naval Commander PRD). This game is unplayable without a controller, so it has to be opened as a local file or hosted standalone. Previews in the artifact viewer will only ever show menus.
- Read the gamepad every animation frame and step the knob at a fixed timestep with substeps, so fast flicks (3 to 6 frames) aren't missed.
- Normalize stick output radially. Some controllers report square-ish ranges where a diagonal reaches (1, 1).
- Verify whether rumble works from `file://` (secure-context rules differ by browser).
- Revision-control metadata after the doctype and a changelog before `</html>`.

**Non-goals (v1)**
- Wheel, pedal, or physical shifter hardware support.
- Keyboard or touch play. Neither can express analog pedals or a gate. (A mouse-dragged gate is a possible later fallback; see D6.)
- Sequential gearboxes.
- Multiplayer, licensed cars, a realistic tire model.

## 11. Decisions needed from Sam (my recommendation first)

| # | Decision | Recommendation | What it locks in |
|---|---|---|---|
| D1 | Game loop | Canyon time attack, built through the drag strip | Course and rendering work in P2 |
| D2 | View | Pseudo-3D chase view (OutRun-style road on canvas): speed reads better and braking points are visible. Top-down 2D is cheaper and matches the repo's other games. | The whole rendering approach |
| D3 | Clutch | Option A (LB with modeled pedal, throttle-governed launch), with C as the Easy assist and B as an experimental toggle | How launches and heel-toe feel |
| D4 | Gearbox for v1 | 5-speed + R (maps 1:1 onto the stick); 6-speed with the R3 lockout in P3 | Car roster and the gate overlay |
| D5 | Latching | Knob stays put on release (4.3). "Hold the stick to stay in gear" is rejected. | The core input model |
| D6 | Input without a controller | Controller required for v1 with a clear "connect a controller" screen | Who can play it |
| D7 | Title | Open. "H-Pattern" is a placeholder. ("Stick Shift" is already taken by an existing game.) | Filenames |

## 12. Open questions (answered by playtest, not by Sam)

- Grab radius, knob speed, and engagement depth: the numbers in 4.3 are guesses until P0 telemetry exists.
- Synchro tolerance for clutchless shifts in the Standard tier.
- Money-shift penalty: engine-health meter, run-ending in Sim, or a time loss only?
- Does the LB clutch ramp length want to vary per car, or is one global value enough?
- DualSense and Xbox triggers have different travel and resistance. Do they need separate default curves?
- Does the gate overlay become a crutch? It might need to fade out as hit rate climbs.

## Sources

- FH5 default pad layout and on/off clutch: [Forza forums: custom controller buttons](https://forums.forza.net/t/custom-controller-buttons-and-keybindings/534786?page=2), [Fanatec forum: auto-clutch for Forza](https://bi.fanatec.com/discussion/comment/75656/), [Forza forums: how to use manual with clutch](https://forums.forza.net/t/how-to-use-manual-with-clutch/16370)
- H-shifter to sequential remap and its limits: [AlexZadorojnyi/H-Shifter-to-Sequential-Adapter](https://github.com/AlexZadorojnyi/H-Shifter-to-Sequential-Adapter)
- Hardware shifters: [Thrustmaster TH8S gear layout](https://www.manualslib.com/answers/4448035/thrustmaster-th8s-gears-supported-in-h-pattern-mode.html), [Demon Tweeks: sim racing shifters](https://blog.demon-tweeks.com/motorsport/sim-racing-shifters-everything-you-need-to-know/)
- Gamepad steering mods (no H-pattern): [ConsoleFX for Assetto Corsa](https://www.racedepartment.com/downloads/console-like-controller-gamepadfx.53561/), [Advanced Gamepad Assist](https://www.overtake.gg/downloads/advanced-gamepad-assist.62485)
- Existing title using the "Stick Shift" name: [Stick Shift (video game)](https://en.wikipedia.org/wiki/Stick_Shift_(video_game))
- Gamepad rumble API: [MDN: GamepadHapticActuator.playEffect()](https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator/playEffect), [web.dev: gamepad](https://web.dev/articles/gamepad)

---

## CHANGELOG
- v0.1 (2026-10-20): Initial draft from Sam's control brief (right-stick H-pattern, analog trigger pedals, left-stick steering, LB clutch). Adds a current-state and prior-art check, the virtual-knob gate model, pushback on the digital LB clutch, a heel-toe finger map, loop options, a phased plan with go/no-go gates, and decisions D1 to D7 for sign-off.
