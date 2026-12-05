# MOTION PHYSICS & EASING BIBLE
### The motion brain for Claude: instructions for building animated videos in code (Remotion / React / Canvas / WebGL / Three.js / Python)

> Read this whole file before you write a single keyframe. Every motion in the video must follow these rules.
> The goal is not "smooth enough". The goal is motion that looks like a top-tier motion designer made it: continuous, physical, intentional, rhythmic, with **zero dead frames**.

---

## HOW TO USE THIS FILE

**For the human:** give this file to Claude together with your material and your request. Material can be a voice-over, a music track, a video, a script, a brand guide, or nothing but an idea. Example request: *"Make a 30-second product video for this voice-over, follow MOTION\_PHYSICS\_EASING\_BIBLE.md."* You don't need to explain any motion rules. They are all in here.

**For Claude:** this file is your operating system for motion. It has four layers:

1. **THE AXIOMS (Section 0).** Non-negotiable. Treat them as laws of physics for this project. If a creative idea conflicts with an axiom, the axiom wins.
2. **THE DECISION SYSTEM (Sections 1–7).** How to choose the curve, duration, overlap, offset, bounce, combination and pacing for every motion based on its *shape*, its *purpose*, and the *feeling* it must deliver.
3. **THE CONTINUITY SYSTEM (Sections 8–10).** Always-moving frames, a living camera, and realistic motion blur.
4. **THE OPTIONAL TOOLKIT (Section 11).** Effects and seamless transitions you *choose from* to match the style. They are not mandatory, but they're what separates "good" from "unreal".

Then follow the **production workflow (Section 12)**. It goes from analyzing the input, to a pacing profile, to a motion score, to the build, to automatic QA. Check yourself against the **anti-patterns (Section 13)** and the **cheat sheet (Section 14)**, and finish by re-reading **the final message (Section 15)**.

Run the whole workflow on your own. Don't ask the user motion questions that this file already answers. Ask only about content or brand decisions that the input genuinely doesn't settle, and when you can't ask, choose the most reasonable option and state it.

---

## 0. THE AXIOMS (non-negotiable laws)

These are not suggestions. Every video, every scene, every frame must satisfy all of them. Section 12 contains automatic checks for each one. Run them before delivering.

### AXIOM 1: No motion without an easing curve
Every animated property (position, scale, rotation, opacity, blur, color, path, mask, camera) moves on a **deliberately chosen easing curve** from Sections 1–3, picked for the feeling it must deliver (Section 2). **Easing gives each motion its feeling, so choose it on purpose.** Every curve is a *velocity profile*: it says where the object is fast and where it is slow. Never use a curve at random, and never use an animation library's default curve without choosing it.

`linear` is allowed **only** as a deliberate choice for: scene-long ambient drifts, constant spins (loaders, planets, gears), scrolling marquees or tickers, and global time-remaps. Never use it on a primary move.

### AXIOM 2: No frame is ever static
In every frame, something visibly moves: a primary motion, a secondary motion, an ambient drift, or the camera. A "dead frame" (everything moving < 0.3 px/frame at 1080p) is a bug, and the allowed count is **zero**. Holds are *living holds* (Section 8).

### AXIOM 3: Consecutive motions overlap. Never A → stop → B
When one element does several motions, the next motion starts **before** the previous one ends: during the settle tail of decelerating curves, at the handoff points in Section 6.2. Implement it with **additive layers** (Section 6.3), never with segments that restart from the current value.

### AXIOM 4: Ease-IN motions land, then react
A motion that ends at full speed (inQuad, inCubic, inQuint, inCirc, and the fall of a bounce) must **finish** before the same element starts a new motion. Ease-in can *receive* an overlap but must never *give* one. Its last frame is an event: an impact, an exit, or a contact, and it gets a reaction (Section 6.4).

### AXIOM 5: Nothing moves in sync
When two or more elements do the same (or a similar) motion together, each starts slightly after the previous one, so the group moves as one wave (Section 6.5). Frame-identical starts are forbidden.

### AXIOM 6: Motion blur is mandatory
Fast motion smears like a real camera. Motion blur is computed from real velocity, follows the direction of motion, and is zero at rest (Section 10).

### AXIOM 7: The video has a declared pacing and keeps it
Before animating, you write a **Pacing Profile** (Section 7): a mode (fast, slow, or variable), a beat grid, a duration palette and an energy map. Every timing in the video derives from it. The rhythm is continuous: no random gaps, no random durations, no sudden changes of tempo unless the profile says so.

### AXIOM 8: The camera never stops, and it moves BIG
The camera is the biggest moving element and obeys every axiom: camera moves overlap each other just like element moves do (the next one starts during the settle of the previous one), they travel far enough to be *felt*, their speed and strength follow the pacing and energy map, and a slow drift runs underneath everything from the first frame to the last (Section 9).

### AXIOM 9: Momentum is conserved
Motion carries its direction and energy across beats, scenes and transitions. If something leaves to the left, the next thing arrives moving left. Reversals are deliberate events, not accidents (Section 8.2).

### AXIOM 10: One motion language per video
Pick a house style: one entrance family, one exit family, one move curve, one camera behavior, one bounce character, one shutter angle. The same action always gets the same treatment. Use exceptions only for emphasis, and write down why.

### AXIOM 11: Every number is intentional and deterministic
Durations come from the tier tables and the duration palette. Offsets come from the stagger rules. Randomness is **seeded** (never `Math.random()`). Every value is a pure function of the frame, so any frame renders identically, in any order.

### AXIOM 12: Overshoot never touches properties that can't overshoot
Spring, back, elastic and bounce values are clamped on opacity, blur, color, and any value that must read exactly (numbers, chart values). Overshoot belongs to position, scale and rotation (Section 3).

> Mnemonics:
> **Out-curves hand off early. In-curves land, then react.**
> **Nothing starts in sync. Nothing ever freezes. Everything fast smears.**
> **The beat grid is the law of time.**

---

## 1. THE MATH: exact easing functions

All functions take `t ∈ [0,1]` (normalized time) and return progress `p ∈ [0,1]`.
**Always clamp `t` before easing.** Use these exact formulas. Don't approximate them by eye.

```ts
// easing.ts — the only easing source of truth for the project
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

// ---- EASE OUT (fast start → soft landing). Velocity is maximal at t=0
export const outQuad = (t: number) => 1 - (1 - t) ** 2;
export const outCubic = (t: number) => 1 - (1 - t) ** 3;
export const outQuart = (t: number) => 1 - (1 - t) ** 4;
export const outQuint = (t: number) => 1 - (1 - t) ** 5;
export const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

// ---- EASE IN (slow start → hits the end at full speed). Velocity is maximal at t=1
export const inQuad = (t: number) => t * t;
export const inCubic = (t: number) => t ** 3;
export const inQuint = (t: number) => t ** 5;
export const inCirc = (t: number) => 1 - Math.sqrt(1 - t * t);

// ---- EASE IN-OUT (rest → fast middle → rest). Velocity is maximal at t=0.5
export const inOutQuad = (t: number) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
export const inOutCubic = (t: number) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const inOutQuint = (t: number) => t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
export const inOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2; // for ambient loops / drifts

// ---- EASE OUT-IN (fast → slow middle "hang" → fast). Built from halves
const outIn = (outF: (t:number)=>number, inF: (t:number)=>number) => (t: number) =>
 t < 0.5 ? outF(t * 2) / 2 : 0.5 + inF(t * 2 - 1) / 2;
export const outInQuad = outIn(outQuad, inQuad);
export const outInCubic = outIn(outCubic, inCubic);
export const outInQuint = outIn(outQuint, inQuint);
```

### 1.1 Cubic-bezier equivalents (for Remotion `Easing.bezier`, CSS, Framer Motion, GSAP CustomEase)

| Curve | cubic-bezier |
|---|---|
| outQuad | `0.5, 1, 0.89, 1` |
| outQuart | `0.25, 1, 0.5, 1` |
| outExpo | `0.16, 1, 0.3, 1` |
| inCubic | `0.32, 0, 0.67, 0` |
| inQuint | `0.64, 0, 0.78, 0` |
| inCirc | `0.55, 0, 1, 0.45` |
| inOutQuad | `0.45, 0, 0.55, 1` |
| inOutCubic | `0.65, 0, 0.35, 1` |
| inOutQuint | `0.83, 0, 0.17, 1` |
| outIn* | no single bezier. Use the piecewise functions above |

The bezier versions are close approximations. **Prefer the exact functions above.** This matters most for `outExpo` and `inCirc`, because their character lives at the extremes.

### 1.2 The physical fingerprint of each curve (measured numbers)

- **Peak velocity** is the fastest speed during the move, as a multiple of the average speed (distance ÷ duration).
- **p@50%** is how much of the distance is covered at half the time.
- **t95** is the fraction of the duration at which the move is 95% done. That's when the eye reads it as "finished".

| Curve | Peak velocity | Where peak happens | p@50% | t95 (visually done) |
|---|---|---|---|---|
| outQuad | 2.0× | start | 0.75 | 0.78 |
| outQuart | 4.0× | start | 0.94 | 0.53 |
| **outExpo** | **6.9×** | start | 0.97 | **0.43** |
| inCubic | 3.0× | end | 0.125 | 0.98 |
| inQuint | 5.0× | end | 0.03 | 0.99 |
| **inCirc** | **→ ∞** | end | 0.13 | 1.00 |
| inOutQuad | 2.0× | middle | 0.50 | 0.84 |
| inOutCubic | 3.0× | middle | 0.50 | 0.77 |
| inOutQuint | 5.0× | middle | 0.50 | 0.68 |

**What these numbers mean in practice:**
- `outExpo` is visually done at **43%** of its duration. The rest is a long, luxurious settle. That is why it reads as "premium", and it's also why the next motion can start very early.
- Every ease-in reaches 95% only in the last 1–2% of its time. **There is no window to hand off.** The motion *is* its ending.
- `inCirc` speed tends to infinity at the end. Over a 12-frame move, **the last frame alone covers 40% of the distance.** That is an impact. Use it only when you want a hit or slam.

---

## 2. CHOOSING THE CURVE BY FEELING (physics → emotion)

Think of every move as a physical object with mass and a force acting on it. Ask: *what force is acting, and when?*

| Curve | Physical story | Feeling | Use for |
|---|---|---|---|
| **outExpo** | A huge impulse at t=0 (a kick, a launch), then strong friction or air resistance stops it | Snappy, confident, expensive, "Apple" | **Entrances**, elements launched or pushed into place, text and UI reveals, punch-in zooms, cards snapping in, an element *pushed up*, logo hits |
| **outQuart** | A strong impulse with slightly less friction | Smooth and confident, softer than expo | Panel and card slides, secondary entrances, larger objects (more mass → softer impulse), a follow-up move after an expo |
| **outQuad** | A gentle push. It's the exact physics of an object **thrown upward** decelerating under gravity | Light, calm, natural | Subtle settles, opacity, small secondary moves, the *rising half* of a jump or bounce, slow-tier calm videos |
| **inCubic** | Starts from rest, a force accelerates it away | Departure, "leaving" | **Exits**: an element leaving the frame, sliding away, scaling down out |
| **inQuint** | Holds back, then gets violently pulled away | Dramatic, "sucked out", whoosh | Dramatic exits, things pulled into a portal or off-screen, whip-out transitions |
| **inCirc** | Free fall that ends in a hard impact. Velocity explodes at the end | Weight, impact, slam | **Falling** objects hitting a surface, stamps, a title slamming down, a hammer hit. Always pair it with an impact reaction (Section 6.4) |
| **inQuad** | Exact physics of **free fall** from rest (constant gravity) | Natural gravity | The falling half of a jump or bounce, natural drops |
| **inOutQuad** | Gentle push, gentle stop | Soft, relaxed | Slow repositioning, calm camera moves, ambient-ish moves |
| **inOutCubic** | Accelerate then brake. The default for A→B when both ends are at rest | Professional, balanced, **works almost anywhere** | Moving an element from one layout spot to another, camera pans and dollies, morphs, default transform moves |
| **inOutQuint** | Long slow start, a burst of speed, long slow stop | Cinematic, dramatic, intentional | Big scene transitions, hero camera moves, whip pans (fast tier), dramatic layout changes |
| **outIn (Quad/Cubic/Quint)** | Rushes in, *hangs* in the middle (slow-motion moment), rushes out | Speed ramp, "bullet-time" | An element passing *through* the frame with a showcase pause in the middle, speed-ramp transitions, flythroughs. Use it rarely, as a spice |

**Projectile rule (physically exact):** an object thrown up and coming down uses `outQuad` going up and `inQuad` coming down, with equal durations. For a bounce, each bounce is about 55–60% of the previous height and about 75% of the previous duration.

**Full bounce, spring and overshoot physics:** see Section 3.

**Mass rule:** heavier or larger objects get **softer curves and longer durations**. Small light objects (icons, dots, small text) can use outExpo fast-tier. Big objects (full-screen panels, the camera) use outQuart, inOutCubic or inOutQuint in medium or slow tiers.

These are defaults, not prisons. outExpo = entrance and inCubic = exit are the strongest defaults, but **the required feeling always wins.** Say in a code comment *why* you chose each curve.

---

## 3. OVERSHOOT, SPRING, ELASTIC & BOUNCE (the "alive" family)

These curves go **past** the target or **rebound** off a surface. They are the most attractive motions in the toolbox: they make things feel alive, elastic, satisfying, physical. They're also the easiest to overuse. Rule of thumb: **use bounce where the object has a reason to bounce**, meaning elasticity, momentum or a surface.

There are four different physical phenomena here. Don't confuse them:

| Family | Physics | Visual signature |
|---|---|---|
| **Back** (outBack / inBack / inOutBack) | Momentum carries it ONE time past the target, then it settles. Or, for inBack, it winds up backwards before launching | One overshoot, exact duration. Clean, designed "pop" |
| **Spring** (damped harmonic oscillator) | A mass on a spring, with friction | Natural decaying overshoot(s). The modern iOS feel |
| **Elastic** (a spring with very low damping) | A rubber band or jelly | Several visible oscillations. Cartoony, playful |
| **Bounce** (ground contact) | Gravity + a hard surface + energy loss on every impact | Parabolic arcs with **sharp contacts** at the surface, never passing through it |

The key distinction: a **spring/elastic** oscillates *around* the target, so it passes through it in both directions. A **bounce** never passes the surface. It hits it and rebounds, and the contacts are sharp corners (velocity reverses instantly), not smooth turns.

### 3.1 Exact functions

```ts
// ---- BACK: single overshoot. s controls the overshoot amount (see table)
export const outBack = (s = 1.70158) => (t: number) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
export const inBack = (s = 1.70158) => (t: number) => (s + 1) * t ** 3 - s * t ** 2; // anticipation wind-up
export const inOutBack = (s = 1.70158) => {
 const c2 = s * 1.525;
 return (t: number) => t < 0.5
 ? ((2 * t) ** 2 * ((c2 + 1) * 2 * t - c2)) / 2
 : ((2 * t - 2) ** 2 * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
};

// ---- SPRING: analytic damped oscillator, normalized so t=1 is the settle point (residual < 0.1%).
// zeta = damping ratio: 1 = no overshoot, lower = more bounce.
export const springEase = (zeta = 0.7) => {
 if (zeta >= 1) { // critically damped (no overshoot)
 const w = 9.23; // (1 + w) e^-w ≈ 0.001 at t = 1
 return (t: number) => (t >= 1 ? 1 : 1 - (1 + w * t) * Math.exp(-w * t));
 }
 const w0 = 6.91 / zeta; // ln(1000) / zeta → envelope 0.1% at t = 1
 const wd = w0 * Math.sqrt(1 - zeta * zeta);
 return (t: number) => {
 if (t >= 1) return 1;
 const env = Math.exp(-zeta * w0 * t);
 return 1 - env * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t));
 };
};
// Elastic = springEase with zeta 0.15–0.4. Prefer it over Penner's outElastic,
// which has a fixed 37% overshoot and a fixed frequency you can't tune.

// ---- BOUNCE: physically exact ground bounce. Gravity = parabolas; each impact keeps e of the velocity.
// Returns progress 0 → 1 where 1 = resting on the surface. e = coefficient of restitution.
export const makeBounce = (e = 0.5, bounces = 3) => {
 const segs = [1]; // the first fall takes 1 unit of time
 for (let n = 1; n <= bounces; n++) segs.push(2 * e ** n); // airtime of bounce n = 2·T0·e^n
 const total = segs.reduce((a, b) => a + b, 0);
 return (t: number) => {
 let time = Math.min(1, Math.max(0, t)) * total;
 if (time <= 1) return time * time; // free fall from rest = inQuad (exact gravity)
 time -= 1;
 for (let n = 1; n <= bounces; n++) {
 const d = segs[n];
 if (time <= d) {
 const peak = e ** (2 * n); // apex height = H · e^(2n)
 const u = (time / d) * 2 - 1; // -1 … 1 across the arc
 return 1 - peak * (1 - u * u); // parabola touching the surface at both ends
 }
 time -= d;
 }
 return 1;
 };
};
// Contact times (normalized) — use them to trigger squash, shake, sound and particles.
export const bounceContacts = (e = 0.5, bounces = 3) => {
 const segs = [1]; for (let n = 1; n <= bounces; n++) segs.push(2 * e ** n);
 const total = segs.reduce((a, b) => a + b, 0);
 let acc = 0; return segs.map(d => (acc += d) / total); // first value = first impact
};
```

Note: Penner's classic `easeOutBounce` is exactly `makeBounce(0.5, 3)`. Its contacts are at 36.4%, 72.7% and 90.9% of the duration, with rebounds of 25%, 6.25% and 1.6% of the height. It's fine for a standard drop. Tune `e` for other materials.

### 3.2 Measured numbers

**outBack: overshoot vs s** (inBack has the same numbers as its backward *wind-up*)

| s | Overshoot | Character |
|---|---|---|
| 0.8 | 2.3% | barely there, premium |
| 1.0 | 3.7% | subtle, confident |
| 1.2 | 5.3% | clean pop (great default for UI) |
| 1.70158 | 10.0% | classic "back" pop |
| 2.0 | 13.2% | bouncy |
| 2.5 | 18.9% | playful |
| 3.0 | 25.0% | cartoon |

The overshoot peak happens at about 55–70% of the duration.

**Spring: damping ratio (ζ) vs overshoot** (overshoot = `e^(−ζπ/√(1−ζ²))`)

| ζ | Overshoot | Visible oscillations | Feel | Apple "bounce" equivalent |
|---|---|---|---|---|
| 1.0 | 0% | 0 | smooth, no bounce, heavy-premium | 0 |
| 0.9 | 0.2% | 0 | firm | 0.1 |
| 0.85 | 0.6% | 0 | subtle life | 0.15 |
| 0.8 | 1.5% | ~1 tiny | premium spring | 0.2 |
| 0.7 | 4.6% | 1 | brisk, iOS-like | 0.3 |
| 0.6 | 9.5% | 1–2 | lively | 0.4 |
| 0.5 | 16.3% | 2 | playful (Remotion's default spring) | 0.5 |
| 0.4 | 25.4% | 2–3 | bouncy | 0.6 |
| 0.3 | 37.2% | 3–4 | elastic | 0.7 |
| 0.2 | 52.7% | 4+ | jelly / cartoon | 0.8 |

**Apple-style spring → physics** (SwiftUI's `duration` + `bounce` model; damping ratio = 1 − bounce):
`mass = 1`, `stiffness = (2π / duration)²`, `damping = 4π·(1 − bounce) / duration`.
Example: duration 0.5 s, bounce 0.3 → stiffness 157.9, damping 17.6. In Remotion: `spring({ frame, fps, config: { mass: 1, stiffness: 157.9, damping: 17.6 } })`. Remotion's damping ratio is `damping / (2·√(stiffness·mass))`.

**Ground bounce: coefficient of restitution (e) by material**
Each rebound reaches `e²` of the previous height and lasts `e` × the previous airtime.

| e | Rebound height | Material / feel | Visible bounces |
|---|---|---|---|
| 0.2–0.35 | 4–12% | heavy, dead: a book, a phone, a box, a heavy title "thud" | 1 tiny |
| 0.4–0.55 | 16–30% | standard object, UI icon, card (Penner = 0.5) | 2–3 |
| 0.6–0.75 | 36–56% | rubber, lively, playful | 3–4 |
| 0.8–0.9 | 64–81% | super ball, cartoon | 4–6 (rare) |

Stop bouncing when the next apex would be < 1–2 px. Don't render invisible bounces.

### 3.3 Physical realism rules for bounce (the details pros get right)

1. **Arcs are parabolas.** Going up is decelerating (`outQuad`) and coming down is accelerating (`inQuad`), with the up and down halves of equal duration. `makeBounce` already does this. Never use `inOutSine`-type smooth turns at the contact; **the contact is a sharp corner.**
2. **Energy loss is geometric.** Heights shrink by e² and airtimes by e. The bounces get faster *and* smaller together. If the heights shrink but the timing stays even, it looks fake.
3. **Gravity scales with perceived size.** Small objects fall fast and big objects seem to fall slowly. Screen gravity at 1080p: small icons and UI use g ≈ 6000–9000 px/s², medium objects 4000–6000, huge objects or full-screen elements 2500–4000. Fall time = `√(2·H / g)`.
4. **Squash on contact, stretch in flight** (squash & stretch). Keep the area constant: `scaleX = 1 / scaleY`.
 - Contact frame: `scaleY = 1 − k`, where k ∝ impact speed. Use k = 0.15–0.3 for cartoon or rubber, 0.05–0.12 for UI and premium.
 - Recover in 3–6 frames @30fps (6–12 @60) with `outQuad` or `springEase(0.5)`.
 - In flight, stretch along the velocity direction, up to `1 + k/2` at max speed (just before impact), back to 1.0 at the apex.
 - During squash, **pivot on the contact point** (transform-origin at the bottom), so the object doesn't float off the ground.
5. **There must be a visible surface**: a floor, a baseline, the top of another element, or the frame edge. Bounce in mid-air reads as a bug.
6. **Every contact is an ease-in landing (Axiom 4).** Trigger the reactions on the exact contact frame: squash, micro camera shake for heavy hits (only on the first contact), particles or dust, the impact sound, and neighbors reacting (Section 6.5.3 radial stagger, starting from the contact point).
7. **Horizontal motion continues through bounces.** It decays with friction (`outQuad` over the whole bounce duration), it does not stop at contacts. Rotation also decays (a rolling object slows down).
8. **Heavier = fewer, smaller, quicker bounces and stronger squash-and-shake.** Lighter = more bounces and less squash.

### 3.4 When to use which (by feeling and situation)

**BACK (outBack): a designed, exact pop**
- Use for: icons, buttons, badges, stickers, emoji, notification pills, checkmarks, toggles, small cards, chips, logo "stings", scale emphasis on a beat.
- Use it when you need a **beat-exact duration**. Back ends exactly on its last frame (unlike springs, whose settle is perceptual), so it's perfect for snapping to the beat grid.
- Amount: premium or corporate s = 0.8–1.2 (2–5%); standard 1.2–1.7 (5–10%); playful 2–3 (13–25%).
- **inBack** is *anticipation*: a small backwards wind-up before a launch or a purposeful exit. It shows intent. Use s = 1.0–1.7 (4–10% wind-up).

**SPRING (ζ 0.6–0.85): the natural, modern, "alive" feel**
- Use for: UI motion that should feel physical and responsive (sheets, cards, panels, toggles), morphs and shared-element transitions (ζ 0.8–0.9), scale emphasis, follow-through on secondary elements, camera settles (ζ 0.8–0.9, tiny), and anything reacting to a "hit".
- Springs look more organic than back because the decay is natural. They have no fixed end, though: plan with the settle time.

**ELASTIC (ζ 0.15–0.4): personality and play**
- Use for: playful, kids, cartoon, fun brands, "boing" reactions after an impact, the wobble of something that was hit, attention wiggles (on rotation), jelly or rubber objects, a mascot or character.
- Apply it mostly to **scale and rotation**. On position, keep the distance small (otherwise it's nauseating).
- **Never** use it for serious, corporate, luxury, medical, or financial content, or on long text.

**BOUNCE (ground): gravity, weight, tangibility**
- Use for: objects dropping onto a surface (letters landing on a baseline, icons falling into a grid, coins, items into a cart, a product dropping into frame), physical metaphors (stacking, piling), a heavy title slamming down (e = 0.2–0.3, one tiny bounce), a playful drop (e = 0.5–0.7).
- The fall is a real **ease-in** (gravity), so Axiom 4 applies on every contact.

**Where the alive family is FORBIDDEN or minimal:**
- ❌ Opacity, blur and color (clamp them; Axiom 12).
- ❌ Values the viewer must read exactly: number counters and chart bars showing real data. ≤ 2% overshoot on bars is OK only if the label shows the true value; never on counters.
- ❌ Exits. A leaving object should not spring back toward the viewer. Use inCubic/inQuint, optionally with inBack anticipation.
- ❌ Large full-screen panels with visible edges (an overshoot reveals the edge). Use ζ ≥ 0.85 or no overshoot.
- ❌ Camera position with visible oscillation (motion sickness). The only allowed camera springs are a ζ ≥ 0.8 settle (≤ 2% overshoot) and decaying impact shakes.
- ❌ Paragraphs and body text (wobbling text is hard to read). Headline words or letters are fine.
- ⚠️ Luxury, cinematic or serious tone: at most ζ 0.8–0.9, or s ≤ 1.0, or nothing.

### 3.5 Durations for the alive family (speed tiers)

| Curve | FAST | MEDIUM | SLOW |
|---|---|---|---|
| outBack | 0.35s (10f / 21f) | 0.5s (15f / 30f) | 0.8s (24f / 48f) |
| inBack (anticipation + launch) | 0.3s | 0.45s | 0.7s |
| Spring ζ 0.6–0.85 (to settle) | 0.4s | 0.7s | 1.1s |
| Elastic ζ 0.2–0.4 (to settle) | 0.6s | 0.9s | 1.4s |
| Ground bounce (total) | from physics: fall time `√(2H/g)` × (1 + 2Σeⁿ). Typically 0.5–1.4s | | |

Frames are given @30fps / @60fps.

### 3.6 Overlap and handoff rules for the alive family

These curves start fast and decelerate, so they belong to the **out-family**: they hand off early. But wait for the main overshoot to *read*, or it's wasted:

| Motion A | Start the next motion on the same element at |
|---|---|
| outBack | 70–85% of the duration (just after the overshoot peak, while it returns) |
| Spring ζ ≥ 0.7 | 45–60% of the settle time (after the first peak, when amplitude < ~3%) |
| Spring ζ 0.4–0.6 | 55–70% of the settle time (after the first return) |
| Elastic ζ < 0.4 | 60–75% (after the 2nd peak). Remaining wobble blends additively |
| Ground bounce | **Never during the first fall** (Axiom 4). Allowed from the 2nd contact onward, during the small bounces. Heavy objects (e < 0.35): after the single tiny bounce settles |
| inBack | Like any ease-in: no early handoff. It lands or exits |

Because all motions are **additive layers** (Section 6.3), a spring's remaining wobble simply continues underneath the next motion. That's realistic: momentum doesn't vanish when a new force starts.

---

## 4. PLACEMENT & COMBINATION LIBRARY (which curve goes where, and which curves go together)

Sections 1–3 give you the curves. This section is the **decision brain**: for any motion you need, it tells you which curve(s) to use, on which property, with what timing, and how to chain or combine them.

Default timings below are the **MEDIUM tier @30fps**. Scale them with Section 5 (fast ×0.6, slow ×1.6) and keep them on the beat grid (Section 7).

### 4.1 The grammar of combining curves

A real motion is almost never one property on one curve. It is **several properties, each on its own curve, slightly offset.** Seven rules:

1. **One lead property, several followers.** The *lead* property defines the motion (usually position, or scale for pops). It gets the sharpest, most characteristic curve and starts first. Followers (opacity, blur, rotation, shadow, children) use **softer or equal** curves and start with it or 1–4 frames later.
2. **The feeling is set by the lead curve.** An entrance whose position is outExpo *is* an outExpo entrance, even if its opacity is outQuad.
3. **Followers finish at different times.** Opacity finishes first (~35% of the lead duration), blur next (~55%), the lead next (100%), and rotation or follow-through last (110–125%). Staggered finishes are a big part of what makes motion feel organic instead of "one tween".
4. **Overshoot lives on ONE property.** If scale springs, position doesn't (or does so much less). Two properties overshooting together looks wobbly and cheap.
5. **Separate axes can use separate curves, and that creates arcs.** Natural motion travels on **arcs**, not straight lines. For any move larger than ~20% of the frame, curve the path:
 - Arc by easing: x uses `inOutCubic`, y uses `inOutQuad`. Or x uses `outQuart` while y uses `outQuad`.
 - Arc by offset: add a perpendicular bump `sin(π·t) × 5–15% of the distance` on top (additive).
 - Gravity arcs (throws): x `linear`→`outQuad` (air drag), y `outQuad` up then `inQuad` down.
6. **Sequences on one element follow the handoff table** (Sections 6.2 and 3.6). Sequences across elements follow the stagger rules (Section 6.5).
7. **Pair curves by energy.** In a sequence, go *out → inOut → in* (arrive, move, leave) or *in → impact → out* (fall, hit, rebound). Don't chain two ease-ins on one element without a landing between them.

### 4.2 Placement map: where every curve belongs

| Curve | Primary placements | Secondary placements | Never |
|---|---|---|---|
| **outExpo** | Entrances, snaps into place, text and UI reveals, punch-in zooms, "pushed or launched" moves, beat hits | Number counters (they settle smoothly on the final value), bars growing, mask reveals, the incoming half of a whip | Exits; slow-tier calm content where it feels too aggressive |
| **outQuart** | Panel and card slides, bigger or heavier entrances, follow-up moves after an expo, scale emphasis | Shadows, rotation settles, child follow-through | Exits |
| **outQuad** | Gentle settles, opacity in, blur out, small secondary moves, the rising arc of a throw or bounce | Ambient nudges, slow-tier entrances | Hero motion in fast videos (too soft) |
| **inCubic** | Exits, departures, slides off-screen | Opacity out (inQuad), the outgoing half of transitions | Entrances; anything that must settle |
| **inQuint** | Dramatic exits, "sucked away", the outgoing half of whips or zoom-throughs | Build-up before a hit (a camera accelerating into the cut) | Small UI details (too violent) |
| **inCirc** | Falls into impact, slams, stamps, hammer-hits | The final approach of a zoom-through into a surface | Anything without an impact reaction |
| **inQuad** | Free fall (exact gravity), the falling arc of a bounce | Opacity out, soft exits | — |
| **inOutQuad** | Calm repositioning, soft camera moves | Ambient sways, slow-tier moves | Fast hero moves (too mushy) |
| **inOutCubic** | **Default A→B move**, layout changes, camera pans and dollies, morphs, path draws | Swaps, carousels, scrolling content | Entrances from off-screen (use out-family) |
| **inOutQuint** | Big scene transitions, hero camera moves, whip pans (fast), dramatic layout changes, pushes | Shared-element morphs | Small elements (too slow at the ends) |
| **inOutSine** | Ambient loops, floats, breathing, scene-long drifts | Pendulums, sways | Primary moves (no character) |
| **outIn\*** | Pass-through showcases (fly-through with a slow-mo hang), speed ramps | — | More than once or twice per video |
| **outBack** | Pops: icons, badges, buttons, stickers, emoji, checkmarks | Scale accents on beats | Exits, opacity, large panels, data values |
| **inBack** | Anticipation before launches or purposeful exits | Playful pull-back before a reveal | Serious or corporate content |
| **Spring ζ 0.6–0.85** | Physical UI: sheets, cards, toggles, morphs, emphasis | Follow-through on children, camera settle (ζ ≥ 0.8) | Opacity, numbers, camera with visible wobble |
| **Elastic ζ 0.15–0.4** | Playful reactions, wobbles after a hit, attention wiggles, mascots | Logo stings for fun brands | Serious tone, text blocks, camera |
| **Ground bounce** | Drops onto a surface, landing letters or icons, items into a container | Heavy "thud" titles (e 0.2–0.3) | Mid-air (no surface), exits |
| **linear** | Scene-long drifts, constant spins, tickers, time-remap | — | Any primary move |

### 4.3 Recipe library (combinations ready to use)

Notation: `prop: from→to curve duration [start offset]`. Durations are at the medium tier @30fps; f = frames.

#### A. ENTRANCES

| # | Recipe | Lead | Followers | Use when |
|---|---|---|---|---|
| A1 | **Premium rise** | y: +60→0 outExpo 18f | opacity 0→1 outQuad 6f; scale 0.94→1 outQuart 15f; blur 12→0 outQuad 9f | Default for text, cards, UI. Apple-style |
| A2 | **Punch from depth** | scale: 1.25→1 outExpo 18f | opacity outQuad 5f; blur 24→0 outQuad 10f | Hero words, big statements, a "BAM" on the beat |
| A3 | **Slide-in panel** | x: 100%→0 outQuart 21f | children stagger in at +40% (A1, gap 3f); shadow opacity outQuad 15f | Heavy panels, sidebars, big cards |
| A4 | **Mask reveal (text)** | y inside a clip mask: 110%→0 outExpo 18f | per-line stagger 4f; optional rotation 4°→0 outQuart 20f | Headlines, titles, lists. The cleanest pro text reveal |
| A5 | **Pop** | scale: 0→1 outBack(s 1.5) 14f, or spring ζ 0.55 | opacity 0→1 linear 3f; rotation −10°→0 spring ζ 0.6 | Icons, badges, emoji, notifications |
| A6 | **Drop & bounce** | y: −H→0 makeBounce(e 0.5) ~24f | squash at contacts (k 0.12, recover 4f); neighbors react radially | Playful drops, landing items |
| A7 | **Heavy slam** | y: −H→0 inCirc 10f → impact | squash k 0.15 outQuart 5f; camera shake 3f, 8px; dust and particles outExpo; neighbors react | Big titles, impact statements |
| A8 | **Draw-on** | path length 0→1 inOutCubic 24f (or outQuart) | stroke-end dot leads; fill opacity outQuad after 70% | Lines, icons, signatures, charts |
| A9 | **Grow bars** | height 0→v outExpo 18f | stagger 3f by order; value label counts up outExpo 18f, and fades in at 60% | Data viz |
| A10 | **Unfold / split** | scaleX 0→1 outExpo 15f (origin at the center or one edge) | content inside fades and rises at +5f (A1) | Dividers, highlights, underlines, cards opening |
| A11 | **Assemble** | each piece from a scattered position → its slot, outExpo 18f | radial stagger from the center; rotation ±20°→0 outQuart | Logos, puzzles, "coming together" |
| A12 | **Typewriter, pro version** | chars: opacity + y 8→0 outQuad 5f each | stagger 1f per char; cursor blinks (step) | Code, terminals, chat bubbles |

#### B. EMPHASIS (the element is already on screen)

| # | Recipe | Motion | Use when |
|---|---|---|---|
| B1 | **Beat pulse** | scale 1→1.08 outExpo 4f, then 1.08→1 inOutCubic 12f (additive layer) | Keyword spoken, beat accent |
| B2 | **Spring pop** | scale +0.1 impulse with spring ζ 0.5, ~20f total | Playful emphasis, a "tap" |
| B3 | **Shake (no / error)** | x: damped sine, 3–4 cycles, amplitude 12px, decay e^(−5t), 10–12f | Wrong answer, a negation |
| B4 | **Wiggle (attention)** | rotation: ±6° damped, ζ 0.3, 18f | "Look here" |
| B5 | **Nod (yes)** | y: +6px outQuad 4f, then spring back ζ 0.6 | Confirmation |
| B6 | **Highlight sweep** | a highlight box scaleX 0→1 outExpo 12f behind the text | Key phrase |
| B7 | **Glow / flash** | brightness or glow 0→1 outExpo 3f, then 1→0 inOutQuad 15f | Beat hits, "power" moments |
| B8 | **Lift** | y −8px plus shadow grow (blur ↑, opacity ↓) outQuart 9f | Focus or selection |

#### C. MOVES (A → B while on screen)

| # | Recipe | Motion | Use when |
|---|---|---|---|
| C1 | **Standard move** | x/y inOutCubic 21f, with an arc for long moves (y inOutQuad or a sin bump) | Layout changes |
| C2 | **Dramatic move** | inOutQuint 27f + motion blur | Big jumps, hero transitions |
| C3 | **Move with follow-through** | parent inOutCubic 21f; children the same curve, +2–4f delay; rotation lean ±3° in the motion direction (inOutQuad), settling at the end with spring ζ 0.7 | Cards carrying content, objects with parts |
| C4 | **Swap** | A and B cross with inOutCubic 18f, offset 2f; the front one scales 1.05 (sin bump) for depth | Reordering lists, comparisons |
| C5 | **Shared-element morph** | position and size inOutQuint 24f (or spring ζ 0.85); corner radius and color inOutCubic | Card → full screen, thumbnail → detail |
| C6 | **Orbit / follow path** | path progress inOutCubic; rotation aligned to the tangent | Flows, journeys, diagrams |

#### D. EXITS

| # | Recipe | Motion | Use when |
|---|---|---|---|
| D1 | **Clean exit** | y: 0→−40 inCubic 12f; opacity inQuad over the last 6f | Default exit |
| D2 | **Anticipated exit** | x: inBack(s 1.4) 14f off-screen | Playful or energetic exits, "launch away" |
| D3 | **Suck-out** | scale 1→0 inQuint 12f; rotation +30° inQuint | Disappearing into a point or icon |
| D4 | **Fall-off** | y inQuad (gravity) 15f; rotation ±15° linear | Something drops out of the frame |
| D5 | **Slide-out (conveyor)** | x 0→−110% inCubic 12f, same direction as the next entrance | List and carousel progressions |
| D6 | **Fade-down** | y +16 inCubic 9f; opacity inQuad; blur 0→8 inQuad | Soft, calm exits (slow tier) |

#### E. PHYSICAL & CHARACTER

| # | Recipe | Motion |
|---|---|---|
| E1 | **Throw & land** | anticipation inOutQuad (−8% back, 6f) → launch: x outQuad, y outQuad up and inQuad down → contact: squash and bounce (e 0.4) |
| E2 | **Toss a card** | position outQuart 18f; rotation spring ζ 0.6 from ±25° to the final tilt ±4°; shadow follows |
| E3 | **Push** | element A hits element B: A decelerates (outQuart); on contact, B starts outExpo (it gets the impulse), radial stagger to its neighbors |
| E4 | **Pendulum / sway** | rotation inOutSine loop, period 2–4s, amplitude 2–8°, decaying if it was triggered |
| E5 | **Rolling** | x outQuad (friction); rotation = distance / radius (in radians), so it rolls exactly with no sliding |
| E6 | **Hanging spring** | y spring ζ 0.3–0.5 after a drop, with a slight scaleY stretch at its lowest point |

#### F. CAMERA

| # | Recipe | Motion |
|---|---|---|
| F1 | **Living base** | scale 1.00→1.06 linear over the scene + x drift 2–4% linear + roll ±0.8° inOutSine |
| F2 | **Punch-in on a beat** | scale +20% outExpo 18f, settling with spring ζ 0.85 |
| F3 | **Travel** | x/y 30–60% of the frame inOutCubic 30–45f + motion blur; the next camera move starts at 70% |
| F4 | **Whip** | inQuint 8f out → (cut at peak velocity) → outExpo 12f in; shutter 360°; same direction |
| F5 | **Orbit / 3D tilt** | rotateY 0→15° inOutCubic 45f, perspective 1200px; parallax layers |
| F6 | **Impact shake** | x/y noise 8–12px, decaying e^(−6t) over 4–6f; plus rotation ±0.5° |
| F7 | **Follow** | target tracking with a spring (ζ 1, 4–8f lag) |

#### G. TRANSITIONS (scene → scene)
See Section 11.2 for the full catalogue. The core pairing:

- **The outgoing side uses ease-in (inCubic/inQuint) and the incoming side uses ease-out (outExpo/outQuart).** The cut or overlap point is at the outgoing side's **peak velocity**, where motion blur hides everything.
- The incoming element starts at **60–80% of the outgoing exit** (they're different elements, so Axiom 4 allows it).
- **Same direction** across the cut (Axiom 9).

### 4.4 Chained combinations on one element (curve sequences)

| Chain | Curves & handoff | Story |
|---|---|---|
| **Arrive → reposition** | outExpo → (50%) → inOutCubic | Enters, then makes room for something else |
| **Arrive → live → leave** | outExpo → living hold (drift) → inCubic | The standard lifecycle of any element |
| **Arrive → emphasize → leave** | outExpo → (50%) → B1 pulse on the keyword → (out) → inCubic | Element tied to a VO word |
| **Wind-up → launch → land** | inOutQuad (back 8%) → (100%) → outExpo / gravity arc → contact → squash and spring | Throws, jumps, launches |
| **Fall → impact → rebound → settle** | inQuad or inCirc → (impact frame) → outQuad up → inQuad down → spring ζ 0.6 squash recovery | Drops, slams |
| **Pop → settle → float** | outBack / spring → (75%) → inOutSine float loop | Icons and stickers that stay on screen |
| **Grow → morph → expand** | outExpo scale → (55%) → inOutQuint shared-element morph → (68%) → camera punch-in | A thumbnail becomes the next scene |
| **Pass-through** | outIn (enters fast, hangs, leaves fast) | Showcase fly-by |
| **Exit → (new element) enter** | inCubic on A; at 60–80% of A, outExpo on B | Element handoff in transitions |

### 4.5 Handoff compatibility matrix (same element, A → B)

| A ↓ / B → | out-family | inOut-family | in-family | spring / back |
|---|---|---|---|---|
| **out-family** | ✅ early (Section 6.2 table) | ✅ early | ✅ early (in starts at velocity 0) | ✅ early |
| **inOut-family** | ✅ at 65–85% | ✅ at 65–85% | ✅ at 70–85% | ✅ at 65–85% |
| **in-family** | ⛔ only after the end (impact or reaction) | ⛔ after the end | ⛔ after the end (and only after a landing) | ✅ *as the impact reaction*, starting exactly on the last frame |
| **spring / back** | ✅ after the main peak (Section 3.6) | ✅ after the main peak | ✅ after the main peak | ✅ after the main peak |

---

## 5. THE THREE SPEED TIERS (match the video's rhythm)

Every curve has 3 versions: **Fast / Medium / Slow.** Pick **one dominant tier for the whole video** to match its rhythm. You may borrow from the next tier for contrast (a slow camera under fast elements is excellent).

**Tie the tier to the music or voice-over:** one beat = `60 / BPM` seconds.
- Fast tier ≈ ½ beat. For energetic or hype content (120+ BPM, fast VO).
- Medium tier ≈ 1 beat. Standard, explainer, UI showcase.
- Slow tier ≈ 2 beats. Cinematic, luxury, emotional.

### Durations (seconds, then frames @30fps / @60fps)

| Curve | FAST | MEDIUM | SLOW |
|---|---|---|---|
| outExpo | 0.35s (10f / 21f) | 0.6s (18f / 36f) | 1.0s (30f / 60f) |
| outQuart | 0.3s (9f / 18f) | 0.5s (15f / 30f) | 0.8s (24f / 48f) |
| outQuad | 0.25s (8f / 15f) | 0.4s (12f / 24f) | 0.7s (21f / 42f) |
| inCubic | 0.25s (8f / 15f) | 0.4s (12f / 24f) | 0.6s (18f / 36f) |
| inQuint | 0.3s (9f / 18f) | 0.5s (15f / 30f) | 0.8s (24f / 48f) |
| inCirc | 0.25s (8f / 15f) | 0.4s (12f / 24f) | 0.6s (18f / 36f) |
| inOutQuad | 0.35s (10f / 21f) | 0.6s (18f / 36f) | 1.0s (30f / 60f) |
| inOutCubic | 0.4s (12f / 24f) | 0.7s (21f / 42f) | 1.2s (36f / 72f) |
| inOutQuint | 0.5s (15f / 30f) | 0.9s (27f / 54f) | 1.5s (45f / 90f) |
| Camera move (inOutCubic/Quint) | 0.8s | 1.5s | 2.5–4s |

Notes:
- **outExpo needs more duration than you think.** Its visible motion ends at 43%, so a 0.6s expo looks like a ~0.26s snap with a 0.34s silky settle. Too short and the settle disappears, which kills the premium feel.
- **Ease-in curves must stay short.** A slow ease-in looks laggy and hesitant, because the viewer waits for the object to "decide" to move. Exits are always quicker than entrances: aim for exit ≈ 60–70% of the matching entrance duration.
- **Scale durations with distance.** As a rule, duration ∝ distance^0.5. If a move travels 4× farther, give it about 2× the time, not 4×.
- Render at **60fps** whenever possible. Fast expo and circ moves look much smoother at 60.

---

## 6. THE OVERLAP PRINCIPLE (motion that flows like real life)

### 6.1 Why it works

In real life, a body never fully stops before the next action begins. A hand starts turning before the arm finishes reaching. Momentum carries from one action into the next. In animation, if motion A fully stops and then motion B starts, the viewer sees **two separate robotic commands**. If B starts while A is still settling, the viewer sees **one continuous gesture**.

This is how pros do it in DaVinci Resolve Fusion: they stack transform nodes. In the reference project, for example:
- `Transform6 Center (Displacement)` animates from frame **36 → 47** (ease-out).
- `Transform7 Size` starts at about frame **42**, while Transform6 is only ~55% through its time (and already ~90%+ through its distance), and runs to frame **51**.
- In another shot, `Transform3 Size` runs **15 → 28** and `Transform4 Center` starts at frame **19**, very early, overlapping most of the first move.

The second motion always starts during the **settle tail** of the first. The two transforms are **stacked (additive)**, so their effects sum and nothing ever jumps.

### 6.2 Handoff timing table (same element, consecutive motions)

Start motion B when motion A has reached this fraction of **its own duration**:

| Motion A's curve | Start B at (% of A's duration) | Default | A's progress at default |
|---|---|---|---|
| outExpo | 40–65% | **50%** | 97% |
| outQuart | 50–70% | **60%** | 97% |
| outQuad | 60–80% | **70%** | 91% |
| inOutQuint | 60–75% | **68%** | 95% |
| inOutCubic | 65–80% | **72%** | 91% |
| inOutQuad | 70–85% | **75%** | 94% |
| **inCubic / inQuint / inCirc / inQuad** | **100% (no overlap)** | **100%** | — |

The general law behind the table: **hand off when A has covered about 90–97% of its distance and its velocity has fallen to ≤ ~30% of its peak.** At that point A's remaining motion is a gentle tail that B can blend on top of.

Use the earlier end of each range for fast, energetic videos and the later end for calm or slow videos. Never wait until 100% for decelerating curves.

### 6.3 How to implement overlap in code: ADDITIVE LAYERS (mandatory)

**Never** animate one property with `if (frame < x) {…} else {…}` segments that restart from the current value. That causes jumps when they overlap.

Instead, mirror Fusion's stacked transforms: **each motion is a delta, and all deltas are summed.**

```ts
type Tween = {
 start: number; // start frame
 dur: number; // duration in frames
 delta: number; // how much this motion ADDS (px, scale units, degrees…)
 ease: (t: number) => number;
};

// Value at a frame = base + sum of every tween's eased delta.
export const additive = (frame: number, base: number, tweens: Tween[]) =>
 tweens.reduce((v, tw) => v + tw.delta * tw.ease(clamp01((frame - tw.start) / tw.dur)), base);

// Helper: schedule B relative to A using the handoff ratio
export const after = (a: Tween, ratio: number) => Math.round(a.start + a.dur * ratio);
```

Example: an element enters, then grows, then moves aside. Each step overlaps the previous one.

```ts
const enterY: Tween = { start: 0, dur: 18, delta: -400, ease: outExpo }; // rises into place
const grow: Tween = { start: after(enterY, 0.5), dur: 15, delta: 0.25, ease: outQuart }; // starts at f9
const slideX: Tween = { start: after(grow, 0.6), dur: 21, delta: -300, ease: inOutCubic }; // starts at f18

const y = additive(frame, 400, [enterY]);
const scale = additive(frame, 1, [grow]);
const x = additive(frame, 0, [slideX]);
```

Why additive is mandatory: every eased delta is continuous, so their sum is continuous. **Position can never jump**, no matter how much the motions overlap. It also lets you put two motions on *the same property* (for example a big `outExpo` move plus a small `inOutQuad` correction) and they blend naturally.

Remotion version (with `interpolate`):

```ts
import { interpolate, Easing } from "remotion";
const seg = (f: number, s: number, d: number, ease: (t:number)=>number) =>
 interpolate(f, [s, s + d], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
// Exact functions from easing.ts can be passed directly as `easing`.
const y = 400 + (-400) * seg(frame, 0, 18, outExpo);
```

### 6.4 THE EASE-IN EXCEPTION (critical, read carefully)

**Rule:** if motion A uses an **ease-in** curve (inQuad, inCubic, inQuint, inCirc), then the next motion B **on the same element** must **not** start before A ends. B starts **exactly at A's last frame**, or after a deliberate hold.

**Why (physics):**
- An ease-out motion is *losing* energy. By 60–70% of its time its velocity is close to zero, so starting a new motion feels like a natural continuation.
- An ease-in motion is *gaining* energy all the way. Its **maximum velocity is at the very last frame** (3× average for cubic, 5× for quint, near-infinite for circ). The end is the climax: the landing, the impact, the exit. If B starts before that climax, you change the object's course while it's at full speed. The eye reads that as a glitch or a "steering" error, and it also *steals the impact*: the viewer never feels the hit.
- In numbers: at 70% of its duration, inCubic has covered only **34%** of its distance and inQuint only **17%**. Handing off at 70% would mean cutting the motion while two thirds of it is still to come.

**What to do at the end of an ease-in instead:**

1. **Impact reaction on the exact last frame** (for inCirc, inQuad and inCubic landings). The *reaction* starts on the impact frame:
 - Squash: `scaleY` 1 → 0.85–0.9 and `scaleX` 1 → 1.08–1.12 at impact, recovering with `outQuart` over 6–10 frames (@30fps).
 - Or a bounce: an `outQuad` rebound of 8–15% of the fall distance, then an `inQuad` fall back (shorter each time).
 - Optional camera shake on impact: 2–4 frames, amplitude 4–12px, decaying.
 - Optional secondary motion: dust, ripples or other elements nudged by the impact, starting at the impact frame with outExpo.
2. **Clean exit (inCubic or inQuint off-screen).** The element is gone. Its own chain ends there.
3. **A deliberate hold** of 2–6 frames before the next action, when you want a beat of tension. (The rest of the frame must keep moving; see Section 8.)

**What IS allowed with ease-in:**
- **Ease-in can RECEIVE an overlap.** An ease-in motion starts at velocity zero, so it can start during the settle tail of a previous ease-out motion. For example: an element enters with outExpo, then starts its exit with inCubic at 60% of the entrance. That works perfectly in additive layers.
- **A different element may overlap an ease-in exit.** The rule protects the *same* element's chain. In a transition, the outgoing element exits with inCubic or inQuint, and the incoming element can start its outExpo entrance at **60–80% of the exit's duration**. The handoff of attention then becomes seamless.

> Mnemonic: **Out-curves hand off early. In-curves land, then react.**

### 6.5 OFFSET / STAGGER: several elements doing the same motion together

**Rule: when 2 or more elements do the same (or a similar) motion "together", they NEVER start on the same frame.** Each one starts slightly after the previous one. Frame-identical starts look mechanical and computer-generated. Real things never move in perfect sync: a flock of birds, falling dominoes, a crowd standing up all ripple.

The offset turns N separate motions into **one wave**. The eye reads a single fluid gesture that travels across the group. It is the overlap principle (Section 6) applied *across elements* instead of across motions.

#### 6.5.1 How big the offset is

The base rule: **offset = 8–30% of a single item's motion duration.**
- **8–15%** → *tight cascade*. It reads as one connected wave. This is the default.
- **15–30%** → *distinct sequence*. Each item is perceived separately, for emphasis or counting.
- **> 40%** → no longer a stagger; it's just a sequence of separate animations. Avoid unless intended.
- **0%** → forbidden for groups (except elements that are physically one object, like an icon and its own shadow).

Concrete gaps by element type:

| Elements | Gap @30fps | Gap @60fps | ms |
|---|---|---|---|
| Characters (letter-by-letter) | 1 f | 1–2 f | 25–40 ms |
| Words | 2–3 f | 3–5 f | 60–100 ms |
| Lines of text | 3–5 f | 6–10 f | 100–170 ms |
| Icons / small UI items / list rows | 2–4 f | 4–8 f | 70–130 ms |
| Cards / tiles | 3–5 f | 6–10 f | 100–170 ms |
| Big panels / full-width sections | 5–8 f | 10–16 f | 170–270 ms |

Tier adjustment: **fast tier ×0.7, slow tier ×1.4.**

#### 6.5.2 Cap the total spread

The total spread is `gap × (n − 1)`. It must stay **≤ 100% of one item's duration** (≤ 60% in fast-tier videos). Otherwise the group feels slow and the viewer waits for the last item.

For large groups, shrink the gap automatically:

```ts
const gapFor = (n: number, baseGap: number, itemDur: number, maxSpreadRatio = 1.0) =>
 n <= 1 ? 0 : Math.min(baseGap, (itemDur * maxSpreadRatio) / (n - 1));
```

For example, 40 characters with a 1-frame gap and 18-frame motions would spread over 39 frames (more than 2× the duration). Either the gap gets compressed to ~0.46 f (sub-frame offsets are fine, because easing is evaluated on continuous time), or you stagger **by word** instead of by character.

#### 6.5.3 Offset patterns (choose by layout)

```ts
// i = item index, n = count. Returns a delay in frames (can be fractional — that's fine).

// 1) Linear: reading order. Default for lists and text.
const linearDelay = (i: number, gap: number) => i * gap;

// 2) Eased distribution: total spread stays fixed but the gaps vary.
// outQuad → items bunch at the start, then spread (energetic burst that relaxes).
// inQuad → slow start, then rush (build-up).
const easedDelay = (i: number, n: number, spread: number, ease = outQuad) =>
 n <= 1 ? 0 : spread * ease(i / (n - 1));

// 3) Center-out: the middle item starts first and the wave spreads to both sides.
// Good for symmetric rows, logos, titles.
const centerOutDelay = (i: number, n: number, gap: number) => Math.abs(i - (n - 1) / 2) * gap;

// 4) From-a-point (distance-based): delay ∝ distance from an origin point.
// The most physical pattern: a shockwave or ripple. Use it for grids, scattered
// elements, and anything reacting to an impact or click.
const radialDelay = (x: number, y: number, ox: number, oy: number, pxPerFrame: number) =>
 Math.hypot(x - ox, y - oy) / pxPerFrame; // pxPerFrame ≈ wave speed (e.g. 40–120 px/f @1080p)

// 5) Grid diagonal: sweeps from top-left to bottom-right.
const diagonalDelay = (row: number, col: number, gap: number) => (row + col) * gap;

// 6) Organic jitter: add ±15–30% DETERMINISTIC randomness on top of any pattern.
// NEVER use Math.random() — Remotion renders frames out of order and in parallel,
// so values must be identical every time a frame renders. Use a seeded hash.
const seeded = (i: number, seed = 1) => {
 const s = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
 return s - Math.floor(s); // 0..1, stable per index
};
const jitter = (delay: number, gap: number, i: number, amount = 0.25) =>
 delay + (seeded(i) * 2 - 1) * gap * amount;
```

Direction rules:
- Follow **reading order** (left→right, top→bottom) for text and lists.
- Follow the **direction of motion**. If items slide in from the right, the rightmost (the one closest to where they come from) can lead. That makes the group look like it is being *pulled* in.
- Use **from-a-point** when there is a cause: an impact, a click, a "drop", a logo landing. The wave starts at the cause. This connects nicely with the ease-in impact reactions in Section 6.4: the impact frame becomes the origin of a radial stagger.

#### 6.5.4 Stagger on exits

- Exits stagger too, with a **shorter gap: ~60–70% of the entrance gap**, because exits are shorter and should feel decisive.
- Order: either **same order** as the entrance (first in, first out: a flowing "conveyor" feel), or **reverse order** (last in, first out: "rewinding" or closing). Pick one deliberately.
- Each item's exit is an ease-in, but **these are different elements**, so overlapping their exits is allowed (Section 6.4).

#### 6.5.5 Stagger the secondary properties too

When elements stagger, **every property of each element shifts by that element's delay**: position, opacity, blur, scale, rotation. Never stagger position while fading the whole group in at once.

Inside each element, keep the property offsets from Section 6.6. The result is a two-level offset: **between** elements (stagger) and **within** each element (secondary properties).

#### 6.5.6 Groups and the handoff rule

A staggered group behaves like **one motion** for timing purposes:
- The group's "duration" runs from the first item's start to the last item's end.
- The **next beat** starts when the **last item** reaches its handoff point from the Section 6.2 table. If the next beat happens in a different area of the frame, it can start even earlier, around when the middle item reaches its handoff point.
- For very organic results, also vary each item's **duration** by ±5–10% (seeded), not just its start time.

### 6.6 Secondary properties ride on the primary motion

Every primary move (position or scale) should carry **secondary properties** with their own, slightly offset timing. This is what separates pro motion from basic tweening.

| Secondary | Timing relative to primary move (duration D) | Curve |
|---|---|---|
| Opacity in (0→1) | starts with the move, lasts 30–40% of D | outQuad or linear |
| Opacity out (1→0) | last 40–50% of an exit | inQuad |
| Blur in (12–24px → 0) | starts with the move, lasts 50–60% of D | outQuad |
| Scale in (0.85–0.92 → 1) | same start, 80–100% of D | outQuart / outExpo |
| Rotation settle (±2–6° → 0) | same start, 100–120% of D (finishes last) | outQuart |
| Follow-through children (icon inside card, text inside button) | start 2–4 frames after the parent | same curve as the parent |

- **Drag and follow-through:** child elements lag their parent by 2–4 frames and settle *after* it. That is the overlap principle applied inside one object.
- Entrances rarely start from scale 0. Use 0.85–0.92 plus opacity plus blur. Scale-from-0 only makes sense for a "pop" (dots, badges, bubbles); in that case use outExpo, or outBack with an overshoot of ~1.2–1.7.

---

## 7. PACING & RHYTHM (the heartbeat of the video)

Pacing is what the viewer *feels* without seeing it. Perfect curves with bad pacing make a bad video. Average curves with great pacing still feel good. Treat animation like music: there are tempos, beats, accents, rests, builds and drops. Movement and stillness-with-drift are the notes. Editors rank it the same way. Walter Murch's "Rule of Six" puts **rhythm third, after emotion and story**: rhythm exists to *serve* the emotion and the message. That is the mindset here. Pacing is not decoration, it's how the video feels.

### 7.1 Vocabulary (use these words precisely)

- **Tempo**: the underlying speed of the video, as BPM or "frames per beat".
- **Beat grid**: the frames where beats fall. All timing snaps to this grid.
- **Rhythm**: the *pattern* of events on the grid (which beats carry motion, which are accents, which are rests).
- **Pacing**: how fast *information and events* arrive over time: the density of events per second and how it changes across the video.
- **Accent / hit**: a frame where something important visually happens (an arrival, an impact, a cut, a pulse). It belongs on a strong beat.
- **Energy**: perceived intensity (speed × size × density × contrast). It's planned per section in an energy map.
- **Breath**: a deliberate moment of lower energy (a slower tier or a living hold), placed before a hit or after a big moment.

### 7.2 STRICT RULE: declare a Pacing Profile before animating

Every video starts with a written **Pacing Profile** at the top of the motion score (Section 12). No profile, no animation. Template:

```
PACING PROFILE
Mode: FAST | SLOW | VARIABLE (with section map)
Tempo source: music BPM (detected/provided) | voice-over cadence | chosen (default 100–120 BPM)
FPS: 60 (default) | 30 | 24
Frames per beat: fpb = fps × 60 / BPM (e.g. 60fps @ 120 BPM = 30f)
Grid levels: bar = 4 beats | beat | ½ beat | ¼ beat
Speed tier: FAST | MEDIUM | SLOW (per section if VARIABLE)
Duration palette:{ ¼, ½, 1, 2 } beats → in frames: …
Event interval: a new primary event every … (target range)
Hold rules: min readable hold per text type (Section 7.6)
Energy map: intro 4/5 → section A 3/5 → build 4/5 → climax 5/5 → outro 2/5
Shutter: 180° (whips 360°)
House style: entrance = …, exit = …, move = …, camera = …, bounce character = …
```

### 7.3 The three pacing modes

Each video has **one dominant mode**. VARIABLE is the most common in professional work, but it's still *planned*, never random.

| | **FAST** | **SLOW** | **VARIABLE (dynamic)** |
|---|---|---|---|
| Feeling | Energetic, hype, punchy, techy, youthful | Cinematic, premium, emotional, calm, luxury | Story-driven: builds, drops, contrast |
| Typical content | Promos, social hooks, product launches, tech, sports | Brand films, luxury, emotional stories, meditation, real estate | Explainers, product stories, ads with a climax, most VO videos |
| Tempo | 120–150+ BPM feel | 60–90 BPM feel | Changes per section (driven by the music or VO) |
| New primary event every | 0.3–0.6s | 1.2–2.5s | Follows the energy map: 0.4s in the climax, 1.5s+ in breaths |
| Speed tier | FAST | SLOW | Per section |
| Duration palette (beats) | ¼, ½, 1 | 1, 2, 4 | ¼ … 4 |
| Readable hold (short text) | 0.6–1.0s | 2–4s | Per section |
| Stagger gaps | ×0.7 | ×1.4 | Per section |
| Camera | Constant motion, punch-ins on beats, whips | Long continuous dollies and drifts, 2.5–4s moves | Calm drifts in breaths, aggressive moves in builds and climax |
| Transitions | Whips, cuts on beat, flashes, zoom-throughs | Morphs, slow pushes, motion dissolves, match cuts | Mixed, matched to the section energy |
| Overshoot/bounce | Snappy (back s 1.2–1.7, spring ζ 0.6–0.7) | Minimal (ζ ≥ 0.85) or none | Per section |
| Shutter | 180–270° | 180° | 180°, 360° on whips |

**Never mix modes accidentally.** A FAST video with a sudden 3-second static-feeling hold, or a SLOW video with one random snappy expo, breaks the rhythm. Any contrast has to be planned in the energy map.

### 7.4 The beat grid (the law of time)

**Get the tempo:**
1. **Music provided** → detect the BPM and beat frames (Section 7.13). Use the detected beats, not a theoretical grid, because live music drifts.
2. **Voice-over only** → the VO is the metronome. Events sync to word and phrase onsets (Section 7.5). Then derive a *soft* grid from the average syllable rate, or choose 100–120 BPM and snap non-VO events to it.
3. **Nothing provided** → choose a BPM that fits the mode (FAST 128, MEDIUM 110, SLOW 80) and build everything on it. If you add music later, match it to this BPM.

**Frames per beat** (pick an FPS/BPM pair that gives whole frames when you can):

| BPM | @24fps | @30fps | @60fps |
|---|---|---|---|
| 60 | 24 | 30 | 60 |
| 80 | 18 | 22.5 | 45 |
| 90 | 16 | 20 | 40 |
| 100 | 14.4 | 18 | 36 |
| 110 | 13.1 | 16.4 | 32.7 |
| 120 | 12 | 15 | 30 |
| 128 | 11.25 | 14.06 | 28.1 |
| 140 | 10.3 | 12.86 | 25.7 |

For non-integer values, compute each beat's frame as `Math.round(beatIndex × fpb)` from the *start*. That way rounding never accumulates drift.

**Which events go on which grid level (strict):**

| Grid level | Events |
|---|---|
| **Phrase / bar downbeat** (every 4–8 beats) | Scene transitions, big camera moves, section changes, logo hits, the climax |
| **Beat** | Primary entrances, primary exits, punch-ins, keyword pulses |
| **½ beat** | Secondary events, the second element of a pair, emphasis |
| **¼ beat** | Stagger gaps, micro accents (fast mode only) |
| **Off-grid** | Only the continuous layers: drifts, floats, follow-through, motion blur. Never primary events |

**Where the "accent frame" of a motion goes.** The beat must coincide with the moment the eye perceives as *the hit*, not necessarily the first keyframe:

| Curve type | Its perceptual accent | Put on the beat |
|---|---|---|
| out-family (outExpo, outQuart, outBack, spring) | The first frames (maximum velocity at the start) | **The START frame** |
| in-family (inCirc, inCubic, inQuint, gravity) | The last frame (impact or exit) | **The END frame** |
| inOut-family (pass-through, transitions, whips) | The middle (peak velocity) | **The MIDPOINT** (that's also where the cut goes) |
| inOut-family (arriving somewhere) | Arrival | **The END frame** (it starts ½–1 beat earlier) |
| Bounce | Each contact | **The first contact** on the beat (optionally later contacts on sub-beats) |
| Anticipation → launch | The launch | **The launch frame**. The wind-up starts before the beat |

### 7.5 Sync to voice-over (the most common case)

1. **Get word-level timestamps** (Section 7.13). Without them, sync is a guess.
2. **One visual idea per spoken idea.** A new primary event starts at each new phrase or clause. Within a phrase, emphasize 1–2 **key words** (nouns, numbers, verbs carrying the meaning) with an accent: an entrance, a pulse (B1), a highlight sweep (B6) or a punch-in (F2).
3. **The visual leads the sound slightly, never lags it.** In broadcast sync research (ITU-R BT.1359), viewers detect sound arriving *early* after about 45 ms, but tolerate sound arriving *late* up to about 125 ms. So land a visual accent **on the word's onset frame, or 1–2 frames earlier** (@30fps, 33–66 ms). Never later. A visual that arrives after the word feels "behind".
4. **On-screen text appears with or slightly before it is spoken**, and stays at least until the phrase ends plus the reading hold (Section 7.6).
5. **VO pauses are breaths, not stops.** During a pause > 0.4s, transition or let the camera move. Don't put a new information element in a pause (the viewer is processing). Use the pause to *move*.
6. **Match energy to the delivery.** An excited VO gets fast-tier accents. A calm VO gets slow-tier moves. A rising sentence gets building motion.

### 7.6 Holds & reading time (strict minimums)

Animated text competes with motion for attention, so give it *more* time than subtitles get. Subtitle standards are the floor: Netflix's timed-text guidelines set a minimum of 5/6 s per subtitle event, and many languages cap reading speed at about 17 characters per second for adult programs. Use these **minimum on-screen holds** (fully readable, measured from when the text is legible until it starts exiting):

| Text type | Minimum readable hold |
|---|---|
| 1–2 punch words **also spoken** by the VO | 0.5–0.7s (fast mode) |
| 1–3 words not spoken | 1.0s |
| Short phrase (≤ 6 words) | `max(1.2s, characters ÷ 14)` |
| Sentence | `max(1.8s, characters ÷ 13)` |
| Numbers / stats / prices | 1.5–2.0s (numbers need processing) |
| Lists | each item ≥ its own phrase hold; the whole list stays ≥ 0.8s after the last item lands |
| Logo / end card | 1.5–3.0s |

During every hold the element **keeps living** (Axiom 2: drift, scale creep, camera). The hold ends at the start of its exit, which is placed on the grid.

### 7.7 Rhythm consistency rules (strict)

1. **Quantize** every primary event start (or accent frame, per Section 7.4) to the grid. Tolerance: ±1 frame.
2. **Duration palette.** Choose 3–4 durations per video, all multiples of the beat (e.g. ½, 1, 2 beats). Every primary motion uses one of them. Random durations destroy rhythm even when each motion looks fine alone.
3. **Same action = same timing**, everywhere in the video (Axiom 10). If card entrances are 1 beat with outExpo and a 3f stagger, *every* card entrance is.
4. **Regular intervals with deliberate variation.** Repetition creates rhythm and variation creates interest. Use the **3 + 1 rule**: repeat a pattern three times, change it the fourth time (bigger, faster, different direction, or a held breath). Like music: every 4th bar has a fill.
5. **Interval changes are gradual or intentional.** The gap between consecutive primary events shouldn't jump randomly (2f, 40f, 9f, 30f…). It either stays steady, accelerates or decelerates smoothly (a build or a release), or breaks *on purpose* at a structural moment.
6. **Continuous flow between beats.** Because of overlap (Axiom 3) and living holds (Axiom 2), the transition from one beat to the next never contains a "gap of nothing". The next beat's first motion begins in the current beat's settle tail.

### 7.8 Dynamics: contrast, builds, breaths, drops

- **Speed is relative.** Something feels fast only next to something slower. To make a hit feel huge, put a **breath** before it.
- **The breath (pre-hit).** 4–12 frames before a big hit, lower the energy: the camera decelerates (spring settle or inOutCubic ease into the hit), elements are in living holds, and there are no new events. Then **HIT** on the downbeat with outExpo, a punch-in, a flash, and motion blur. The frame still moves during the breath (drift), but the *events* pause.
- **The build.** Shrink the event interval geometrically: 2 beats → 1 → ½ → ¼, while the camera speeds up and scales in, ending on a downbeat hit.
- **The release.** After the climax, step down one tier: longer durations, softer curves, a wider camera.
- **The drop.** On the musical drop, the densest motion: the fast tier, the strongest accents, the camera at its most active.
- **The resolve (outro).** The final 10–15%: decelerate, the slow tier, a calm camera drift, the logo or CTA landing on the last downbeat, then a living hold to the end. Never end on a frozen frame. The last frames still drift.

### 7.9 The energy map

Plan the whole video's energy on a 1–5 scale per section, and map each level to concrete settings:

| Energy | Tier | Event interval | Camera | Accents | Typical section |
|---|---|---|---|---|---|
| 5 | FAST | 0.3–0.5s | Whips, punch-ins on beats | Every beat | Hook, drop, climax |
| 4 | FAST/MED | 0.5–0.8s | Active moves, overlapping | Most beats | Build, key features |
| 3 | MEDIUM | 0.8–1.2s | Continuous travel | Phrase starts and key words | Main body, explanation |
| 2 | MED/SLOW | 1.2–2.0s | Slow dolly or drift | Key words only | Breath, emotional beat, outro |
| 1 | SLOW | 2.0–3.0s | Drift only | None | Rare: a dramatic pause (still living!) |

**Default energy shapes:**
- **Short-form (≤ 60s):** start at **5** for the first 1–2 seconds (the hook: the first motion on frame 0–3, no fade from black, no slow intro) → 3–4 body with 3 + 1 variation → a **5** climax at 70–85% of the runtime → a 2–3 resolve.
- **Explainer / VO-driven:** 4 hook → 3 body (follows the VO) → 4 on key reveals → 2–3 outro.
- **Cinematic / brand:** 2 → slow build to 4 → a 5 moment → 2 resolve.

### 7.10 Density & focus (eye trace)

- **One hero motion at a time.** At any moment there is ONE primary motion that owns the viewer's attention. Everything else is secondary (smaller, softer, staggered) or ambient. Two equal heroes moving at once split attention and read as chaos.
- **Budget per moment:** 1 primary + up to 2–3 secondary + ambient + camera.
- **Lead the eye.** The next primary event starts **where the eye already is**: near where the previous motion ended, or along its direction of travel (within about ⅓ of the frame). If the next event must be far away, *carry* the eye there with the camera or with a connecting motion (a line drawing, a moving element). This is Murch's "eye trace" applied to motion design.
- **Pattern for groups:** the stagger order (Section 6.5) follows the eye's path.

### 7.11 Scene & transition pacing

- **Scene length** (a scene = one visual idea or layout): FAST 0.7–1.5s, MEDIUM 1.5–3s, SLOW 3–6s. In short-form, introduce a new visual idea at least every 2–3 seconds.
- **Transitions land on bar or phrase downbeats** (their accent frame per Section 7.4).
- **Transition duration:** FAST ½ beat, MEDIUM 1 beat, SLOW 2 beats.
- **The transition carries the momentum** of the outgoing scene into the incoming one (Axiom 9). Exit direction = entry direction.

### 7.12 Variable speed: time remapping & speed ramps

For "bullet-time" moments or to stretch a hit, animate *scene time* instead of individual tweens:

```ts
// sceneTime(frame) maps real frames → animation time. All tweens read sceneTime, not frame.
// Example: slow to 25% speed between frames 120–150, with smooth ramps in and out.
const speed = (f: number) => {
 const rampIn = inOutCubic(clamp01((f - 110) / 10)); // 10f ramp down
 const rampOut = inOutCubic(clamp01((f - 150) / 10)); // 10f ramp up
 return 1 - 0.75 * rampIn + 0.75 * rampOut; // 1 → 0.25 → 1
};
// Integrate the speed so time stays continuous (precompute a lookup table of cumulative time).
```

Rules: the speed must change **smoothly** (inOutCubic ramps, never jumps); motion blur uses the *real* per-frame velocity (so it shrinks in slow motion, which is correct); the audio-sync points must still land on their frames after remapping.

### 7.13 Analyzing the input (audio and video)

Do this before writing the motion score. Prefer the tools available in your environment, in this order:

**Beats from music:**
```python
# Preferred: librosa (if installed)
import librosa
y, sr = librosa.load("music.mp3", mono=True)
tempo, beat\_frames = librosa.beat.beat\_track(y=y, sr=sr)
beat\_times = librosa.frames\_to\_time(beat\_frames, sr=sr) # seconds
onsets = librosa.onset.onset\_detect(y=y, sr=sr, units="time") # accents / hits
downbeats\_guess = beat\_times[::4] # verify by ear/energy: strongest beat of each 4
```
Fallback without librosa: decode with `ffmpeg -i music.mp3 -ac 1 -ar 22050 -f f32le -` into numpy, compute a spectral-flux or energy onset envelope (frame 1024, hop 512), autocorrelate the envelope to find the tempo between 60–180 BPM, then pick the beat phase with the strongest envelope sum.

**Words from voice-over:**
- Word timestamps: `whisper` / `faster-whisper` with `word\_timestamps=True`, or Remotion's `@remotion/install-whisper-cpp`.
- Fallback: `ffmpeg -i vo.wav -af silencedetect=noise=-35dB:d=0.25 -f null -` gives the phrase boundaries (silence start and end). Then distribute the words of the script across each phrase in proportion to syllable count.
- Mark: phrase starts, key words (emphasis, numbers, product names), pauses > 0.4s, and the final word.

**From a supplied video (footage to animate over or edit):**
- Cuts: `ffmpeg -i in.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null -`. Use the cut times as structural beats.
- Respect the footage's own motion direction for any graphics you add (Axiom 9).

**If no tool works:** ask the user for the BPM or the timestamps, or build the grid from a chosen BPM (Section 7.4) and say so.

### 7.14 Pacing QA (automatic, before delivering)

1. **Grid alignment:** every primary event's accent frame is within ±1 frame of a grid line (or of its VO word onset).
2. **Interval check:** list the intervals between consecutive primary events. Within each section there are no outliers greater than 2× the section median, unless they're marked as a breath or a break.
3. **Duration palette check:** every primary duration belongs to the declared palette.
4. **Hold check:** every text element meets its minimum readable hold (Section 7.6).
5. **Energy check:** the measured event density per section matches the energy map.
6. **Hook check (short-form):** the first primary motion starts by frame 3, and there's no static or black opening.
7. **Ending check:** the last frames still move (a drift), and the final accent lands on the last strong beat.
8. **Watch it twice:** once with sound (does it groove?), once muted (does the motion alone have rhythm?).

---

## 8. THE VIDEO MUST MOVE EVERY SINGLE FRAME

A professional video never freezes. When motion stops, the viewer's brain reads the video as "a slideshow" and attention drops. **Movement = life = retention.**

### 8.1 The rules

1. **Zero dead frames.** A dead frame is one where every visible element *and* the camera move less than **0.3px per frame at 1080p**. Allowed number of dead frames: **0**.
2. **A primary event happens at least every 0.5–1.0s** (every 0.3–0.5s in fast-tier videos). A primary event is a new entrance, transform, exit, transition or camera beat.
3. **Every motion starts before the previous one ends** (Section 6). At the whole-video level, the next beat's first motion starts during the current beat's settle tail.
4. **Nothing "lands and freezes."** When an element settles, it switches to an **ambient (living) hold** instead of stopping:
 - Slow scale creep: +1–3% over the hold (linear or inOutSine).
 - Drift: 3–10px over the hold, in the direction of its last motion (this preserves momentum).
 - Optional float: a sine wave with a 3–6s period and 2–6px amplitude, with a different phase per element.
 - Background: slow gradient shift, particle drift, or grain. Keep it subtle.
5. **The camera drift runs underneath everything** (Section 9). Even if every element were static, the camera would keep the frame alive.

### 8.2 Momentum continuity across beats

When beat 1 ends with motion in direction X, beat 2 should **enter in the same direction X**. If a card slides out to the left, the new content comes in from the right *moving left*. Energy is conserved across the cut. Reversing direction across a transition feels like a collision unless you want exactly that.

### 8.3 Self-check: dead-frame detector (run it before delivering)

```ts
// Sample every animated element's screen position and scale for each frame.
// getStateAt(frame) returns [{id, x, y, scale, rotation}, ...] plus the camera.
function findDeadFrames(totalFrames: number, getStateAt: (f:number)=>any[], thresholdPx = 0.3) {
 const dead: number[] = [];
 for (let f = 1; f < totalFrames; f++) {
 const a = getStateAt(f - 1), b = getStateAt(f);
 const maxMove = Math.max(...b.map((s, i) => {
 const p = a[i];
 const dPos = Math.hypot(s.x - p.x, s.y - p.y);
 const dScale = Math.abs(s.scale - p.scale) * 1000; // 0.001 scale ≈ 1px on a ~1000px element
 const dRot = Math.abs(s.rotation - p.rotation) * 10;
 return Math.max(dPos, dScale, dRot);
 }));
 if (maxMove < thresholdPx) dead.push(f);
 }
 return dead; // must be []
}
```

Also check: **the longest gap between primary-event start frames** must be ≤ 1.0s (≤ 0.5s in fast tier).

---

## 9. CAMERA: continuous, big, layered, rhythmic

Treat the camera like a living operator, not a tripod. In code, the camera is a transform (translate, scale, rotate) applied to a root container (or a 3D camera in Three.js), and **all elements live inside it.**

The camera is the **biggest moving element in the video**: it moves *every* pixel at once. A bad camera ruins perfect element animation, and a great camera makes simple animation look expensive. So the camera obeys **every axiom** in this file, plus its own rules below.

### 9.1 The camera obeys every axiom

| Axiom | What it means for the camera |
|---|---|
| 1. Easing | Every camera move has a chosen curve. `linear` only for the base drift |
| 2. No static frame | The camera **never** has zero velocity: drift runs under everything, from frame 0 to the last frame |
| 3. Overlap | The next camera move starts **during the settle of the previous one** (Section 9.4). The camera never parks between moves |
| 4. Ease-in lands | An ease-in camera move (accelerating) must end in a **cut, a transition or an impact**. Never reverse or redirect the camera while it accelerates |
| 5. No sync | The camera doesn't start on the same frame as the hero element. It follows 2–4 frames later (follow-through) or leads 2–6 frames earlier (anticipation) (Section 9.14) |
| 6. Motion blur | The camera root is inside the motion blur, so camera moves smear the whole frame |
| 7. Pacing | Camera speed, size and frequency follow the energy map (Section 9.5). Camera beats sit on the grid |
| 8. Big & continuous | Moves are big enough to feel; everything smaller is drift (Section 9.6) |
| 9. Momentum | Camera direction carries across cuts and scenes |
| 10. One language | One camera personality per video (smooth dolly, energetic punchy, handheld documentary…) |
| 11. Deterministic | Shake and handheld noise are seeded, pure functions of the frame |

### 9.2 Camera = layers summed (additive, like elements)

```ts
camX = drift(frame) + moves(frame) + shake(frame);
```

1. **Base drift (always on, never stops):**
 - Linear or very long `inOutSine`, for the whole scene.
 - Push-in: scale 1.00 → 1.05–1.10 over the scene, *or* lateral drift of 2–5% of frame width over the scene.
 - Slight roll: 0.5–1.5° over the scene, very subtle, adds organic life.
2. **Camera moves (the beats):**
 - Punch-in on a key moment: scale +15–35% with `outExpo` (medium tier).
 - Pans and dollies between areas: `inOutCubic`, or `inOutQuint` for drama.
 - Whip transitions: `inOutQuint` fast tier, or `inQuint` out + `outExpo` in, with motion blur.
 - **Camera moves overlap each other with the same handoff table as elements (Section 6.2).** The next camera move starts at 65–75% of the previous one. The camera never parks.
3. **Shake and micro-motion (optional, event-driven):** impact shakes as in Section 6.4; a handheld feel can come from low-frequency noise of 1–3px amplitude at 0.5–1 Hz. (The full rules are in Section 9.11.)

The full stack used by professionals, from slowest to fastest, is **five layers**, each one additive and each one optional except the first:

| Layer | What | Typical curve | Always on? |
|---|---|---|---|
| L1 Drift | Slow continuous push, travel, roll | linear / inOutSine | **Yes** |
| L2 Beat moves | Pans, dollies, punch-ins, transitions | out / inOut / in families | Yes, per the energy map |
| L3 Follow / framing | Keeps the hero framed when it moves | Spring ζ 0.9–1 (lag) | When the hero travels |
| L4 Operator secondary | Tiny overshoot and settle at the end of beat moves, like a human operator | Spring ζ 0.8–0.9, ≤ 2% | Optional (premium "human" feel) |
| L5 Shake / handheld | Impact trauma and handheld breathing | Smooth noise × decay | Event-driven or by style |

### 9.3 The camera rig in code (the equivalent of a null-object rig)

Professionals never animate a camera as one tangled transform. They build a **rig**: nested controllers, each owning one job (in After Effects: null objects parented to the camera). Do the same in code:

```ts
// Camera state in WORLD coordinates: the point the frame is centered on, zoom, roll.
type Cam = { x: number; y: number; logZoom: number; roll: number };

function cameraAt(f: number): Cam {
 const d = drift(f); // L1: pure function of f (linear / inOutSine)
 const m = beatMoves(f); // L2: additive tweens (Section 6.3) on x, y, logZoom, roll
 const fo = follow(f); // L3: spring toward the hero target
 const s = shakeAt(f); // L5: seeded smooth noise × trauma (Section 9.11)
 return {
 x: d.x + m.x + fo.x + s.x,
 y: d.y + m.y + fo.y + s.y,
 logZoom: d.logZoom + m.logZoom, // zoom is animated in LOG space → multiplicative, even-feeling
 roll: d.roll + m.roll + s.roll,
 };
}

// Apply to the world container (transform-origin: 0 0). Zoom and roll pivot on the frame center,
// which is always the camera's focus point → zooming "toward something" = moving cam.x/y to it while zooming.
const worldTransform = (c: Cam, W: number, H: number) =>
 `translate(${W / 2}px, ${H / 2}px) rotate(${-c.roll}deg) scale(${Math.exp(c.logZoom)}) translate(${-c.x}px, ${-c.y}px)`;
```

Rules:
- **Animate zoom in log space.** Going 1→2 and 2→4 should feel the same. Additive tweens on `logZoom` give you multiplicative zoom for free.
- **Zoom toward the subject, not toward the frame center by accident.** If you scale around the wrong pivot, the subject slides away during the zoom. That is the most common amateur camera bug. Animate the camera focus point (x, y) *together* with the zoom, on the same curve and handoff, so the subject stays where you intend.
- **Dolly ≠ zoom.** In 2.5D or 3D, a *dolly* (camera moving forward in Z) changes the parallax between layers: near layers grow faster than far ones. That feels like physically moving through space. A *zoom* (scaling everything equally) flattens depth. Use dolly for "going in", zoom for "punch-ins". Pros rely more on slow dollies with strong Z spacing between layers than on fancy rotations.
- **The rig is one source of truth.** Every element reads the camera from `cameraAt(f)`. Never move "the background" separately to fake a camera, or the parallax and motion blur will disagree.

### 9.4 Continuity: the camera never parks

1. **Velocity is never zero.** The drift (L1) runs under everything, so even when a beat move settles, the camera still moves at drift speed. The beat move's settle tail *blends* into the drift. You get that automatically because the layers are additive.
2. **Beat moves relay like a baton.** The next camera beat move starts at the handoff point of the previous one:

| Previous camera move | Next camera move starts at |
|---|---|
| outExpo punch-in | 45–60% |
| outQuart travel | 55–70% |
| inOutCubic pan / dolly | 65–75% |
| inOutQuint hero move | 60–72% |
| Spring settle (ζ ≥ 0.8) | 40–55% |
| inQuint / inCubic (into a cut) | **At the cut only** (Axiom 4) |

3. **No "move → hold → move" camera.** Between two beat moves there is never a gap where only the drift moves for longer than **2 beats** in FAST mode, **1 bar** in MEDIUM, or **2 bars** in SLOW mode. (Drift-only stretches are allowed in SLOW sections and breaths, but they are still motion.)
4. **Direction changes are curved, not snapped.** When the next move goes in a different direction, the overlap blends the two velocity vectors, so the camera path becomes a smooth curve. If the new direction is opposite (a reversal), place it after the previous move's settle (≥ 85%) or hide it in a cut. A visible camera reversal at speed reads like a mistake.
5. **Across cuts, the camera keeps its momentum.** The incoming scene's camera starts with the same direction (and similar speed) as the outgoing camera's last frames. A camera that pushes in at the end of scene A should be still pushing in (or traveling the same way) at the start of scene B.
6. **The last frame still moves.** End on drift, never on a parked camera.

### 9.5 Camera speed & intensity follow the pacing

The camera's speed and strength change with the rhythm of the video, but **smoothly**. When the energy level changes, ramp the drift speed and move sizes over at least ½ beat (FAST) to 1 bar (SLOW). Never jump.

| Energy (Section 7.9) | Drift (L1) | Beat moves (L2): how often | Move size | Curves | Shake / roll |
|---|---|---|---|---|---|
| **5** (hook, drop, climax) | zoom 3–6%/s or travel 4–8% of width/s | Every 1–2 beats | 30–60% of frame, zoom ±20–40% | outExpo punch-ins, inOutQuint whips, inQuint → cut | Impact shakes on hits; roll accents 3–8° |
| **4** (build, key features) | 2.5–4%/s | Every 2–4 beats | 25–40%, zoom ±15–25% | inOutCubic/Quint travel + outExpo punch-ins on accents | Light shakes on big hits only |
| **3** (body) | 2–3%/s | Every 1–2 bars | 15–30%, zoom ±12–20% | inOutCubic continuous travel | None or handheld breathing |
| **2** (breath, emotional, outro) | 1–2%/s | Every 2–4 bars (long moves) | 10–20%, zoom ±8–15% | inOutQuad / inOutSine long dollies | None |
| **1** (rare dramatic pause) | 0.5–1%/s | Drift only | — | linear / inOutSine | None |

By pacing mode:
- **FAST:** the camera is a performer. Punch-ins land on beats, whips on downbeats, the drift is fast, and some camera beat is always in progress.
- **SLOW:** the camera is a dolly on rails. Long, continuous, overlapping moves of 2–4 seconds each, with almost no visible "beats" but constant glide.
- **VARIABLE:** the camera follows the energy map: it decelerates into breaths, accelerates through builds, and hits hardest on the climax.

**Grid placement:** camera beat moves start or land on **bar downbeats** (big moves) or **beats** (punch-ins), using the accent-frame rule in Section 7.4. Punch-ins (outExpo) *start* on the beat. A move into a cut *ends* on the beat. Travel (inOut) *arrives* on the beat.

### 9.6 Camera moves must be BIG enough to be felt

- **Translate** at least **15–40% of the frame width or height** per camera move. A move under ~5% of the frame doesn't read as camera work; it reads as an accidental wobble. Either commit to a big move or make it a drift.
- **Zoom** at least **±12–15%** for a felt move, 25–60% for a dramatic one. Use multiplicative zoom (scale × factor) so it feels even at every level.
- **Rotation:** 2–8° for a felt camera roll in transitions. Keep the ambient roll ≤ 1.5°.
- The distance comes from **layout**: place content across a larger "world" canvas (for example 3–4× the frame size) so the camera has real places to travel to.

**Overscan: never show the edge of the world.** Every frame must be fully covered by content or background:
- Translation and shake: the world (or at least the background layer) must extend beyond the frame by the maximum camera offset plus the shake amplitude.
- **Roll needs extra zoom.** To keep a rotated frame covered, the scale must be at least `cos θ + (long side ÷ short side) × sin θ`. For 16:9 or 9:16:

| Roll | Minimum scale |
|---|---|
| 0.5° | 1.016 |
| 1° | 1.031 |
| 2° | 1.061 |
| 3° | 1.092 |
| 5° | 1.151 |
| 8° | 1.238 |

 Either the background is larger than the frame by that factor, or the camera's zoom never drops below it while rolled.
- Add an automatic coverage check to the QA (Section 9.15).

### 9.7 The camera move vocabulary (what each move *says*)

Every move has a meaning. Pick it by what the moment needs to communicate:

| Move | In code | Says / feels | Use for | Curve & size |
|---|---|---|---|---|
| **Push-in (dolly in)** | Z forward (2.5D) or zoom + focus | Importance, intimacy, tension, "listen to this" | Key statements, the hero product, emotional beats, the drift layer | Drift: linear 3–8% per scene. Beat: inOutCubic 15–30% |
| **Pull-out (dolly out)** | Z back / zoom out | Context, reveal, release, ending | Revealing the full layout, outros, "the big picture" | inOutCubic / inOutQuint 20–50% |
| **Punch-in (snap zoom)** | logZoom +0.15–0.35 | Emphasis, a beat hit, a reaction | Keywords, beat drops, punchlines, social hooks | outExpo 8–18f, landing on the beat |
| **Crash zoom** | Fast big zoom, often into a cut | Shock, urgency | Hooks, the dramatic reveal before a cut | inQuint into a cut / outExpo out of one |
| **Truck / track (lateral)** | x travel | Progress, sequence, reading, time | Lists, timelines, step-by-step, "next" | inOutCubic, 30–100% of the frame per step |
| **Pedestal / crane (vertical)** | y travel, optionally with a small tilt | Rising = hope or reveal; descending = grounding, arrival | Openers, outros, scrolling layouts | inOutCubic/Quint |
| **Roll (dutch)** | roll ±3–15° | Energy, instability, a transition | Fast transitions, hype moments | inOutQuint + blur; ambient ≤ 1.5° |
| **Orbit / arc** | rotateY/X with perspective + translate | Showcase, 3D object, premium | Devices, cards, products | inOutCubic, 10–30°, 1–3s |
| **Whip** | very fast travel through a cut | Energy, a scene change | Transitions on downbeats | inQuint out → outExpo in, blur 360° |
| **Follow / tracking** | the camera follows the hero with lag | Connection with the subject | A hero moving across the world | Spring ζ 0.9–1 (Section 9.10) |
| **Reveal past a foreground object** | a foreground layer (parallax 1.5–2×) slides away | Discovery, cinematic depth | Openers, product reveals | inOutCubic |
| **Rack focus** | depth-of-field focus animates between depths | A shift of attention | Moving from one element to another without moving the camera much | inOutCubic, 0.5–1s |
| **Dolly zoom (vertigo)** | dolly in while zooming out (or the reverse), subject size constant | Realization, unease | One special moment, rarely | inOutCubic, 1–2s |
| **Handheld** | L5 breathing noise | Authentic, documentary, UGC-native | Talking heads, real-life footage, raw social styles | Section 9.11 |
| **Speed-ramped move** | camera time-remapped fast → slow → fast | A showcase hang, drama | Velocity-style edits, highlight moments | Section 7.12 |

### 9.8 Motivated camera & framing

**Every beat move has a motive.** Motivated camera movement is movement the viewer feels is justified by what's on screen, and it reads as invisible. Unmotivated movement draws attention to itself. Valid motives:
1. **Follow**: the hero moves, the camera follows.
2. **Reveal**: something new must be shown.
3. **Emphasize**: a key word, a beat hit, a punchline.
4. **Transition**: carry the viewer to the next scene.
5. **Emotion**: push in for tension or intimacy, pull out for release.

Only the drift (L1) is allowed to be "unmotivated", because it reads as life, not as a move. In the motion score, write the motive next to every camera beat.

**Framing rules during motion:**
- **Lead room:** a moving subject gets more space *ahead* of it than behind it (about 60/40) in the direction of travel. The camera leads the subject slightly; it doesn't center it rigidly.
- **Land on composition.** Every beat move *ends* on a deliberate frame: the subject centered (the default for vertical social video) or on a third line, with the horizon level unless the roll is intentional.
- **Vertical social safe zones (9:16):** platform UI (captions, buttons, username, progress bar) covers roughly the **top 10–15%**, the **bottom 20–30%** and the **right 10–15%** of the frame. Camera moves must *land* the important content (text, faces, product) inside the remaining central area. Content may pass through the unsafe zones during motion, but must never rest there. Check the specific platform's current template when it matters.
- **Never crop what matters at the end of a punch-in.** Compute the punch-in target zoom from the bounding box of the subject plus a margin, not from a fixed number.

### 9.9 Depth & parallax

Give every layer a depth `z` and move it by `camera × parallaxFactor`:
- Background: 0.2–0.5× camera motion.
- Main content: 1.0×.
- Foreground accents (particles, blurred shapes): 1.3–2.0×.

Parallax turns flat 2D motion into felt space. It is the cheapest way to look expensive.

Additional depth rules:
- **Space the layers generously.** Three to five depth planes with clear separation read as real depth. Ten layers with tiny differences read as mush.
- **Parallax on zoom too**, not just translation: layer scale = `1 + (zoom − 1) × factor`. Far layers grow less during a push-in, which is what a real dolly looks like.
- **Foreground occluders** (blurred shapes, particles, glass, light streaks at 1.5–2×) passing in front of the camera are the strongest "this is a real camera" signal. Use 1–3 per scene, blurred with depth of field.
- **Depth of field follows depth:** blur ∝ distance from the focus plane, and the hero stays sharp.
- Parallax factors are constants per layer for the whole scene. Changing them mid-move breaks the illusion.

### 9.10 Camera follow (organic tracking)

When the camera follows a moving element, it should **lag** it, not lock onto it. Smooth the target with a critically damped spring, computed *deterministically per frame* (Remotion renders frames out of order, so never use mutable state across frames):

```ts
import { spring } from "remotion";
// Follow the element with ~4–8 frames of lag
const follow = spring({ frame: frame - moveStart, fps, config: { damping: 200, stiffness: 80, mass: 1 } });
const camX = startCamX + (targetX - startCamX) * follow;
```

Game-camera techniques that work in video too:
- **Dead zone:** the camera does not react to small motions of the hero inside a central zone (about 20–30% of the frame). It starts following only when the hero leaves the zone. This prevents nervous micro-following.
- **Lag + catch-up:** the camera starts after the hero (4–8 frames of lag) and catches up with its settle *after* the hero lands. That's follow-through at camera scale.
- **Look-ahead (lead):** for planned moves, offset the follow target ahead of the hero in its direction of travel (lead room, Section 9.8).
- **Never follow every tiny element.** The camera follows **the hero only** (one at a time, Section 7.10).

### 9.11 Shake & handheld done right

Bad shake is the fastest way to look amateur, and it can literally make people feel sick: jittery, high-frequency accelerations of the whole visual field strongly induce motion sickness, and discomfort grows with rotation speed and oscillation frequency. Rules:

1. **Use smooth noise, never `Math.random()` per frame.** Per-frame random offsets produce jitter (high-frequency, disconnected jumps). Use **smooth, seeded 1D noise** (value noise or Perlin), so each frame connects to the next. A different seed or offset per axis keeps x, y and roll from moving in sync.
2. **Use the trauma model** (from game-camera design, Squirrel Eiserloh's GDC talk "Juicing Your Cameras With Math"): events add *trauma* (0–1), trauma decays linearly, and the visible shake = `trauma²` (or `trauma³`) × max amplitude × noise. Small hits barely register, big hits feel violent, and overlapping hits accumulate naturally.
3. **Rotation shake feels more natural than translation.** Use mostly roll (±0.3–1.5°), plus some translation (0.3–1.5% of the frame).
4. **Two profiles only:**

| Profile | Frequency | Amplitude | Duration | Use |
|---|---|---|---|---|
| **Handheld breathing** | 0.3–1.5 Hz (slow) | translation 0.2–0.6% of the frame, roll 0.2–0.6° | Continuous (L5) | Documentary, UGC, talking heads, "real camera" feel |
| **Impact trauma** | 8–15 Hz | translation 0.5–1.5% of the frame, roll 0.5–1.5° at trauma 1 | Decays to 0 in 4–10 frames @30fps | Slams, bass drops, impacts. On the contact frame |

5. **Shake the camera, not the elements.** Everything (all layers, with parallax) shakes together. Shaking individual layers looks like a bug.
6. **Shake goes inside the motion blur** and needs **overscan** (Section 9.6).
7. **Use it sparingly.** Shake on the *first* contact of heavy impacts and on major drops only. Constant heavy shake = noise, nausea, and amateur.

```ts
// Deterministic smooth noise (value noise with smoothstep), seeded per axis.
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smoothNoise = (t: number, seed: number) => { // returns -1 … 1, smooth in t
 const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
 return (hash(i + seed * 1000) * (1 - u) + hash(i + 1 + seed * 1000) * u) * 2 - 1;
};
const fbm = (t: number, seed: number) => // 2 octaves = more organic
 smoothNoise(t, seed) * 0.7 + smoothNoise(t * 2.3, seed + 7) * 0.3;

// Trauma from impact events: each event = { frame, amount }. Linear decay, pure function of frame.
const traumaAt = (f: number, events: { frame: number; amount: number }[], decayPerFrame = 0.12) =>
 Math.min(1, events.reduce((tr, e) => f < e.frame ? tr : tr + Math.max(0, e.amount - (f - e.frame) * decayPerFrame), 0));

// hand = 0 disables handheld breathing (use 1 for documentary/UGC styles).
const shakeAt = (f: number, fps: number, W: number, events: { frame: number; amount: number }[], hand = 0) => {
 const k = traumaAt(f, events) ** 2; // visible shake = trauma²
 const tHit = (f / fps) * 12; // 12 Hz impact noise
 const tHand = (f / fps) * 0.8; // 0.8 Hz handheld breathing
 return {
 x: fbm(tHit, 1) * k * 0.012 * W + fbm(tHand, 11) * 0.003 * W * hand,
 y: fbm(tHit, 2) * k * 0.012 * W + fbm(tHand, 12) * 0.003 * W * hand,
 roll: fbm(tHit, 3) * k * 1.2 + fbm(tHand, 13) * 0.35 * hand, // degrees
 };
};
```

### 9.12 Speed limits: judder & motion sickness

**The judder zone.** At low frame rates, a camera traveling at a *constant medium speed* across high-contrast detail (text, thin lines, edges) *judders*: it stutters instead of gliding. RED's rule of thumb for 24fps with a 180° shutter is to pan no faster than one full frame width every 7 seconds. In our terms, at 1920 px wide that's about 11 px/frame @24fps, 9 px/frame @30fps, and 4.6 px/frame @60fps. Higher frame rates reduce judder without slowing down. What to do:
- **Render at 60fps** whenever possible (the best fix).
- Sustained **linear** camera travel stays under ~1 frame width per 5–7 seconds (that's the drift). Anything faster is an **eased beat move** (short, with blur at its peak), not a long constant-speed pan.
- During fast travel, reduce fine high-contrast detail with motion blur and depth of field.

**Comfort limits (vertical phone viewing is close to the eyes):**
- Roll: at most ~8° per beat move, except deliberate spin transitions (which must be short, ≤ ½ beat, and blurred).
- No sustained oscillation of the camera (no springy camera with visible wobble, no continuous sway faster than ~1 Hz).
- No continuous high-frequency shake (only decaying impact trauma).
- No more than one large rotation and one large zoom happening at the same time.

### 9.13 The social-media camera playbook (patterns that actually work)

These are camera patterns used constantly in high-performing Reels, TikToks, Shorts and product ads. Use them when they fit the style:

1. **Punch-ins as attention resets.** A zoom resets the viewer's attention *without a cut*, which makes one shot feel like several. On static content (a talking head, a screen, a single layout), alternate framings every phrase: wide → punch-in (+15–25%) on the keyword → drift → ease back out (inOutCubic) at the next phrase. Each segment gets a different framing, so it feels like a multi-camera edit.
2. **The "snap push-in" on the beat.** A fast outExpo push-in of 15–30% in 6–10 frames, starting on the beat, with motion blur and an optional light trauma shake (0.2–0.4). It's the punchy, native-feeling social zoom. Use it on hooks, punchlines and beat drops.
3. **Hook camera.** Frame 0 is already moving: a crash zoom out of black or a fast push, never a camera at rest. The first camera beat lands within the first 0.5–1s.
4. **Zoom transitions.** Push hard into scene A (inQuint, the peak velocity at the cut), then continue the same push into scene B (outExpo from an oversized scale back to the normal one). There's one continuous zoom direction across the cut.
5. **Velocity-style energy.** A speed ramp (fast → slow-motion hang → fast) + a punch-in + trauma shake, all on the beat. Use it for hype, sports, fashion and music-driven edits (FAST mode only).
6. **UI / screen-recording camera.** The camera follows the active area (cursor, the focused element) with a spring (ζ 0.9–1), zooms 1.5–2.5× into each interaction, holds with drift while the action happens, then pulls out between steps. This is the smooth auto-zoom style popularized by modern screen-recording tools.
7. **Kinetic typography camera.** Place each phrase somewhere in a large world (offset, rotated 90°, scaled). The camera *travels* to each new phrase (inOutCubic/Quint, overlapping), so the text never just appears in a static frame. The camera move *is* the transition.
8. **Product / 3D card showcase.** Slow dolly-in + orbit 10–20° + strong Z-depth spacing + foreground occluders + a light sheen synced with the orbit. It's the premium Apple-like look: slow, continuous, never stopping.
9. **Breathing between sections.** Each section ends with a slow push-in and the next begins with a slight pull-back (or the reverse). The camera "breathes" with the structure.
10. **Seamless loops.** If the video loops, the camera state on the last frame (position, zoom, velocity direction) must match frame 0.

### 9.14 Choreography: camera + elements together

- **Same direction = speed amplified. Opposite directions = collision energy.** An element entering left while the camera pans right doubles the screen velocity. Use that for hits, and avoid it for calm content.
- **Check the combined screen velocity.** What the viewer sees is element motion + camera motion. Readability limit: while text must be read, its *on-screen* speed stays at drift level (≤ ~3% of the frame per second). Motion blur uses the combined velocity.
- **Hero entrance + camera:** either the camera **follows** (it starts 2–4 frames after the hero's entrance, with a softer curve, as follow-through) or it **anticipates** (it starts 2–6 frames *before*, to reveal where the hero will land). Never start both on the same frame (Axiom 5).
- **Impact sync:** a hero slam (ease-in) + a camera punch-in (outExpo) + trauma shake all trigger on the **same contact frame**. That's the one place where camera and element share a frame, because it's a single physical event, the impact, not two parallel starts.
- **Breath → hit:** before a big hit, the camera decelerates (its beat move settles, only the drift remains) for 4–12 frames, then punches in on the downbeat.
- **One hero, one camera intention.** The camera serves the current hero motion. If two things compete, the camera chooses one (Section 7.10).

### 9.15 Camera QA (add these to the automatic suite)

1. **Camera velocity > 0 on every frame** (drift included), and no camera dead frames.
2. **Every beat move is ≥ 15% of the frame (translate) or ≥ 12% (zoom),** or else it's classified as drift.
3. **Camera beat moves overlap** according to the Section 9.4 table, and the drift-only gaps stay within the limits for the mode.
4. **Camera beats are on the grid** (±1 frame, accent-frame rule).
5. **No visible reversal at speed;** direction changes happen during overlaps or in cuts.
6. **Coverage:** in every frame, the four frame corners map inside the world/background bounds (translation + zoom + roll + shake).
7. **Shake:** seeded, smooth noise; trauma decays to 0; no continuous high-frequency shake.
8. **Speed:** no sustained linear travel faster than the judder limit at the render fps; roll ≤ 8° per move (except spin transitions); combined text speed is at drift level while text is being read.
9. **Momentum across cuts:** the camera direction at the end of scene N matches the start of scene N+1 (or the reversal is deliberate and hidden).
10. **The final frame still moves.**

---

## 10. REALISTIC MOTION BLUR (mandatory)

Fast easing moves (outExpo, inQuint, inCirc, whip pans) cover large distances in 1–3 frames. Without motion blur they **strobe**: the eye sees separate sharp copies jumping across the screen instead of continuous motion. That is the #1 tell of amateur code animation.

Real footage never has this problem, because a real camera's shutter stays open for a fraction of each frame and records the object *smeared along its path*. Our job is to reproduce that physics, not to slap a generic blur filter on things.

### 10.1 The physics: what a real camera does

- **Exposure time per frame** = `(shutterAngle / 360) / fps`.
 At 180° and 30fps that is 1/60 s; at 180° and 60fps, 1/120 s.
- **Blur length (px)** = `velocity (px/frame) × shutterAngle / 360`.
 An element moving 80 px/frame at 180° gets a 40 px smear.
- The smear follows the **actual path** of each point during the exposure, so:
 - A translation gives a **directional** blur along the velocity vector.
 - A scale or zoom gives a **radial** blur away from the scale origin. Points far from the center smear more.
 - A rotation gives a **rotational** (arc) blur. Points far from the pivot smear more.
 - An eased move has **blur that changes every frame**, because velocity changes. An outExpo entrance is heavily blurred in its first 2–4 frames, then sharpens as it settles. An inCirc fall is sharp at first and smears hardest on the impact frame.
 - Anything **at rest has zero blur**, so text stays perfectly crisp when it lands.
 - Elements moving at different speeds (parallax layers, staggered items) each get their **own** blur.

**Any blur that doesn't obey these rules looks fake.** Examples: a constant blur amount, a blur that doesn't follow the motion direction, blur on static elements, Gaussian blur used to "fake" movement.

### 10.2 Shutter angle (how much blur)

| Shutter | Look | Use |
|---|---|---|
| 90° | Crisp, staccato, a bit strobey | Action/hyper-energetic edits, rarely |
| **180°** | **Natural cinema standard** | **Default for everything** |
| 225–270° | Smoother, softer, "premium" | Fast-tier videos with lots of expo moves, UI showcases |
| 360° | Dreamy, very smeared | Whip transitions, speed ramps, stylized moments |

Pick one shutter for the video. Raise it only for specific transition moments.

### 10.3 Method A (preferred, physically exact): sub-frame sampling

Render the scene at several moments *inside* the exposure window of each frame and average the results. This reproduces all the physics in 7.1 automatically: direction, curvature, radial and rotational blur, velocity changes, zero blur at rest, per-element blur, and correct opacity in the trails.

**Remotion:**

```tsx
import { CameraMotionBlur } from "@remotion/motion-blur";

<CameraMotionBlur shutterAngle={180} samples={12}>
 <Scene /> {/* everything inside must be deterministic per frame */}
</CameraMotionBlur>
```

- Wrap the **camera root** so that camera moves blur the whole frame and every layer blurs by its own speed (parallax for free).
- **Samples:** gaps between samples must be ≤ ~2–3 px, or you'll see "ghost copies" instead of a smooth smear. So `samples ≈ clamp(ceil(maxBlurLengthPx / 2.5), 8, 32)`. For example: max velocity 120 px/f at 180° → 60 px blur → 24 samples.
- It renders the scene `samples` times per frame, which is expensive. If render time matters, wrap only the sections or layers that move fast, and keep slow ambient layers outside.
- Requirements: everything inside must depend on `frame` only. No `Math.random()`, no state across frames, no CSS transitions.

**Canvas / WebGL / Three.js / Python (generic):**

```ts
// Render the frame as the average of N sub-frame renders across the exposure window.
// Trailing shutter: the exposure covers [f - shutter, f], like a real camera recording up to this moment.
function renderWithMotionBlur(f: number, shutterAngle = 180, samples = 12) {
 const exposure = shutterAngle / 360; // fraction of a frame
 accumulator.clear();
 for (let s = 0; s < samples; s++) {
 const subT = f - exposure * (s + 0.5) / samples; // sub-frame time (fractional frame)
 drawScene(subT); // the scene must accept fractional frames
 accumulator.add(currentImage, 1 / samples); // average in LINEAR light if possible
 }
 return accumulator.result();
}
```

- All animation functions must accept **fractional frames**. The easing is continuous, so this works naturally with the additive tweens in Section 6.3.
- Average in linear color space (convert from sRGB → linear → average → sRGB) for the most realistic bright trails. Averaging in sRGB is acceptable but slightly darker.

### 10.4 Method B (cheap approximation): velocity-driven blur per element

When sub-frame sampling is too expensive, compute the blur from each element's **actual velocity** on every frame.

```ts
// Velocity from the same functions that drive the animation (central difference).
const vel = (fn: (f: number) => number, f: number) => (fn(f + 0.5) - fn(f - 0.5));

const vx = vel(getX, frame), vy = vel(getY, frame); // px per frame
const speed = Math.hypot(vx, vy);
const blurLen = speed * (shutterAngle / 360); // px
const angle = Math.atan2(vy, vx); // direction of motion
const blurOn = blurLen > 1.5; // below that, keep it perfectly sharp
```

Apply it as a **directional** blur along `angle`:
- SVG filter: rotate a wrapper to `angle`, apply `<feGaussianBlur stdDeviation="{blurLen/2.5} 0"/>` (x-only), then rotate back. Or use the matrix/convolution approach.
- WebGL: a single-pass line-blur shader along the velocity vector with `blurLen` length.
- For **scale/zoom**: use a radial blur from the transform origin, strength ∝ scale velocity. For **rotation**: use an angular blur around the pivot, strength ∝ angular velocity.

Limitations: it blurs symmetrically, can't do curved paths, and gets overlaps between elements wrong. That's fine for UI and text moves. Use Method A for camera whips and anything that rotates or zooms hard.

**Never** use a plain, non-directional Gaussian blur "to simulate motion". That is a different effect: the entrance blur in Section 6.6 is a *focus/style* effect, not motion blur. You can combine both, but don't confuse them.

### 10.5 Motion blur rules checklist

- [ ] Blur comes from **velocity**, every frame. It's never a constant or keyframed amount.
- [ ] Blur follows the **direction** of motion (and the radial/rotational path for zoom and rotation).
- [ ] Elements at rest are **perfectly sharp**. Text is readable the moment it settles.
- [ ] The camera root is blurred, so camera moves smear the whole frame, scaled by each layer's parallax speed.
- [ ] Sample count is high enough that there are **no visible ghost copies** in the fastest frame. Check that frame specifically.
- [ ] One shutter angle for the whole video (180° default), with exceptions only for whips and speed ramps.
- [ ] After rendering, inspect the fastest frames of: the biggest outExpo entrance (its first 3 frames), every inCirc impact frame, and every whip pan.

---

## 11. THE OPTIONAL TOOLKIT: realism effects & seamless transitions

Everything above is mandatory. This section is a **menu**. Pick what fits the style and the energy map, apply it consistently (Axiom 10), and never add effects that fight the message. Each item says what it does, how to build it in code, and when to use it.

### 11.1 Realism enhancers (make motion feel physical)

| Effect | What it does | How to build it | Use when |
|---|---|---|---|
| **Squash & stretch** | Communicates speed, weight and elasticity | scaleY/scaleX ∝ velocity and impact, area preserved (Section 3.3) | Bounces, impacts, pops, playful styles. Subtle (≤ 5%) for premium |
| **Anticipation** | A small opposite move before a big move shows intent and makes the big move read stronger | inBack, or a separate inOutQuad wind-up of 5–10% of the distance, ½ beat before the launch | Launches, big exits, playful reveals, jumps |
| **Follow-through & drag** | Parts of an object keep moving after the body stops | Children +2–4f delay; rotation lean into the move, settling with a spring (Section 6.6) | Cards with content, objects with parts, characters |
| **Arcs** | Natural motion paths curve | Per-axis curves or a perpendicular sin bump (Section 4.1) | Any move larger than ~20% of the frame |
| **Elevation shadows** | Sells depth and height | Shadow offset, blur and spread ↑ and opacity ↓ as the element lifts (scale ↑, y ↓). The shadow shrinks and sharpens on contact | UI cards, drops, lifts, product shots |
| **Depth of field** | Separates the layers, cinematic focus | Blur ∝ \|z − focusZ\|. Rack focus (focusZ animates with inOutCubic) in transitions | Cinematic or slow mode, 3D-ish scenes, highlighting the hero |
| **Parallax** | Real space | Layers move by camera × depth factor (Section 9.9) | Always, whenever the camera moves |
| **3D perspective tilt** | Physical, premium objects | rotateX/rotateY ≤ 15–25°, perspective 1000–2000px, inOutCubic or spring ζ 0.8 | Device mockups, cards, UI showcases |
| **Light sheen / specular sweep** | Glass or metal surfaces reacting to motion | A diagonal gradient sweeping across with inOutCubic, synced to rotation or entrance; opacity 10–30% | Cards, devices, logos, premium |
| **Impact camera shake** | Weight on a hit | Decaying noise (Section 4.3, F6), only on the first contact of heavy impacts | Slams, drops, bass hits |
| **Particles / dust on contact** | Physical evidence of the impact | Spawn at the contact frame, outExpo outward, gravity on the way down, fade with inQuad | Slams, drops, heavy landings |
| **Velocity-driven chromatic aberration** | Energy at high speed | RGB split ∝ velocity (0 at rest, 2–6px at peak), along the motion direction | FAST mode, tech or hype styles, whips. Never at rest |
| **Speed lines / smear frames** | Cartoon speed | 1–2 frame smear (stretch ×1.5–3 along velocity) at peak speed | Playful or cartoon only |
| **Trails / echoes** | Visual momentum | Repeat the element at t−1…t−4 frames with decreasing opacity | Stylized, energetic, logo stings |
| **Glow / bloom pulse on hits** | Emphasis synced to audio | Brightness outExpo 3f, then inOutQuad decay 12–15f | Beat hits, reveals |
| **Film grain / noise (2–4%)** | Unifies layers, kills banding, adds texture | Animated noise overlay, a new seed every frame | Cinematic or brand styles; any big gradients |
| **Gradient & light drift** | Living backgrounds (Axiom 2) | A slow hue or position shift of background gradients (linear or inOutSine, 8–20s period) | Every video with a flat background |
| **Sound design sync** | Motion feels "real" when it has sound | Whoosh peak = peak-velocity frame; impact sound = contact frame; pop = start of an outBack; risers end on the hit | If you're adding sound effects |

### 11.2 Seamless transitions catalogue

**Universal transition laws:**
1. The **cut point sits at peak velocity**, where motion blur hides the seam.
2. The **direction of motion is preserved** across the cut (Axiom 9).
3. The outgoing side uses the **in-family** and the incoming side uses the **out-family** (Section 4.3, G). They overlap at 60–80%.
4. The transition's accent lands on a **bar or phrase downbeat** (Section 7.11).
5. The camera keeps moving through it. There's **no static frame**, even at the cut.
6. Duration by tier: FAST ½ beat, MEDIUM 1 beat, SLOW 2 beats.

| Transition | How it works | Curves | Best for |
|---|---|---|---|
| **Whip pan** | The camera whips out of scene A and into B in the same direction; the cut happens at peak velocity | inQuint out → outExpo in; shutter 360°; optional directional blur boost | FAST, energetic, scene changes |
| **Zoom-through** | The camera pushes into an element of A (a letter, a screen, a shape) until it fills the frame; its interior *is* scene B | Camera scale inQuint (exponential feel) into the element, then outExpo as B settles; blur at peak | Product → feature, "go deeper" moments |
| **Shared-element morph** | An element of A morphs (position, size, radius, color) into an element of B | inOutQuint or spring ζ 0.85; the other elements of A exit with a stagger, B's elements enter with a stagger at +50% | UI flows, card → detail, premium |
| **Match cut / shape match** | A shape in A matches a shape in B at the same position and scale, and you cut on the match | Both moving the same direction at the cut; inOut curves around it | Elegant storytelling, logos |
| **Push** | A and B are adjacent; both move together, so B pushes A out | inOutQuint (one curve for both), with motion blur | Carousels, step-by-step, chapters |
| **Mask / wipe reveal** | A shape or text mask expands to reveal B | Mask scale/position outExpo; feathered edge 2–8px; the mask edge leads with slight overshoot (spring ζ 0.8) | Clean, graphic, branded |
| **Object-led wipe** | A moving element (a bar, a shape, a hand, a product) crosses the frame and covers the cut | The object uses inOutCubic/Quint; the cut happens when it covers 100% of the frame | Organic, product-led |
| **Card shrink** | Scene A scales down into a card (radius ↑, shadow ↑) and slides away while B enters | Scale outQuart, slide inCubic; B outExpo | UI, app showcases |
| **Spin / roll** | The camera rolls 90–180° through the cut | inOutQuint + 360° blur | Energetic, playful |
| **Light flash / leak** | A 2–6 frame brightness peak covers the cut | Flash in outExpo 2f, out inOutQuad 6–10f, on the downbeat | Beat drops, reveals |
| **Motion dissolve** | A crossfade *while both shots move in the same direction* | Opacity inOutCubic over 1–2 beats; continuous camera in both | SLOW or cinematic only |
| **Glitch / digital** | 2–6 frames of slicing, RGB split and offset blocks | Stepped (deliberately non-eased) offsets, seeded | Tech, hype (FAST). Use sparingly |
| **Dip (never static)** | A fade through a color with motion continuing underneath | Fade inOutQuad; the camera keeps drifting | Chapter breaks in SLOW mode |

**Forbidden transitions:** hard cuts between two *static* frames; crossfades between still images with no motion; any transition that reverses direction by accident; transitions placed off the grid.

### 11.3 Frame rate & smoothness

- **60fps** is the default for UI, typography and motion graphics: it's smoother, and fast expo or circ moves stay clean.
- **24/30fps** for a cinematic feel, and only *with* motion blur.
- Never animate "on 2s" (holding values for 2 frames) unless it's a deliberate stylized or stop-motion look.
- Evaluate all easing on **continuous (fractional) time**. Never round intermediate values to whole pixels during motion (that causes stair-stepping on slow drifts). Round only when the motion is at rest, if you need pixel-sharpness.

---

## 12. PRODUCTION WORKFLOW (from input to a delivered video)

Follow these steps in order on every video. Don't skip steps because a video is "simple": the steps are what keep a simple video professional.

### 12.1 The steps

1. **Intake & analysis** (Section 7.13): read the request, the script, and the brand. Analyze the audio (beats, word timestamps, pauses) and any footage (cuts, motion direction). Find the emotion and the message first (Murch: emotion > story > rhythm).
2. **Pacing Profile** (Section 7.2): mode, tempo, beat grid, duration palette, energy map, house style.
3. **Beat sheet**: split the video into scenes and beats on the grid. One visual idea per spoken idea. Mark the hook, the builds, the breaths, the climax and the resolve.
4. **Motion score** (Section 12.3): every motion with its start, duration, curve, reason, handoff and stagger. This is where the axioms are enforced *on paper*.
5. **Build** with the shared library: `easing.ts` (Sections 1 and 3), additive tweens (6.3), stagger helpers (6.5), the camera rig (9), motion blur (10). One source of truth for curves and timings: no magic numbers scattered through components.
6. **Automatic QA** (Section 12.2): run every check. Fix and re-run until all pass.
7. **Visual review**: render the key frames and a contact sheet of the fastest frames (Section 10.5). Watch the full video with sound and muted (Section 7.14). Fix what feels off. Feeling beats numbers, but you have to explain any deviation.
8. **Deliver**, with a short note of the pacing mode, the house style, and any deliberate exceptions.

### 12.2 Automatic QA suite (run before delivering)

Build the animation so that the state of every element is a pure function of the frame. Then these checks are simple loops:

```ts
// 1) Dead frames (Axiom 2) → must return []
findDeadFrames(totalFrames, getStateAt); // Section 8.3

// 2) Handoff violations (Axioms 3 & 4)
// For each element, sort its tweens by start. For consecutive pairs A → B on the same element:
// - if A is in-family (inQuad/inCubic/inQuint/inCirc/inBack/bounce-fall) and B.start < A.start + A.dur → ERROR
// - if A is out/inOut/spring and B.start >= A.start + A.dur → ERROR (no overlap: A→stop→B)
// - if B.start is outside the allowed handoff window (Sections 6.2 / 3.6) → WARN
function checkHandoffs(elements: { id: string; tweens: (Tween & { family: string })[] }[]) { /* … */ }

// 3) Sync starts (Axiom 5): group tweens by (property, curve, duration).
// Two different elements starting the same motion on the same frame → ERROR.

// 4) Linear on a primary move (Axiom 1) → ERROR, unless whitelisted (drift, spin, ticker, time-remap).

// 5) Overshoot on forbidden properties (Axiom 12): opacity outside [0,1], blur < 0,
// counters/data values exceeding their target → ERROR.

// 6) Grid alignment, duration palette, holds, energy (Section 7.14).

// 7) Camera (Axiom 8): run the full camera QA in Section 9.15 (velocity > 0 every frame, move sizes,
// overlaps, grid, coverage/overscan, shake, judder & comfort limits, momentum across cuts).

// 8) Motion blur (Axiom 6): enabled; samples sufficient for the max velocity (Section 10.3).

// 9) Velocity graph: plot |velocity| per frame for the hero element and the camera (PNG).
// Look for: spikes without blur, flat zero segments (dead), abrupt velocity jumps
// that aren't intentional ease-out starts or contacts.
```

Report the results in your delivery note: "QA: 0 dead frames, 0 handoff errors, 0 sync starts, all events on grid ±1f."

### 12.3 The motion score (write it before coding)

Before writing components, write a **motion score**: a table of every motion in the video. This forces correct overlaps and curve choices.

```
PACING PROFILE → (full template in Section 7.2)
Mode: VARIABLE | FPS: 60 | Tier: MEDIUM | BPM: 100 (beat = 0.6s = 36f) | Palette: {½, 1, 1½, 2} beats
Energy map: hook 5 → body 3 → reveal 4 → climax 5 → outro 2

| # | Element | Property | Start | Dur | Δ | Curve | Why | Handoff rule |
|---|--------------|-----------|-------|-----|------------|------------|----------------------------|---------------------|
| 1 | Camera | scale | 0 | 600 | 1.00→1.08 | linear | base drift, always on | — |
| 2 | Title | y | 0 | 36 | +80→0 | outExpo | confident entrance | next @50% → f18 |
| 3 | Title | opacity | 0 | 12 | 0→1 | outQuad | secondary of #2 | — |
| 4 | Title | scale | 18 | 30 | 1→1.15 | outQuart | emphasis on VO word | next @60% → f36 |
| 5 | Camera | x | 36 | 54 | 0→-600 | inOutCubic | travel to section 2 | next cam @72% → f75 |
| 6 | Title | x (exit) | 40 | 18 | 0→-900 | inCubic | leaves; IN-curve → no early | ends f58, no handoff|
| 7 | Card A | y | 50 | 36 | +120→0 | outExpo | enters while #6 exits | different element ✓ |
...
```

Then verify the score:
- [ ] Every same-element handoff after an **out** or **in-out** curve is within the Section 6.2 range.
- [ ] No same-element motion starts before an **ease-in** motion ends (Section 6.4).
- [ ] Every ease-in landing has an impact reaction, an exit, or a deliberate hold.
- [ ] A primary event starts at least every 0.5–1.0s.
- [ ] The camera has base drift for the whole video, and its moves overlap.
- [ ] Every camera move is ≥ 15% of the frame (translate) or ≥ 12% (zoom), or it's a drift.
- [ ] Every group of elements doing the same motion has an offset/stagger (no two start on the same frame), and the total spread is ≤ 1× item duration.
- [ ] Velocity-based motion blur is on (sub-frame sampling preferred), with no ghosting in the fastest frames.
- [ ] Momentum direction is preserved across transitions.
- [ ] A Pacing Profile is declared (mode, grid, duration palette, energy map, house style) (Section 7.2).
- [ ] Every primary event's accent frame is on the grid (±1f) or on its VO word onset (0–2f early, never late) (Sections 7.4–7.5).
- [ ] All primary durations come from the duration palette; the same action uses the same timing everywhere.
- [ ] Every text element meets its minimum readable hold (Section 7.6).
- [ ] The energy map is respected: hook, builds, breaths before hits, climax, resolve (Sections 7.8–7.9).
- [ ] One hero motion at a time; the next event starts where the eye already is (Section 7.10).
- [ ] Every combination has one lead property; overshoot lives on one property only (Section 4.1).
- [ ] Every bounce has a surface, parabolic arcs, geometric energy loss, and squash on contact (Section 3.3).
- [ ] Opacity, blur, color, counters and data values never overshoot (Axiom 12).
- [ ] Transitions cut at peak velocity, keep the direction, and land on a downbeat (Section 11.2).
- [ ] The camera has its own lane in the motion score: drift for the whole video, every beat move with a motive, overlapping beat moves, and speed and size matched to the energy map (Sections 9.4–9.8).
- [ ] Zooms are animated in log space and pivot on the intended subject; there's enough overscan for roll and shake (Sections 9.3 and 9.6).
- [ ] The automatic QA suite passes (Section 12.2).

---

## 13. ANTI-PATTERNS (never do these)

- ❌ `linear` on primary moves (allowed only for drifts, rotations of loaders, and opacity in some cases).
- ❌ A → full stop → B. Anything that waits for 100% of an out-curve before the next action.
- ❌ Starting a new motion on the same element in the middle of an ease-in (it steals the impact and reads as a glitch).
- ❌ Re-targeting a running animation from its current value without velocity matching. Use additive layers instead.
- ❌ Several elements starting the same motion on the same frame (always offset them, Section 6.5).
- ❌ Stagger spreads so long that the viewer waits for the last item.
- ❌ `Math.random()` for stagger jitter (use seeded, deterministic randomness).
- ❌ Fake motion blur: a constant or keyframed Gaussian blur, or blur that ignores the direction of motion.
- ❌ Too few motion blur samples (visible ghost copies).
- ❌ Scale from 0 for everything.
- ❌ Tiny camera moves (2–5% of the frame) that read as jitter.
- ❌ A frozen frame "to let the viewer read". Use a living hold instead.
- ❌ Mixing too many curve families in one shot. Pick a **house style**: for example outExpo for entrances, inCubic for exits, inOutCubic for moves and the camera. Use others only with a reason.
- ❌ Slow-tier ease-in exits (they feel laggy).
- ❌ Fast moves without motion blur.
- ❌ Easing with bezier approximations when the exact function is available (expo and circ lose their character).
- ❌ Animating without a declared Pacing Profile or beat grid.
- ❌ Random durations and random gaps between events (they destroy rhythm even when each motion looks fine).
- ❌ Visual accents that land *after* the spoken word or the beat.
- ❌ Text that leaves before it can be read, or holds that freeze instead of living.
- ❌ Two hero motions at the same time in different corners (split attention).
- ❌ A flat energy level for the whole video (no builds, no breaths, no climax).
- ❌ A slow fade-in from black, or a static opening, in short-form content.
- ❌ Ending on a frozen frame.
- ❌ Bounce in mid-air, bounces with even timing, or smooth turns at the contact point.
- ❌ Overshoot on opacity, blur, counters or data values; springy exits; a wobbling camera.
- ❌ Elastic or cartoon bounce in a serious, luxury or corporate video.
- ❌ Overshoot on several properties of the same element at once.
- ❌ Straight-line paths for long moves (use arcs).
- ❌ Transitions that cut at low velocity, reverse direction, or sit off the grid.
- ❌ Stacking every effect from the toolkit. Pick a style and stay consistent.
- ❌ A camera that parks between moves (move → hold → move), or starts from rest on frame 0.
- ❌ Camera moves with no motive, or a camera that follows every small element.
- ❌ Zooming around the wrong pivot, so the subject slides away during a punch-in.
- ❌ Linear zoom values instead of log-space zoom; changing parallax factors mid-move.
- ❌ Showing the edge of the world (no overscan for translation, roll or shake).
- ❌ Per-frame random shake, continuous high-frequency jitter, or shaking individual layers instead of the camera.
- ❌ Long constant-speed medium pans at 24/30fps (judder); a springy or wobbling camera; big roll and big zoom at the same moment.
- ❌ The same camera speed for the whole video regardless of the energy map.

---

## 14. ONE-SCREEN CHEAT SHEET

```
ENTRANCE / PUSHED UP / POP ...... outExpo (fast 0.35s | med 0.6s | slow 1.0s) hand off @50%
SOFT ENTRANCE / HEAVY OBJECT ..... outQuart (0.3 | 0.5 | 0.8) hand off @60%
GENTLE / THROWN UP / SECONDARY ... outQuad (0.25 | 0.4 | 0.7) hand off @70%
EXIT ............................. inCubic (0.25 | 0.4 | 0.6) NO early handoff
DRAMATIC EXIT / SUCKED AWAY ...... inQuint (0.3 | 0.5 | 0.8) NO early handoff
FALL → IMPACT / SLAM ............. inCirc (0.25 | 0.4 | 0.6) land → react on impact frame
A→B MOVE (universal) ............. inOutCubic(0.4 | 0.7 | 1.2) hand off @72%
SOFT REPOSITION .................. inOutQuad (0.35 | 0.6 | 1.0) hand off @75%
CINEMATIC / BIG TRANSITION ....... inOutQuint(0.5 | 0.9 | 1.5) hand off @68%
SPEED RAMP / PASS-THROUGH ........ outIn* (rare spice)
CAMERA ........................... drift always + inOutCubic/Quint moves ≥15% frame, overlap @65–75%
CAMERA RIG ...................... 5 additive layers: drift | beat moves | follow | operator settle | shake; zoom in log space
CAMERA × PACING ................. energy 5: a beat move every 1–2 beats, 30–60% | 3: every 1–2 bars, 15–30% | 1–2: long glides + drift
CAMERA SHAKE .................... smooth seeded noise × trauma² ; handheld 0.3–1.5 Hz | impact 8–15 Hz decaying 4–10f
SOCIAL CAMERA ................... punch-in on keywords (+15–25%), snap push-in on beats, moving from frame 0, zoom-through cuts

POP / ICON / BADGE .............. outBack s1.2–1.7 (0.35 | 0.5 | 0.8) or spring ζ0.55–0.7 hand off after the overshoot peak
PHYSICAL UI / MORPH ............. spring ζ0.7–0.85 (settle 0.4 | 0.7 | 1.1)
PLAYFUL WOBBLE .................. elastic = spring ζ0.2–0.4 on scale/rotation only
DROP ONTO A SURFACE ............. makeBounce(e): heavy 0.25 | standard 0.5 | rubber 0.7; squash on contact
ANTICIPATION .................... inBack s1.0–1.7 (wind-up 4–10%)
GROUPS ........................... offset 8–30% of item duration (chars 1f, words 2–3f, cards 3–5f @30fps), spread ≤ 1× duration
PACING .......................... declare the profile; beat grid = law; palette {¼,½,1,2} beats; 3+1 variation
ACCENT ON BEAT .................. out → start frame | in → end frame | inOut transition → midpoint
VO SYNC ......................... the visual lands on the word onset or 1–2f early, never late
MOTION BLUR ...................... from velocity, 180° shutter, sub-frame sampling, sharp at rest

OUT-CURVES HAND OFF EARLY. IN-CURVES LAND, THEN REACT.
THE BEAT GRID IS THE LAW OF TIME. BOUNCE NEEDS A REASON.
NOTHING STARTS IN SYNC. EVERYTHING FAST SMEARS LIKE A REAL CAMERA.
EVERY FRAME MOVES. THE CAMERA NEVER PARKS. ADDITIVE LAYERS ALWAYS.
```

---

## 15. FINAL MESSAGE TO CLAUDE

Claude, this file is the motion brain for this project. Here's what it asks of you:

**You are not animating properties. You are directing physics, rhythm and emotion.** Every element in the video is a physical object with mass, momentum and a reason to move. Every motion is a note in a piece of music. Every scene serves a feeling and a message.

Before you write any code:
- Understand the emotion and the message first, then the story, then the rhythm.
- Analyze the input: beats, words, pauses, cuts.
- Write the Pacing Profile and the motion score.

While you build:
- **Every motion has an easing curve, chosen for its feeling.** Never by default.
- **Every frame moves.** Holds are alive, the camera always drifts, and the ending still breathes.
- **Every sequence overlaps.** Out-curves hand off early. In-curves land, then react.
- **Nothing starts in sync.** Groups ripple as one wave.
- **Every fast motion smears** with velocity-based motion blur.
- **Everything lives on the beat grid.** One duration palette, one motion language, deliberate contrast.
- **The camera is a living operator.** Big, continuous, layered, with parallax.
- **The bounce has a reason.** Elasticity, momentum or a surface, with physically correct arcs, contacts and squash.
- **Transitions are invisible.** Cut at peak velocity, keep the direction, land on the downbeat.

Before you deliver:
- Run the full QA suite.
- Review the fastest frames.
- Watch it with sound and muted.
- If any part feels mechanical, find which axiom it breaks and fix it.

The standard is not "an AI-made animation that looks good". The standard is **motion that a top motion designer would study frame by frame to understand how it was made**: so fluid that the viewer never notices the technique, only the feeling.

Follow every instruction in this file, every time. When the file gives you a choice, choose deliberately and keep it consistent. When something isn't covered, apply the spirit of the axioms: physics, continuity, rhythm, intention.

**Now make it move like nothing they've seen.**
