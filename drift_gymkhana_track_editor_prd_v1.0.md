---
file: drift_gymkhana_track_editor_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: PRD for the in-game track editor (queue item 5), built on the v1.14 layout editor. Draft for Sam's sign-off; not built.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# In-game track editor (draft, not approved)

## Current workflow and where it breaks
- **New roads need code.** Every circuit is a `CIRCUIT_DEFS` entry: Catmull or Bezier control points in base units, hand-placed clip zones, tire walls, pads and gates. The Roval came from your standalone layout editor, then was pasted into the build by hand.
- **v1.14 lets you draw routes, not roads.** You can draw a race over the Roval's existing roads, but you can't add, move or remove a road, and the other maps can't be drawn on at all.
- **The derived parts are already automatic:** closure cones (v1.9), racing lines, cut pricing, sectors and the your-lap drivers all derive from a route over a road network. The hand-made parts are clip zones, walls, the start, lap gates, the canvas size and validation.

## Proposal
A **Track** editor (from the Map row: + New track, Edit) that makes a full circuit: roads plus everything the game needs to drive, score and race on it.
- **Roads:** click to place control points; each road is a Catmull spline, open or closed. Drag points to move them, delete them, insert them on a segment. Road width per road (default 22 m). Snap to a 5 m grid with Shift.
- **Junctions:** a road end dropped on another road joins it (as the Roval's Y's do); two roads crossing make a flat crossing. Junction aprons (paved gores) are generated.
- **Generated from the roads:** clip zones on corners (by curvature, the v1.4 rule), concrete walls or tire walls on the outside of fast corners (toggle per corner), the canvas bounds, the start (longest straight, draggable), lap gates.
- **Layouts:** the v1.14 route drawing works on any saved track, so races, cones, cut pricing and your drivers come for free.
- **Record a layout by driving:** drive a lap in Free laps, then "Make this a road" turns the driven path into a road (smoothed). Gives a quick way to sketch.
- **Save and share:** saved in localStorage; Export and Import as JSON (paste or file), so a track can be sent to someone.
- **Validation (as track checks):** roads that nearly touch without joining (under 2 m between edges) are flagged; crossings get the v1.14 warning that CPU traffic collides there; too-tight corners for the chosen physics (radius under 12 m) are flagged; a track needs at least one closed route of 600 m or more.

## Success criteria
- Rebuilding the Roval road network in the editor by hand gives roads within 1 m of the built-in ones, and every v1.14 drawn-layout test passes on the rebuilt network.
- A new 3-road track with a Y junction and one crossing, made in under 5 minutes, races 16 CPUs with no stuck cars.
- Export then Import gives an identical track (same samples, same layouts).

## Scope
- **In:** roads, junctions, generated zones/walls/start/gates, validation, save/export/import, drive-to-record, layouts on custom tracks.
- **Out:** terrain, elevation, jumps and dirt surfaces (Rallycross features) in v1 of the editor; sharing online; editing the built-in maps (you copy one instead).

## Constraints
- Single HTML file, no libraries; localStorage only (Export for anything bigger).
- Saved tracks must keep working when the road sampler changes: save control points, not samples, and re-sample on load (unlike v1.14 drawn layouts, which save sample indices and are pinned to the network by a signature).

## Plan
1. Track data model (roads as control points, junction list) and loader that builds a circuit from it; port the Roval to it and prove identical samples.
2. Road editing UI (place, move, insert, delete points; width; open or closed).
3. Junction detection, aprons, crossings.
4. Generated zones, walls, start and gates; validation panel.
5. Save, Export, Import; layouts on custom tracks.
6. Drive-to-record.

## Open questions
- Should custom tracks have their own difficulty tables, or use the "avg" factors until you set a lap? (**Default**: avg, as drawn layouts do.)
- Jumps and dirt in the editor: v2, or needed for v1? (**Default**: v2.)
- Max track size? The canvas grows with the roads; a limit (for example 1.5 km across) keeps the ground layer fast. (**Default**: 1.5 km.)

## CHANGELOG
- v1.0 (2026-12-03): Draft written in the burndown session from the backlog's "Later: in-game track editor" notes. Not approved.
