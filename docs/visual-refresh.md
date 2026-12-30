# Visual refresh and current status

Start here to see what is finished, what is still open and how a course is reviewed. The [roadmap](course-roadmap.md) lists every course with its plan.

## Where things stand

On 30 December 2026 the catalog had 90 courses and 2,464 lessons in 15 domains, all published at [fieldbooks.dev](https://fieldbooks.dev). There are no planned courses waiting to be built.

The visual refresh is finished in every domain. It had three goals.

- Give each lesson enough drawings to match its text, and place each one beside the idea it explains.
- Make every lab show the mechanism as well as the result.
- Order the lessons so a newcomer can follow them, and explain each term in plain English at first use.

The counts below come from the registered courses on that date. A lab used in two lessons counts twice.

| Domain | Courses | Lessons | Drawings | Lessons with a lab | Full pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Computer Systems, Embedded & Networking | 5 | 144 | 493 | 86 | [#121](https://github.com/smartalex32/Fieldbook/pull/121) |
| Artificial Intelligence & Data Systems | 7 | 180 | 700 | 138 | [#123](https://github.com/smartalex32/Fieldbook/pull/123), [#124](https://github.com/smartalex32/Fieldbook/pull/124), [#126](https://github.com/smartalex32/Fieldbook/pull/126) |
| Robotics, Control & Autonomy | 3 | 85 | 304 | 55 | [#127](https://github.com/smartalex32/Fieldbook/pull/127) |
| Energy, Power & Environment | 3 | 93 | 308 | 62 | [#128](https://github.com/smartalex32/Fieldbook/pull/128) |
| Signal Processing, Sensing & Imaging | 7 | 204 | 639 | 122 | [#130](https://github.com/smartalex32/Fieldbook/pull/130), [#131](https://github.com/smartalex32/Fieldbook/pull/131) |
| Electromagnetics, RF & Photonics | 7 | 300 | 924 | 198 | [#132](https://github.com/smartalex32/Fieldbook/pull/132), [#133](https://github.com/smartalex32/Fieldbook/pull/133), [#134](https://github.com/smartalex32/Fieldbook/pull/134) |
| Systems Lifecycle, Process & Assurance | 6 | 99 | 291 | 34 | [#135](https://github.com/smartalex32/Fieldbook/pull/135) |
| Cybersecurity & Cryptography | 4 | 94 | 296 | 88 | [#136](https://github.com/smartalex32/Fieldbook/pull/136) |
| Technical Leadership, Management & Ethics | 6 | 110 | 318 | 64 | [#138](https://github.com/smartalex32/Fieldbook/pull/138) |
| Modeling, Simulation & High-Performance Computing | 5 | 81 | 237 | 68 | [#144](https://github.com/smartalex32/Fieldbook/pull/144) |
| Software Architecture & Development | 14 | 365 | 1,190 | 239 | [#137](https://github.com/smartalex32/Fieldbook/pull/137), [#146](https://github.com/smartalex32/Fieldbook/pull/146), [#147](https://github.com/smartalex32/Fieldbook/pull/147) |
| Space Systems & Orbital Mechanics | 5 | 205 | 468 | 101 | [#145](https://github.com/smartalex32/Fieldbook/pull/145), [#148](https://github.com/smartalex32/Fieldbook/pull/148) |
| Physics, Mechanics & Materials | 7 | 228 | 577 | 110 | [#149](https://github.com/smartalex32/Fieldbook/pull/149) |
| Cloud, DevOps & Infrastructure | 4 | 109 | 290 | 64 | [#149](https://github.com/smartalex32/Fieldbook/pull/149) |
| Applied Mathematics & Quantitative Methods | 7 | 167 | 415 | 106 | [#150](https://github.com/smartalex32/Fieldbook/pull/150) |
| **Total** | **90** | **2,464** | **7,450** | **1,535** | |

Each pull request records its changed questions, browser checks and limits. The `*-visual-plan.md` files are the designs written before the build. Where a plan and a course differ, the course is current. The [Applied Mathematics](applied-mathematics-visual-review.md) and [Physics and Cloud](physics-cloud-visual-review.md) reviews describe an earlier, smaller pass over those three domains. The `batch-*` folders record how each course was first built, and some of their links point to files that have since been replaced.

## Open follow-ups

The owner has not approved these yet. Ask before starting any of them.

1. **Equation pop-ups.** [equation-notation.js](../src/components/lesson/equation-notation.js) guesses a symbol's meaning from nearby text when the lesson has no `equationNotation` entry, so a pop-up can show a wrong definition. It also reads `u''` as `u`. The definition test only checks that some text exists. Fix the reader first, then run the [pop-up audit](#review-tools) on the other domains. Applied Mathematics had its pop-ups checked by hand during the refresh.
2. **Scored wording.** There are eight suggestions for clearer questions, and none changes a correct answer. They are listed under **Left for the owner** in [#149](https://github.com/smartalex32/Fieldbook/pull/149) and [#150](https://github.com/smartalex32/Fieldbook/pull/150).
3. **Small text on narrow phones.** Text in an enlarged diagram is about 8 px high at a width of 320 px.
4. **Pages that move while loading.** On a slow connection, drawings arrive one by one and push the text down.

Human subject-matter approval is still pending for every course. All reviews so far were done by AI.

## Rules for changing a published course

- Keep course, lesson, question and choice IDs, lesson order, choice order and correct answers. Saved progress and bookmarks depend on them.
- Change the wording of a scored question only when the owner has approved the exact words. List each change in the pull request under **Changed scored questions**.
- Put batches that are ready together into one pull request, so the full checks run once.

## How a course is rebuilt and reviewed

1. **Plan.** Read every lesson in order as a newcomer. List errors, terms used too early and ideas without a picture. Then choose the drawings and labs with the [design language](visualization-design-language.md).
2. **Build.** Keep drawings in the course's `figures/` and calculations in plain model files that the drawing, the lab and a Node test all use.
3. **Review.** Give the course to a reviewer who did not build it. They read every lesson, recalculate the numbers in each drawing and try each lab at its default, at both ends and in the state its prompt asks for. A second reviewer tries to disprove each finding.
4. **Fix and check again.** Review the fixes too, because they often introduce new faults.
5. **Finish.** Look at the changed pictures yourself at 320 px and 1280 px in light and dark. Then run the [completion checks](development.md#completion-checks).

Use the list of [faults that reviews often find](visualization-design-language.md#faults-that-reviews-often-find) while building and reviewing.

### Review tools

Run these from the repository root. Both use one browser.

| Command | What it does |
| --- | --- |
| `FIELDBOOK_BROWSER_PORT=4138 node scripts/audit-equation-popups.mjs <output folder> <course-id>` | Opens every equation and glossary pop-up and saves each definition beside its sentence. It flags missing and cut-off text. Read the saved file to find wrong meanings. |
| `node scripts/find-label-crossings.mjs http://127.0.0.1:4137 <course-id> 1280 320 --bounds` | Lists labels that a line may cross. It needs a running dev server. Many results are harmless, so check each one by eye. |
