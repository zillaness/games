---
file: drift_gymkhana_audio_prd_v1.0.md
version: 1.0
author: Sam Cao
created: 2026-12-05
last_updated: 2026-12-05
description: PRD for sound in Drift Gymkhana (engine, tires, surfaces, impacts, jumps, start lights, crowd) from ElevenLabs text-to-sound-effects clips embedded in the single file. Tabled by Sam 2026-12-05; not scheduled.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Audio (tabled 2026-12-05)

Sam: "yes write this up but table it". Not scheduled; no build until Sam picks it up and signs off.

## Current workflow and where it breaks
The game is silent. Feedback that sound would carry (revs and shift points, the edge of grip, which surface you're on, a hit, the moment you leave the ground, the start lights) is visual only, or arrives as gamepad rumble. Openverse (CC audio search) was looked at first: it's reachable, but it only finds whatever recordings exist, its licenses vary (NC, ND and ShareAlike are out for a public GitHub Pages game), and a recorded engine can't follow the revs or give every CPU its own engine.

## Proposal
- **Source:** ElevenLabs text-to-sound-effects (the `sound-effects` skill in github.com/elevenlabs/skills, or the API / website). Every sound is generated from a written prompt, at a set length (0.5 to 30 s), with seamless looping where needed.
- **Engine:** three looped clips per engine character (low, mid, high revs), crossfaded and pitch-shifted by `playbackRate` from each car's revs and throttle. Two characters to start: the rotary/drift cars and the rally cars. CPUs use the same engine, quieter with distance; up to the nearest 4 to 6 audible.
- **One-shots and loops:** tire squeal (loop, level and pitch from slip angle), gravel spray on dirt (loop), grass rumble off track (loop), car-to-car hit and wall hit (two sizes each), jump landing thud, cone knock, start-light beeps and the go tone, a crowd swell at the finish. Openverse CC0 / CC BY clips only to fill a gap ElevenLabs can't, credited in the menu.
- **Delivery:** generated once, trimmed and compressed (Opus or MP3, mono, about 24 to 48 kbps), embedded as base64 in the HTML: about 200 to 500 KB in all. Web Audio graph built on the first key press or click (browsers block audio before a gesture). No network use at play time.
- **Controls:** Sound On/Off (menu and a hotkey), master volume, and per-group levels (engine, tires, effects).
- **Iteration:** Sam is the ear. First set shipped as a draft; prompts and levels are tuned from his notes. The prompt list is saved in the repo so any clip can be regenerated.

## API key handling
The ElevenLabs key must not be pasted into chat. Routes, best first: (1) the key set as `ELEVENLABS_API_KEY` on Sam's computer and generation run there through the desktop-app link; (2) Sam generates on the ElevenLabs website from the prompt list and attaches the files; (3) the elevenlabs `sound-effects` skill in Claude Code on Sam's machine.

## Success criteria
- Every listed sound plays at the right moment in a headless event log (triggers fire on the matching game events) and in Sam's browser.
- The engine follows throttle and revs with no clicks at loop points or crossfades.
- 60 fps with 8 cars and sound on; file growth under 600 KB.
- Sam signs off the sound by ear.

## Scope
- **In:** the sounds above, mixing, the menu controls, credits for any CC BY clips.
- **Out:** music, voice, 3D positional audio beyond distance attenuation and stereo pan, per-car engine models beyond the two characters.

## Constraints
- Single HTML file, no external assets or network at play time.
- Check the license terms of Sam's ElevenLabs plan before publishing generated audio (lower tiers may limit commercial use or need credit).
- Audio calls wrapped so the game runs silently where audio is blocked (artifact iframe, headless tests).

## Open questions (for when it's picked up)
- Which key route (above)?
- Sounds to add or cut; engine characters per car?
- Crowd at all, or only on the Roval?

## CHANGELOG
- v1.0 (2026-12-05): Written and tabled at Sam's request.
