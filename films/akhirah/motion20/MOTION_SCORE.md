# Akhirah 20 s motion test: pacing profile and motion score

Clip: film time 135.4 to 155.3 (line 21 "Then the Day of Judgement will come..." to line 24 "As the Holy Quran says:").
Rules: `.claude/skills/motion-physics-easing-bible` with the Learn with Haris house style (haris-video-editing) and the
user's standing rules (no whooshes, no hourglass, no depiction of prophets or angels, notes panel kept).

## Pacing profile (Axiom 7)
- Mode: **variable**. Medium tier for the calendar (reflective: "the appointed hour"), fast tier for the trumpet.
- Beat grid: the narrator's word onsets (timing.json). Every primary event lands on a word onset or 1-2 frames early.
- Duration palette: 0.12 s punch attack, 0.6-0.75 s moves, 0.9-1.2 s cinematic moves. Nothing else.
- Energy map: 2 (calendar) -> 3 (appointed hour) -> 4 (known only to Allah, impact) -> 3 (Israfil, blow) ->
  5 (first trumpet, shake) -> 3 (all die, pull back) -> 4 (landmarks vanish, mountains fly) -> 2 (headline settle).

## Motion language (Axiom 10)
- Camera moves: inOutCubic (inOutQuint for the first-trumpet push), zoom in log space, each move starts inside the
  previous one's settle (about 72%): additive layers, never restart from the current value (Axiom 3).
- Punches: outExpo attack 0.12 s then a smooth release, on zoom only (Axiom 12).
- Shake: seeded smooth noise x trauma squared, 8-15 Hz, decaying (first trumpet, "die").
- Drift under everything from the first frame to the last (Axiom 8).
- Transitions: paper wipe enters from the right moving left; the camera leans left into it on "Allah" and the Vox
  stage re-enters still travelling left after it (Axiom 9).
- Motion blur: sub-frame sampling, 8 samples per frame at 192 Hz, trailing 180 degree shutter (4 samples averaged),
  sharp at rest (Axiom 6). The page's own whip blur is switched off so blur is never doubled.

## Score (word -> camera)
| Word | Stage | Move |
|---|---|---|
| (start) | Vox | whip in from the waiting scene, drift starts |
| Then | Vox | push into the calendar, +10% zoom, tilt up |
| will come | Vox | creep +4% |
| appointed | Vox | travel to the circled day and its label, +11% |
| that hour | Vox | pull back and tilt down to the answer box, -14% |
| known only | Vox | impact punch +7% |
| Allah | Vox | lean left into the wipe, +6% |
| (142.0) | Paper | lightbox slides in from the right |
| blow | Paper | push toward the trumpet light, +10%, tilt up |
| two / times | Paper | two punches +5% |
| first | Paper | big push +12% (inOutQuint) and impact shake |
| all living | Paper | pull back 20% and look down at the land |
| die | Paper | second shake |
| landmarks | Paper | push toward the landmarks as they sink |
| Mountains / flying | Paper | lift and follow the flakes up |
| (154.0) | Vox | paper leaves to the left, stage arrives moving left, settles on the headline |

Elements inside the scenes keep their own word-timed motion; groups (landmarks, flakes, stars) are staggered (Axiom 5).
