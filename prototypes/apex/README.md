# APEX — motion prototype 04

A night drive through the story of ashik.co, built around one thesis:

> **Your scroll is the throttle.**

## v4 — THE CITY NIGHT DRIVE (current)

The synthesis of everything before it: v2's thesis (a real DRIVE with
a chase camera through story-measured geography) rendered with v3's
physically-based night, driven by the real hero model. The city is
generated along the measured story path (`js/stage/city.js`) —
instanced window-lit towers, streetlamps, an underpass with strip
lights for BELIEVE, the hard right between the tallest towers for
NOW, a ramp onto an elevated highway over the rooftops for FUEL, and
a summit overlook against a skyline that fog can't touch. The
Revuelto (`js/stage/vehicle.js`) drives it with working SpotLight
headlights, a brake-glow wash, name-matched wheel spin, and
curvature banking; embers ride with the car. Everything repeated is
instanced; the only real lights in the whole city are the car's own.

`?flip=1` spins the model 180° if a swapped-in GLB faces backwards;
`__apex.freeze/heat/step/probe` remain the tuning + verification
handles. The v3 showroom (`js/stage/stage.js`) stays in the tree,
unreferenced, as does the v1/v2 hand-rolled renderer.

**Realism pass** (same file, all instanced, nothing per-frame):
tiered towers with rooftop clutter, water tanks, and red air
beacons; four floor-banded window textures with per-instance facade
tint; sidewalks and curbs; glazed shopfront bays, wall-mounted neon
sign boxes, and a handful of billboards at street level; parapet
crown lighting on a few roofs; a pool of lamplight under every
streetlight; cross-street glows deep in the building gaps; faint
oil stains on a worn, tire-tracked road; and a light-pollution sky
dome with sparse stars — city night is never black. (Parked cars
and crosswalks were tried and cut: primitives-as-cars read as
debris, and zebra stripes without intersections read as glitches.)

Two structural guarantees, learned the hard way: every subsystem
draws from its **own seeded random stream**, so editing one feature
can never reshuffle another; and every building and streetlight is
checked against the road as a **global polyline** — on the hard
corner the road wraps around the block, and a tower 17 m from its
own segment can otherwise stand on the far leg. Rejected placements
leave natural corner plazas.

## v3 — THE NIGHT STAGE (superseded by v4)

v3 replaces the hand-rolled renderer with a physically-based night
set (three.js r185, vendored — no CDN, no build step): ACES tone
mapping, bloom, a studio reflection environment (three's
RoomEnvironment prefiltered to an env map — clearcoat reflections
only come from `scene.environment`, so this is where the showroom
highlights live), a satin-black floor, warm ember key/rim spots,
rising embers, and a city glow that wakes at the summit. The scroll
now choreographs **one continuous camera orbit** around a parked
car — each story zone is a shot: front three-quarter → profile →
low rear-quarter → dead rear → high silhouette → the wide summit,
where the car itself turns toward the city.

### The hero model (one manual step — needs your login)

The stage is built for **[Free Lamborghini Revuelto](https://sketchfab.com/3d-models/free-lamborghini-revuelto-cf52245eb68f48daa909c7ad2a8deaa3)**
by ALIEEEN (CC Attribution 4.0; the author allows commercial and
personal use). Sketchfab downloads require a free account, so:

1. Log in to Sketchfab and open the model page above.
2. Download → **glTF Binary (.glb)**.
3. Drop the file at **`prototypes/apex/assets/models/revuelto.glb`**.
4. Reload — the loader normalizes scale/orientation, re-shades the
   materials (clearcoat paint, glass, tires, emissive lamps), and the
   clay stand-in swaps out automatically. No code changes.

Until then a **clay stand-in** (the v2 wedge, extruded, in satin
black) holds the stage so lighting and choreography can be judged;
a chip in the corner says so. Attribution line to ship with the
real site: *"Lamborghini Revuelto 3D model by ALIEEEN (Sketchfab),
CC-BY 4.0."* It is a fan-made replica of a trademarked design —
normal for a personal portfolio, noted for the record.

### Assets & licenses (v3)

- `vendor/three/` — three.js r185 + addons, MIT (~3 MB source,
  ~170 KB gzipped over the wire).
- `assets/hdri/moonless_golf_2k.hdr` — Poly Haven, CC0 (6.4 MB;
  currently unused — kept for an outdoor-night variant of the
  reflections; the active environment is generated in-code).
- `assets/models/revuelto.glb` — you supply (see above), CC-BY 4.0.
- The v1/v2 hand-rolled renderer (`js/engine/mat.js`, `js/engine/gl.js`,
  `js/scene/*`) stays in the tree unreferenced — prototypes/ is not
  yet committed to git, so the files themselves are the history.

---

## v1/v2 — the hand-rolled drive (superseded, docs kept below)

The page is a plain, readable six-beat story in DOM. Behind it, one
continuous 3D night drive renders in hand-rolled WebGL — no three.js,
no libraries: spline math, five shaders, a camera rig, a car. The road
is generated *from the measured story sections*, so scenery and copy
stay in sync at any viewport.

**v2 — shot like film, not a game.** The neon-wireframe first pass
now has a real world under it: solid asphalt, tunnel walls the
headlights wash over, a satin-black car body that occludes (depth
pass), retroreflective lane paint that flares only where the beams
reach, a sky with air in it, and a longer lens. What still glows is
either a fixture, a reflection, or the car itself.

| beat | scroll chapter | what the night does |
|---|---|---|
| 00 ignition | the hero | the car draws itself out of the dark on the starting grid — beauty shot, parked, `GEAR P` |
| 01 who | the straight | flat out under highway gantries |
| 02 believe | **the tunnel** | a long sweep through pulsing hexagonal hoops — light runs through them front to back |
| 03 now | **the corner** | a hard right-hander; gold cones hug the inside, chevrons guard the outside; the car banks in |
| 04 fuel | the climb | the road gains ~30 units of sky; embers thicken |
| 05 say hi | **the summit** | the road flattens and ends at an overlook above a city of lights; the car stops — and the scissor doors open. *"The door's open."* |

And everywhere: **scroll velocity is heat.** Move fast and the
tail-light trails stretch, gold speed-streaks rake past the camera,
the lens widens, embers climb faster, and the HUD reads real values —
`GEAR 4 · 281 KM/H · APEX 62%`. Stop, and the night cools back to a
parked calm. Scrolling is never hijacked; the camera reads a damped
copy of `scrollY`, exactly like the sibling prototypes.

## The car

An **original wedge supercar** — an homage to the genre Lamborghini
defines, not a replica of any real car: no badge, no name, no copied
surface. The homage elements: the single unbroken wedge line from
nose to tail, hexagonal arches over open wheel wells, dark disc
wheels with thin gold rims, Y-shaped taillight signatures, a
center-exit hex exhaust, a fixed wing — and scissor doors that rotate
open around their front hinge at the summit. Built in two layers
(`js/scene/car.js`): satin-black opaque panels that occlude like a
real body, and a pruned set of lit edges + light signatures over
them — a night shoot, with headlight cones that throw an actual pool
onto the asphalt ahead and an ember ground-glow beneath.

```
prototypes/apex/
├── index.html          the story — readable with JavaScript disabled
├── css/
│   ├── tokens.css      brand tokens mirrored from production (Night)
│   └── main.css        type, sticky zones, HUD, verbs, reduced motion
└── js/
    ├── main.js         boot, scroll→heat, camera rig, HUD, __apex debug
    ├── utils.js        math + env helpers (+ seeded PRNG — the world
    │                   is built, not rolled: identical every load)
    ├── engine/
    │   ├── ticker.js   THE requestAnimationFrame loop (one per page)
    │   ├── mat.js      vec3/mat4, Catmull-Rom + arc-length spline
    │   └── gl.js       context/program/mesh helpers, honest errors
    └── scene/
        ├── path.js     the drive, generated from measured sections
        ├── car.js      the wedge, segment by segment
        ├── world.js    road, gantries, hex tunnel, cones, ridge,
        │               stars, city, embers, speed streaks
        └── scene.js    fat-line + point shaders, additive over night
```

## Run it

```bash
cd prototypes/apex
python3 -m http.server 4176
# → http://localhost:4176
```

There is also a `proto-apex` entry in `.claude/launch.json`.

Debug hooks (also used by the verification workflow):

- `/?p=0.62` — deep-link any point of the drive
- `/?reduced=1` — preview the reduced-motion design without OS settings
- `window.__apex` — `freeze(p)` / `unfreeze()` pins the camera;
  `heat(v)` / `heat(null)` pins the speed effects; `step(dt, n)`
  advances frames manually (hidden tabs never fire rAF);
  `probe(p)` returns camera/path numbers; `.state` reads live values

## How it works

**Four passes.** (1) A sky gradient — the night is never a void;
(2) opaque surfaces with a depth buffer: the asphalt ribbon, tunnel
walls, and the car's body panels, lit by vertex-baked ambient plus
the car's own headlight pool (with retroreflective aggregate glinting
in the asphalt), fogged toward the horizon rather than to black;
(3–4) additive light on top, depth-tested against those surfaces:
beams (headlight cones, city haze), fat lines (each segment expands
to two screen-space triangles with a warm tube falloff — GL_LINES is
1px on most GPUs, light needs body), and points. A near-camera fade
keeps any line passing under the eye from burning across the frame.
~8 draw calls.

**Kind 5 — retroreflective.** Lane dashes, edge lines, post chips and
chevrons carry almost no light of their own; the line shader flares
them by distance to the car, so paint lights up as the headlights
reach it and falls dark behind — the single most "real night road"
cue there is.

**The road is the layout.** At boot (and on resize, and when fonts
land), the six sections' offsets are measured into fractions of the
scroll range; `path.js` walks a heading vector zone by zone — straight,
sweep, hard right, climb, plateau — emitting control points that a
Catmull-Rom spline with arc-length lookup turns into one continuous
road. Copy and scenery can't drift apart, because they are the same
measurement.

**Segment kinds** let one shader animate everything without touching
buffers: tunnel hexes pulse along their path distance; camera-space
streaks slide with travel and fade in with speed; tail-light trails
stretch behind the car; door segments rotate around the hinge as
`u_door` rises. The car's own segments carry a 0→1 build order, so
arrival is a draw-on — the car assembles from light, structure first,
lights last (~1.7s), while the copy rises in production's own idiom.

**The camera is three poses, blended.** A parked front-three-quarter
beauty shot (which faces *back* up the road), a chase camera 8.5 units
behind the car with banking and a touch of speed-shake, and a summit
overlook that swings to the driver's side to watch the doors. Weights
come from smoothsteps over the measured fractions; pointer parallax
(fine pointers, full-motion only) leans the passenger, never the page.

**Heat model** (same shape as the sibling prototypes): damped
`|scrollY velocity|`, fast attack (λ6), slow cool (λ0.85) — embers
linger about two seconds after you stop. Heat feeds trail stretch,
streak alpha, ember rise, line brightness, FOV, and the HUD's km/h.

## Accessibility

- **Scroll is sovereign** — native scrolling, native anchors (the hero
  CTAs literally drive you there via CSS smooth scroll), scrollbar and
  keyboard untouched.
- **Reduced motion is a design, not a kill switch**: the page arrives
  composed (no draw-on, no rises), the drive renders as *still frames
  that track your place in the story*, heat is pinned to zero (no
  streaks, no trails, frozen embers), doors set by position rather
  than animation, HUD hidden, smooth scroll off. Honoured live via
  `matchMedia`; the footer reports it truthfully.
- **No-JS parity**: complete, readable story over the CSS night
  gradient; a safety animation reveals the hero if the module dies
  after the head gate ran. No WebGL → same CSS night (`html.gl-dead`),
  full story intact. Context loss → calm fallback, no flicker-restore.
- Semantic landmarks, skip link, visible focus rings; the canvas and
  HUD are `aria-hidden`; all decorative layers are `pointer-events:
  none`.

## Deliberate rule-breaks (this is the "go crazy" prototype)

Measured against DESIGN-LANGUAGE.md, this piece knowingly breaks more
rules than any sibling — by explicit request. For the record:

1. **WebGL is the whole piece**, not one earned moment (§10 allows
   one). firekeeper and landing-animation each already spend that
   exception once; this spends it continuously.
2. **Continuous ambient motion** (ember drift, tunnel pulse, HUD
   ticking) exceeds the five-verb vocabulary's Drift budget.
3. **Choreography over 600ms**: the arrival draw-on is ~1.7s; the
   door-opening is scroll-gated rather than time-capped.
4. **Decorative geometry** (a car! a tunnel! a city!) — far beyond
   "depth is light + CSS only."
5. **A persistent per-frame loop** even at rest (the night breathes).
   Idle cost is 3 draw calls of ~6.5k vertices and a handful of damps —
   trivial for any GPU this decade, but not zero, and far from the
   production site's zero-JS-at-rest posture.

Not broken, even here: scroll hijacking (never), reduced-motion parity
(kept), no-JS readability (kept), brand palette and type (kept),
trademarks (an homage silhouette, no badges).

## Known limits

- The zone↔scenery sync is only as good as the section measurements;
  extreme font-swap layout shifts re-measure correctly, but a resize
  mid-drive rebuilds the world buffer (~5ms) on a 140ms debounce.
- Surfaces occlude correctly (depth pass), but additive light never
  occludes other light — two glows overlapping always sum. At this
  density it reads as bloom, not soup.
- The banking model is curvature × speed with a clamp — it reads
  right, but it is choreography, not vehicle dynamics.
- Verified in Chromium; Safari/Firefox untested in this pass (WebGL1
  + no extensions used, so the surface area is small).
