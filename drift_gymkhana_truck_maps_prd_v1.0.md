---
file: drift_gymkhana_truck_maps_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-25
last_updated: 2026-12-25
description: PRD for three more stadium truck maps in Drift Gymkhana (Greenbelt, Breakwater, Dry Lake), loosely based on truck race venues in Adelaide, the Gold Coast and Lake Elsinore.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Three stadium truck maps

**Status: draft, awaiting Sam's sign-off.**

## Problem
The stadium trucks have two maps made for them: Stadium (1.3 km, ten ramps, three jump crossings) and Shoreline (3.1 km, walls both sides, five ramps). Sam queued three more real-venue maps in v1.20: Lake Elsinore, Gold Coast and Adelaide.

## Success criteria
- Each map plays differently from Stadium, Shoreline and the other two new maps.
- Every flight lands on the road at every approach speed, from crawling to flat out.
- 39-truck fields finish on every map. Respawns are no worse than Shoreline's in the same test run.
- CPUs race all three maps without any map-specific tuning.
- Frame time stays within noise of v1.22.
- No real event, series, sponsor or venue names or art appear in the game.

## Scope
**In:** three maps, all modes that Shoreline has (3 laps, Free laps, Race, Passing), all vehicles and physics models, records and menu entries.

**Out:** Reverse (jump maps do not have it), new truck physics, new ramp types, jump crossings, joker lanes, a pit lane, per-map CPU tunes.

## Game names (proposed)
| Real venue | In-game name | Map key |
|---|---|---|
| Adelaide street circuit | **Greenbelt** | `green` |
| Surfers Paradise, Gold Coast | **Breakwater** | `break` |
| Lake Elsinore | **Dry Lake** | `drylake` |

The maps are original drawings. Corner names, street names and landmarks from the real venues are not used.

## Shared numbers
All layout figures below are first guesses for the build to adjust.

With the game's flight formula and the usual big ramp (kick 0.24), a truck flies about 53 m from a 40 m/s lip and about 97 m from 55 m/s. Braking from 60 m/s to 22 m/s takes about 100 m at the CPU's braking figure. A big ramp on a fast straight therefore needs about 30 m of straight before the lip and 200 m or more after it. Ramps with less room get a smaller kick (0.14 to 0.18).

## Map 1: Greenbelt (Adelaide)

### Real facts
- Stadium trucks raced there in 2015 to 2018, 2020 and 2024 ([track list](https://en.wikipedia.org/wiki/List_of_Stadium_Super_Trucks_tracks)).
- The touring car layout is 3.219 km with 14 turns and is essentially flat ([circuit article](https://en.wikipedia.org/wiki/Adelaide_Street_Circuit)).
- It has a pit straight of about 500 m ending in a chicane, a run of 90 degree corners, a fast sweeper onto a straight of about 640 m, and two right-hand hairpins (same source).
- The circuit was fitted with jumps for the trucks ([race report](https://speedcafe.com/stadium-super-trucks-prove-smash-hit-clipsal-500/)).
- **Unverified:** which layout the trucks used, ramp count and ramp positions.

### Game layout
| Item | Proposal |
|---|---|
| Length | 2.7 to 2.9 km |
| Width | 27 m; 30 m on the start straight; 22 m through the chicane |
| Corners | About 12: one chicane, four 90 degree corners, one fast sweeper, two hairpins, linking bends |
| Ramps | 5: one on the start straight, two on the long back straight, one on the straight after the back hairpin, one on the climb side between two of the 90s (small kick) |
| Surface | Asphalt |
| Walls | Concrete both sides (`streetWalls`) |
| Ground | Grass parkland with trees |

**How it plays:** the rhythm map. Stadium is short and crosses itself. Shoreline runs long straights between city corners. Greenbelt asks for a string of 90 degree corners taken one after another, then a long straight with two flights where a faster truck can pass in the air. The second ramp on that straight must sit beyond the first flight's longest landing.

## Map 2: Breakwater (Gold Coast)

### Real facts
- Stadium trucks raced there in 2015, 2016 and 2019 ([track list](https://en.wikipedia.org/wiki/List_of_Stadium_Super_Trucks_tracks)).
- The current circuit is 2.960 km with 15 turns. It is a beachside street track with several fast sections and two chicanes, shortened from 4.470 km in 2010 ([circuit article](https://en.wikipedia.org/wiki/Surfers_Paradise_Street_Circuit)).
- **Unverified:** the long, thin out-and-back shape (from general knowledge, not checked against a map), surface details, ramp count and ramp positions.

### Game layout
| Item | Proposal |
|---|---|
| Length | 2.5 to 2.7 km, on a long thin map about 1,100 by 300 m |
| Width | 27 m; 22 m through both chicanes |
| Corners | About 11: two chicanes, one hairpin at the far end, a few square corners at the near end |
| Ramps | 5: two on the beach straight, two on the return straight, one on the short start straight |
| Surface | Asphalt |
| Walls | Concrete both sides |
| Ground | Reuse Shoreline's city blocks and pavement, with a painted strip of sand and sea down one side |

**How it plays:** the speed map. The straights are the longest of any truck map and the flights are the biggest. The chicanes force hard braking from top speed, so passing happens under brakes as well as in the air. No ramp goes within 200 m before a chicane unless its kick is small.

Shoreline's first draft (22, 15 and 18 m) was too narrow and was widened by half. This map starts wide for that reason.

## Map 3: Dry Lake (Lake Elsinore)

### Real facts
- Stadium trucks raced at the Lake Elsinore Diamond in 2017 and 2018, two rounds and three races. It is listed as a stadium track ([track list](https://en.wikipedia.org/wiki/List_of_Stadium_Super_Trucks_tracks)).
- A 2017 event there was called the SST Race & Rock World Championship ([announcement](https://www.race-dezert.com/home/4x-supercross-champion-ryan-villopoto-make-stadium-super-trucks-debut-sst-race-rock-world-championship-153338.html), headline only).
- **Unverified:** the whole layout. Length, corner count, surface, shape and ramp positions were not found. The venue is a ballpark, so the proposal below assumes a tight temporary course in and around it.

### Game layout
| Item | Proposal |
|---|---|
| Length | 0.9 to 1.1 km |
| Width | 24 m, 26 m in the hairpins |
| Corners | About 8: three hairpins and a wide fan-shaped sweeper, no crossings |
| Ramps | 6: three small rhythm kickers in a row (kick 0.14), a kicker and bigger ramp pair on the main straight, one ramp on the back lane |
| Surface | Dirt, with an asphalt main straight |
| Walls | Barriers on both edges, so parallel lanes cannot be cut across |
| Ground | Dirt infield with a mown diamond and light towers, drawn originally |

**How it plays:** the short brawl. Laps are about 30 seconds (estimate), there is mostly dirt and no run-off. Stadium has asphalt straights, dirt lobes and crossover flights. Dry Lake has no crossings and is about sliding through hairpins in traffic.

## Constraints
- **Jumps only on straights.** The lip goes where a straight flight lands on the road. No lip on or just before a turn.
- **Kicks scale with speed.** Vertical launch speed grows with lip speed up to 13 m/s. Each ramp is checked at every speed, and a second ramp must clear the first one's longest landing.
- **CPU tuning is expensive.** The truck driver was tuned on Stadium, Shoreline, Rallycross and RX Figure-8, and its Turn 1 contact is still open. A new tune is a long multi-generation run plus screening at 100 starts and confirmation at 400. Design the maps to suit the current driver: wide corners, long run to Turn 1.
- **Turn 1.** Put the start so the grid has at least 150 m before the first braking point and sits clear of any ramp landing.
- **Ground tiles.** Ground is painted in tiles as it comes into view, so a large map costs little. Each new ground look (beach strip, dirt ballpark) is new painter code. Faint tile edge lines are a known limit.
- **Single file.** All art is drawn in code.

## Build plan
One map per step, each shippable alone.

1. For each map: control points, `CIRCUIT_DEFS` entry, widths, surfaces, walls, start, ramps.
2. Register the key everywhere Shoreline's appears: layout list and blurb, saved-setting allowlist, `raceMap`, timed-mode bests, menu buttons and handlers, map cycle key, map description text.
3. Paint the ground and decor. Check the map drawing and pit box placement.
4. Run the tests, move ramps until they pass, then hand to Sam to drive.
5. Update the backlog, harness README and changelog.

No version number is assigned. The track editor is currently listed as next.

## Test plan
Existing harness, with each new key added to the map list.

| Check | Test | Pass |
|---|---|---|
| Every flight lands on the road, slow to flat out | `tests/jumps.js` | No off-road landings; no car stuck on a ramp |
| Landing on other cars | `tests/jump_land.js` | No overlapping pairs; all finish |
| Big fields | `tests/field40.js` | All finish; respawns no worse than Shoreline |
| Start contact | `tests/turn1.js` with `map`, 100 starts | Report next to Shoreline's figure |
| Wedging on ramps | a ramp-edge placement like `tests/stuck_wedge.js` (may need extending) | Every truck drives out or respawns |
| Passing mode | `tests/pass_bubble.js` | No repeated resets at one spot |
| Endurance pit box | `tests/endurance.js` | Every CPU pits and finishes |
| Menu and HUD | `ui.py` | No page errors, screenshots reviewed |
| Frame cost | 39-CPU timing, side by side with v1.22 | Within noise |

## Recommended build order
1. **Greenbelt.** It has the best researched layout and reuses the most: walls, grass ground and Shoreline's ramp rules. It shows what a new truck map costs before the riskier two.
2. **Breakwater.** It reuses walls and city ground. The new risk is CPUs braking into chicanes after a flight.
3. **Dry Lake.** The layout is unverified, it needs new ground art, and Sam may have details that change it.

## Open questions for Sam
1. Are the names Greenbelt, Breakwater and Dry Lake good?
2. Do you have photos, video or memories of the Lake Elsinore course? Without them, is an invented tight ballpark course acceptable?
3. How close should the two street maps be to the real shapes: recognisable, as Shoreline is, or looser?
4. Where were the ramps at Adelaide and the Gold Coast, if you know? Otherwise they go where flights work best.
5. Is Dry Lake at about 1 km too short, given Stadium is 1.3 km?
6. All three at once, or one at a time with your feel pass between?
7. Do these go before or after the track editor?

## Changelog
- v1.0 (2026-12-25): First draft. Awaiting Sam's sign-off.
