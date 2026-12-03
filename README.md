---
file: README.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: What lives on the Drift Gymkhana branch and how builds are kept.
ai_update: Update last_updated and version. Append changelog at bottom.
---

# Drift Gymkhana

Top-down arcade drift game in a single HTML file: no build step, no server. Download, double-click, play.

Maps: Gymkhana, Drift Track, Roval, Rallycross. Physics: Momentum, Hybrid, Tire, Rally AWD. Modes: 3 laps, Free laps, Race (CPU opponents on the Roval layouts and the Drift Track).

## Files

| File | What it is |
| --- | --- |
| `drift_gymkhana_vX.Y.html` | Each shipped build, kept side by side. The newest version number is the live build. |
| `drift_gymkhana_backlog_vX.Y.md` | Backlog and standing decisions. |
| `drift_gymkhana_*_prd_vX.Y.md` | PRDs, one per feature. |

Every build is also published to a claude.ai artifact. That artifact always shows the latest build, so this branch is where older versions live.

## CHANGELOG
- v1.0 (2026-12-03): Branch created with the v1.9 build, the v1.2 backlog and the v1.8 CPU racing PRD.
