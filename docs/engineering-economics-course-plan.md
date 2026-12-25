# Engineering Economics course plan

## Audience and decision frame

Engineers and STEM professionals will compare alternatives that meet a stated service requirement. Start with algebra, graph reading, proportions and the ability to track units. The course teaches cash-flow timing before compounding, and present-value equivalence before investment comparisons. The work progresses from short ledgers to an evidence-backed recommendation. Monetary values in the Amberwater pumping station cases are in thousands of currency units at a declared base date. All data and decision rates are synthetic. Tax illustrations use an explicitly hypothetical regime with no jurisdiction-specific claims.

Learners will reconcile timing and price basis, compare alternatives using a common horizon and equivalent service, evaluate a defender against a challenger, and report the assumptions that can reverse a decision. Economic ranking follows feasibility and service checks. Risk Management & Decision Analysis owns deeper probability models, multi-criteria weighting and simulation. Finance policy, accounting compliance and financing structures are context for handoff to a specialist.

## Preparation by stage

| Before | Needed preparation | First use and support |
| --- | --- | --- |
| Foundations | Read an amount, time, sign and unit independently | `cash-flow-ledger` gives a year-zero and end-of-year example. Refresh [units and scale](#course/applied-engineering-mathematics/units-and-scaling) as needed. |
| Discounting and price bases | Multiply repeated factors and rearrange a ratio | `what-makes-cash-equivalent` introduces compounding by repeated multiplication. Refresh [exponentials and logarithmic ratios](#course/applied-engineering-mathematics/exponentials-and-logarithms). |
| Applied valuations | Compare alternatives under the same service and scope | `decision-boundary` sets scope and costs, and `make-a-fair-comparison` teaches resource-equivalent service. The [Systems Engineering trade-study lesson](#course/systems-engineering/trade-studies) supplies a broader architecture context. |
| Replacements and book value | Separate a current decision from historical transactions | `cost-boundaries-and-estimates` gives opportunity and sunk costs. `keeping-or-replacing` applies it in the defender comparison. |
| Scenario reasoning | Separate spread, assumptions and confidence | `sensitivity-and-switching` starts from a deterministic comparison. `scenario-economics` then introduces scenario-weighted value with explicit probabilities. [Variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty) is optional background. |
| Project evidence | Check measurements and model comparability | `investment-evidence` teaches checkable sources, signed differences and what to report. [Cost and utilisation](#course/infrastructure-cloud-architecture/cost-and-utilisation) adds the software capacity lens. |

## Verified sources

The two independent syllabus anchors below were opened on 9 December 2026. Course text and figures are original. The handbook supports the mechanics of the computations rather than imposing federal criteria on the synthetic cases.

- University of California, Davis, Department of Engineering, *ENG 106 Engineering Economics*, public lecture topics, updated 3 February 2021. Used for cash-flow equivalence, economic criteria, depreciation, uncertainty and replacement. [Syllabus](https://advancedirrigation.ucdavis.edu/teaching/syllabus-ENG-106)
- Doug Bodner, Georgia Institute of Technology, *ISyE 3025 W12 Engineering Economy*, Spring 2027 syllabus, pp. 1–3. Used for the modelling sequence from estimates and timing through interest conventions, series, worth measures and inflation. [Syllabus](https://syllabus.gatech.edu/sites/default/files/2026-11/ISyE%203025%20Spring%202027%20Syllabus.pdf)
- Joshua Kneifel and David Webb, *Life Cycle Costing Manual for the Federal Energy Management Program*, NIST Handbook 135e2025. Chapters 2–3 cover boundary, study period, time and price basis, and Table 2-1 summarizes the study record. Chapters 4–5 cover cost inputs and lifecycle ledgers. Chapters 6–8 compare measures, alternatives and switching values. Chapter 9 covers additional applications, including energy and utility rates. Chapter and formula associations use this edition. [Public handbook](https://doi.org/10.6028/NIST.HB.135e2025)
- Indian Institute of Technology Roorkee, NPTEL, *Engineering Economic Analysis*, 2018 archive, weeks 1–5. The replacement and economic-life material is a third cross-check for the defender/challenger sequence. [Public outline](https://onlinecourses-archive.nptel.ac.in/noc18_me35/preview)

## Coverage map

| Topic | Source and section | Destination or deferral |
| --- | --- | --- |
| Economic decisions, feasible alternatives, perspective and estimation | UC Davis lecture topics, Georgia Tech outcomes 1–3 and NIST chapter 2 | `decision-boundary`, `cost-boundaries-and-estimates`, `investment-evidence` |
| Cash-flow diagrams, signs, equivalence and single-payment interest | UC Davis equivalence, Georgia Tech cash-flow and interest topics, NIST §3.2.1 | `cash-flow-ledger`, `discount-and-compound` |
| Uniform and arithmetic-gradient series | Georgia Tech series topics, NPTEL weeks 1–2 and NIST §3.2.2 | `uniform-and-changing-series` via end-of-year ledgers and constant-payment equivalence |
| Effective and nominal rates, escalation, inflation and MARR | UC Davis interest and MARR, Georgia Tech rates and price basis, NIST §§3.2–3.3 | `price-basis-and-rates` treats MARR as a disclosed input. Deriving it from cost of capital or policy is deferred. |
| Present worth, future worth, annual worth and comparison assumptions | UC Davis comparison methods, Georgia Tech worth analysis, NIST chapters 5–7 | `net-present-value-and-annual-worth`, `make-a-fair-comparison`, `unequal-lives` |
| Rate-of-return ambiguity and incremental analysis | UC Davis rate of return and invalid methods, Georgia Tech return analysis, NPTEL week 3 | `internal-rate-of-return` uses the original two-root example. The adjusted rate method in NIST chapter 6 is specialist follow-up. |
| Benefit-cost, payback, break-even and limited budgets | UC Davis economic criteria, Georgia Tech worth analysis, NIST §§6.3–6.4 and §8.3 | `benefit-cost-and-break-even`, `investment-evidence`. Portfolio optimisation belongs in Optimization & Operations Research. |
| Life cycle costs, ownership and terminal flows | NIST chapters 4–5 | `build-life-cycle-cost`, `unequal-lives` |
| Replacement, retention and economic service life | UC Davis replacement and economic life, NPTEL week 4 | `keeping-or-replacing`, `economic-life` |
| Depreciation and after-tax models | UC Davis depreciation, NPTEL week 5, Georgia Tech depreciation and taxes | `depreciation-and-book-value`, `tax-cash-flow`. Depletion, jurisdictional allowances and actual disposal recapture rules are deferred. |
| Borrowing, repayment and financing | Georgia Tech borrowing, interest and principal topics | Loan amortisation, financing schedules, capital structure and instrument valuation are deferred. |
| Sensitivity, scenarios, expected value and uncertain cost | UC Davis risk and sensitivity, NIST §§8.2–8.3 | `sensitivity-and-switching`, `scenario-economics`, `investment-evidence`. The scenarios keep changes grouped. Full statistical inference and sampling are deferred. |
| Energy, infrastructure, software and documentation | NIST chapter 9 and Table 2-1 | `infrastructure-and-energy`, `software-investment`, and the Amberwater recommendation capstone |

## Notation

| Symbol | Meaning and unit |
| --- | --- |
| `P`, `F` | Present and future cash amount in the declared currency. |
| `A`, `C_t`, `NPV` | Equal payment each period, signed cash flow at time t, and net present value. Amounts use the same money unit. |
| `t`, `n`, `m` | Dated period, horizon in periods, and compounding periods per year. |
| `i`, `i_N`, `i_R`, `j`, `f` | Effective rate per period, effective nominal and real annual rates, quoted nominal annual rate and per-year inflation. Rates are decimal fractions in the equations. |
| `p`, `v`, `K`, `q` | Sale price and variable cost per unit, fixed cost per period, and volume per period. |
| `MC`, `M_0`, `M_1`, `O` | Marginal defender cost for one year, start and end market values, and operating expense in that year. |
| `M(x)`, `a`, `b`, `x` | Decision margin, intercept in currency, slope in currency per input unit, and varied input. The energy experiment uses a dimensionless price multiplier. |

## Outline

### Foundations

| Unit | Reading sequence | First practice preparation |
| --- | --- | --- |
| Decision and ledger | `frame-an-engineering-decision` (intro), `decision-boundary` (choose service and feasible alternatives), `cash-flow-ledger` (trace signs and dates), `cost-boundaries-and-estimates` (estimate and reconcile ownership costs) | The first practice uses the introduction's service boundary. The next lessons add a timed, signed event ledger. |
| Time and price basis | `what-makes-cash-equivalent` (intro), `discount-and-compound` (single amounts), `uniform-and-changing-series` (uniform and arithmetically changing payments), `price-basis-and-rates` (conversion and inflation) | The first practice uses the intro's repeated factors and `cash-flow-ledger`. The next lessons use only established timing and rate conventions. |

### Applied

| Unit | Reading sequence | First practice preparation |
| --- | --- | --- |
| Investment measures | `make-a-fair-comparison` (intro), `net-present-value-and-annual-worth`, `internal-rate-of-return`, `benefit-cost-and-break-even` | Compare alternatives only after agreeing on cash flows, price basis and horizon. IRR uses the NPV profile before root finding. |
| Life cycle and service | `costs-across-service-life` (intro), `build-life-cycle-cost`, `unequal-lives` | Assemble initial, operating, replacement and terminal lines before unequal-life comparisons. |
| Keep or replace | `decide-when-to-replace` (intro), `keeping-or-replacing`, `economic-life` | Use opportunity cost and annual worth already taught. Compare the feasible alternatives one year at a time before reviewing economic life. |
| Accounting effects | `connect-assets-to-cash` (intro), `depreciation-and-book-value`, `tax-cash-flow` | Book allocation precedes tax-effect examples. The hypothetical tax uses rate, taxable operating savings and allowable depreciation as explicit inputs. |

### Advanced

| Unit | Reading sequence | First practice preparation |
| --- | --- | --- |
| Sensitivity and decisions under uncertainty | `test-what-could-change` (intro), `sensitivity-and-switching`, `scenario-economics` | Start from the comparable lifecycle ledgers. Sensitivity varies one parameter before the scenario exercise changes grouped assumptions. |
| Engineering recommendation | `make-the-evidence-reusable` (intro), `infrastructure-and-energy`, `software-investment`, `investment-evidence`, then the course capstone | Infrastructure and software examples use engineering constraints and uncertainty checks already introduced. The last practice records assumptions, boundaries and monitoring triggers. |

## Drawings

Every lesson opens with an everyday comparison and has two or three drawings beside the concepts they explain, 77 in all. The captions are in [diagrams.js](../src/courses/engineering-economics/content/diagrams.js) and the drawings are in the [figures folder](../src/courses/engineering-economics/figures/). One colour keeps one meaning in every drawing and lab. The list is in the comment in [parts.jsx](../src/courses/engineering-economics/figures/parts.jsx). All amounts are invented examples, and the drawings use the same functions as the labs where a number is calculated.

## Labs

Introductory lessons have no lab. The formulas are in [models.js](../src/courses/engineering-economics/labs/models.js).

| Lesson | Lab | Opening settings | Verification witness |
| --- | --- | --- | --- |
| `discount-and-compound` | Compare the timing of receipts | 5%, six receipts of 20 at year end | 101.51 today, or 106.59 when each receipt moves to the start of its year |
| `uniform-and-changing-series` | Value payments that grow | First payment 4, 1 added each year, 5% | 4, 5 and 6 at 10% are worth 12.28 |
| `price-basis-and-rates` | Match the rate to the money | Prices rise 3%, nominal rate 8%, ten years | Both correct routes agree at every setting. Over one year they give 95.37. |
| `net-present-value-and-annual-worth` | Build a net present value | Pay 100, receive 60 twice, 5% | 11.56, or 6.22 a year |
| `internal-rate-of-return` | Inspect an NPV profile and its roots | Closing obligation, 15% | Roots at 10% and 20%, and 0.19 at 15% |
| `benefit-cost-and-break-even` | Find the sales that cover the costs | Fixed 50, price 9, unit cost 4, 14 sold | Break-even at 10 units |
| `build-life-cycle-cost` | Compare pump life-cycle ledgers | Eight years, 5% | 247.46 and 232.15 |
| `unequal-lives` | Cover the same years of service | Eight years, unit B lasts ten and costs 80 | Two units at 40 cost 72.91 today |
| `keeping-or-replacing` | Compare defender and challenger costs | 5%, new pump 70 | 21.25 and 24.95 against 22.36 a year |
| `economic-life` | Find the cheapest year to replace | Price 60, 70% of value kept, upkeep 6 growing by 3 | Year five, 23.74 a year |
| `depreciation-and-book-value` | Share a cost over its life | Ten years, residual 10, 20% share | 73 after three years and 64 after two |
| `tax-cash-flow` | See what a deduction is worth | Savings 80, deduction 30, 25% | 12.50 tax and a gain of 7.50 |
| `sensitivity-and-switching` | Find the pump cost switching price | Base price, 5% | Tie at 0.605 of the base price |
| `scenario-economics` | Weigh three possible outcomes | 25% chance of −4, 50% of 12, 25% of 28 | Average 12 with a 25% chance of a loss |
| `infrastructure-and-energy` | Compare pumps over a real year | 1,000 hours at full flow, 3,000 at low flow, 0.15 a kWh | 44,000 and 36,500 kWh |
| `software-investment` | Follow the cost of a platform move | Move 90, saving 30, one shared year, four years | −2.67 today |

### Amberwater capstone

Compare two pumping station renewal proposals over eight years. Hold minimum service constant and state the consequences of ignoring throughput or uptime. Submit a reproducible cash-flow ledger including year-zero cost, operating costs, year-six replacement and year-eight residual credit. Report present-value cost, equivalent annual cost, the energy-price switching value, an alternative-rate scenario and one measurement plan that would improve a decision input. Keep the base date and price basis explicit, and state when the recommendation should be revisited.

## Design and review

The [Batch 12 visual decisions](batch-12/visual-design.md#engineering-economics) govern timelines, cutoffs and tabular equivalents. The annual calculations use finite synthetic study periods and user-selected constant rates. Payback uses the signed incremental ledger through first recovery, and the IRR examples use stated root intervals. Use net value and equivalent service when selecting among investments. The [independent AI review](batch-12/reviews/engineering-economics.md) documents technical and instructional findings and their dispositions. Human subject-matter approval is pending.

## Registered integration evidence

The Engineering practice catalog registers 28 lessons in eight units, with 16 labs, 77 drawings, 41 glossary entries and 31 scored questions across 13 assessments. Study time is 568 minutes including eight unit reviews and the capstone. The integrated course links four optional preparation lessons for powers and rates, engineering trade studies, uncertainty, and infrastructure costs.

The full PostgreSQL-backed Node run passed 704 tests without skips at the first registration. Type checking, the production build and 18 course browser checks in Chromium and WebKit passed. The two engines exercised 320 and 1,280 px in both themes, 200% text, keyboard reset and touch. The focused cases checked year-zero receipts, two IRR roots, the year-six renewal, comparable ledgers and the 0.605 energy-price switch. The Impeccable detector reported no findings in the checked course files. The reviewed revision has 41 glossary entries. Five focused Node checks and all 18 production browser checks passed after the changes, including first-year equality and keyboard access to both ends of a wide ledger. Human subject-matter approval is pending.
