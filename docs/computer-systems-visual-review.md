# Computer Systems visual review

The [design language](visualization-design-language.md) sets the rules for this pass, and the [Applied Mathematics review](applied-mathematics-visual-review.md) set the method. The domain has five courses with 144 lessons. Before the pass, 61 lessons had a drawing and 31 labs filled 54 places. Now every lesson has at least one drawing. There are 493 drawings and 69 labs in 86 places.

## Baseline and design decisions

Two problems came up in every course. Long stretches of text had no picture, and several labs showed only numbers or one shared diagram for different questions. Each lesson was read in order as a newcomer would read it. Terms are now explained where they first appear, and each lesson opens with an everyday question or comparison.

- Place each drawing directly after the idea it explains. The `conceptFigures` field does this for any concept in a lesson.
- Let a drawing show one thing happening, with real values, and keep the longer explanation in the caption.
- Give each colour one meaning in a course. Repeat that meaning in the shape, line pattern or label, so colour is never the only cue.
- Open each lab on the situation that the lesson describes, one step before something changes.

| Course | Question and action | Evidence and limits |
| --- | --- | --- |
| [Computer Networking](computer-networking-course-plan.md) | Where is the message now, and what does each device know? Step a frame through a switch or lose one segment. | Show the frame, the table entry and the timer together. The times are teaching values. |
| [Linux operating systems](linux-operating-systems-course-plan.md) | What does the kernel change? Let a child write to a shared page, or cut the power during a save. | Show both page tables and the frames, or the file name and its contents. Each model covers one mechanism. |
| [Embedded and real-time systems](embedded-real-time-systems-course-plan.md) | Does the work finish in time? Move an interrupt, a deadline or a refresh interval. | Show the time line and mark missed events and deadlines. Register names are generic. |
| [Computer Architecture](computer-architecture-course-plan.md) | What is each part of the processor doing in this cycle? Step a call, a cache set or an instruction window. | Show the stored values and what each instruction is waiting for. Delays and power are teaching values. |
| [Edge computing and IoT](edge-computing-iot-architecture-course-plan.md) | What still works when the link is down? Move a job, extend an outage or merge two copies. | Show what is stored, late or lost. Device speeds and prices are invented. |

## Review examples

Each route starts at `#course/<course-id>/<lesson-id>`.

| Lesson ID | Action | What to look for |
| --- | --- | --- |
| `os-page-faults-mmap-cow` | Let the child write, then let the parent write. | The first write copies a frame. The second finds a single owner and only changes the permission. |
| `emb-watchdogs-fault-safety` | Choose the stuck valve check. | The watchdog stays quiet while its counter is refreshed blindly. It acts only when the supervisor decides. |
| `branches-calls-and-the-stack` | Take the next step, then switch off saving. | The lab opens just before the first inner call, with 8 safe on the stack. Without saving, `quad` cannot return to `main`. |
| `out-of-order-execution` | Choose Out of order, then shrink the window to 2. | The later loads overlap, then wait again. On a phone each instruction stands above its bar. |
| `ordering-and-atomics` | Compare the reservation drawing with the lab. | The store of core 1 cancels the reservation of core 0, which loads again and finds 43. |
| `workload-placement` | Move the trigger to the gateway and the smoke classifier to the cloud, then switch on the outage. | One job waits for the link and the other is too late. The lab names each separately. |
| `edge-observability` | Read the three ages before showing the fault. | The diagnosis appears only on request. A dead gateway and a broken backhaul look the same from the region. |

## Integrated review

### Maintainability review

| Course | Lessons | Drawings | Distinct labs | Lab lessons |
| --- | ---: | ---: | ---: | ---: |
| Computer Networking | 21 | 64 | 10 | 16 |
| Linux operating systems | 18 | 65 | 7 | 8 |
| Embedded and real-time systems | 18 | 70 | 11 | 12 |
| Computer Architecture | 41 | 145 | 23 | 26 |
| Edge computing and IoT | 46 | 149 | 18 | 24 |
| **Total** | **144** | **493** | **69** | **86** |

- All course and lesson IDs match the main branch. Progress keys and routes are unchanged.
- Each course keeps its drawings in `figures/`, captions in `content/diagrams.js` and calculations in plain model files next to its labs. Drawings that show computed values import the same models as the labs.
- The five courses share [SystemFigure.jsx](../src/components/lab/SystemFigure.jsx) for boxes, arrows, devices and message ladders. The catalogue check rejects a `conceptFigures` entry that names an unknown concept.
- Replaced lab files, unused helpers and unused styles were removed.

### Desktop acceptance

- Used Chromium 159 at 1280 px in light and dark themes. All 144 lessons loaded without console errors, page overflow or clipped, overlapping or tiny labels. A separate scan found no shape outside its drawing.
- Opened all 493 drawings with the keyboard in light mode, zoomed in, closed them with Escape and checked that focus returned to the button.
- Moved the first slider or list in the 69 lab places that have one, then reset it. The other 17 places use buttons and choices, which the course tests and the 320 px control sweep cover.

### Mobile acceptance

- Used Chromium touch emulation at 375 and 320 px in both themes with reduced motion. The same 144 lessons passed in each layout, which makes 864 lesson checks with the desktop runs.
- Opened, zoomed and closed all 493 drawings by touch at 320 px in dark mode. Reset the labs by touch.
- This was browser emulation. No physical phone was used.

### Adversarial UI testing

- Repeated the 144 lessons at 200% text in all six layouts and checked the page width before and after changing a lab. One long word in a Networking heading made the page 49 px too wide at 320 px. The heading was already there. Lesson text now breaks such a word.
- The [browser test for the domain](../browser/computer-systems-visuals.spec.js) moves every slider to both ends, opens every list option, presses every choice and steps through every sequence at 320 px in dark mode. It checks the labels after each change.
- Checked zero, full and conflicting states: an empty and a full record store, a late job beside one that waits for the link, simultaneous interrupts, a watchdog period that is itself wrong and a power cut during a save.
- Pressing a key within a few milliseconds of closing an expanded drawing can reopen that drawing, because focus returns to its button a moment later. Only a script is that fast. The component is shared by all courses and was left unchanged.

### Independent review

Gemini reviewed rendered drawings, labs and lesson text from all five courses. Each finding was checked against the source before it was fixed. In Networking, OS and Embedded it led to clearer start states, corrected arrows and labels, first-use definitions and several new drawings. In Computer Architecture and Edge it found five errors that mattered most:

- The x86-64 example named a RISC-V register.
- One sentence about cache cost had the comparison the wrong way round.
- The call lab opened two steps later than its instructions said.
- The sampler decision pointed to one reading, although a rate needs two.
- The placement lab reported a late job as waiting for the link.

These are fixed, and three browser tests cover the lab behaviour. The review also led to seven more drawings. An expert in each subject has not yet reviewed the courses.

### Validation results

- Type checking, the production build and whitespace checks passed. The Node suite passed 1,039 tests, with 3 skipped because they need a database.
- The full Playwright run passed 1,203 of 1,204 tests. The remaining test, in Engineering Process, timed out while opening the course menu at 320 px. An earlier full run had one similar timeout in Antenna Engineering. Both tests then passed all 32 repeated runs. This branch does not change either course or the menu.
- The earlier full run also found that a first version of the word-breaking rule widened the landing page. The rule now applies to lesson pages only, and the landing tests pass.
- The first run on GitHub failed in one of four browser groups. The walk through Computer Architecture passed the 30-second limit on the slower machines, and a Networking check acted before every drawing had loaded. The shared test now waits for all drawings of a lesson and sets its limit by the number of lessons.
- Other browser engines were not tested.
