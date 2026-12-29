# Game & Simulation Engine Architecture course plan

## Audience and scope

Fieldbook ID `game-simulation-engine-architecture`. The earlier roadmap name `game-engineering` was unpublished. Teach STEM professionals who can follow functions, arrays, records and loops in JavaScript, convert seconds to milliseconds, and read a simple graph. TypeScript examples add state and interface types as needed. C++ and C# examples translate specific ownership and storage decisions. The course introduces geometry, physics, graphics, graph search and networking from the engine's point of view.

Applied defaults from the course brief are the STEM audience, introductory core shared by two curricula followed by engineering applications, public sources, SI units, international English and no plan-only checkpoint. No supplied sources or safety exclusions. The case uses original synthetic data and illustrations. Direct entry needs no other Fieldbook course. There are no outbound prerequisite routes to other Batch 10 work, so there is no reciprocal dependency.

The sequence has 35 lessons in eight units across Foundations, Applied and Advanced. The estimate is 646 minutes, including 569 lesson minutes, eight four-minute unit reviews and a 45-minute capstone. Opening and bridge readings take 6–8 minutes. Worked lessons and labs take 16–22 minutes. Implementation depth is a headless TypeScript/JavaScript-style runtime and its browser projection. Topics that require large production engines receive worked design examples or bounded models.

### Radar calibration

| Exemplar | Concepts / practice | Definitions and observation |
| --- | --- | --- |
| `what-is-radar` | 3 / 2 | Detection, range, radio wave, echo and the transmit/receive chain. Step through the signal from antenna to display. |
| `how-an-echo-measures-distance` | 3 / 2 | Pulse, echo delay and the microsecond. Compare echo onset at 30 km and 80 km with the other settings held fixed. |
| `pulse-echo` | 4 / 4 | Monostatic time of flight, sample, calibration, resolution, bin spacing and pulse repetition. Compare merged peaks and then range folding. |
| `iq-phasors-spectra` | 3 / 3 | In-phase and quadrature, mixing, signed rotation, discrete Fourier transform and bin. The I/Q lab is registered. The lesson supplies no explicit lab prompt. |

Use the precision of the timing chart and worked answers, together with Batch 9's introduction-to-practice links and review questions keyed back to the lesson. The engine labs give a concrete default-to-contrast procedure and report the result in text.

## Preparation by stage

| Skill | First demanding use | Preparation |
| --- | --- | --- |
| Recognise state, one update and one display | `ticks-and-frames` | `why-a-world-needs-a-clock` follows one colony decision from input to display. |
| Carry a time remainder and interpolate a position | `clock-accumulator` | `ticks-and-frames` distinguishes elapsed time, simulated time and presentation. |
| Trace stable IDs through two lists and a rule | `archetypes-and-queries` | `objects-and-components` introduces components and separate system work. |
| Distinguish position, velocity, acceleration, mass and impulse | `motion-in-ticks` and `contact-and-control` | `vectors-for-motion` introduces components, dot product and signed normal speed. |
| Compare intervals, Euclidean distance and a swept event | `collision-pipeline` | `vectors-for-motion` and `motion-in-ticks` prepare the geometry and units. |
| Explain game-wide mode transitions | `scenes-assets-and-plugins` | `what-belongs-in-a-world` traces loading, running, paused and disposal before plugin lifecycle practice. |
| Compose a parent and child transform and map metres to pixels | `scenes-assets-and-plugins` and `world-views` | The first gives a translation-only worker/lantern example and defines origins and axes. The second links directly back and introduces camera scale. |
| Separate neighbouring samples from neighbours in a graph | `hex-routes` | `terrain-from-rules` and `maps-as-graphs` define local rules, edges, costs and queues. |
| Interpret tick IDs, snapshots and delayed messages | `replicas-and-latency` | `commands-and-events`, `snapshots-and-saves` and `two-copies-of-a-world`. |
| Read a latency distribution and estimate payload memory | `measure-a-frame` and `memory-and-streaming` | `find-the-slow-stage` introduces separate timelines, frame budget and long-tail misses. |
| Recreate a failure without a display and compare versions | `ship-the-colony` | `headless-evidence` and `portable-engine-boundaries` establish fixtures, capabilities and build matrix. |

## Sources

Accessed 7 December 2026. The book is used through its public contents. The university’s representative outline is live and the dated 2020 outline was inspected through indexed copies of both pages. Engine-specific claims use the indicated documentation versions. Sections are listed at their point of use.

- **GEA** — Jason Gregory, *Game Engine Architecture*, 3rd ed., A K Peters/CRC Press, 2018. [Author’s overview](https://www.gameenginebook.com/) and [third-edition table of contents](https://www.oreilly.com/library/view/game-engine-architecture/9781351974271/contents.xhtml), chapters 1–17. Subsystems, loop, data, animation and integration scope.
- **MUN** — David Churchill, *Computer Science 4300: Introduction to Game Programming*, Memorial University of Newfoundland, September 2020, pp. 1–2. [Live departmental summary and representative outline](https://www.mun.ca/computerscience/undergraduates/courses/comp-4300-introduction-to-game-programming/). The cached 2020 [p. 1](https://www.cs.mun.ca/~dchurchill/teaching/syllabus/COMP4300_Outline_2020-09.pdf#page=1) and [p. 2](https://www.cs.mun.ca/~dchurchill/teaching/syllabus/COMP4300_Outline_2020-09.pdf#page=2) supply C++, ECS, physics, AI and tools detail. Both the dated 2020 URL and the candidate 2025 URL returned HTTP 404 on live recheck. The live departmental overview is the learner-facing link and independently adds Basic Networking.
- **GODOT** — Godot Engine contributors, Godot 4.6 manual, [Physics interpolation introduction](https://docs.godotengine.org/en/4.6/tutorials/physics/interpolation/physics_interpolation_introduction.html), [CharacterBody2D](https://docs.godotengine.org/en/4.6/classes/class_characterbody2d.html) and [Using NavigationAgents](https://docs.godotengine.org/en/4.6/tutorials/navigation/navigation_using_navigationagents.html).
- **BOX** — Erin Catto and Box2D contributors, Box2D 3.2.0 docs, [Simulation](https://box2d.org/documentation/md_simulation.html), especially world step, bodies, contact events, continuous collision and determinism. The documentation URL moves with Box2D releases, so the course states the inspected version.
- **UNITY** — Unity Technologies, Entities 1.4.8, [Archetypes concepts](https://docs.unity3d.com/Packages/com.unity.entities@1.4/manual/concepts-archetypes.html), including chunk layout and structural changes. The package series link can move across 1.4 patches.
- **BEVY** — Bevy contributors, `bevy_ecs` 0.18.1, [README](https://docs.rs/crate/bevy_ecs/0.18.1/source/README.md), queries, schedules and component storage.
- **THREE** — Three.js contributors, [InstancedMesh implementation at r185](https://github.com/mrdoob/three.js/blob/r185/src/objects/InstancedMesh.js), [InstancedMesh API](https://threejs.org/docs/pages/InstancedMesh.html) and [Animation System manual](https://threejs.org/manual/pages/animation-system.html). The API and manual are rolling pages. Version-specific references use the tag.
- **GLTF** — Khronos Group, [glTF 2.0 runtime asset delivery](https://www.khronos.org/gltf/), scope and runtime assets.
- **UE** — Epic Games, Unreal Engine 5.9, [Render Dependency Graph](https://dev.epicgames.com/documentation/unreal-engine/render-dependency-graph-in-unreal-engine?application_version=5.9) and [Networking Overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-overview-for-unreal-engine?application_version=5.9), pass/resource lifetimes and authority/replication.
- **CLOCK** — Glenn Fiedler, [Fix Your Timestep!](https://gafferongames.com/post/fix_your_timestep/), 10 June 2004. Accumulator, overload and interpolation.
- **NET** — Glenn Fiedler, [Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/), 29 November 2014 and [Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation/), 30 November 2014. Tony Cannon, [GGPO SDK overview](https://www.ggpo.net/), save, restore and re-simulate. Its latency language refers to perceived local response.
- **GRID** — Amit Patel, Red Blob Games, [Hexagonal Grids](https://www.redblobgames.com/grids/hexagons/) (2013–2026), axial coordinates and distance, and [Introduction to A*](https://www.redblobgames.com/pathfinding/a-star/introduction.html) (2014–2023), frontiers, weights and heuristics.
- **WFC** — Maxim Gumin, [WaveFunctionCollapse implementation and README](https://github.com/mxgmn/WaveFunctionCollapse), simple tiled model, option removal and contradictions.
- **GOAP** — Jeff Orkin, [Symbolic Representation of Game World State: Toward Real-Time Planning in Games](https://static.hlt.bme.hu/semantics/external/pages/GOAP/alumni.media.mit.edu/_jorkin/WS404OrkinJ.pdf), AAAI Challenges in Game AI Workshop (2004), action preconditions and effects.
- **TREE** — Epic Games, Unreal Engine 5.9, [Behavior Tree Node Reference: Composites](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-behavior-tree-node-reference-composites), ordered selectors and sequences.
- **MOTION** — Glenn Fiedler, [Integration Basics](https://gafferongames.com/post/integration_basics/), 1 June 2004, explicit and semi-implicit Euler update order.
- **INPUT** — World Wide Web Consortium, [Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/), pointer capture and touch-action.
- **TOOLS** — MDN Web Docs, [Performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now), monotonic time. Godot 4.6, [Command line tutorial](https://docs.godotengine.org/en/4.6/tutorials/editor/command_line_tutorial.html) and [Overview of renderers](https://docs.godotengine.org/en/4.6/tutorials/rendering/renderers.html), headless and capability paths.

## Coverage map

Destinations are stable lesson IDs. Section ranges cover the instructional contents of the curricula. Front matter, administrative policies, bibliographies and indices are outside the topic inventory.

| Topic | Reference | Destination |
| --- | --- | --- |
| Engine responsibilities, teams, genres, survey, architecture and tools | GEA 1.1–1.7, MUN p. 1 engine layout | `why-a-world-needs-a-clock`, `what-belongs-in-a-world`, `scenes-assets-and-plugins`, `ship-the-colony` |
| Version control, build tools, debuggers and profiling | GEA 2.1–2.5, MUN p. 1 C++/SFML | `portable-engine-boundaries`, `measure-a-frame`, `headless-evidence`. C++/SFML syntax, Makefiles and IDE operation deferred. |
| Errors, data and code layout, hardware and memory architecture | GEA 3.1–3.5, MUN p. 1 data-oriented design and assets | `objects-and-components`, `queries-jobs-and-locality`, `memory-and-streaming`. Language-specific C++ error handling deferred. |
| Concurrency, task ordering, locks, SIMD and GPU compute | GEA 4.1–4.11, 8.6, 16.7 | `queries-jobs-and-locality`, `measure-a-frame`. Lock-free algorithms, operating-system internals and GPU kernel programming deferred. |
| Vectors, matrices, orientations, projectiles and random numbers | GEA 5.1–5.7, MUN p. 1 maths | `vectors-for-motion`, `motion-in-ticks`, `world-views`, `poses-and-particles`, `terrain-from-rules`. Quaternion algebra and advanced 3-D intersections deferred. |
| Lifecycle, configuration, strings, containers and file/resource system | GEA 6.1–7.2, 16.3–16.4, MUN pp. 1–2 | `scenes-assets-and-plugins`, `snapshots-and-saves`, `memory-and-streaming`. String interning implementation and virtual file systems deferred. |
| Game loop, abstract timelines, tick rate, render loop, time scaling | GEA 8.1–8.6, MUN p. 1 engine loop and game state, GODOT, CLOCK | `ticks-and-frames`, `clock-accumulator`, `commands-and-events` |
| Human interface devices, input, window/menu, drag/drop, picking | GEA 9.1–9.6, 11.4, MUN p. 1 drawing/input, world view, interfaces and line segment/ray casting | `world-views`, `input-and-picking`. Device driver and haptic implementation deferred. |
| Logging, traces, debug drawing, pause and step, profiling and capture | GEA 10.1–10.9 | `measure-a-frame`, `headless-evidence`, `ship-the-colony`. Console scripting, capture tools and built-in cheat tooling deferred. |
| Rasterisation, shaders, assets, culling, instancing, level of detail and render passes | GEA 11.1–11.5, MUN p. 1 sprite, shaders and camera, UE, THREE, GLTF | `world-views`, `passes-and-visibility`, `poses-and-particles`. Advanced lighting/global illumination deferred. |
| Skeletons, poses, clips, skinning, blending, pose post-processing, compression, action state and constraints | GEA 12.1–12.11, MUN p. 1 animation, THREE | `poses-and-particles`, `choose-agent-actions`. IK covers pose post-processing. Compression codecs and retargeting algorithms deferred. |
| Collision, rigid bodies, middleware, responses, controllers and sync | GEA 13.1–13.6, MUN p. 1 physics, BOX, GODOT | `motion-in-ticks`, `collision-pipeline`, `contact-and-control` |
| Audio physics, DSP, 3-D audio, audio architecture and game audio features | GEA 14.1–14.6 | Event-to-audio boundary in `commands-and-events`. Signal processing, mixing, spatialisation and full audio engine deferred. |
| Dynamic worlds, object models, data-driven editors, references and queries | GEA 15.1–15.4, 16.1–16.6, MUN p. 1 ECS and pooling, p. 2 level editor | `objects-and-components`, `archetypes-and-queries`, `scenes-assets-and-plugins`, `memory-and-streaming`. Full level editor deferred. |
| Input/replay files, events, gameplay flow, scripting and saved state | GEA 16.8–16.10, MUN p. 1 input/replay, p. 2 triggers and saved state | `commands-and-events`, `snapshots-and-saves`, `input-and-picking`, `ship-the-colony`. Embedded script virtual machines deferred. |
| Inventory, interactions, dialogue, difficulty and NPC behaviour | GEA 17.1–17.2, MUN p. 2 gameplay | `choose-agent-actions`, `ship-the-colony`. Difficulty configuration is discussed as versioned rule inputs in delivery. Inventory, dialogue and combat content authoring deferred. |
| Procedural terrain, neighbour rules and traversal | GRID, WFC, MUN p. 2 AI | `terrain-from-rules`, `maps-as-graphs`, `hex-routes` |
| Navigation meshes, steering, utility and planning | GODOT, GOAP, MUN p. 2 AI | `hex-routes`, `choose-agent-actions` |
| Authority, replicas, interpolation, prediction, lockstep and rollback | UE, NET, MUN live departmental Basic Networking | `replicas-and-latency`, `prediction-and-rollback` |
| Final project and synthesis | MUN p. 2 assignments and final project, GEA 17 | `ship-the-colony`, capstone. Named assignment games and their assets are outside scope. |

## Outline

Entries begin with lesson ID. Arrows show direct prerequisite links. Openings and bridges are explanation-only. Each unit closes with a cumulative check after its final lesson.

### Foundations

Use deterministic time and a stable world model before attaching subsystems.

| Unit | Lesson and teaching order | Preparation | Media |
| --- | --- | --- | --- |
| Time | `why-a-world-needs-a-clock` · Why a world needs a clock · opening, picture and simulation as separate jobs | entry | Figures only |
| Time | `ticks-and-frames` · Ticks and frames · variable elapsed time, fixed steps, pacing | why-a-world-needs-a-clock | Lab `timing` |
| Time | `clock-accumulator` · Carry time between frames · residual, cap, interpolation, extrapolation, pause/scale | ticks-and-frames | Lab `timing` |
| Time | `commands-and-events` · Order commands and events · intent, queue, stable order, seed, notifications | clock-accumulator | Lab `queue` |
| World | `what-belongs-in-a-world` · What belongs in the world? · opening, identity, ownership and game-wide modes | commands-and-events | Figures only |
| World | `objects-and-components` · Objects, components and systems · object-oriented and data-oriented choices, entity ID | what-belongs-in-a-world | Lab `storage` |
| World | `archetypes-and-queries` · Store and query components · columns, sparse set, membership changes and command buffering | objects-and-components | Lab `storage`, sparse start |
| World | `scenes-assets-and-plugins` · Connect scenes, assets and plugins · two-node translation, pipeline, versioned configuration and lifecycle | archetypes-and-queries | Lab `scene` |

A timing readiness check follows the first practice. Time review covers residual and command order. World review covers lifetime, query membership and configuration.

### Applied

Connect bounded motion, presentation, terrain, behaviour and external input to the core state.

| Unit | Lesson and teaching order | Preparation | Media |
| --- | --- | --- | --- |
| Motion | `why-things-bump` · Why things bump · opening, move, find neighbours and respond | ticks-and-frames | Figures only |
| Motion | `vectors-for-motion` · Describe motion with arrows · bridge, components, dot product, signed normal | why-things-bump | Figures only |
| Motion | `motion-in-ticks` · Integrate motion one tick at a time · force, mass, explicit and semi-implicit Euler, stability | why-things-bump, vectors-for-motion | Lab `collision`, fall start |
| Motion | `collision-pipeline` · Find candidates, then test contact · broad/narrow, spatial bounds, swept tests | motion-in-ticks | Lab `collision`, slab start |
| Motion | `contact-and-control` · Resolve contacts and control bodies · impulse, constraint, substep, controller, transform sync | collision-pipeline | Lab `contact` |
| Presentation | `from-world-to-pixel` · How a world becomes a picture · opening, camera, passes and visible detail | scenes-assets-and-plugins | Figures only |
| Presentation | `world-views` · Project the world through a camera · coordinate spaces, projection, shared visual state | from-world-to-pixel, scenes-assets-and-plugins | Lab `camera` |
| Presentation | `passes-and-visibility` · Budget passes and visible work · graph dependencies, shaders, depth, culling, instancing, LOD | world-views | Lab `visible` |
| Presentation | `poses-and-particles` · Animate rigs and effects · pose, skinning, blend, IK, particles, effects events | passes-and-visibility | Lab `pose` |
| Terrain and agents | `how-a-world-grows` · How a colony map grows · opening, local rules, routes, intentions | commands-and-events | Figures only |
| Terrain and agents | `terrain-from-rules` · Generate terrain from a seed · sampled noise, terrain thresholds, CA, WFC and reachability | how-a-world-grows | Lab `generation` |
| Terrain and agents | `maps-as-graphs` · Turn a map into connections · bridge, nodes/edges, frontier, cost and failure | terrain-from-rules | Figures only |
| Terrain and agents | `hex-routes` · Route across a hex map · axial distance, breadth-first, weighted/A*, navmesh and steering | maps-as-graphs | Lab `route` |
| Terrain and agents | `choose-agent-actions` · Choose and carry out an action · FSM, behaviour tree, utility, GOAP, scheduled agents | hex-routes | Lab `colony` |
| Interfaces | `two-copies-of-a-world` · What happens when copies disagree? · opening, local response, authority and delayed messages | commands-and-events | Figures only |
| Interfaces | `input-and-picking` · Turn input into an intention · devices, gesture ownership, accessibility, screen to world | two-copies-of-a-world, world-views | Lab `colony` |
| Interfaces | `snapshots-and-saves` · Save and replay a world · snapshots, validity/version, state comparison and replay | input-and-picking | Lab `colony` |
| Interfaces | `replicas-and-latency` · Replicate a world under delay · authority, snapshots, interpolation and packet disorder | two-copies-of-a-world, snapshots-and-saves | Lab `network` |
| Interfaces | `prediction-and-rollback` · Respond before agreement · prediction, reconciliation, lockstep, rollback and effect IDs | replicas-and-latency | Lab `network`, correction start |

Motion review tests candidates, dynamics and sync. Presentation review tests passes, culling and pose ownership. Terrain review tests a generation invariant, route cost and action choice. Interface review tests buffer, version and correction behaviour.

### Advanced

Measure the real bottleneck, then establish portable engine and replay evidence.

| Unit | Lesson and teaching order | Preparation | Media |
| --- | --- | --- | --- |
| Performance | `find-the-slow-stage` · Where did the frame time go? · opening, time budgets, long frames, measurements | passes-and-visibility | Figures only |
| Performance | `measure-a-frame` · Read CPU and GPU timings · pacing, parallel stage bottlenecks, tail latency and instrumentation | find-the-slow-stage | Lab `budgets` |
| Performance | `queries-jobs-and-locality` · Schedule work around data · locality, pooling, job dependencies, spatial index | measure-a-frame, archetypes-and-queries | Lab `buckets` |
| Performance | `memory-and-streaming` · Stream within a memory budget · chunks, preload, lifetime, fallback and eviction | queries-jobs-and-locality | Lab `streaming` |
| Delivery | `what-would-prove-it-works` · What would prove the colony works? · opening, reproducible cases and measurement | memory-and-streaming, prediction-and-rollback | Figures only |
| Delivery | `headless-evidence` · Reproduce a failure without a renderer · invariant, replay fixture, first divergent tick | what-would-prove-it-works, snapshots-and-saves | Lab `colony` |
| Delivery | `portable-engine-boundaries` · Move an engine across platforms · adapters, capabilities, versions, lifecycles and fixtures | headless-evidence | Lab `startup` |
| Delivery | `ship-the-colony` · Review the Reedbank colony · build the full tick, draw, save, replay and measure evidence chain | portable-engine-boundaries, choose-agent-actions | Lab `colony` |

Performance review checks dominant stage, worst-case candidates and peak memory. Delivery review checks version rejection, replay equivalence and evidence. Capstone assembles and challenges the full subsystem chain.

## Labs

The Media column of the outline names the lab of each lesson. Openings and bridges have figures and no lab.

| Lab | Controls (opening state) and observation | Assumptions and limits |
| --- | --- | --- |
| `timing` · Carry time between frames | Frame duration (35 ms), tick limit (5), speed (normal), stepping through eight pictures. Ticks, time kept, time dropped and the drawn position. | Equal pictures and a 10 ms tick. A marker moves at 1 m/s. No measured display times. |
| `queue` · Sort orders for one tick | Rule (order number), third order (on), stepping through eight ticks. Two computers side by side. | Three scripted orders whose arrival differs between the computers. |
| `storage` · Compare component storage | Layout (object records or sparse lists), entity count (128), share that matches (25%). Every entity that is read or looked up is marked. | Counts explain access patterns. They are neither machine time nor a general ECS benchmark. |
| `scene` · Hang a lantern on a worker | Turn in steps of 15°, position of the worker (3.0 m), offset turned with the parent (on). | One parent and one child in the plane, without scale. |
| `collision` · Compare integration and collision tests | A falling point with steps (2) and rule (new speed), or a point and a slab with speed (6 m/s) and rule (test at the end). | No contact response and no rotation. |
| `contact` · Roll a cart into a wall | Speed (3 m/s), direction (0°), mass (2 kg), bounce (0.5) or slide, playback of 2 s. | A point mass, a fixed wall and no friction. |
| `camera` · Look at a world through a camera | View (from above), camera position (10 m), scale (20 px/m), nearest surface kept (on). Map and picture beside each other. | Three equal workers and a level camera. |
| `visible` · Draw only the reeds in view | Camera position (12 m), reeds in a group (40), simple shapes far away (off). | One bed of 240 reeds seen from above, with example corner counts. |
| `pose` · Blend a walk and place a foot | Walking share (25%), bank height (15 cm), foot correction (on), stepping through a stride. | A made-up walk in the plane. Two-part leg with equal lengths. |
| `generation` · Generate a walkable habitat | Seed (14), smoothing passes (1), search from the depot (on). | Small axial map with value noise and cellular passes. Wave Function Collapse is covered by a figure. |
| `route` · Find a route on a hex map | Goal (tile 26), kind of search (in rings), blocked strip (off), stepping tile by tile. | Six neighbours and equal costs. Weighted costs are covered by a figure. |
| `network` · View a delayed colony copy | Reports view with tick (8), delay (2) and buffer (3), or correction view with tick (12), delay (5) and repeated effects (suppressed). | Integer ticks, equal delays and a scripted stop. No socket. |
| `budgets` · Estimate frame times | Workers on the CPU (24) and shapes on the GPU (24). Two processor lanes and eight picture times. | Invented times, ideal overlap and no waiting for the screen. |
| `buckets` · Find neighbours with a grid | Workers (128), crowding (0%), side of a square (10 m). | Counts of pairs only. The cost of updating the grid is left out. |
| `streaming` · Stream a map within a memory limit | Order (load, then drop), chunks ahead (6), loading time (2 s), stepping by 0.5 s. | 14 chunks of 6 MiB, 16 MiB of basic data, one load at a time and no unpacking space. |
| `startup` · Start and stop an engine | Device (desktop), part that cannot start (none), stepping. | Four parts. Which parts a device needs is an example. |
| `colony` · Run the Reedbank colony | Seed (7), worker, tile, single ticks. Decision trace, save, restore, replay and a bounded time measurement. | Fixed 100 ms ticks, whole bundles and deterministic breadth-first search. No rigid bodies. |

All lab drawings use the shared lab bench, the course colours listed in `parts.jsx` and text that repeats what the picture shows. Work happens only after a control change or a step. Playback starts paused.

## Figures

The 114 drawings live in `figures/time.jsx`, `worlds.jsx`, `motion.jsx`, `views.jsx`, `terrain.jsx`, `links.jsx` and `budget.jsx`, with titles and captions in `content/diagrams.js`. Maps, routes, traces, grids, memory curves and colony states are computed by the example modules and the models in `labs/`.

| Lesson | Figures |
| --- | --- |
| `why-a-world-needs-a-clock` | why-a-world-needs-a-clock, state-record, two-paces |
| `ticks-and-frames` | ticks-and-frames, gate-missed, ticks-per-frame, uneven-pacing |
| `clock-accumulator` | clock-accumulator, overload-spiral, blend-samples, predict-overshoot |
| `commands-and-events` | commands-and-events, event-fans-out, separate-dice |
| `what-belongs-in-a-world` | what-belongs-in-a-world, two-views-one-world, session-modes |
| `objects-and-components` | objects-and-components, shared-parts, memory-layouts |
| `archetypes-and-queries` | archetypes-and-queries, archetype-move, swap-removal, stale-handle |
| `scenes-assets-and-plugins` | scenes-assets-and-plugins, lantern-turn, cook-asset, start-and-undo |
| `why-things-bump` | why-things-bump, shape-and-picture, bump-responses |
| `vectors-for-motion` | vectors-for-motion, along-the-normal, normal-signs, axis-choice |
| `motion-in-ticks` | motion-in-ticks, mass-and-push, spring-stability |
| `collision-pipeline` | collision-pipeline, broad-grid, circle-gap, boxes-not-shapes |
| `contact-and-control` | contact-and-control, stack-passes, slide-wall, two-owners |
| `from-world-to-pixel` | from-world-to-pixel, layers-in-order |
| `world-views` | world-views, map-or-perspective, nearest-sample |
| `passes-and-visibility` | passes-and-visibility, shader-jobs, reed-cull, detail-band |
| `poses-and-particles` | poses-and-particles, skin-weights, foot-on-bank, particle-cap |
| `how-a-world-grows` | how-a-world-grows, cut-off-bed |
| `terrain-from-rules` | terrain-from-rules, lattice-heights, six-votes, edge-pieces, reach-fill |
| `maps-as-graphs` | maps-as-graphs, frontier-rings |
| `hex-routes` | hex-routes, cheap-route, search-effort, route-and-avoid |
| `choose-agent-actions` | choose-agent-actions, two-modes, score-margin, thinking-turns |
| `two-copies-of-a-world` | two-copies-of-a-world, wait-or-guess |
| `input-and-picking` | input-and-picking, dead-zone, gesture-owner, ray-pick |
| `snapshots-and-saves` | snapshots-and-saves, lost-order, safe-swap, stock-adds |
| `replicas-and-latency` | replicas-and-latency, jitter, late-report, delta-base |
| `prediction-and-rollback` | prediction-and-rollback, press-to-see, lockstep-wait, effect-once |
| `find-the-slow-stage` | find-the-slow-stage, one-long-frame |
| `measure-a-frame` | measure-a-frame, submit-is-not-done, four-samples |
| `queries-jobs-and-locality` | queries-jobs-and-locality, pool-slots, job-lanes, merge-order |
| `memory-and-streaming` | memory-and-streaming, load-ahead, fence-evict |
| `what-would-prove-it-works` | what-would-prove-it-works, first-difference |
| `headless-evidence` | headless-evidence, extra-bundle |
| `portable-engine-boundaries` | portable-engine-boundaries, order-of-adding |
| `ship-the-colony` | ship-the-colony, mean-and-slowest |

## Capstone

Reedbank is an original wetland restoration colony. Workers visit reed patches and return stock to a depot. A caretaker can order one worker to visit a selected tile. Run finite ticks, compare seed and command variants, save and restore progress, then use the same inputs to verify replay without drawing. Compare a bounded headless measurement with a stated budget and explain when it is meaningful. Use seed 7, issue a tick-1 visit to cell 25 and step to tick 6. Compare a pending save continuation and replay, then repeat with cell 23 and locate the first divergence. Include normal and capped accumulator results, both rollback recovery paths, one visual effect per confirmed stop with suppression and two with suppression disabled, and a measured headless comparison with a separate synthetic pipeline estimate.

## Verification register

| Item | Planned evidence |
| --- | --- |
| Numerics and notation | Time step `h` in seconds or milliseconds as labelled, residual `r` in the same unit and blend fraction `α = r/h` unitless. Position `x` in m, velocity `v` in m/s, acceleration `a` in m/s², mass `m` in kg, impulse `J` in N·s. Hex indices `q,r` in cells with `r` local to hex notation. Validate synthetic examples independently of the UI. |
| Timing and motion | At 1 m/s, 35 ms at a 10 ms step gives three ticks and renders 0.025 m between 0.020 m and 0.030 m. Cap at two, discard 10 ms, leave 5 ms residual and render 0.015 m between 0.010 m and 0.020 m. Two semi-implicit 0.5 s steps at 2 m/s² reach 1.5 m versus 0.5 m explicit and 1 m exact. At 6 m/s the point crosses the slab at 2 m after 1/3 s despite both endpoint samples missing. |
| Topology and layout | Verify six axial directions and reverse routes, blocked/unreachable cases, sparse membership and matching results across layouts. Verify seed and smoothing limits and preserve a walkable depot. |
| Network and budget | Check a bracket at target tick 5 and undersupply at tick 7. Apply a stop at tick 3 with delay 5 (replay six ticks from tick 2) and delay 6 (history miss, full resynchronisation). Both converge at cell 2 and emit one stop effect. For synthetic CPU 6 ms and GPU 10 ms, verify 16 ms serial and a 10 ms ideal pipeline period. Verify bottleneck inversion and compare against measured headless means using the intended metric. |
| Headless and save | Verify purity, stable command order, conservation, original seed variation, save version/input validation, continuation, fresh replay, named selector/sequence trace and rejection of stale/invalid inputs. Benchmarks report elapsed time but have no timing threshold in tests. |
| Instructional and media | Inspect every keyed answer, every prerequisite, references, source versions and text alternatives. Record remaining independent human review. |
| Integrated learner flow | Lead checks overview, direct route/preparation, unit review, quiz feedback, lab reset and keyboard/touch, desktop and narrow phone, themes, text enlargement and console/overflow. |

### Local implementation evidence

- **Maintainability review.** The course manifest imports in Node and indexes to 3 groups, 8 units, 35 lessons, 114 figures, 17 labs in 25 lessons and 32 scored items. Figures and labs read their numbers from the same tested models. `test/game-simulation-engine-architecture.test.js` covers the manifest, terrain, colony, saves and KaTeX, and `test/engine-picture-models.test.js` covers the models behind the drawings and labs.
- **Desktop acceptance.** Chromium at 1,280 px opened every lesson, figure and lab. `browser/game-simulation-engine-architecture.spec.js` moves every lab through combinations of its low, middle and high settings and checks that drawings stay inside their frames, and it repeats the worked numbers of the lessons in the labs. The Batch 10 checks cover the colony run, its saves and the correction after a late message.
- **Mobile acceptance.** The same lab sweep runs at 320 px. Contact sheets of all figures and labs at 1,280 px and 375 px in the light theme and at 320 px in the dark theme show no label problems. The 1,280 px and 320 px figure sheets were also reviewed by eye, and the 375 px sheets in part.
- **Adversarial UI testing.** All figures and labs were checked with wider letters at 320, 375 and 1,280 px and with 200% text at 320 and 1,280 px. An unsupported save is rejected and the valid capture stays restorable. A late message beyond the stored history falls back to a full correction.
- **Headless reference result.** Seed 7 starts with 57 bundles. The dry depot and starter beds enter the initial classification and remain dry on every smoothing pass. Seed 14 changes from 9 to 7 water tiles and 40 to 42 reachable cells between one and three passes. A tick-1 command to cell 25 produces event `1:visit:0:25:0`, and changing the destination to cell 23 first changes Worker 0’s committed location at tick 1. Both the uninterrupted and loaded runs reach the same tick-6 JSON as the replay. The stopwatch result varies by device and was about 0.012 ms/tick on the author’s Node 26.14.0 run.
- **Remaining review.** Independent subject-matter review and sessions on physical devices or with assistive technology remain pending.

## Future candidates

Production physics solvers and rotational continuous collision; advanced 3-D mathematics, global illumination, skinning optimisations and rig tooling; sound synthesis/mixing; complete editors, plug-in binary ABI and embedded runtimes; socket transports, bandwidth compression and large-scale multiplayer operation; deterministic native floats, GPU compute and architecture-specific optimisation. These need their own verification fixtures or engine environments.

## Excluded topics

No safety exclusions. Existing proprietary game assets and assignment levels are outside scope because the course uses original examples.
