---
file: drift_gymkhana_cpu_racing_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: PRD for Drift Gymkhana v1.8 CPU racing (race mode, CPU drivers, qualifier, Roval race layouts, racing lines).
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana v1.8: CPU racing PRD

Status: approved to build (Sam, 2026-12-03). Every "Default" below is a call Claude made so the build could start. Each one is a menu option or a constant, so changing it later is cheap.

## Current workflow (v1.7)
1. Pick a map, car and physics, then run 3 laps or free laps alone.
2. The only opponent is your own saved best lap time and drift score.
3. On the Roval any route counts: a lap is credited at the start line or the figure-8 timing line once you've covered a lap's distance.

Where it breaks down:
- There's nobody to race, so the Roval's layouts have nothing to make them matter.
- Because any route counts, there's no defined layout. CPU cars need a fixed route to follow, and races need a fixed route to rank positions on.
- Lap counting is distance-based with no ordering, so a race position can't be computed from it.

## Problem
Add opponents so the circuits become races. That requires defined layouts (routes), CPU drivers that can follow them under every physics model, car-to-car contact, and a race flow (qualifier, grid, start, finish, results).

## Success criteria
- On every layout, at every difficulty and under every physics model, CPU cars run 10 laps headless without getting stuck for good (a respawn is allowed) and without cutting the course.
- With 8 cars on track, frame time stays inside a 60 fps budget on a normal laptop (the sim at 240 Hz for 8 cars takes under 4 ms per frame).
- Positions update live and match the order of progress along the route.
- Shortcuts gain nothing: progress only counts along the layout.
- Nothing changes in Gymkhana, Rallycross or the solo modes (3 laps, free laps).

## Scope (v1.8)
In:
- **Race mode** (third Mode, next to 3 laps / Free laps) on the Roval and the Drift Track.
- **Roval race layouts**: Oval (big oval), Roval (big oval + infield road course + backstretch chicane), Figure-8, Short Oval (the small oval), Infield (infield loop on its own). The Drift Track has one layout (the full circuit).
- **CPU drivers**: follow a racing line on the layout's route, with a speed plan from the line's curvature, simple overtaking (pick the side with room, brake for a car directly ahead), and a respawn after 4 s stuck.
- **Car-to-car collisions**: impulse contact between car bodies with equal masses and no damage.
- **Qualifier**: 3 laps alone, and your best lap sets your grid slot among the CPU qualifying times (each CPU runs one simulated flying lap).
- **Grid and start**: 2-wide staggered grid behind the line, 5-light countdown, standing start.
- **Race HUD and results**: position, lap, gap to the car ahead and behind, minimap dots for every car; finishing order with total times, best laps and gaps.
- **Racing line from driving** (the backlog item, narrowed): the Racing line setting "Mine" makes CPUs use your fastest valid lap on that layout, saved automatically from qualifying, races or free laps on the layout.

Out (moved to backlog):
- Recording a new **layout** by driving. That belongs to the in-game track editor.
- Race mode on Rallycross (CPUs would need jump, joker and dirt handling) and on Gymkhana (no circuit).
- Damage, pit lane, tire wear, fuel (pit lane stays parked until endurance mode, per the standing decision).
- Rubber-banding, CPU personalities, yielding at the figure-8 crossing.

## Defaults (Claude's calls; override any)
| Decision | Default | Options in menu |
|---|---|---|
| CPU physics | Same model as the player at race start (fair race) | follows Physics setting |
| Opponents | 5 | 3 / 5 / 7 |
| Difficulty | Medium | Easy / Medium / Hard |
| Race length | 5 laps | 3 / 5 / 10 |
| Qualifying | On | On / Off (Off = start last) |
| Racing line | Auto (minimum-curvature line) | Auto / Mine |
| Roval layout | Roval (oval + infield + chicane) | Oval, Roval, Figure-8, Short Oval, Infield |
| Race direction | Counterclockwise (the existing oval direction; the Figure-8 runs one turn each way by design) | fixed |
| Figure-8 crossing | CPUs don't yield; crashes at the X are part of figure-8 racing | fixed for v1.8 |
| Drift scoring in races | On, shown on the results but doesn't decide position | fixed |
| CPU cars | Mix of the four bodies in alternate liveries | fixed |
| Track limits in races | Progress only counts along the layout; off-course shows an arrow back | fixed |

## Plan
1. Routes: each layout is a list of road pieces (road, from, to, direction), joined and resampled every 1 m into one closed loop.
2. Racing line: lateral offsets relaxed toward minimum curvature inside the road (2.5 m margin), then a speed plan from curvature with braking and acceleration passes. Grip constants are calibrated per physics model by headless laps.
3. CPU driver: pure-pursuit steering toward a point ahead on the line, throttle and brake toward the planned speed, side-step and brake for traffic, respawn when stuck.
4. Collisions: body-vs-body contact for every nearby pair.
5. Race flow: qualifier, grid screen, countdown, race, results. Race positions come from route progress (laps x lap length + distance along the loop).
6. "Mine" racing line: store the offsets of your fastest valid lap per layout in localStorage.
7. Tests: headless 10-lap runs for every layout x physics x difficulty, a timing check for 8 cars, and a browser smoke test of the race flow with screenshots.

## Open questions (for Sam, none block v1.8)
- Should CPU cars drift for show (a drift-style difficulty) or stay pure grip racers?
- Points or a championship across layouts?
- Do you want a rolling start on the ovals instead of a standing start?
- Should Hard CPUs be beatable by a strong player on every physics model, or tuned per model?

## CHANGELOG
- v1.0 (2026-12-03): Initial PRD, approved to build.
