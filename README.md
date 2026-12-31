---
file: README.md
version: 1.0
author: Sam Cao
created: 2026-12-30
last_updated: 2026-12-30
description: What lives on the Bunker Boulevard branch and how builds are kept.
ai_update: Update last_updated and version. Append changelog at bottom.
---

# Bunker Boulevard

Side-scrolling lift-craft and convoy strategy for PC and phones, in a single HTML file: no build step, no server. An original game with its own art, streets and music.

Destroy the teal depot at the far end of the street before your own depot falls. Crews claim bunkers, bunkers earn income, income buys convoys.

## Controls

| Device | Fly | Gun | Bomb | Rocket | Winch | Buy | Pause |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mouse and keyboard | WASD or arrows | Left click (aimed), Space or J (auto-aim) | Right click or K | E or L | Q or I | 1 to 6 | P or Esc |
| Touch | Drag on the left half | Button | Button | Button | Button | Tap | Pause button |
| Gamepad | Left stick | A or RT | B | X | Y | LB and RB choose, LT buys | Start |

Z, X, C and V fit a bunker you own while you hover over it. F is full screen.

## Files

| File | What it is |
| --- | --- |
| `bunker_boulevard_vX.Y.html` | Each shipped build, kept side by side. The highest number is the live build. |
| `site/` | Files that sit next to `index.html` on the Pages site, plus the install test. |
| `harness/` | Playwright tests: `pc.py` (controls and layout at four window sizes) and `phone.py` (touch, resume, balance). |

The latest build is also on the GitHub Pages menu (`gh-pages` branch) and in a claude.ai artifact.

## CHANGELOG

- v1.0 (2026-12-30): Initial release.
