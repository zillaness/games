---
file: drift_gymkhana_derby_slotcar_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: PRD for two fun modes from the backlog Future list: a PIT-allowed contact option / demolition derby race, and a slot car mode on the spacebar. Draft for Sam's sign-off; not built.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Contact option, demolition derby, slot car mode (draft, not approved)

## Current workflow and where it breaks
- **Contact is soft by design.** v1.10 made car-to-car contact softer for everyone, including your hits on CPUs ("I shouldn't be trying to PIT people... well sometimes it's fun. Maybe a future demolition derby race or something. Maybe an option?"). There's no way to turn the old, harder contact back on, and no mode where hitting cars is the point.
- **Slot cars:** you asked for "a slot car mode with spacebar". Nothing like it exists. The spacebar is free in races (handbrake is on its own key).

## Proposal A: Contact option and Derby
- **Race menu, Contact:** Soft (default, today) / **Full** (the pre-v1.10 contact strength, PIT moves work). CPUs under Full keep their racecraft rules (they don't aim for you), so Full mostly changes what your hits do to them.
- **Derby** (Mode row, Roval and Drift Track): an arena race on the Short Oval or a closed infield bowl. Damage is on for Derby only: each hit takes health by closing speed and angle (a T-bone counts double, a rear hit half). A car at 0 is out. Last car running wins; a 3-minute cap ranks by health left.
- **Derby CPUs:** a hunter mode that targets the nearest car's side (PIT angle) and dodges head-on hits; personalities map to Bully (Charger), Turtle (Defender: avoids hits, picks off damaged cars), Steady, Opportunist (Drafter: hits cars that are already spinning).
- **Damage display:** a health bar per car on the standings and a smoke trail under 30%.

## Proposal B: Slot car mode (spacebar)
- **Hold or toggle the spacebar** (Race menu: Slot car = Hold / Toggle, default Toggle; Claude's default) to drop your car into a slot: steering locks to a lane along the route (your current lateral offset, snapped to the nearest of 3 lanes), and you drive with the throttle and brake only.
- **De-slotting:** take a corner faster than the slot holds (the speed plan's limit times 1.1) and the car flies off the outside, as a real slot car does: you lose the slot, the car slides free, and you re-slot with the spacebar once you're back on the road.
- **Lane change:** left/right arrows hop one lane over a short distance (crossover); not allowed mid-corner.
- **Drifting in a slot:** the car may yaw up to about 25 deg in the slot (the "tail out" look), which keeps drift scoring alive at a lower rate.
- **Who it's for:** a casual way to race the CPUs, and a training aid for throttle control into corners.

## Success criteria
- Full contact: a PIT move at the rear quarter spins a CPU in at least 7 of 10 headless attempts; Soft contact spins it in under 2 of 10 (today's behaviour).
- Derby: 8-car derbies end with one car standing in under 3 minutes on average, with no stuck cars.
- Slot car: a scripted throttle-only lap at the slot limit lands within 3% of the Auto racing line lap; going 15% over the limit into a hairpin de-slots every time.

## Scope
- **In:** Contact option (Soft/Full); Derby mode with damage, hunter CPUs and a health HUD; slot car mode with lanes, de-slotting and lane changes.
- **Out:** visual car damage (crumpled panels), repairs, derby on custom tracks (until the track editor), slot car lane-change AI for CPUs (CPUs stay normal drivers).

## Constraints
- Single HTML file; 60 fps with 8 cars in a derby.
- Contact changes must not move the v1.10 Turn 1 test numbers under Soft.

## Plan
1. Contact option (Full restores the pre-v1.10 constants for player-to-CPU hits).
2. Slot car mode: lane lock, throttle/brake only, de-slot rule, re-slot, lane hops, HUD.
3. Derby: damage model, arena layout, elimination and timer, results.
4. Derby CPUs (hunter, dodge, personalities).

## Open questions
- Should Full contact also apply to CPU-to-CPU hits (more chaos), or only to your hits? (**Default**: only yours.)
- Slot car: hold or toggle by default? (**Default**: toggle.)
- Derby arena: the Short Oval, or a new bowl road on the Roval network (which would pin-break v1.14 drawn layouts unless kept off the network)? (**Default**: Short Oval.)

## CHANGELOG
- v1.0 (2026-12-03): Draft written in the burndown session from the backlog Future items (demolition derby or a PIT-allowed contact option; slot car mode on the spacebar). Not approved.
