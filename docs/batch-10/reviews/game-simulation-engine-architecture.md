# Game & Simulation Engine Architecture implementation review

Reviewed 7 December 2026 by Claude Opus 5.5 (AI, author-independent). This is the technical, source and instructional review the [course agent brief](../../course-agent-brief.md#assessment-and-review) asks for. **Human subject-matter approval has not been given** and is recorded separately when it happens. The integration lead owns disposition, fixes and browser acceptance.

| Scope | Ref |
| --- | --- |
| `src/courses/game-simulation-engine-architecture/**`, `test/game-simulation-engine-architecture.test.js`, `docs/game-simulation-engine-architecture-course-plan.md` | `a7734872306fe3946089fce116de203d90afe24a` |

I extracted the commit with `git archive` into an isolated scratch directory and did not touch the author worktree. All locations below refer to that commit. Paths under `src/courses/game-simulation-engine-architecture/` are shortened to `course/`. I compared the course with the [editorial rubric](../../course-agent-brief.md#editorial-rubric) and with the game-engine items in the [Batch 10 plan review](../plan-review.md#game--simulation-engine-architecture).

## Evidence gathered

- **Focused tests.** `node --test test/game-simulation-engine-architecture.test.js` passes 11 of 11 on Node 26.14.0. `node course/examples/headless-demo.js` passes its assertions. It reports seed 7, tick 6, total 57, tick-1 event `1:0 accepted visit`, and a median of 0.016 ms/tick on this machine.
- **Independent harness.** I wrote a separate script that imports the course modules and compares them with my own reference implementations.
  - **Accumulator.** A loop-based reference that spends one tick at a time agrees with `frameTiming` in all 7,776 cases. The cases cover elapsed 0–80 ms, speeds 0, 0.5, 1 and 2, caps 1–8 and carried remainders 0, 3 and 9.5 ms. The blend stays in [0, 1).
    - 35 ms uncapped gives 3 ticks, a 5 ms residual, and previous, current and drawn poses of 0.020, 0.030 and 0.025 m.
    - The two-tick cap gives 2 ticks, 10 ms discarded, a 5 ms residual, and poses of 0.010, 0.020 and 0.015 m.
  - **Euler.** For n steps over 1 s at 2 m/s², the closed forms are x = (n+1)/n for semi-implicit and (n−1)/n for explicit. Both match `integrateMotion` for n = 1–12.
    - Two steps reach 1.5 m and 0.5 m against an exact 1 m.
    - Four semi-implicit steps reach 1.25 m.
    - Ten steps give errors of +0.100 and −0.100 m, which supports the motion-in-ticks lab prompt.
  - **Swept versus discrete.** I intersected the motion segment with the slab interval at every slider speed from 0 to 10 m/s in 0.5 m/s steps.
    - The discrete test tunnels from 5.5 m/s upwards.
    - At 6 m/s, impact is at 2/6 = 0.333 s, leaving 0.167 s of the step.
    - At 4 m/s the point ends at 2 m, so the endpoint sample registers a hit.
  - **CPU and GPU budgets.** For CPU 6 ms and GPU 10 ms, the serial time is 16 ms and the ideal period is 10 ms. For 9 and 7 ms they are 16 and 9 ms. The default 64/64 load gives a 13.08 ms peak with no misses. At 128 CPU load all eight samples miss. A brute-force count of pairs in eight bins agrees with `balancedPairs` for every load from 0 to 128 in steps of 4, including 960 and 8,128 at 128.
  - **Memory.** The estimates are 64, 70, 68 and 62 MiB, and the 12-chunk case is 88 MiB.
  - **Delayed command reconciliation.** An independent rollback model agrees with `transportTrace` for all 819 slider combinations (observation 0–12, delay 0–8, buffer 0–6). It checks target, bracket, pending or replayed or resynchronised outcome, replay count and both positions.
    - Delay 5 replays ticks 3–8 (six ticks).
    - Delay 6 arrives at tick 9 and misses the history, so it resynchronises.
    - Both converge at cell 2.
    - At tick 8 with delay 2, a three-tick buffer brackets target 5 with snapshots 4 and 6. A one-tick buffer has target 7 and no later sample.
  - **Hex geometry.** Every neighbour is at cube distance 1, and neighbour lists are symmetric. An independent BFS agrees with `findRoute` path lengths on 9,800 start/goal pairs over 200 generated maps, and every returned path is a sequence of neighbours. (3,3)→(5,2) is 2 steps.
    - On the route lab's open map, goal 26 takes 2 steps with 8 cells visited.
    - With the strip blocked, goal 26 takes 7 steps with 43 visited. Goal 25 lies on the strip and has no route.
  - **Seeded generation.** Generation is repeatable. A double-buffered majority pass that I wrote independently reproduces `generateTerrain` exactly on 100 seeds, away from the forced depot and starter cells (but see finding 5).
  - **Colony fuzz.** I ran 300 random seeds for 20–80 ticks each, 14,750 ticks in total, with up to three random visit commands per tick. Conflicting sequence numbers were rejected. On every run:
    - **Resources:** stock plus cargo plus stored stayed constant after every tick, and every worker stayed on walkable land.
    - **Purity:** `stepColony` never mutated its input.
    - **Command order:** queued commands always stayed in (tick, sequence) order.
    - **Events:** event IDs were unique within each tick.
    - **Accepted commands:** each accepted command produced one `accepted visit` event, and the last sequence for an agent set its goal.
    - **Save and replay:** a save taken at a random tick with pending commands, continued from the later inputs, serialised identically to the uninterrupted run. So did a full replay from the seed.
    - **Arrival order:** enqueuing three same-tick commands in reverse order gives an identical step.
  - **Behaviour trees.** I checked 9,000 worker traces from 50 seeds over 60 ticks. Each selector stops at its first successful sequence. Every earlier sequence failed at its last listed condition, and its earlier conditions all passed. This matches the selector and sequence semantics in the Unreal Engine composites reference.
  - **Tampered saves.** `loadColony` rejected 18 of 19 tampered saves with `RangeError`:
    - unsupported version
    - string or negative seed
    - raised stock
    - changed tile kind
    - stored count off balance
    - cargo of 2
    - worker on water
    - duplicate worker ID
    - stale, duplicate, wrong-agent, wrong-type or more than 128-tick-ahead command
    - fractional tick
    - fourth worker
    - missing goal
    - non-array commands

    It accepted the one tamper that keeps every invariant: a bundle moved from patch 25 to an idle worker's cargo. That state is reachable in play, so I do not count it as a defect. Saves are validated but not authenticated.
  - **Headless reference.** For seed 7 with a tick-1 visit to tile 25:
    - Tick 1 emits only `1:0 accepted visit`.
    - Tick 2 emits `arrived` (worker 0) and harvests by workers 1 and 2.
    - The last bundle at tile 25 goes to worker 0 at tick 3, so the competing-harvest tie-break is exercised.
    - Tile 23 instead of 25 changes worker 0's committed cell at tick 1.
- **Recalculated worked answers.** Every one agrees with the text:
  - 13 ms then 35 ms gives 1 + 3 ticks with 8 ms left.
  - 60 Hz with one tick per frame leaves 400 ms/s unspent.
  - 48 ms at half speed gives 24 ms, 2 ticks and 4 ms left.
  - Velocity (3, −2) dotted with (0, 1) gives −2 m/s.
  - The wall impulse is 2 × (1.5 + 3) = 9 N·s.
  - 0.4 m circles 1 m apart do not touch.
  - Sliding (−2, 3) against normal (1, 0) leaves (0, 3).
  - Projections: (13, 10) m to (380, 140) px, half scale to (350, 160), (8, 9) m to (280, 160). The inverse pick maps (360, 200) px to (12, 7) m.
  - Pose blend: 0.05 m. Culling leaves 180 of 240.
  - The 2-edge route costs 10 s and the 3-edge route 6 s. The A\* bound is 3 s.
  - The rollback question replays 5 ticks.
  - 12, 12, 12 and 24 ms average 15 ms.
  - The conservation example totals 5 + 2 + 6 = 13.
- **Score keys.** All 32 scored items have the correct key: 2 readiness, 25 unit-review and 5 capstone. Key positions are spread 11, 12 and 9. The overview total is 569 lesson minutes + 32 + 45 = 646, matching the plan.
- **Plan-review items.** All three game-engine items from the plan review are resolved.
  1. Transform preparation is resolved. The two-node lantern sits in `scenes-assets-and-plugins`, `world-views` links back to it, and game-wide modes appear in `what-belongs-in-a-world`.
  2. The inventories are reconciled. Ray casting is in `input-and-picking`, difficulty in `portable-engine-boundaries`, and dialogue is deferred. IK covers GEA §12.7. The MUN 404 is recorded, and the Unity and Box2D versions are stated as inspected.
  3. The overload, rollback and budget fixtures are exact in tests and in the capstone criteria.
- **Source and version checks.** I fetched each page on 7 December 2026.

  | Source | What the fetched page showed |
  | --- | --- |
  | Godot 4.6 physics interpolation and `CharacterBody2D` | Both load as 4.6. The previous-to-current interpolation, `move_and_slide()` and `is_on_floor()` claims match. |
  | Box2D simulation page | The header reads “Box2D 3.2.0”. It states that CCD is on by default and describes the time step with a sub-step count. I could not read the page's determinism section because the fetch was truncated. |
  | Unity Entities | The `@1.4` series URL shows “1.4.8”. It describes 16 KiB chunks and moving an entity to another archetype on a structural change. |
  | `bevy_ecs` | Version 0.18.1 exists (2026-03-04). Its README covers queries, schedules, tables and sparse sets. The latest is 0.20.1 (2026-10-28). The pinned docs.rs URL keeps the citation valid, but the course's Bevy claims were checked only against 0.18.1. |
  | Three.js | Tag r185 exists, and its `InstancedMesh.js` has `instanceMatrix`, `computeBoundingBox` and `computeBoundingSphere`. The latest release is r187. The animation manual is correctly labelled without a version because it is a rolling page. |
  | Unreal Engine 5.9 | The render dependency graph, networking and behaviour-tree composites pages all render as “Unreal Engine 5.9 Documentation”. Selectors stop at the first child that succeeds, and sequences at the first that fails. |
  | Gaffer on Games | The dates match the plan: 10 June 2004, 1 June 2004, 29 and 30 November 2014. *Fix Your Timestep!* uses `alpha = accumulator / dt` between previous and current state. *Integration Basics* names semi-implicit (symplectic) Euler. |
  | MUN COMP 4300 | The live page lists “Basic Networking (3 hours)”. |

## Material findings

1. **Colony event IDs are positional, so they are not stable when inputs are corrected.** `course/examples/colony.js:121` builds each ID as `tick + ':' + index`. Inserting one command shifts every later event in that tick:
   - On seed 7 without a command, tick 2 emits `2:0 harvested w0 | 2:1 harvested w1 | 2:2 harvested w2`.
   - With a tick-2 visit for worker 0, it emits `2:0 accepted visit w0 | 2:1 arrived w0 | 2:2 harvested w1 | 2:3 harvested w2`. Worker 1's harvest has changed from `2:1` to `2:2`.

   The course says these IDs are stable and tells learners to key effects by them. `ship-the-colony` says the tick “emits stable events” (`course/content/advanced.js:126`). `poses-and-particles` says to “key the emitter trigger by its stable event ID” and to suppress replay duplicates with it (`course/content/rendering.js:58, 62`). `commands-and-events` says the same at `course/content/foundations.js:81`.

   A rollback that corrects an input before a harvest would therefore replay that harvest's particle under a new ID. Either derive a semantic ID, such as tick, kind, agent and cell or a per-agent sequence, or state that Reedbank IDs are stable only across identical replays. Add a test that inserts a command and asserts unrelated event IDs are unchanged.

2. **The rollback effect ledger is scripted, so neither the lab nor the test can show deduplication failing.** `course/labs/models.js:87-94` loops over the literal `['stop:3', 'stop:3']`. Every confirmed case therefore reports `effectCount` 1, whatever the delay or recovery path. My harness found 1 in all 819 combinations.
   - The ledger never sees a speculative effect, so it never cancels one, which `prediction-and-rollback` teaches (`course/content/interfaces.js:79`).
   - Replay and resynchronisation feed the same input, so the resynchronisation path cannot double-play.
   - `test/game-simulation-engine-architecture.test.js:222` and the capstone criterion “one confirmed effect in both network cases” (`course/content/assessments.js:114`) restate the constant.

   Drive the ledger from the events each path actually produces. For example, emit a predicted `move` effect for each speculative tick and the authoritative `stop:3` from the corrected trace, then count what plays and what is cancelled. Alternatively, call the counter illustrative in the lab text.

3. **The generation lab prompt shows no difference.** `course/content/terrain.js:21` asks learners to try seeds 7 and 23 and change smoothing from one pass to three. For both seeds, one and three passes give identical water and reachability. Seed 7 has 16 water tiles with 29 of 33 walkable tiles reachable. Seed 23 has 27 water tiles with 22 of 22 reachable.
   - From one pass to three, 55 of the seeds 0–99 do change. Examples: seed 14 goes from 9 water tiles and 40 reachable to 7 and 42, and seed 16 from 7 and 42 to 3 and 46.
   - Seed 7 does change from zero passes to one, from 28 reachable to 29.

   Use a seed that changes, or a 0→1 contrast. Assert the prompt's contrast in the test. The existing check at `test:119` uses seed 0 with passes 0 and 3, which is not the prompted case.

4. **Some legal colony states cannot be restored.** `enqueueVisit` accepts up to 8 commands per tick for 128 ticks ahead (`course/examples/colony.js:5-6`). A colony holding all 1,024 legal pending commands serialises to 63,092 characters. `loadColony` then rejects it with “Invalid save size” (`colony.js:146`). The largest queue that still restores is 522 commands.

   The lab cannot reach this, because it queues only for the next tick and the textarea `maxLength` is 32,768 (`course/labs/ColonyLab.jsx:147`). The downloadable headless modules can, and the course presents them as the save contract. Raise the size limit to cover the maximum legal state, or lower the queue bounds. Add a boundary test that saves and restores at the maximum queue.

5. **Smoothing counts water under the forced depot and starter tiles, so a hand check disagrees with the lab.** `generateTerrain` smooths the raw water mask (`course/examples/hex-world.js:46-53`). It then overwrites tiles 23, 24 and 25 as reed or depot (`:56-60`). If any of those cells was below the water threshold, its neighbours are smoothed against water that the map never shows.

   I applied the stated rule by hand to the displayed zero-pass map. It disagrees with the displayed one-pass map in 35 of the seeds 0–99, 65 cells in all. Seed 7 is one of them. The lesson teaches that “each output reads the prior map” (`course/content/terrain.js:24`), and the lab says every tile uses the same majority pass (`course/labs/WorldLabs.jsx:25`). Install the forced cells before smoothing, or exclude them from it, and say so in the lab text.

6. **In seven scored items the key's length gives it away.** In each one the correct choice is more than 1.5 times the longest distractor. All are in `course/content/assessments.js`. The counts are characters in the key against characters in the longest distractor:

   | Line | Item | Key | Longest distractor |
   | --- | --- | --- | --- |
   | 32 | `serialise` | 51 | 33 |
   | 88 | `invariant` | 38 | 24 |
   | 91 | `fallback` | 68 | 35 |
   | 94 | `interpret` | 66 | 34 |
   | 124 | `rollback` | 64 | 37 |
   | 127 | `save` | 75 | 30 |
   | 130 | `scope` | 66 | 39 |

   Several distractors are also implausible, for example “Measure the load time.”, “A final screenshot” and “It reports an identical frame rate.” Rewrite them as predictable mistakes of similar length.

7. **Capstone step 1 asks for evidence the lab does not show after a six-tick advance.** Step 1 says to queue, capture, run six ticks, then record “the ordered event IDs at tick 1” (`course/content/assessments.js:105`). `advanceColony` returns only the last tick's events (`course/examples/colony.js:135`), and the lab shows only those (`course/labs/ColonyLab.jsx:138`).

   A learner who presses “Advance six ticks” sees only tick-6 events. Change the instruction to advance one tick, record the events, then advance five more. Alternatively, keep a per-tick event log in the lab.

8. **Some terms and abbreviations are used before they are explained.**
   - **Abbreviations not spelled out in that lesson:**
     - CPU and GPU in `measure-a-frame`, `memory-and-streaming` and `ship-the-colony`. They are expanded only in `find-the-slow-stage` and `passes-and-visibility`.
     - ECS in `measure-a-frame`.
     - CI and API in `portable-engine-boundaries` (`course/content/advanced.js:112, 115`).
   - **Terms never defined:**
     - “momentum” and “bias” (`course/content/motion.js:73-74`)
     - “monotonic clock” (`advanced.js:24`)
     - “fence” (`advanced.js:61`)
     - “halo tiles” (`course/content/terrain.js:31`)
     - “digests” (`course/content/interfaces.js:43`)

   The plan's preparation table lists impulse but not momentum. Add a clause for each, or name it as an entry assumption.

## Minor findings

- `course/content/foundations.js:32` reads as three frames totalling 80 ms, yet the answer refers to “the same four 10 ms ticks”. Say that two 20 ms frames are compared with one 40 ms frame.
- `course/labs/EngineLabs.jsx:17`: “Tick work limit” has no unit, so it should read “(ticks per frame)”. The rubric asks for a unit on every control.
- `course/labs/EngineLabs.jsx:178`: at 12 chunks the readout is “Headroom under 64 MiB −24 MiB”. Report it as 24 MiB over budget.
- `course/labs/EngineLabs.jsx:180-185`: the budget chart has no axis or values. Only the peak appears in text, so the eight sample periods have no text equivalent.
- `course/labs/EngineLabs.jsx:140`: while the stop is still pending, “Client cell / authority cell” shows authority's position (2) before the client could know it. Label it as the hidden authoritative state.
- `course/labs/HexMap.jsx:25`: the same static `aria-label` (“workers numbered”, and no route) is used in the generation and route labs, which have no workers. The route lab describes the route in text, so this is minor.
- `course/labs/WorldLabs.jsx:25`: “fixed outer edges” could be read as edge tiles never changing. Edge tiles are smoothed using their fewer neighbours. Say “hard map boundary”.
- `course/Illustration.jsx:54`: in the hex figure the horizontal neighbours are 73 px from the centre and the diagonal ones 62 px. A regular hexagonal layout has equal distances.
- The `prediction-and-rollback` example and the lab share one “delay” for both the command and the confirmation (`course/labs/models.js:74`). The lab text states this. The lesson example could also state it, since rollback is usually explained by input delay alone.

## Test gaps

- Nothing tests event-ID stability under an inserted or corrected command (finding 1).
- The effect-count assertion (`test:222`) checks a constant (finding 2).
- Nothing tests the generation lab's prompted seeds and passes (finding 3).
- Nothing tests save and restore at the maximum legal queue (finding 4).
- Tampered saves are tested only for version, balance and size (`test:193-195`). Seed, tile kind, cargo, worker cell and ID, and stale or duplicate pending commands are rejected correctly in my harness but untested in the suite.
- Conservation is checked on one seed for 70 ticks (`test:173`). A seeded multi-seed loop with random commands, like the harness above, would cover ordering, conservation and replay together.

## Not covered by this review

- **Browser and integration:** I did not run browser, 320 px, keyboard, touch or theme acceptance, or check registry integration and `npm run check`. The integration lead owns those.
- **Downloads:** I did not run the Vite build, so I did not check that the `?url&no-inline` downloads keep their relative imports.
- **GEA citations:** the O'Reilly contents page returned HTTP 403, so I could not verify the GEA section numbers cited per lesson.
- **Other sources not fetched:** I did not fetch the Godot command-line and renderer pages, the GGPO overview, the W3C Pointer Events, MDN, glTF, WFC, GOAP or Red Blob pages.
- **Box2D determinism:** not checked, because the fetch was truncated.
- **Human review:** no human subject-matter review has been done.

## Integration disposition

Colony event IDs now include the tick, semantic outcome, worker and location. Visit acceptance includes command sequence. A regression inserts a command and checks independent worker events. The load bound and text field accept the maximum 1,024-command save with worst-width sequence values. A populated maximal queue round-trips unchanged. Generated terrain reserves the depot and starter beds before the first pass and keeps them dry on every pass. Seed 14 gives a visible smoothing contrast and seed 7 retains its 57-bundle headless reference.

The network lab derives the stop events from correction and authoritative traces, reports cancelled speculative moves, and exposes duplicate playback when suppression is disabled. Tests distinguish zero, one and two stop effects and check convergence after replay or full resynchronisation. The capstone records tick-1 events before advancing. Terms, sample periods, assessment choice balance and figure labels were revised. The Sources page gives the downloads larger activation areas and the hex coordinate lesson uses shorter mathematical expressions at narrow widths.
