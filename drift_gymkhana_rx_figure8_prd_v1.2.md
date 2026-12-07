---
file: drift_gymkhana_rx_figure8_prd_v1.2.md
version: 1.2
author: Sam Cao
created: 2026-12-05
last_updated: 2026-12-06
description: PRD for RX Figure-8, a new rallycross map: a figure-8 oval whose crossing is grade-separated by a jump, so cars on one leg fly over the other instead of colliding at the X. Surface and short-jump behaviour are menu options. Signed off (Sam: "go"), built as v1.18.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# RX Figure-8 (signed off 2026-12-06, built as v1.18)

Sam (2026-12-05): "i want a figure 8 oval track for rx that has a jump so you don't get hit when crossing over". Answers to v1.0's open questions: surface is a setting with mixed, asphalt and dirt; short-jump behaviour is an option ("because it would be funny"); build it before the track editor. Sign-off (2026-12-06): "go also add a favicon".

## Current workflow and where it breaks
- The only figure-8 racing today is the Roval's **Figure-8** layout: asphalt, flat X, and CPUs deliberately don't yield there (v1.8 standing decision: "crashes at the X are part of figure-8 racing"). Every lap, every car crosses traffic at grade. With 7+ cars that's a T-bone lottery the player can't drive around.
- The rally maps already have the parts for a grade-separated crossing. **RX Crossover** (v1.15) has a crossover jump over a cross road, with ramps that wall off the crossing so nobody can turn there, and v1.16 CPUs jump it. But the crossing happens once on a 1.8 km circuit; it isn't a figure-8 oval.
- Contact turned out to be partly height-aware already (v1.17 skipped any pair where either car was more than 0.5 m up), which covered a flying car but not a car riding a deck above the road.

## Proposal (as signed off)
A sixth map, **RX Figure-8** (map key `rxf8`). Two oval loops joined by two diagonals that cross in the middle; the jump leg flies over the under leg; ramps wall off the crossing; no contact across levels; 1.1 to 1.3 km; 22 m diagonals, 25 m loops, 28 m start straight, 16 m joker; start on a loop's outside straight; joker +10 s if missed; every mode and physics model.

### Setting: Surface (Sam)
| Option | Loops | Diagonals and X | Joker |
|---|---|---|---|
| **Mixed** (default) | Dirt | Asphalt | Dirt |
| Asphalt | Asphalt | Asphalt | Asphalt |
| Dirt | Dirt | Dirt | Dirt |

Records, best laps and "Mine" racing lines are kept per surface (`rxf8~mixed`, `rxf8~asphalt`, `rxf8~dirt`).

### Setting: Jump (Sam: an option, "because it would be funny")
| Option | What happens | Records |
|---|---|---|
| **Safe** (default) | Every car that reaches the ramp gets over: a deck sits under the flight, so a car too slow to fly it rolls across at deck height. | Shared with Drop |
| Drop | A real gap. Too slow at the lip and you fall onto the under leg, into crossing traffic, with contact on; after 2.5 s you're put back on the approach. Never a cut. | Shared with Safe (a clean lap is the same lap); Passing bests kept apart |
| Bridge | An overpass deck: the jump leg is always over, never airborne. | Own key (`~br`) |

## Build notes (v1.18)
**Geometry.** Two stadium loops (corner radius 50 m, 100 m outer straights) and two 275 m diagonals crossing at 80 deg; 1,203 m a lap. Start line 80 m up the west straight. Joker: a 16 m bulge off the east straight (18 m longer than the main road there). Tire walls outside all four loop corners.

**The crossing.** The crossing isn't square, so each ramp face runs along the under road's edge (0.5 m outside it), across the jump leg's width. The deck (Safe, Bridge) is the jump leg between the two faces, at 1.2 m; rails keep cars on it, and it draws over the cars below at 86% opacity so traffic underneath still shows. A car hitting a face straight on is stopped as on RX Crossover; a car grazing a face (an under-leg car at its road edge) slides along it. Without that, a CPU at the edge of the under road could bounce off a face forever (found in testing: one CPU never finished).

**The jump.** The lip is the ramp top (1.2 m) with a steeper kick than the other jumps (0.36 against 0.28), the same for Safe and Drop so their laps are identical. About 52 mph (23 m/s) clears the gap. In Drop, a car that falls in waits 2.5 s in the traffic below, then goes back 110 m before the lip, rolling at about the speed a car has there (at most 22 m/s). Rolling rather than stopped: from a standstill a slow model couldn't reach jump speed again and dropped every lap. While it's down there its race progress waits, so a drop is never a cut. In Drop, CPUs and Passing traffic run full pace on the 250 m before the lip (slow Passing traffic otherwise fell in about 75 times a minute).

**Contact rule.** No contact between two cars in the air, or between cars 0.5 m or more apart in height. Same result as v1.17 for a car in the air against one on the ground; new: a car on the deck against one on the road below.

**Deviations from the PRD.**
- Joker: a bulge off the east straight, not an inside line across a loop. An inside line was shorter and its cost was hard to control; the bulge costs 2.3 to 2.5 s.
- Clearance: the PRD asked for the flying car's underside 2 m above the road below. Contact only needs 0.5 m. Cars on the deck ride 1.2 m up; flying cars stay 1.7 m or more up in Safe, and 1.0 m or more at the slowest speed that clears in Drop.
- Lap time: about 40 s for Rally AWD on Mixed, against the PRD's guess of 45 to 55 s.
- The jump costs about 2.8 s a lap against the Bridge (Mixed, Rally AWD autopilot: 40.35 s against 37.56 s). The landing is 85 m from the next loop and nothing slows a car in the air, so CPUs lift for the lip to be able to brake after it.
- Drop puts you back on the approach, rolling, after 2.5 s, rather than waiting for the 4 s stuck rule.

**Tests** (`harness/tests/rxf8.js`, `rx_race.js` v1.1):
- Autopilot laps, Rally AWD: Mixed 40.35 s (Safe and Drop), 37.56 s (Bridge); Asphalt 37.25 / 34.38; Dirt 41.19 / 38.09. 0 m off track.
- Joker cost: 2.53 s Mixed, 2.53 s Dirt, 2.30 s Asphalt.
- A car parked under the flight path, you lapping at race pace (3 passes over it per setting): 0 contacts on Safe, Drop and Bridge. Slowly (11 m/s at the lip): Safe and Bridge 0 contacts (you ride the deck); Drop 11 drops in 150 s, contact with the parked car each time, 0 cuts, put back every time.
- Lip-speed sweep, 7 to 48 m/s: Safe always gets through (deck at 7 to 23 m/s, flight from 24 m/s); Drop falls in at 22 m/s and below, clears from 23 m/s; Bridge always rides at 1.2 m, never airborne.
- From the under leg, turning onto the jump leg toward the landing is blocked in all three settings.
- Races, 3 surfaces x 3 jump settings x 4 models x 2 runs (72 races, 7 CPUs, 5 laps): 0 contacts at the X between cars on different legs, 0 cuts, 0 unfinished, 6 respawns (5 in Drop), 4 drops (Drop only), a CPU without exactly one joker in 2 of 504 CPU races, worst landing 16 deg.
- 40-car fields (Mixed/Safe and Dirt/Drop, 2 laps): all finished, 0 cuts apart from 1 Rally CPU, at most 3 drops per race.
- Passing (cap 57 cars): Safe 1.5 ms of simulation per frame, Drop traffic put back 8 and 3 times in 3 minutes, Bridge clean; score always equals the sum of its events.
- Regression: `rx_crossover.js` output identical to v1.17; rally races on Rallycross and RX Crossover, Turn 1 (20 starts per model), sectors, race options and the UI smoke tests in line with v1.17.

**Also fixed.** The rally joker gate reached 17 m from the joker's centre line (the widest road's half-width plus 3 m); on RX Figure-8 that overlapped the east straight and counted a joker for cars driving wide. It now spans the joker's own width (all rally maps). The tab title said v1.15. Favicon added (a drift car and two tire marks, inline SVG).

**Known limits.**
- Tire on Dirt with Drop is the hardest combination: Medium CPUs reach about 23 to 24 m/s at the lip, just above the 23 m/s that clears. Drops were rare in tests (4 in 24 Drop races) but a slow Tire lap can fall in.
- Labels of cars under the deck still draw on top of it.
- The joker cost was measured with the autopilot, not by hand.

## Out
- Changing the Roval Figure-8. Ramps there would change the Roval road network, which hides every drawn layout, and the Roval is asphalt; Sam asked for RX.
- A shortcut gap, a second jump, pit lane.

## CHANGELOG
- v1.0 (2026-12-05): Draft from Sam's request.
- v1.1 (2026-12-06): Sam's answers: Surface setting (Mixed default, Asphalt, Dirt) with records per surface; Jump setting (Safe default, Drop, Bridge); queued before the track editor.
- v1.2 (2026-12-06): Signed off ("go") and built as v1.18; build notes, deviations, test results and known limits added.
