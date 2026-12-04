---
file: drift_gymkhana_cpu_update_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: PRD for Drift Gymkhana v1.12 to v1.14: big fields, driver personalities, your-race and your-lap drivers, difficulty relative to your pace, and drawing your own Roval layouts.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# CPU update (v1.12 to v1.14)

Sam approved building this on 2026-12-03 ("you have my approval for everything") before reading it. Every call below marked **Default** is Claude's, and any of them can be changed at a release boundary.

## Current workflow and where it breaks
- **Difficulty is absolute.** CPU pace is a fixed fraction of the evolved v1.9 driver (Easy 92%, Medium 96.5%, Hard 100%), whatever your own pace. Sam wins from last on Medium by 9+ s over 5 laps (Momentum, Roval) and still finishes well clear. Nothing in the game knows how fast you are.
- **Every CPU is the same driver.** The only differences are a ±3.5% pace spread and car paint, so the field runs as a train on one line.
- **The field tops out at 8 cars** (3/5/7 opponents, 7 names, 9 liveries).
- **Layouts are fixed.** The five Roval layouts are hard-coded route pieces. Your own route can't be made, and driving a layout only records a racing line on it ("Mine"). Headless check: driving the Figure-8 in qualifying does save Mine. Free laps never save one.

## Scope
### v1.12: field and drivers
- **Opponents 3 / 5 / 7 / 15 / 39** (Sam). Grid slots alternate sides 7 m apart. When the standing grid doesn't fit on the straight before the line, the race uses the rolling start (**Default**: rolling start automatically above 15 opponents, and the menu says so). Car numbers on every car; 39 names; liveries generated from a palette so no two cars match.
- **Personalities, Pac-Man-style.** Each CPU gets one, shown in the grid and results (**Default** set):
  - *Charger*: brakes later, tries passes with less room, takes more risk at the start.
  - *Defender*: when a faster car closes within 15 m behind, makes one move to cover the inside and then holds it (never two moves, never into an overlapping car).
  - *Steady*: smooth, consistent, leaves extra room, rarely passes on the outside.
  - *Drafter*: hunts the slipstream on straights and pulls out late to pass.
  The mix is shuffled per race (**Default**: about equal shares).
- **Your-race and your-lap drivers** (Sam's idea). Two cars can be driven by you, from recordings:
  - *You, last race*: follows your last finished race on this layout and physics model, lap by lap: your line and your speed at every point.
  - *You, last lap*: follows your most recent clean lap, every lap.
  They are real CPUs following your recording (**Default**, from "as closely as possible"): they can be bumped, draft and react, so they drift slightly from your exact run. True ghosts were the alternative; they'd be exact but drive through cars.
  - Menu: "Your drivers: Off / Last lap / Last race / Both" (**Default**: Both; a slot without a recording yet gets a normal CPU).
  - Recordings saved in localStorage per layout and model (every 2 m: lateral offset and speed).

### v1.13: difficulty relative to your pace
- **Re-evolve the CPU drivers** (Sam: "I still wish we did some evolutionary machine learning"). Rebuild the tuner as a headless runner over all four physics models and the six layouts. Fitness is clean lap time plus 8-car races with contact and drafting, with a contact cost (the v1.10 candidate). The goal is a faster ceiling than the v1.9 champion, so Hard can beat a fast player.
- **Difficulty from your best lap** (**Default**). Once you have a best lap on the layout and model (qualifying, race or free-laps on the layout), each level targets a CPU lap time relative to yours:
  - Easy: 105%
  - Medium: 101.5%
  - Hard: 99.5%
  - New **Alien** level: as fast as the evolved driver can go.

  Without a best lap, the levels stay absolute as today. The menu shows the target ("Medium: about 1:02.4, your best 1:01.5").
- Success check: in headless races against a scripted player at a given lap time, Medium finishes within ±3 s of that player over 5 laps on the Roval, for all four models.

### v1.14: draw your own Roval layout
- **Layout editor** (Roval only), from the Layout row: an overview of the Roval road network.
  - Drag along the roads to draw a route. The stroke snaps to roads and switches roads only where they meet (junctions, the Y's, the small-oval and figure-8 touch points).
  - The loop must close. The start/finish line goes on the longest straight (**Default**; you can drag it).
  - Name it, save it. It joins the Layout list, and you can rename or delete it.
- **Validation:**
  - Closed loop, at least 600 m.
  - A crossing of itself (figure-8 style) is allowed with a warning that CPU traffic collides there.
  - A start straight shorter than the grid forces a rolling start.
- **Everything already derived from routes works on a drawn layout:** closure cones on unused roads, the Auto racing line, Mine lines, cut pricing, the detour if the small oval meets the route, and the your-race and your-lap drivers.
- **Out:** new roads, moving roads, or other maps (that's the full track editor, queue item 5).

## Constraints
- Single HTML file, no libraries; localStorage only.
- 60 fps with 40 cars: the sim measured 1.07 ms per frame for 40 cars (0.25 ms for 8) in v1.11. Drawing is the risk, because each skid mark re-uploads the ground layer (known limit). CPU skids are already drawn only near the camera; if 40-car races stutter, the tiled ground layer moves into this update.
- Each release is built, tested headless, committed to `claude/drift-gymkhana`, copied to gh-pages, and published (Sam's approval covers publishing these three).

## Success criteria
- v1.12: 40-car races on every Roval layout and the Drift Track, under all four models, finish without stuck cars (respawns allowed) and without frame drops in the headless frame-time check. Personalities show measurably different behavior (passes made, time spent within 0.5 s of the car ahead, braking points). The your-lap driver's clean lap lands within 2% of the recorded lap.
- v1.13: the evolved Hard/Alien driver is faster than v1.11 Hard on every layout and model. Medium lands within ±3 s of a scripted player over 5 laps.
- v1.14: drawing the five built-in layouts by hand produces routes the race accepts. A drawn Figure-8 races with CPUs, cones and cut pricing working.

## Open questions (answers change a later release, not v1.12)
- Should the your-race and your-lap drivers count in the results like any other driver, or be marked as references? (**Default**: count, labelled.)
- Should the Alien level appear only once you've beaten Hard?

## CHANGELOG
- v1.0 (2026-12-03): Initial PRD from Sam's requests after v1.11 (faster CPUs and evolution, Pac-Man personalities, your-race and your-lap drivers, NASCAR-size fields, drawing a layout). Approved in advance by Sam.
