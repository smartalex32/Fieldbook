# Game & Simulation Engine Architecture course plan

## Audience and scope

Fieldbook ID `game-simulation-engine-architecture`. The earlier roadmap name `game-engineering` was unpublished. Teach STEM professionals who can follow functions, arrays, records and loops in JavaScript, convert seconds to milliseconds, and read a simple graph. TypeScript examples add state and interface types as needed. C++ and C# examples translate specific ownership and storage decisions. The course introduces geometry, physics, graphics, graph search and networking from the engine's point of view.

Applied defaults from the course brief are the STEM audience, introductory core shared by two curricula followed by engineering applications, public sources, SI units, international English and no plan-only checkpoint. No supplied sources or safety exclusions. The case uses original synthetic data and illustrations. Direct entry needs no other Fieldbook course. There are no outbound prerequisite routes to other Batch 10 work, so there is no reciprocal dependency.

The sequence has 35 lessons in eight units across Foundations, Applied and Advanced. Plan for about 9.5 hours, including opening and bridge readings (5–8 min), worked lessons and labs (14–22 min each), and about 45 min for the capstone. Implementation depth is a headless TypeScript/JavaScript-style runtime and its browser projection. Topics that require large production engines receive worked design examples or bounded models.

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
| Compose a parent and child transform and map metres to pixels | `passes-and-visibility` | `from-world-to-pixel` and `world-views` define coordinate spaces and camera scale. |
| Separate neighbouring samples from neighbours in a graph | `hex-routes` | `terrain-from-rules` and `maps-as-graphs` define local rules, edges, costs and queues. |
| Interpret tick IDs, snapshots and delayed messages | `replicas-and-latency` | `commands-and-events`, `snapshots-and-saves` and `two-copies-of-a-world`. |
| Read a latency distribution and estimate payload memory | `measure-a-frame` and `memory-and-streaming` | `find-the-slow-stage` introduces separate timelines, frame budget and long-tail misses. |
| Recreate a failure without a display and compare versions | `ship-the-colony` | `headless-evidence` and `portable-engine-boundaries` establish fixtures, capabilities and build matrix. |

## Sources

Accessed 7 December 2026. The book is used through its public contents and the university through its two-page outline. Engine-specific claims use the indicated documentation versions. Sections are listed at their point of use.

- **GEA** — Jason Gregory, *Game Engine Architecture*, 3rd ed., A K Peters/CRC Press, 2018. [Public table of contents](https://www.oreilly.com/library/view/game-engine-architecture/9781351974271/contents.xhtml), chapters 1–17. Subsystems, loop, data, animation and integration scope.
- **MUN** — David Churchill, *Computer Science 4300: Introduction to Game Programming*, Memorial University of Newfoundland, September 2020, pp. 1–2. [Course outline](https://www.cs.mun.ca/~dchurchill/teaching/syllabus/COMP4300_Outline_2020-09.pdf). Independent coverage of C++, 2-D engine design, ECS, physics, AI and tools.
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
- **GOAP** — Jeff Orkin, [Applying Goal-Oriented Action Planning to Games](https://static.hlt.bme.hu/semantics/external/pages/GOAP/alumni.media.mit.edu/_jorkin/WS404OrkinJ.pdf), AIIDE workshop-era author paper (2004), action preconditions and effects.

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
| Game loop, abstract timelines, tick rate, render loop, time scaling | GEA 8.1–8.6, MUN p. 1, GODOT, CLOCK | `ticks-and-frames`, `clock-accumulator`, `commands-and-events` |
| Human interface devices, input, window/menu, drag/drop, picking | GEA 9.1–9.6, 11.4, MUN p. 1 drawing/input, world view and interfaces | `world-views`, `input-and-picking`. Device driver and haptic implementation deferred. |
| Logging, traces, debug drawing, pause and step, profiling and capture | GEA 10.1–10.9 | `measure-a-frame`, `headless-evidence`, `ship-the-colony`. Console scripting, capture tools and built-in cheat tooling deferred. |
| Rasterisation, shaders, assets, culling, instancing, level of detail and render passes | GEA 11.1–11.5, MUN p. 1 sprite, shaders and camera, UE, THREE, GLTF | `world-views`, `passes-and-visibility`, `poses-and-particles`. Advanced lighting/global illumination deferred. |
| Skeletons, poses, clips, skinning, blending, post effects, compression, action state and constraints | GEA 12.1–12.11, MUN p. 1 animation, THREE | `poses-and-particles`, `choose-agent-actions`. Compression codecs and retargeting algorithms deferred. |
| Collision, rigid bodies, middleware, responses, controllers and sync | GEA 13.1–13.6, MUN p. 1 physics, BOX, GODOT | `motion-in-ticks`, `collision-pipeline`, `contact-and-control` |
| Audio physics, DSP, 3-D audio, audio architecture and game audio features | GEA 14.1–14.6 | Event-to-audio boundary in `commands-and-events`. Signal processing, mixing, spatialisation and full audio engine deferred. |
| Dynamic worlds, object models, data-driven editors, references and queries | GEA 15.1–15.4, 16.1–16.6, MUN pp. 1–2 ECS, level editor | `objects-and-components`, `archetypes-and-queries`, `scenes-assets-and-plugins`, `memory-and-streaming`. Full level editor deferred. |
| Input/replay files, events, gameplay flow, scripting and saved state | GEA 16.8–16.10, MUN pp. 1–2 | `commands-and-events`, `snapshots-and-saves`, `input-and-picking`, `ship-the-colony`. Embedded script virtual machines deferred. |
| Inventory, interactions, dialogue, difficulty and NPC behaviour | GEA 17.1–17.2, MUN p. 2 gameplay | `choose-agent-actions`, `ship-the-colony`. Inventory, scripted dialogue and combat content systems deferred. |
| Procedural terrain, neighbour rules and traversal | GRID, WFC, MUN p. 2 AI | `terrain-from-rules`, `maps-as-graphs`, `hex-routes` |
| Navigation meshes, steering, utility and planning | GODOT, GOAP, MUN p. 2 AI | `hex-routes`, `choose-agent-actions` |
| Authority, replicas, interpolation, prediction, lockstep and rollback | UE, NET | `replicas-and-latency`, `prediction-and-rollback` |
| Final project and synthesis | MUN p. 2 assignments and final project, GEA 17 | `ship-the-colony`, capstone. Named assignment games and their assets are outside scope. |

## Outline

Entries begin with lesson ID. Arrows show direct prerequisite links. Openings and bridges are explanation-only. Each unit closes with a cumulative check after its final lesson.

### Foundations

Use deterministic time and a stable world model before attaching subsystems.

| Unit | Lesson and teaching order | Preparation | Media |
| --- | --- | --- | --- |
| Time | `why-a-world-needs-a-clock` · Why a world needs a clock · opening, picture and simulation as separate jobs | entry | state flow |
| Time | `ticks-and-frames` · Ticks and frames · variable elapsed time, fixed steps, pacing | why-a-world-needs-a-clock | timing |
| Time | `clock-accumulator` · Carry time between frames · residual, cap, interpolation, extrapolation, pause/scale | ticks-and-frames | timing |
| Time | `commands-and-events` · Order commands and events · intent, queue, stable order, seed, notifications | clock-accumulator | — |
| World | `what-belongs-in-a-world` · What belongs in the world? · opening, identity, state, ownership | commands-and-events | — |
| World | `objects-and-components` · Objects, components and systems · object-oriented and data-oriented choices, entity ID | what-belongs-in-a-world | storage |
| World | `archetypes-and-queries` · Store and query components · columns, sparse set, membership changes and command buffering | objects-and-components | storage and layout figure |
| World | `scenes-assets-and-plugins` · Connect scenes, assets and plugins · parent transforms, pipeline, versioned configuration and lifecycle | archetypes-and-queries | — |

Time review covers residual and command order. World review covers lifetime, query membership and configuration.

### Applied

Connect bounded motion, presentation, terrain, behaviour and external input to the core state.

| Unit | Lesson and teaching order | Preparation | Media |
| --- | --- | --- | --- |
| Motion | `why-things-bump` · Why things bump · opening, move, find neighbours and respond | ticks-and-frames | — |
| Motion | `vectors-for-motion` · Describe motion with arrows · bridge, components, dot product, signed normal | why-things-bump | — |
| Motion | `motion-in-ticks` · Integrate motion one tick at a time · force, mass, explicit and semi-implicit Euler, stability | vectors-for-motion | collision |
| Motion | `collision-pipeline` · Find candidates, then test contact · broad/narrow, spatial bounds, swept tests | motion-in-ticks | collision and sweep figure |
| Motion | `contact-and-control` · Resolve contacts and control bodies · impulse, constraint, substep, controller, transform sync | collision-pipeline | collision |
| Presentation | `from-world-to-pixel` · How a world becomes a picture · opening, camera, passes and visible detail | scenes-assets-and-plugins | — |
| Presentation | `world-views` · Project the world through a camera · coordinate spaces, projection, shared visual state | from-world-to-pixel | camera figure |
| Presentation | `passes-and-visibility` · Budget passes and visible work · graph dependencies, shaders, depth, culling, instancing, LOD | world-views | render graph |
| Presentation | `poses-and-particles` · Animate rigs and effects · pose, skinning, blend, IK, particles, effects events | passes-and-visibility | — |
| Terrain and agents | `how-a-world-grows` · How a colony map grows · opening, local rules, routes, intentions | commands-and-events | — |
| Terrain and agents | `terrain-from-rules` · Generate terrain from a seed · sampled noise, terrain thresholds, CA, WFC and reachability | how-a-world-grows | generation |
| Terrain and agents | `maps-as-graphs` · Turn a map into connections · bridge, nodes/edges, frontier, cost and failure | terrain-from-rules | — |
| Terrain and agents | `hex-routes` · Route across a hex map · axial distance, breadth-first, weighted/A*, navmesh and steering | maps-as-graphs | route lab and figure |
| Terrain and agents | `choose-agent-actions` · Choose and carry out an action · FSM, behaviour tree, utility, GOAP, scheduled agents | hex-routes | colony |
| Interfaces | `two-copies-of-a-world` · What happens when copies disagree? · opening, local response, authority and delayed messages | commands-and-events | — |
| Interfaces | `input-and-picking` · Turn input into an intention · devices, gesture ownership, accessibility, screen to world | two-copies-of-a-world, world-views | colony |
| Interfaces | `snapshots-and-saves` · Save and replay a world · snapshots, validity/version, state comparison and replay | input-and-picking | colony |
| Interfaces | `replicas-and-latency` · Replicate a world under delay · authority, snapshots, interpolation and packet disorder | snapshots-and-saves | network |
| Interfaces | `prediction-and-rollback` · Respond before agreement · prediction, reconciliation, lockstep, rollback and effect IDs | replicas-and-latency | network and correction figure |

Motion review tests candidates, dynamics and sync. Presentation review tests passes, culling and pose ownership. Terrain review tests a generation invariant, route cost and action choice. Interface review tests buffer, version and correction behaviour.

### Advanced

Measure the real bottleneck, then establish portable engine and replay evidence.

| Unit | Lesson and teaching order | Preparation | Media |
| --- | --- | --- | --- |
| Performance | `find-the-slow-stage` · Where did the frame time go? · opening, time budgets, long frames, measurements | passes-and-visibility | — |
| Performance | `measure-a-frame` · Read CPU and GPU timings · pacing, parallel stage bottlenecks, tail latency and instrumentation | find-the-slow-stage | budgets |
| Performance | `queries-jobs-and-locality` · Schedule work around data · locality, pooling, job dependencies, spatial index | measure-a-frame, archetypes-and-queries | storage and budgets |
| Performance | `memory-and-streaming` · Stream within a memory budget · chunks, preload, lifetime, fallback and eviction | queries-jobs-and-locality | budgets |
| Delivery | `what-would-prove-it-works` · What would prove the colony works? · opening, reproducible cases and measurement | memory-and-streaming, prediction-and-rollback | — |
| Delivery | `headless-evidence` · Reproduce a failure without a renderer · invariant, replay fixture, first divergent tick | what-would-prove-it-works | colony |
| Delivery | `portable-engine-boundaries` · Move an engine across platforms · adapters, capabilities, versions, lifecycles and fixtures | headless-evidence | — |
| Delivery | `ship-the-colony` · Review the Reedbank colony · build the full tick, draw, save, replay and measure evidence chain | portable-engine-boundaries, choose-agent-actions | colony |

Performance review checks dominant stage, worst-case candidates and peak memory. Delivery review checks version rejection, replay equivalence and evidence. Capstone assembles and challenges the full subsystem chain.

## Labs

| Lab | Controls and observation | Assumptions and limits |
| --- | --- | --- |
| Timing | Frame duration, speed and work limit. Compare ticks, residual, discarded time and rendered position. | One bounded frame with constant illustrative motion. No animation timer or measured display performance. |
| Storage | Entity count, matching fraction and layout. Compare visited rows, selected IDs and the resulting work. | Counts explain access patterns. They are neither machine time nor a general ECS benchmark. |
| Collision | Step size, motion/integration mode, speed and discrete/swept mode. Compare final positions and hit outcomes. | A falling point and a separate point crossing a slab. No contact solver or rotational sweeps. |
| Generation | Seed and neighbour smoothing. Compare tile count, map morphology and reachable land. | Small original axial map; bounded value noise and cellular passes. WFC uses a separate worked contradiction in prose. |
| Route | Goal and blocking choice. Compare the path and visited cells. | Six axial neighbours and uniform costs in the lab. Weighted and navmesh cases are worked in the lesson. |
| Network | Packet delay and render buffer. Inspect snapshot bracket, correction and remaining replay work. | Integer synthetic network ticks and a fixed trace. Local button state only; there is no remote transport. |
| Budgets | CPU/GPU workload and world chunk count. Compare predicted frame bottleneck, misses and residency. | Synthetic stage times, with declared ideal overlap and memory assumptions. |
| Colony | Seed, agent goal and finite step actions; capture and restore save, verify replay, measure a bounded headless run. | Small original Reedbank habitat, fixed 100 ms ticks, finite integer resources, deterministic BFS (breadth-first search), no rigid-body physics, no external libraries. Browser projection has a textual equivalent. |

The six planned figures are original state flow, component layout, swept collision, camera, render-pass dependency and axial route, plus a seventh for prediction/rollback. Use existing Fieldbook figure controls. Use native labelled controls, responsive readouts, explicit mode changes and text alongside charts. Work only on control changes or bounded button actions. The integration lead owns route/browser integration.

## Capstone

Reedbank is an original wetland restoration colony. Workers visit reed patches and return stock to a depot. A caretaker can order one worker to visit a selected tile. Run finite ticks, compare seed and command variants, save and restore progress, then use the same inputs to verify replay without drawing. Compare a bounded headless measurement with a stated budget and explain when it is meaningful. The assessment asks for a tick trace, a display boundary, a versioned save decision, an invariant or replay counterexample and a profile comparison.

## Verification register

| Item | Planned evidence |
| --- | --- |
| Numerics and notation | Time (h) one tick in seconds or milliseconds as labelled, (r) residual in the same unit, (alpha=r/h) unitless. Position (x) in m, velocity (v) in m/s, acceleration (a) in m/s², mass (m) in kg, impulse (J) in N·s. Hex indices (q,r) in cells with (r) local to hex notation. Validate synthetic examples independently of the UI. |
| Timing and motion | 35 ms at a 10 ms illustrative step gives three ticks, 5 ms residual and blend fraction 0.5. From rest at 2 m/s², two semi-implicit 0.5 s updates yield 1.5 m. A point can cross an entire thin slab between discrete samples. |
| Topology and layout | Verify six axial directions and reverse routes, blocked/unreachable cases, sparse membership and matching results across layouts. Verify seed and smoothing limits and preserve a walkable depot. |
| Network and budget | Verify bracket vs under-run, late input vs within history, CPU/GPU bottleneck inversion and empty/adversarial counts. Distinguish estimates from stopwatch observations. |
| Headless and save | Verify purity, stable command order, conservation, original seed variation, save version/input validation, continuation, fresh replay and rejection of stale/invalid inputs. Benchmarks report elapsed time but have no timing threshold in tests. |
| Instructional and media | Inspect every keyed answer, every prerequisite, references, source versions and text alternatives. Record remaining independent human review. |
| Integrated learner flow | Lead checks overview, direct route/preparation, unit review, quiz feedback, lab reset and keyboard/touch, desktop and narrow phone, themes, text enlargement and console/overflow. |

## Future candidates

Production physics solvers and rotational continuous collision; advanced 3-D mathematics, global illumination, skinning optimisations and rig tooling; sound synthesis/mixing; complete editors, plug-in binary ABI and embedded runtimes; socket transports, bandwidth compression and large-scale multiplayer operation; deterministic native floats, GPU compute and architecture-specific optimisation. These need their own verification fixtures or engine environments.

## Excluded topics

No safety exclusions. Existing proprietary game assets and assignment levels are outside scope because the course uses original examples.
