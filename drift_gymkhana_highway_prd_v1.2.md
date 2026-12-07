---
file: drift_gymkhana_highway_prd_v1.2.md
version: 1.2
author: Sam Cao
created: 2026-12-06
last_updated: 2026-12-06
description: PRD for the Highway map in Drift Gymkhana built for Passing mode (no-hesi style traffic weaving): a multi-lane freeway loop with lane-keeping civilian traffic. Signed off by Sam 2026-12-06 ("go"); built in v1.19.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Highway map for Passing mode (signed off 2026-12-06, built in v1.19)

Sam (2026-12-06): "i also want like a no hesi, traffic weaving map for the passing mode".

Name (Sam, 2026-12-06): **Highway** (map key `hwy`), with Top Gun and Kenny Loggins references on the highway signs (see Signs). Menu blurb: "Four lanes of traffic. Next exit: Danger Zone."

## Current workflow and where it breaks
Passing mode (v1.17) runs on the race maps. Its traffic is the race field turned down: race CPUs on a racing line, each at a share of your best-lap pace, with personalities (Charger, Defender, Steady, Drafter). That suits a circuit and fights the no-hesi idea in four ways:

- **Traffic races instead of driving.** Every car follows the same racing line, so 4 lanes of road would hold one file of cars hugging apexes. Weaving needs cars spread across lanes, holding them, and changing lanes on their own.
- **The roads are circuits.** Widths are 16 to 28 m with no lanes painted, corners are built to be braked for, and the longest straight is the Roval's 650 m. No-hesi is sustained top speed through traffic on long sweepers.
- **Traffic speed is relative to your lap.** "Your pace" is your saved best lap. Highway traffic should be commuters at freeway speeds (about 55 to 80 mph) whatever you drive, so the gap to them comes from your car, not your lap time.
- **The ground doesn't scale.** The whole map is baked into one canvas at 4 px per metre and then cut into 512 px tiles, all held in memory. The Roval is already about 4000 x 3600 px (14.4 M px). Safari refuses canvases over about 16.7 M px, and a freeway loop worth driving is several times the Roval's area.

What carries over unchanged: Passing scoring (net passes by route progress, re-pass takes the point back, cut-aware), the Limit options, the Contact rule, HUD and results, the neighbour pass, respawns, every physics model.

## Proposal

### The map
- **A closed freeway loop of about 5 km**, one direction of travel (so Passing's lap counting and Laps limit work as on every other map). At top speed (about 150 mph, 67 m/s) an empty lap is about 75 s.
- **Shape:** long sweepers you take flat, two tighter interchange curves (the kind with a 50 mph advisory sign, takeable near 100 mph by a committed driver), one long straight. No braking zones like a circuit's.
- **Lanes:** 4 lanes most of the way, painted (dashed white between lanes, solid edge lines), lanes 4 m wide. Lane count changes in two places: a **lane drop** (4 to 3, traffic has to merge, the classic pinch point) and a **lane add** back to 4 or 5. Shoulders 3 m both sides; you can use them, traffic doesn't.
- **Median:** a concrete barrier on the left (a wall, as walls are today). Across it, the **other carriageway** with its own traffic going the other way. That traffic is for looks only: you can't reach it and it costs almost nothing to run.
- **Interchanges:** two, each with an on-ramp merging in from the right and an off-ramp leaving to the right. Traffic enters and leaves there, so the mix of cars around you keeps changing. You can't take a ramp: the off-ramp ends in the gore barrier about 60 m in (hitting it is a wall hit at whatever speed you arrived).
- **Look:** asphalt, lane paint, concrete median, guardrail and dirt or grass outside it, overhead sign gantries at the interchanges (drawn, no collision). Night is out of scope.

### Signs (Top Gun and Kenny Loggins references)
Sam (2026-12-06): "just highway and have some references, and top gun references on the highway signs". Text only, in the green-and-white highway sign style: no logos, no movie art, no lyric lines (titles, place names and short movie lines only).
- **Interchanges:** Miramar (Exit 1) and Fightertown (Exit 2).
- **Overhead gantry before Exit 2:** "DANGER ZONE / NEXT RIGHT".
- **Street names on exit signs:** Maverick Blvd, Goose Ave, Iceman Pkwy, Viper Rd, Loggins Way, Footloose Ln.
- **Speed limit sign:** "SPEED LIMIT 65" with a plate under it: "I FEEL THE NEED".
- **The Danger Zone (Sam, 2026-12-06: "like you are now entering the dangerzone"):** a stretch of the loop from the lane drop through the tighter of the two interchange curves. A big sign where it starts: "YOU ARE NOW ENTERING THE DANGER ZONE", and one where it ends: "NOW LEAVING THE DANGER ZONE". An electronic message sign just before it: "LANE ENDS / NO HESITATION". The stretch is scenery and signs only; it scores the same as the rest of the loop.
- **Electronic message sign near the start line:** "TALK TO ME GOOSE".
- **Other small signs:** "HARD DECK 10,000 FT" (an elevation sign), "VOLLEYBALL NEXT EXIT" (a services sign), "PATTERN FULL" (on the on-ramp meter at Miramar).
- Sign text sits in one table in the build so Sam can edit it without touching the map.

### Traffic
- **Lane traffic, a new driver.** Each car holds a lane (an offset from the road's centre line), keeps about a 1.2 s gap to the car ahead in its lane and brakes for it, and changes lanes when it's held up and the other lane is clear. It blinks for about 1 s first (blinkers drawn), and a change takes about 2 s. Traffic reacts to you only to avoid rear-ending you: it brakes if you cut in front, never swerves to dodge you or block you.
- **Speeds by lane:** right lane slowest. Proposed 58 / 64 / 70 / 76 mph from right to left, each car within about 5 mph of its lane's speed, so the left lane is a wall of faster cars and the right lane has the trucks.
- **Vehicles:** cars plus about 10% trucks (about 14 m long, slower, right two lanes). Trucks block more of the view than cars do.
- **Highway traffic options** (these replace Pace and Defenders on this map; the other Passing options stay):
  - **Density:** Light / Medium / Heavy, about 6 / 10 / 15 cars per km per lane. Medium on 5 km of 4 lanes is about 200 cars.
  - **Lane changes:** Calm (rare, always blinks) / Normal / Erratic (more often, and 1 in 5 cars change with no blinker).
  - **Rush hour (on/off):** density and speeds swing over the run, with jams that form and clear. Default off.
- **Performance:** cars within about 400 m of you along the route run the full car physics and contact. Cars further away just move along their lane at their speed (no physics, no contact). A car switches between the two quietly when it crosses 400 m. Passes still count by route progress, near or far.

### Scoring
- **Passing rules unchanged:** +1 per pass, re-passed takes it back, passes while cutting don't count, Contact rule as chosen (Free / Hits cost a point / Dirty passes void). Default Contact on Highway: Hits cost a point.
- **Close pass bonus (new option, default on for Highway, available on every map):** a pass where you go by with under about 1 m between the cars, at least 30 mph faster than the car, scores +1 extra. Popup "+2 CLOSE PASS". This is the no-hesi part: threading the gap is worth more than going round.
- **Drift pass bonus:** stays available, default off.
- **Records:** per limit and per Highway option set (density, lane changes, rush hour, contact, close pass bonus), per physics model.

### Modes on the Highway
- Passing (rolling start mid-traffic, as now).
- **Cruise:** Free laps with traffic and no score, to learn the road. Proposed, cheap (Free laps already exists).
- No Race mode and no 3-lap timed runs on this map.

### Camera
- Today's chase camera leads the car by 0.45 s and zooms out with speed. At 150 mph that shows about 85 m ahead on the short side of the screen, about 1.3 s, and closing on 65 mph traffic at 85 mph gives about 2.3 s to react.
- On the Highway: lead by about 0.9 s and zoom out a little more, so you see about 2 s of road ahead at top speed. Tune by feel.

## Success criteria
- 60 fps in Sam's browser at Heavy density; headless simulation under 4 ms a frame at Heavy (v1.17 measured 3.4 ms for 119 full-physics cars).
- Traffic alone (you parked on the shoulder), 10 minutes, every density and lane-change setting: 0 traffic-to-traffic contacts, no car stuck longer than 10 s outside a jam, every lane change finished within its lane, the lane drop flows (no queue that never clears at Light or Medium).
- Calm and Normal: every lane change is preceded by at least 0.8 s of blinker. Erratic: about 20% are not.
- A scripted weaving driver's score rises with density and falls with Erratic lane changes; close-pass bonuses only ever follow a logged pass.
- Map memory fits under Safari's canvas limit, with ground no blurrier than the Roval's at the same zoom.
- Every existing map and mode passes its current tests unchanged (Passing on the race maps, rx_race, turn1, sectors, race_options, UI smoke).

## Scope
- **In:** the Highway map, its signs, lane traffic, the other carriageway's traffic, ramps for traffic, Highway traffic options, close pass bonus, Cruise, the camera change, on-demand ground, tests.
- **Out:** oncoming traffic on your side of the road (a two-lane highway is a different map), traffic that reacts to you beyond braking, police, night, a speed or combo multiplier, damage, taking the exits, online leaderboards.

## Constraints
- Single HTML file, no libraries; any physics model on the map; top speed stays about 150 mph (standing decision).
- **Ground on demand (load-bearing).** The Highway can't use the one-big-canvas ground. Proposed: bake each 512 px tile from the road geometry when it first comes into view, keep only the tiles near the camera, and drop skid marks on tiles that get evicted. Safari's limit sits at about 16.7 M px per canvas, and the Roval at 14.4 M px is close to it today, so this is worth doing for every map, not only the Highway. It also helps the track editor later.
- Lane traffic is a second driver beside the race CPU, not a change to it. Race CPUs and Passing traffic on the race maps stay exactly as they are.
- The lane drop and ramp merges are the hardest part of the traffic driver: a merge where two cars both yield forever, or neither does, is the likely failure.

## Plan
1. Ground on demand (all maps), with a check that every existing map draws the same as v1.18.
2. Highway geometry: the loop, lanes and paint, lane drop and add, median, ramps, gore barriers, the other carriageway.
3. Lane traffic: lane keeping, following gap, lane changes with blinkers, merges, trucks, near/far switching, ramp entries and exits.
4. Highway options, close pass bonus (all maps), Cruise, camera lead, menu, records.
5. Tests (traffic soak, merge, blinker, scripted weaver, performance), the full regression battery, publish.

## Open questions for Sam
1. **Shape:** one-direction loop (proposed) or an out-and-back (out on one carriageway, a loop ramp at each end, back on the other, so you drive both sides)? The out-and-back has two slow ramp loops per lap.
2. **Scoring:** keep Passing's net passes plus the close pass bonus (proposed), or a no-hesi style multiplier that builds while you keep weaving without contact and resets on a hit?
3. **Size:** about 5 km (75 s empty lap) proposed. Longer means more variety and more traffic to run.
4. **Queue:** the track editor is next (#6). Does the Highway go before it, after it, or in place of it?

## Decisions at sign-off (Sam: "go" on the proposed defaults)
- Shape: a one-way loop. Built at 5.13 km (75 s flat out with no traffic).
- Scoring: Passing's net passes plus the close pass bonus (no multiplier).
- Queue: built next, ahead of the track editor.

## Build notes (v1.19)
- **Layout** (s = metres from the start line): bottom straight east with Exit 1 Miramar (exit lane 110 to 380, overpass Goose Ave at 600, merge lane 800 to 1020), sweepers north and west, a gentle S on the top, then the Danger Zone: lane 3 tapers out 3250 to 3370 into a 380 m straight and the 190 m radius left (3601 to 3899), and comes back 3950 to 4030. Exit 2 Fightertown on the west side (exit lane 4040 to 4270, overpass Maverick Blvd at 4450, merge lane 4620 to 4840). The road narrows with the lanes: the right guardrail follows the lane edge, so the drop is a real pinch.
- **Traffic runs without physics everywhere** until something knocks it off its line, instead of the near/far split in the plan: lane-keeping is exact and cheap, and contact is still real (a hit car drives on the physics until it's back in a lane, or after 12 s comes back down an on-ramp). Traffic alone at Heavy costs about 0.3 ms of simulation per frame.
- **Merges** are zipper style: where a lane ends, only the car nearest the end is let in (letting every waiting car in at once stopped the next lane dead), a car already alongside it drives on rather than yielding, and a merging car matches the speed of the lane it's joining.
- **Signs:** "DANGER ZONE / NEXT RIGHT" became a gantry reading "DANGER ZONE / 1/2 MILE", because the Danger Zone is on the main road, not off an exit; Exit 2 is Fightertown. Viper Rd, Loggins Way and Footloose Ln went on exit and distance signs. All sign text is in one table (HWY_SIGNS).
- **Ground on demand** went in for every map. Close-up views match v1.18 in a headless pixel compare; the title screen now uses a whole-map overview (about 3.7 px/m on the Roval, 1.4 on the Highway).
- **Tests** (harness/tests/hwy_traffic.js, hwy_pass.js, ui_hwy.py, perf_hwy.py): 10 minutes of traffic alone on seven settings: 0 overlapping cars on every one; at Light and Medium no car ever stops; at Heavy the Danger Zone pinch jams and clears (longest stop 11 s). Calm and Normal signal every lane change for at least 0.8 s; Erratic leaves 17 to 23% unsignalled. Rush hour (Medium Normal, Heavy Erratic): 0 overlaps, slowdowns form and clear. A scripted weaver: score always equals the sum of its events; cars it rammed recovered every time. Render at Heavy: 0.9 ms a frame on average headless; traffic alone at Heavy costs about 0.3 ms of simulation per frame.
- **Last resort:** at Heavy Calm the pinch is slow to merge into; a car that waits over 45 s at the end of its lane while you're more than 200 m away is taken off and comes back down an on-ramp (14 in 10 minutes of the soak). Nearer you, it keeps waiting and takes any gap it fits after 20 s.
- **No lane changes from a crawl** (under 6 m/s) except to merge or exit: a car edging over in a jam had blocked two lanes for half a minute.

## Known limits
- Traffic doesn't react to you beyond braking for you; it won't swerve.
- Cars that take an exit vanish under the overpass at the end of the ramp, and come back from under another one.
- Faint lines at ground tile edges at some zooms (since v1.14.5).

## CHANGELOG
- v1.0 (2026-12-06): Draft from Sam's request, against the v1.18 build (Passing traffic, camera lead and zoom, ground canvas size read from the code).
- v1.1 (2026-12-06): Named Highway (key hwy) with Top Gun and Kenny Loggins references on the signs; new Signs section, including the Danger Zone stretch. Open questions 1 to 4 still open.
- v1.2 (2026-12-06): Signed off; decisions, build notes and known limits from v1.19.
