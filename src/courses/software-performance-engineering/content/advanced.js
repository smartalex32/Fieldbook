import { lesson } from './lesson.js';
import { code, javaExample, reactExample, webExample } from './examples.js';
import { devtools, jfr, launch, loadModels, modelling, operationalLaws, react, reactMemo, sqlite, systems, vitals } from './sources.js';

export const interactiveRuntimes = [
  lesson({
    id: 'startup-and-warmup', title: 'Startup, JVM warm-up and JFR', minutes: 24,
    summary: 'Separate process launch, readiness, first-use latency and steady state.',
    outcome: 'Record a Java Flight Recorder profile and distinguish warm-up effects from steady work.',
    prerequisites: ['allocations-gc-and-leaks', 'reproducible-benchmarks'],
    intuition: 'A shop can unlock its door at nine while the lights are still off and the till is starting. It is “open”, but the first customer still waits. A program can also say that it is ready before it is any use.',
    conceptFigures: {
      'A JVM adapts to observed execution': 'warm-batches',
      'Record first, interpret event coverage': 'recording-lanes',
    },
    figureAfter: 'Startup has several endpoints',
    concepts: [
      { title: 'Startup has several endpoints', text: 'Starting a program has several end points. First the process exists. Then it says that it can take requests. Then it has answered its first request correctly. Record all three times, because they can be far apart.\n\nA program can report “ready” earlier by leaving work for later, for example opening its database connections. The first user then waits for that work. The total has not become smaller.\n\nAfter the start, the first requests are often slower than later ones. If you want to know the normal speed, decide beforehand how long this **warm-up** lasts and measure only after it.' },
      { title: 'A JVM adapts to observed execution', text: 'Java programs run on the Java Virtual Machine, the **JVM**. It first runs the program in a simple and slow way and watches which functions are used most. It then translates these into fast machine code, often in more than one step. If an assumption turns out wrong, it goes back to the slow way for a while.\n\nSo the same work can take different times at different moments. Loading code and cleaning up memory change the times too.\n\nTo measure a cold start, start a new process for every measurement. To measure the normal speed, say how much warm-up you allowed.' },
      { title: 'Record first, interpret event coverage', text: '**Java Flight Recorder** (JFR) notes what happens inside the JVM: which functions run, what is being compiled, when memory is cleaned up. Put these events next to your own measured times.\n\nAn empty list does not always mean that nothing happened. The event may have been switched off, or shorter than the limit for recording. Check first which events were recorded at all.\n\nRecording costs a little time. Take the final times in separate runs without it.' },
    ],
    examples: [
      { title: 'Account for launch, readiness and first use', text: 'On one monotonic timeline, launch is at 0 ms, readiness at 420 ms, first dispatch at 450 ms and successful response at 600 ms. Launch to readiness is 420 ms, dispatch to first response is 150 ms, and launch to first success is 600 ms. If readiness moves to 320 ms but the response still lands at 600 ms, the launch-to-success budget sees no gain.' },
      { title: 'Record repeated Java batches', text: 'Save as Warmup.java. The checksum is 350,000,000 per batch because 50,000 terms contain 6,250 complete cycles of 0 through 7 and there are 2,000 calls.\n\nUse the JDK 21 commands below, which request compilation events even for short compiles. In the output look for Warmup.sum or Warmup.main and note whether the GC event count is zero.\n\nThe batch timings start inside main. To measure process startup, use an external monotonic boundary.' + code('java', javaExample) + code('sh', 'javac Warmup.java\njava "-XX:StartFlightRecording=filename=warmup.jfr,settings=profile,dumponexit=true,jdk.Compilation#enabled=true,jdk.Compilation#threshold=0ms" Warmup\njfr summary warmup.jfr\njfr print --events jdk.Compilation,jdk.GarbageCollection warmup.jfr') },
    ],
    applications: '**Measure what your users meet.** A small command starts fresh every time, so its start matters most. A service that runs for weeks needs both numbers: how soon it is useful after an update, and how fast it is after that. Note the Java version and its settings.',
    questions: [{ prompt: 'A cold trigger launches a process at 0 ms. It dispatches its first request at 180 ms and that request takes 600 ms. Warmed requests take 40 ms. Does this observation meet a 700 ms trigger-to-first-success budget?', answer: 'The first success arrives at 180 + 600 = 780 ms. This trial exceeds the budget by 80 ms. Repeat with fresh processes to estimate a cold-start distribution.' }],
    check: ['warmup', 'Which procedure tests process cold-start performance?', ['Time the quickest batch from each fresh process.', 'Time repeated requests after warming each process.', 'Time fresh launches to the same declared endpoint.'], 2, 'Cold startup concerns the initial path experienced before state and code become warm.'],
    sources: [launch, jfr, systems('§5.3, pp. 182–185 and Ch. 12, Benchmarking')],
  }),
  lesson({
    id: 'browser-rendering-and-vitals', title: 'Browser rendering and Core Web Vitals', minutes: 24,
    summary: 'Use DevTools to attribute frontend delays and interpret loading, interaction and stability metrics.',
    outcome: 'Record a browser interaction trace and distinguish processing duration from interaction delay.',
    prerequisites: ['blocking-and-async', 'startup-and-warmup'],
    intuition: 'You ring at a counter. Perhaps the clerk is still busy with somebody else, perhaps your request takes long, or perhaps the result has to be fetched from the back. Three different delays feel the same to you.\n\nYou press a button and the screen changes late. The browser may wait before it starts your code, spend time running it, or wait before it shows the new picture. Measure the three parts separately.',
    conceptFigures: {
      'The main thread shares the frame budget': ['frame-budget', 'layout-thrash'],
      'Core Web Vitals describe different effects': 'three-vitals',
    },
    figureAfter: 'Read a trace at the interaction boundary',
    concepts: [
      { title: 'The main thread shares the frame budget', text: 'A browser page does most of its work on one thread, the **main thread**. It runs your JavaScript, works out the look and the place of every element (style and **layout**), and prepares the picture. Each new picture is a **frame**. At 60 frames a second there are only 16.7 ms for each.\n\nIf a script runs longer than that, the page cannot show a new picture or react to a press.\n\nOne pattern is especially slow. A script changes an element and then asks for the size of something. The browser must work out the layout at once to answer. If this happens in a loop, the layout is done again and again. Read all sizes first, then make all changes.' },
      { title: 'Core Web Vitals describe different effects', text: 'Google’s **Core Web Vitals** are three measures of how a page feels.\n\n- **Largest Contentful Paint (LCP)** is the time until the largest text or picture is visible. Up to 2.5 s is good.\n- **Interaction to Next Paint (INP)** describes how quickly the page shows a reaction to clicks, taps and keys during the whole visit. Up to 200 ms is good.\n- **Cumulative Layout Shift (CLS)** describes how much things jump around unexpectedly. It has no unit. Up to 0.1 is good.\n\nAt least 75% of real visits should reach the good value. This is the 75th percentile, taken separately for phones and desktop computers.' },
      { title: 'Read a trace at the interaction boundary', text: 'Chrome’s developer tools (**DevTools**) can record what the page does. Choose one interaction in the recording and look at its three parts. In the **input delay** the main thread is still busy with other things. In the **processing time** your code runs. In the **presentation delay** the browser prepares and shows the new picture.\n\nThen look at what the main thread did in the longest part. Compare recordings only if the device, the data and the action are the same.\n\nA recording on your computer explains one case. Whether most visitors are satisfied can only be seen in measurements from real visits.' },
    ],
    examples: [{ title: 'Record and compare two DOM update paths', text: 'Open this local HTML file in Chrome. In DevTools open Performance, record, click one button, stop, then repeat for the other button. Inspect the interaction and Layout entries on the Main track.\n\nBoth paths verify the same width sum for the same width. Alternate the first mode across fresh page loads to avoid order bias.' + code('html', webExample) }],
    applications: '**Find the delay before you change the code.** If another long script holds up the press, making your own code faster does not help. A large picture can make a page slow to load, or make it jump, without using much processor time.',
    questions: [{ prompt: 'An interaction waits 40 ms, runs handlers for 30 ms, then waits 20 ms for presentation. What is its interaction latency?', answer: 'Under these sequential intervals it is 40 + 30 + 20 = 90 ms. This is one interaction duration. A field INP aggregate requires the visit and population procedure.' }],
    check: ['field', 'Which evidence tests the Core Web Vitals field target for mobile users?', ['One mobile-emulated trace of the fastest click.', 'The 75th percentile of the relevant mobile field measurements.', 'The average handler duration in a local Node benchmark.'], 1, 'Local scenarios are diagnostic. The recommended target is evaluated across the field population using p75.'],
    sources: [devtools, vitals],
  }),
  lesson({
    id: 'react-rendering', title: 'React rendering and JavaScript work',
    summary: 'Use React and browser profiles to distinguish render costs from browser and network costs.',
    outcome: 'Test a targeted React optimisation and check data updates, keyboard behaviour and browser presentation.',
    prerequisites: ['browser-rendering-and-vitals'],
    intuition: 'One price on a menu changes. You could print one line again, or the whole menu. If the price is written on the cover page, every page after it has to be checked. Where you keep information decides how much has to be done again.',
    conceptFigures: {
      'Work can start above the visible component': 'state-too-high',
      'Use the measure that answers the question': 'render-in-interaction',
      'Optimise after you locate cost': 'unstable-identity',
    },
    concepts: [
      { title: 'Work can start above the visible component', text: 'React builds a page from **components**, which are functions that say what a part of the page should show. The data that a component remembers is its **state**. When state changes, React normally runs this component and all the components below it again. This is called **rendering**.\n\nIf state is kept too high in the tree, a small change runs many functions that have nothing new to show. Move the state closer to where it is used.\n\nVery long lists are another cause. You can create only the rows that are visible, which is called windowing. Then check that people can still reach every row with the keyboard, and that each row keeps its identity.' },
      { title: 'Use the measure that answers the question', text: 'React’s Profiler reports two times for an update. `actualDuration` is what this update really took. `baseDuration` estimates what it would take if nothing could be skipped.\n\nBoth cover only React’s own calculation. The browser still has to change the page, work out the layout and show the picture. To see the whole delay, use the recording in the browser’s developer tools as well.\n\nCompare several equal updates. The normal version of React for finished products does not report these times, and a special build is needed for that.' },
      { title: 'Optimise after you locate cost', text: '**Memoisation** means that a function remembers its last result. If the input is the same, it returns the stored result.\n\nReact usually checks whether the input is the very same object, not whether the content is equal. If your code creates a new object every time, the stored result is never used.\n\nFind the slow part first. If most of the time goes into layout, remembering a React result changes little. Afterwards test the finished product as a whole: is the interaction faster, and is everything still correct?' },
    ],
    examples: [{ title: 'Compare equivalent React updates', text: 'In a React/Vite project, save this as src/main.jsx and use an HTML entry with `<div id="root"></div>` and `<script type="module" src="/src/main.jsx"></script>`. Run the development server, open the same page with no query (before) and with ?after (after), and inspect the console and Performance panel.\n\nIn both versions start with the same filter and use the Highlight readings button as the measured update. Both show the same ordered 20 rows and apply the same highlight. The after variant can reuse filter and sort work because the fixture and query identities stay stable.\n\nRepeat equivalent toggles and compare update commits separately from mounts.\n\nNext type Station 19 to force invalidation, compare the ordered text in both variants, and verify that Tab and Space still reach and toggle the button. Use a normal production build for separate input-to-paint measurements.' + code('jsx', reactExample) }],
    applications: '**Test the list afterwards.** Change the filter and the order, edit a reading and move through the list with the keyboard. The right row must change. Each row needs a key that stays with its data, for example the station number.',
    questions: [
      { prompt: 'The React profile shows 5 ms actualDuration but the browser trace shows 80 ms from input to paint. Where can the remaining delay occur?', answer: 'Input queueing, handler work outside rendering, DOM updates, style/layout, painting and presentation can contribute. Compare the interaction phases in the browser trace.' },
      { prompt: 'Why should you test both the highlight toggle and a filter change in the React example?', answer: 'The toggle preserves the inputs and can reuse the memoised selection. A filter change must recompute it. Match the ordered row text in both variants to check that the memo dependencies include every selection input.' },
    ],
    check: ['both', 'Which pair of measurements could validate a memoisation change?', ['React render duration and the browser input-to-paint trace.', 'Bundle file count and one idle-network measurement.', 'Total heap size and the database connection count.'], 0, 'The React metric tests the local change, and the browser trace tests its effect on actual interaction latency.'],
    sources: [react, reactMemo, devtools],
  }),
];

export const loadAndRelease = [
  lesson({
    id: 'load-and-capacity', title: 'Load testing and capacity', minutes: 26,
    summary: 'Find the largest workload the service can handle while meeting its response time and error targets.',
    outcome: 'Estimate a sustainable load from a rate sweep with latency, goodput and failures.',
    prerequisites: ['batching-and-backpressure', 'database-query-plans'],
    intuition: 'A ticket office serves people easily until a few more arrive each minute. Then the line suddenly gets long. The clerk is no slower than before, but there are no quiet moments left in which the line can disappear.\n\nThe station server looks healthy until offered lookups start to pile up. Follow arrivals, departures and waiting requests through a single worker before using a throughput figure to estimate capacity.',
    lab: 'load', labPrompt: 'Raise the arrivals from 50 to 90 a second and watch the p50 and the p95. Which one grows more? Then try 110 and look at the queue.',
    labModelNote: 'The arrivals are random but repeat exactly for the same run number. The model shows how a queue behaves. The capacity of a real service has to be measured.',
    conceptFigures: {
      'Open arrivals and closed users': 'open-closed',
      'Trace a worker as arrivals increase': 'worker-trace',
      'Apply Little’s law with one boundary': 'little-law',
      'Relate visits, service demand and utilisation': 'visits-busy',
      'Explain the saturation curve': 'saturation-curve',
    },
    figureAfter: 'Find the operating point',
    concepts: [
      { title: 'Open arrivals and closed users', text: 'There are two ways to test a service under load. In an **open** test, requests come on a schedule, whether or not the earlier ones are answered. This is how visitors from outside behave. In a **closed** test, a fixed number of users each wait for a reply before they send the next request.\n\nA closed test slows down when the service does. During a pause of the service, each user has one slow request and sends nothing more, so the bad moments are hardly recorded. This error has a name, **coordinated omission**.\n\nUse the open form if you want to know how outside traffic is served, and the closed form for a fixed group of users who work step by step.' },
      { title: 'Trace a worker as arrivals increase', text: `One worker spends 0.30 s on each lookup, with no other work. The queue admits all arrivals. Requests **in flight** are those that have arrived and are not finished, whether they wait or are being worked on. Start empty. In the first second, arrivals at 0 and 0.50 s finish at 0.30 and 0.80 s. That is two completions per second and 0.60 busy seconds out of 1.00 s, or 60% utilisation. Repeat once, then switch to four arrivals per second, evenly spaced.

| Window (s) | Offered and admitted | Completed | In flight, start → end | Worker busy (s) |
| --- | ---: | ---: | --- | ---: |
| 0–1 | 2 | 2 | 0 → 0 | 0.60 |
| 1–2 | 2 | 2 | 0 → 0 | 0.60 |
| 2–3 | 4 | 3 | 0 → 1 | 1.00 |
| 3–4 | 4 | 3 | 1 → 2 | 1.00 |

From 2 to 3 s, the arrivals at 2.00, 2.25, 2.50 and 2.75 s produce completions at 2.30, 2.60 and 2.90 s. The fourth request is still active at 3 s. From 3 to 4 s, the completions fall at 3.20, 3.50 and 3.80 s. At 4 s, one request is active and one is waiting.

The balance is prior in-flight count plus admissions minus departures. A continuously busy worker can finish about $1/0.30=3.33$ lookups/s in the long run. With four admitted each second, the queue keeps growing. Two flat completion counts describe these windows and do not establish steady state.` },
      { title: 'Find the operating point', text: 'Raise the load step by step, with the same mix of requests, and stay long enough at each step. Record correct replies, errors, the length of the queue and the response times. Also check that the test program really sent as many requests as planned.\n\nThe highest useful load is the last step at which every part of the requirement is still met. More correct replies at a higher load do not count if they come too late.\n\nKeep some distance from that point. You need it for sudden crowds, and for the day on which one of your servers fails.' },
      { title: 'Apply Little’s law with one boundary', text: '**Little’s law** connects three averages: $L=XW$. Draw a boundary around the part you are interested in. $L$ is the mean number of requests inside it, $X$ is how many pass through in each second, and $W$ is the mean time each one spends inside.\n\nIn the stable windows above, two requests a second each spend 0.30 s inside. So on average $2\\times 0.30=0.60$ requests are there. [Scaling laws and work in flight](#course/concurrency-parallel-programming/conc-scaling-laws-amdahl-gustafson) writes $\\lambda$ for the same rate.\n\nUse the same boundary and the same requests for all three. If you look only at the queue, use the waiting time and the number that wait. If some requests are refused at the door, leave them out everywhere.\n\nThe law describes averages over a long stable time. While a queue is still growing, as many requests do not leave as arrive, and you cannot use one rate for the other.' },
      { title: 'Relate visits, service demand and utilisation', text: 'One request may use the same resource several times. If $V$ is the mean number of visits for each request and $X$ requests finish each second, the resource gets $X_r = VX$ visits a second.\n\nEach visit keeps it busy for $S$ seconds. So one request needs $D=VS$ seconds of it. The part of the time in which it is busy is $U=X_rS=XD$. This holds for a resource that does one thing at a time.\n\nThese are averages in a stable period. Measure the busy time $S$ without the waiting in front of the resource.' },
      { title: 'Explain the saturation curve', text: 'Requests do not arrive evenly. Sometimes several come at once and form a queue. It empties in the quiet moments between them.\n\nThe busier the worker is, the fewer quiet moments remain. The queues become longer and stay longer, although the worker is still below 100% on average. This is why response times rise slowly at first and then very steeply.\n\nAbove the limit the queue grows without end, or requests have to be refused. The number of correct replies can even fall, for example when the worker spends time on requests whose senders have already given up.' },
    ],
    examples: [
      { title: 'Select capacity by the requirement', text: 'At 80, 100 and 120 offered requests/s, the observed goodput is 80, 99.5 and 109/s, p95 is 70, 130 and 280 ms, and errors are 0%, 0.5% and about 9.2%, respectively.\n\nWith p95 ≤ 150 ms and errors < 1%, 100/s is the highest passing rate tested. The p95 is over successful responses in each run, and errors use all offered requests as the denominator. Repeat around the boundary and reserve headroom.' },
      { title: 'Predict a single-slot bottleneck', text: 'A lookup visits a serial store twice on average, with 4 ms busy time per visit. At 100 lookup completions/s in stable flow the store serves 200 visits/s, uses 80% of the slot and consumes 8 ms of store service demand per lookup.\n\nIf the mix and service demand stay fixed, 100% busy yields an ideal bound of 125 lookups/s. Observed SLO capacity can be lower because wait time adds to response time. Inspect store queue depth, service time and failures during a rate sweep.' },
    ],
    applications: '**Check the test program too.** Note when each request should have been sent and when it was sent. If the test program cannot keep up, you are testing a smaller load than you think. Report the failed requests, even if a chart leaves them out.',
    questions: [
      { prompt: 'In a 1 s load window, 120 requests are offered, eight are rejected, 106 finish successfully, and six remain in flight. What fraction of offered requests was rejected?', answer: '8/120 ≈ 6.7% of offers.' },
      { prompt: 'In a 1 s load window, 120 requests are offered, eight are rejected, 106 finish successfully, and six remain in flight. What goodput was observed in the window?', answer: '106 successes in 1 s gives 106 successful requests per second.' },
      { prompt: 'In a 1 s load window, 120 requests are offered, eight are rejected, 106 finish successfully, and six remain in flight. Why is this window insufficient to establish sustainable capacity?', answer: 'Six requests are still pending. Check their deadline outcomes and whether the number in flight stabilises across sustained windows.' },
      { prompt: 'Under stable flow, a service completes 200 requests/s with 25 ms mean residence. What mean in-flight count follows?', answer: 'Multiply 200/s by 0.025 s to obtain a mean of five requests. The two measures must describe the same population inside the same boundary.' },
      { prompt: 'At the same visit mix, a store’s mean busy time grows from 4 to 5 ms per visit. At two visits per lookup, what happens to the single-slot bound?', answer: 'Demand rises from 8 to 10 ms per lookup, so the ideal bound falls from 125 to 100 lookups/s. Wait may breach a latency target before reaching that bound.' },
    ],
    check: ['arrivals', 'Which setup tests tolerance for external arrivals that continue through a slowdown?', ['A fixed user who resubmits immediately after a reply.', 'A fixed pool with no record of missed starts.', 'An independent arrival schedule with start and drop accounting.'], 2, 'Independent scheduling represents the offered work during a stall. Start and drop counters reveal generator or admission limits.'],
    sources: [loadModels, modelling, operationalLaws, systems('§2.7, pp. 69–72 and Ch. 12, Benchmarking')],
  }),
  lesson({
    id: 'regression-and-tradeoffs', title: 'Performance regressions and release decisions',
    summary: 'Choose repeated checks that can show whether a change is slower or uses more resources than allowed.',
    outcome: 'Define a regression gate with a practical effect threshold and evidence for adjudicating noisy trials.',
    prerequisites: ['load-and-capacity', 'react-rendering'],
    intuition: 'Your bathroom scales show half a kilo more than yesterday. Did you gain weight, or did you just drink a glass of water? You would weigh yourself on several days, and decide beforehand what change you take seriously.',
    conceptFigures: {
      'Separate fast signals and release evidence': 'count-or-clock',
      'Define a rule before testing': 'median-gate',
      'Treat regressions as multi-metric changes': 'tradeoff-gates',
    },
    lab: 'gate', labPrompt: 'Leave the true change at zero and look at how often one pair blocks a good release. Add pairs. Then set a true change of 15 ms and check the opposite mistake.',
    labModelNote: 'The noise is random with a bell-shaped spread and repeats exactly for the same settings. Real noise often has rare large values.',
    concepts: [
      { title: 'Separate fast signals and release evidence', text: 'A **regression** is a change that makes something worse. Many teams run automatic tests for every change. This is called continuous integration, **CI** for short.\n\nSuch tests often run on shared computers, where times go up and down. Counts do not. The number of queries, the bytes sent and the rows read are the same in every run, so even a small change is visible at once.\n\nMeasure times on a quiet computer that is used only for this. Write down the version you compare with, the number of repeats and the change you accept. Before a release, also test with full caches, more data and the devices people really use.' },
      { title: 'Define a rule before testing', text: 'Decide before the test what change is large enough to matter, for example a p95 that rises by more than 10 ms, and how many pairs of runs you will do. If you choose the rule after you have seen the numbers, it is easy to choose the one that suits you.\n\nKeep the result of every single run. Then you can tell one strange run from a shift that appears every time. Compare versions only under the same load and with a similar share of errors.\n\nIf you accept a slower version as the new normal, do it openly, so that others can check the reason.' },
      { title: 'Treat regressions as multi-metric changes', text: 'A lower response time can be bought with more memory, higher cost or older data. This is a **trade-off**. It can be right, but it has to be a decision. Check every value the requirement names, and check the correctness of the results separately.\n\nA **canary release** gives the new version to a small part of the users first. Watch the same values there and compare them with similar users of the old version. Say beforehand at which value you go back.' },
    ],
    examples: [{ title: 'Apply a paired gate', text: 'Three independent A/B pairs (six variant runs) show p95 changes of +1, +13 and +14 ms. A predeclared gate that blocks when the median rises more than 10 ms blocks at +13 ms. Record the range [+1, +14] ms, and inspect for host contention and workload mismatch before attributing the result to the patch.' }],
    applications: '**Write down when you go back.** Suppose a new cache is fast and cheap enough. During the canary release, watch how old the answers are and how many errors occur. Keep the old version ready until real use has confirmed the decision.',
    questions: [{ prompt: 'A release lowers p95 by 20 ms but raises errors from 0.2% to 1.4%. The budget allows at most 1%. What is the decision?', answer: 'The candidate fails the error budget. Investigate the source of failures and repeat under matched load before release. The lower p95 is conditional on the chosen success population.' }],
    check: ['noise', 'What is the most useful result for investigating a 2 ms CI regression on a noisy host?', ['Repeated matched pairs and a practical effect threshold.', 'A new baseline derived from the fastest candidate pairs.', 'A comparison of fastest runs across available CI hosts.'], 0, 'Paired repetitions and host evidence make drift and effect size visible.'],
    sources: [modelling, systems('§2.8, pp. 73–76 and Chs. 12 and 16')],
  }),
  lesson({
    id: 'performance-case-study', title: 'Case study: a slow station dashboard', minutes: 22,
    summary: 'Follow the station dashboard from the first measurement through diagnosis, repair and a release decision.',
    outcome: 'Produce a diagnosis, test a falsifiable change and report result and correctness evidence.',
    prerequisites: ['regression-and-tradeoffs'],
    intuition: 'A doctor does not start with the medicine. They ask what hurts, examine, name a likely cause, treat it and then check whether it helped. This lesson takes the slow station dashboard through the same steps.',
    conceptFigures: {
      'State the requirement and baseline': 'case-baseline',
      'Diagnose and predict': 'case-round-trips',
      'Change, measure and verify': 'case-result',
    },
    concepts: [
      { title: 'State the requirement and baseline', text: 'The requirement: at 100 lookups a second, the dashboard shows its result within 150 ms for the p95, with fewer than 1% errors. It must show the right station and its latest stored version.\n\nThe baseline under this load: a p95 of 205 ms, 0.4% errors and 3 MiB of new objects each second in the service. The errors are fine, but the time is 55 ms too long.\n\nRecord the times as the user sees them. Then choose some slow requests and follow each through the browser, the service and the database.' },
      { title: 'Diagnose and predict', text: 'The records of the slow requests show many short database queries, one after the other. The CPU profile shows no single function that stands out.\n\nThe hypothesis: one query for all stations can replace the twenty. It saves 19 of 20 round trips, so the time spent waiting for the database should fall.\n\nAlso say what could go wrong. The one answer is larger, and the database may need more work for it. If the waiting time does not fall, the hypothesis is wrong.' },
      { title: 'Change, measure and verify', text: 'Change only the query. The cache, the tables and the load stay as they are. Then repeat the same test and record the number of requests, the p95, the correct replies, the errors and the use of memory and processor.\n\nCheck that the results are the same: the stations in their order, the version of the data, and the errors. Include the unusual cases, such as an empty list, an unknown station, and a station of another customer.' },
    ],
    examples: [{ title: 'Interpret a synthetic report', text: 'Three matched A/B pairs (six variant runs) move successful dispatch-to-render p95 from [201, 205, 210] ms to [138, 140, 143] ms. Paired reductions are [63, 65, 67] ms.\n\nWith 0.4% errors and passing output checks, these runs pass the stated contract. Report the range of paired improvements and the cost of the larger bulk response.\n\nThe station lookup capstone measures an in-process data path. It uses its own boundary and budgets.' }],
    applications: '**Take a wrong prediction seriously.** Perhaps there are fewer queries, but the page is not faster. Then look at the database time, the size of the answer and the drawing of the page. Fewer queries were only the means, not the goal.',
    questions: [{ prompt: 'After batching, a tenant with no readings receives a neighbouring tenant’s result. Can the p95 improvement support release?', answer: 'The candidate fails the identity and authorisation contract. Fix the query’s tenant scope, add this fixture to the correctness suite and repeat the matched measurements.' }],
    check: ['cause', 'Which evidence supports the round-trip diagnosis?', ['Smaller response payloads at the same offered rate.', 'Fewer queries and less wait on matched request traces.', 'Higher service CPU busy time at the same offered rate.'], 1, 'The change and diagnosis predict fewer query spans and less wait on the slow path. End-to-end and correctness results still belong in acceptance.'],
    sources: [sqlite, modelling, systems('§2.5, pp. 40–61 and Ch. 16, Case Study')],
  }),
];
