---
file: drift_gymkhana_cut_penalty_prd_v1.1.md
version: 1.1
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: PRD for v1.11 of Drift Gymkhana: the measured-gain cut penalty (option C) and the small-oval detour as a Race menu option.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Cut penalty v2 (v1.11)

## Current workflow and where it breaks
Today (v1.9 rule, unchanged in v1.10) a car more than 12 m off the route is "lost". When it comes back, skipping no more track than it drove off course plus 30 m is free. A bigger skip is a cut: 3 s + 2 x (skipped distance / 35 m/s) goes into `rt.pen` and is added to race time.

What's wrong with it:
- **35 m/s is flat.** At 150 mph top speed the straights run at 55 to 67 m/s, so a straight that gets cut is priced at about twice the time it really saves. A cut through a slow chicane is priced below what it saves.
- **2x doubles that error.** A half-lap Oval infield cut costs about 65 s, which is what you called too harsh.
- **Time spent off course isn't counted.** Crossing the grass takes time, and the rule ignores it.

## Decisions (Sam, 2026-12-03)
- Time rule: **C, measured gain.** Penalty = 3 s + 1.0 x (racing-line time over the skipped route minus the time you spent off course), with a floor of 3 s.
- Small-oval detour: **a Race menu option** (Penalty: Time / Detour). Time stays the default.
- Tiny gains are free: a cut that gains under 0.5 s of measured time costs nothing.
- Which cuts get a detour: a cut whose time penalty is under half the detour's value is time only. A bigger cut is one detour, and any time owed beyond the detour's value is added as time.
- Forgiven cuts, F1-style: you were **bumped** (car contact within 1.5 s before leaving the track) or the cut was **necessary** (a stopped, spinning or much slower car was blocking your line within 30 m when you left). A Race menu toggle sets what a forgiven cut costs: **Give back gain** (default; no base, no detour, the measured gain is added, so you end up level with a clean lap) or **Free** (nothing added).
- Window to serve a detour: the next two passes of the entry, then it converts to time; at the flag it converts regardless.

## Scope
In:
- **Measured gain.** At race start, build a cumulative time table along the route from the Auto racing line's speed plan, using the Hard CPU tune for the race's physics model. That is a clean fast lap with no traffic. Gain = table time from leave point to rejoin point minus the seconds spent lost. The free-skip rule (skip up to distance driven off + 30 m) stays as it is.
- **Detour option** on layouts where the small oval meets the route:
  - **Roval and Oval:** the small oval's bottom straight is the front straight. The detour is one lap of the small oval. You leave at its far turn, come back along its top straight, and drop onto the front straight behind where you left. This is a loop, like a rallycross joker.
  - **Figure-8:** the small oval's top corners touch both diagonals. You enter at a corner and loop back to that same corner.
  - **Short Oval, Drift Track and Infield:** the time rule applies even with Detour selected, and the menu says so.
- **Serving it.** A cut gives you a detour owed instead of seconds. The HUD shows "DETOUR OWED: take the small oval". The minimap highlights the oval, and the off-course arrow points at the entry while you're near it. Progress tracking accepts the loop: route progress freezes while you're on the oval, and coming back upstream doesn't count as going the wrong way.
- **Opening the entry.** The closure cones at the detour entries become a marked gate: two cones with a gap in the line. CPUs never enter, because CPUs don't cut (PRD v1.0 success criterion). Driving the loop without owing a detour is legal but pointless; it just costs you a lap of the small oval.
- **Unserved detours.** If the detour isn't served within two passes of the entry, or the race ends first, it turns into time: the measured-gain time plus the detour's value.
- **Forgiveness:** bumped or necessary cuts follow the Forgiven toggle; the HUD names the reason ("Bumped off: gain given back +4s"). CPUs keep their clean-line behaviour.
- **Results screen:** cut count, forgiven cuts, detours served, time added.

Out:
- Pit lane drive-throughs (parked; backlog Future).
- Detours for CPUs.
- Any change to qualifying: a cut still voids the lap.

## Success criteria
- Headless check on every Roval layout and the Drift Track, under all four physics models: a scripted half-lap cut and a chicane cut each cost 3 s more than driving that section clean on the racing line, within 1 s.
- Every free off-course excursion that's free in v1.10 stays free (same harness runs, zero new penalties).
- Detour mode: a scripted cut followed by the loop clears the owed detour with no wrong-way flag, no lap miscount and no extra penalty. A skipped detour converts to time at the end of the window.
- CPU races unchanged: 10-lap headless races show zero CPU detour entries and no new CPU cuts.
- No frame-time regression (time table built once per race).

## Plan
1. Time table and measured gain; replace the `CUT` constants and the penalty line in `routeTrack`.
2. Harness: scripted cut paths per layout to check the "+3 s" result and the free-excursion regression.
3. Detour: per-layout entry geometry, gate cones, owed state, progress freeze on the loop, HUD and minimap cues, conversion to time.
4. Race menu Penalty setting, results screen lines, changelog.
5. Build `drift_gymkhana_v1.11.html`, commit to `claude/drift-gymkhana`, copy to `gh-pages` (`drift-gymkhana/index.html`), publish the artifact after you approve.

## Things you should know before signing
- **Under C, a cut costs exactly 3 s net.** You gain the time, then pay it back plus 3 s. That's the fairest reading of "time gained" but the deterrent is small. If cutting still pays in practice (for example, getting past traffic), raise the 3 s base rather than the multiplier.
- **Infield doesn't reach the small oval.** The backlog lists Infield as a detour layout, but its route runs the infield and the west turn (x below 120 in editor units) and the small oval sits at x 169 to 270. Infield gets the time rule.
- **A detour is worth about 610 m of driving**, roughly 14 s on Momentum to 25 s on Hybrid at racing-line pace. That's why small cuts stay time only.

## CHANGELOG
- v1.0 (2026-12-03): Initial PRD from the v1.10 session: option C and the small-oval detour as a menu option.
- v1.1 (2026-12-03): Sam's answers: tiny gains under 0.5 s free, detour only for cuts above half its value, bumped/necessary forgiveness with a Give back gain / Free toggle, two-pass window. Open questions closed.
