---
file: drift_gymkhana_flags_pits_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: PRD for race flags (caution, blue, white) and a pit lane for penalties (backlog Future items). Draft for Sam's sign-off; not built.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Race flags and a penalty pit lane (draft, not approved)

## Current workflow and where it breaks
- **Flags:** a race has a start (lights or green flag) and a finish. Nothing in between: a car stopped across the track after a crash gets no warning to the field, lapped cars don't move over for the leaders, and there's no last-lap signal beyond the lap counter.
- **Penalties:** cuts cost time added at the end (v1.11), or a small-oval detour on three layouts. A time penalty you can't see on track is easy to forget, and it reshuffles the results after the flag. Your standing decision: no pit lane until there's an endurance mode with tire wear or fuel, but pit lanes for penalties may come eventually.
- **Longer races make both worse.** With 40 cars and 10 laps, crashes and lapped traffic are common.

## Proposal
**Flags** (Race menu: Flags On / Off, default On; Claude's default):
- **Yellow (caution), local:** a car stopped or spinning on the route lights a yellow zone from 150 m before it to 30 m after, shown on the HUD and the minimap. Passing under a yellow is a penalty (give the place back within 10 s, or +3 s). CPUs lift to 85% of plan speed and hold position in the zone.
- **Full-course caution (optional, off by default):** when a car is stuck for more than 5 s or 3 cars are stopped, the field slows to pace speed behind a leader car, then restarts with a rolling green (the rolling-start code from v1.10). Lapped cars wave around.
- **Blue:** a car about to be lapped (leader within 1 s behind) is shown blue; CPUs being lapped keep to their line and lift slightly at the next straight; you get a HUD cue. Ignoring three blues in a row is +3 s.
- **White:** the last-lap flag when the leader starts the final lap.
- **Checkered:** as today.

**Penalty pit lane** (Race menu: Cut penalty = Time / Detour / **Drive-through**):
- A drive-through lane alongside the front straight on the Roval (and on the Drift Track's start straight), with a speed limit (about 50 mph) and no stop.
- A cut worth more than a drive-through's time cost (about 6 to 8 s, measured per layout) gets a drive-through instead of time; smaller cuts stay time. You have 3 laps to serve it; missing it converts to time plus 5 s.
- CPUs serve drive-throughs on the next lap.

## Success criteria
- In 20 headless 16-car races with crashes, no car passes another under a local yellow without a penalty or a give-back.
- Blue flags: the leader loses under 0.5 s per lapped car on average (measured against a race with no lapped cars).
- Drive-through cost matches the time it takes, within 0.5 s, on every layout that has a lane.

## Scope
- **In:** yellow (local), optional full-course caution, blue, white flags; HUD and minimap flag display; drive-through lane on the Roval and Drift Track; CPU behaviour for all of it.
- **Out:** stop-go penalties, pit stops for tires or fuel (that's the endurance mode), red flags, safety car graphics beyond a pace leader.

## Constraints
- Single HTML file; 60 fps with 40 cars.
- The lane is a new road on the Roval network: drawn layouts saved in v1.14 are pinned to the current network (signature) and would stop loading. Either keep the lane outside the network signature or migrate saved layouts.

## Plan
1. Flag state machine and HUD/minimap display; white and checkered.
2. Local yellow: detection, CPU response, pass-under-yellow rule.
3. Blue flags.
4. Pit lane road, speed limit, entry and exit; cut-to-drive-through rule; CPU serving.
5. Optional full-course caution.

## Open questions
- Full-course caution: worth it at all, or local yellows only? (**Default**: local yellows on, full-course off.)
- Should a drive-through replace the small-oval detour on the Roval layouts, or sit beside it as a third option? (**Default**: third option.)
- Penalty for ignoring blues: +3 s, or just a warning? (**Default**: warning twice, then +3 s.)

## CHANGELOG
- v1.0 (2026-12-03): Draft written in the burndown session from the backlog Future items (flags for longer races, pit lanes for penalties). Not approved.
