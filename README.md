---
file: README.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: What lives on the Cluck Storm branch and how builds are kept.
ai_update: Update last_updated and version. Append changelog at bottom.
---

# Cluck Storm

Phone-first Chicken Invaders-style shooter in a single HTML file: no build step, no server. Download, double-click, play.

Fly a 4-sector galaxy map. Each planet throws 3 to 5 random waves of chickens at you, then a boss, then the Coop Shop. The thin red main gun widens into a full 360 spread and then scales damage forever. Drumsticks power the gun, roast chicken is an extra life, and timed dishes (fried chicken, katsu, cup of noodles, soup, popcorn) stack and combine into combo meals. Enemy fire is all eggs.

## Controls

| Device | Move | Fire | Bomb | Pause |
| --- | --- | --- | --- | --- |
| Mouse | Ship follows the cursor | Hold click | Right-click | Esc or P |
| Keyboard | Arrows / WASD | Space | X or B | Esc or P |
| Touch | Drag, or stick + fire (toggle on the title screen) | Touching / fire button | Bomb button | Pause button |

## Files

| File | What it is |
| --- | --- |
| `chicken_shooter_vX.Y.html` | Each shipped build, kept side by side. The highest v4 number is the live build. |

| Version | What it was |
| --- | --- |
| v1.0 | Arcade prototype: the scaling red spread gun, looping waves, Konami hallucination reskin. |
| v2.0 | First roguelike run: sectors, random-pattern bosses, galaxy map, dish-currency shop, secondary weapons, bombs. |
| v3.0 / v3.1 | Slay the Spire lane maps, cuisine shops, abilities, pepper-rated nodes. Shelved: too much pausing. |
| v4.0 | Back to v2 flow with v3 art and pickups, all-egg enemy fire, a ship that visibly upgrades. |
| v4.1 / v4.1.1 | PC mouse control (ship follows the cursor) and Esc to pause inside embedded viewers. |

The latest build is also on the GitHub Pages menu (`gh-pages` branch) and in a claude.ai artifact.

## CHANGELOG
- v1.0 (2026-12-03): Branch created with every build from v1.0 to v4.1.1.
