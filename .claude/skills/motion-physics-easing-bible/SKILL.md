---
name: motion-physics-easing-bible
description: The motion rules for every animated video made in code (HTML/SVG/Canvas, Remotion, Three.js, Python) - easing curves chosen by feeling, no still frames, overlapping motions, staggered groups, velocity motion blur, a big living camera, a declared pacing profile and beat grid, and automatic motion QA. Use whenever you animate or render a video, reel, film, explainer or motion test, including every Learn with Haris video (together with haris-video-editing).
---

# Motion Physics & Easing Bible

Source: the user's document "MOTION_PHYSICS_EASING_BIBLE.md" (shared from their Google Drive, Dec 2026). The full text is in
[MOTION_PHYSICS_EASING_BIBLE.md](MOTION_PHYSICS_EASING_BIBLE.md) in this folder. **Read it whole before writing a keyframe**,
then follow its workflow (Section 12): analyse the input -> Pacing Profile -> motion score -> build -> automatic QA.

## The 12 axioms (summary; the file is the authority)
1. Every animated property moves on a deliberately chosen easing curve (linear only for ambient drifts, constant spins, tickers, time-remaps).
2. No frame is ever static: zero dead frames (< 0.3 px/frame of motion everywhere). Holds are living holds.
3. Consecutive motions overlap (additive layers), never A -> stop -> B.
4. Ease-in motions land, then react; they never hand off early.
5. Nothing moves in sync: groups ripple with offsets.
6. Motion blur is mandatory, from real velocity, zero at rest (sub-frame sampling preferred, 180 deg shutter).
7. Declare a pacing profile (mode, beat grid, duration palette, energy map) and keep it.
8. The camera never stops and moves big (drift always + beat moves >= 15% of frame, overlapping).
9. Momentum is conserved across beats, scenes and transitions.
10. One motion language per video.
11. Every number intentional and deterministic (seeded randomness, pure function of the frame).
12. Overshoot never touches opacity, blur, colour or values that must read exactly.

Mnemonic: out-curves hand off early, in-curves land then react; nothing starts in sync; nothing freezes; everything fast smears;
the beat grid is the law of time. Cheat sheet: Section 14. Anti-patterns: Section 13. QA suite: Section 12.2.

## With the house style
For Learn with Haris videos, haris-video-editing still sets content, fonts, colours, branding and audio; this skill sets how
everything moves. Where the two differ on motion, this skill wins, except the user's own explicit instructions (e.g. no
whooshes, no hourglass, no depiction of prophets or angels), which always win. Keep text and the notes panel readable:
big camera moves must not crop words the viewer has to read.
