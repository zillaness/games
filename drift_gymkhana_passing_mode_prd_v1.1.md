---
file: drift_gymkhana_passing_mode_prd_v1.1.md
version: 1.1
author: Sam Cao
created: 2026-12-05
last_updated: 2026-12-05
description: PRD for Passing mode in Drift Gymkhana: a track full of slower traffic, scored by net cars passed in a time or lap limit, with difficulty options. Signed off by Sam 2026-12-05 ("go"); built in v1.17.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Passing mode (signed off 2026-12-05, built in v1.17)

Sam (2026-12-05): "the track is just full of traffic, and my score is based on how many cars I can pass in a given time/laps". Answers to the question forms the same night are folded in below.

## Current workflow and where it breaks
Races are a fair fight: the field is paced near your best lap (Medium aims 1.5% slower), so over 5 laps there are a handful of passes at most, and most of the lap is spent chasing one car. There is no mode built around overtaking itself: picking off traffic, braking late into a gap, getting past a car that covers the inside. The pieces exist (CPU field and personalities including the Defender, route progress per car, contact, cut detection, rolling starts, up to 39 CPUs) but nothing scores passes, and the field size stops at 39.

## Proposal
### Mode
- A fourth mode, **Passing**, on every map with races (Roval layouts incl. drawn ones, Drift Track, Rallycross, RX Crossover), on your physics model.
- **Start:** rolling. The traffic is already spread round the whole lap at its own speed; you join at speed on the start straight.
- **Limit (menu):** Time 2 / 3 / 5 min, or Laps 3 / 5 / 10 (your laps). Records are kept per setting.

### Traffic
- **Count:** as many as the game runs smoothly. The menu offers sizes up to a cap set by measurement (plan step 1) and by track length (at most one car per about 25 m of lap, so the Rallycross field stays drivable). Target: well past 39.
- **Pace (menu):** Mixed (each car somewhere from about 60% to 95% of your pace), Fixed (all the same margin slower; the margin follows difficulty), or Ramp (starts near 70% and gets faster each lap or minute, up to about 98%). "Your pace" is your saved best lap for the layout and model; without one, the Medium pace for that layout.
- **Defenders (menu):** None / Some (the usual quarter) / All. Other cars keep their personalities (Charger, Steady, Drafter); traffic still passes traffic.
- Traffic drives the main loop only (never the joker or the shortcut).

### Scoring
- **+1** each time you get past a car; lapping it again is another +1. Being re-passed takes the point back, so the score is the net count (no farming one car by trading places).
- A pass made while you're cutting the course (off the route, or during a detected cut) doesn't count.
- **Contact rule (menu, a difficulty lever):** Free (contact costs nothing) / Hits cost a point (each hit you cause is -1) / Dirty passes void (a pass with contact against that car in the 2 s before it doesn't count).
- **Drift pass bonus (menu option, default off):** off, drift chains aren't shown or scored in this mode. On, a pass made in a drift chain scores extra (+1, so 2 for the pass).
- **Joker (menu option, default off, rally maps only):** off, the joker and shortcut are just routes. On, take the joker once per run or lose points at the end (proposed -5).

### HUD and results
- HUD: score big, timer or laps left, popups "+1 PASS", "-1 RE-PASSED", "-1 HIT", "VOID (contact)", "+2 DRIFT PASS".
- Results: score, passes, re-passed, voided, hits, best for this setting (new best flagged), then Again / Menu.
- Records: best score per map, layout, physics model, limit, and the traffic options (count, pace, defenders, contact, drift bonus, joker).

## Success criteria
- 60 fps in Sam's browser at the largest offered field; headless sim at or under the current 40-car cost per car.
- Headless: a scripted driver at 0.97 pace gets a score that rises with traffic size and falls with pace and with Defenders All; no traffic respawn storms (under 1 per car per 5 min); score never changes without a matching pass, re-pass, hit or void event in the log.
- Re-pass, void, cut and hit rules each verified by a scripted scenario.

## Scope
- **In:** the mode, the options above, field sizes beyond 39 with the performance work they need, HUD, results, records.
- **Out:** online leaderboards, traffic that jokers or takes the shortcut, damage, new maps.

## Constraints
- Single HTML file, no libraries. Race and other modes keep their current behaviour and tests.
- First measurement (headless, Roval, Hybrid, v1.16.1): 40 cars 0.75 ms of simulation per 60 fps frame, 80 cars 1.95 ms (a 16.7 ms frame leaves plenty of room; rendering not included). 120 not measured yet.
- More cars: today cars check every other car every step (contact and traffic avoidance), which grows with the square of the field. Big fields need a neighbour pass (cars sorted by route progress, each checking only those within about 60 m).

## Plan
1. Measure the frame cost at 40 / 80 / 120 cars; add the neighbour pass; set the size cap per track length.
2. Traffic setup: spread start, pace modes (Mixed / Fixed / Ramp), Defenders option.
3. Pass scoring (net, cut-aware), contact rules, drift bonus, joker option.
4. HUD, results, records, menu.
5. Tests (scenarios + sweeps) and the full regression battery; publish.

## Decisions at sign-off (Sam: "go" on the proposed defaults)
- Joker on and skipped: -5 points.
- Fixed pace: Easy 70%, Medium 80%, Hard 88%, Alien 94% of your pace.
- Ramp: +3% per minute with a time limit, per lap with a lap limit.

## Build notes (v1.17)
- Field cap one car per 20 m of lap (not 25): Roval 119, RX Crossover 85, Drift Track 86, Rallycross 66.
- Traffic skill sets corner speed and engine power (as the difficulty calibration does); pace alone left traffic at full power on the straights.
- Crossing traffic passes through itself at the figure-8 X; you collide with everything (79 cars at the X was a pile-up every lap, 46 respawns in 3 minutes).
- Headless, 119 cars: about 3.4 ms of simulation per frame. The scripted autopilot is a poor passer (it follows rather than dives), so its scores say little about a human's.

## CHANGELOG
- v1.0 (2026-12-05): Draft from Sam's request and his answers to the question forms.
- v1.1 (2026-12-05): Signed off; decisions and build notes.
