import { sources as s } from './sources.js';

export const collaboration = [
  {
    id: 'delivery-lifecycle',
    title: 'Follow a change through its lifecycle',
    summary: 'Follow a change from a code edit to the running service and see who checks it along the way.',
    outcome: 'Map a change to the people, evidence and operating signals that move it forward.',
    intuition: 'A municipal station uploads water level in metres, temperature and rainfall to an ingest service. A code change fixes a water-level conversion, but the dashboard still shows yesterday’s reading. Who owns the result?',
    concepts: [
      { title: 'Start with the service outcome', text: 'The software development lifecycle spans planning, implementation, verification, release, operation and retirement. A deployment installs or activates a version in a target environment. A release makes a change available to its intended users. The two can happen at different times, for example when a setting keeps already-deployed behaviour disabled until operators are ready.' },
      { title: 'Make feedback part of the workflow', text: 'DevOps is a way for development and operations to share responsibility for safely changing a running service. Operators supply constraints and field evidence. Developers use that evidence in the next change. A pipeline is an automated sequence or network of software delivery tasks. It makes recurring checks repeatable and gives the team a shared account of what took place.' },
      { title: 'Build security into the same loop', text: 'DevSecOps incorporates software security into those shared responsibilities and automated checks. Start threat modelling by identifying what must be protected, where trust changes and which failures would matter. For the station, a proposed merge can change job instructions, while release credentials grant production access. Record a requirement that change checks run without production authority, then verify the runner separation during pipeline review. Work also continues after release, when owners reassess shipped software as new evidence arrives. The National Institute of Standards and Technology (NIST) Secure Software Development Framework (SSDF) groups practices around preparing the organisation, protecting software, producing well-secured software and responding to vulnerabilities.' },
    ],
    figureAfter: 'Make feedback part of the workflow',
    examples: [{ title: 'Turn an operator observation into a test', text: 'An operator reports three dated readings in the dashboard even though the station process is up. The team adds a fixture, meaning a saved example input, with numbered observations and timestamps. It checks freshness at ingest during verification, confirms it after deployment and assigns an owner to investigate a future freshness alert. This follows the service outcome across process boundaries.' }],
    questions: [
      { prompt: 'A new station version is installed on Monday and operators enable its new conversion on Wednesday. When was the version deployed?', answer: 'It was deployed on Monday, when the new version was installed in the environment.' },
      { prompt: 'A new station version is installed on Monday and operators enable its new conversion on Wednesday. When was the new behavior released?', answer: 'It was released on Wednesday, when users first received that behavior.' },
      { prompt: 'An advisory about a library arrives a month after release. Which part of the delivery loop owns the response?', answer: 'The service and security owners identify the deployed versions affected, decide and prioritise remediation, and deliver a verified change. The lifecycle carries that evidence from operation back into planning.' },
    ],
    takeaways: 'Follow both the change and the feedback. Attach an owner and evidence to every consequential handoff.',
    sources: [s.cd, s.ssdf],
  },
  {
    id: 'git-integration',
    minutes: 18,
    title: 'Review the code that will actually merge',
    summary: 'Find which version the pipeline tested and verify that it includes the changes that will ship together.',
    outcome: 'Choose the revision to review and test under concurrent changes.',
    prerequisites: ['delivery-lifecycle'],
    intuition: 'One engineer changes the unit conversion while a second updates the input record format. Both changes pass with yesterday’s version of the other file.',
    concepts: [
      { title: 'Names move and commits identify snapshots', text: 'The default branch is the repository’s usual shared integration branch. Git records a commit as a versioned snapshot with parent history. A branch is a movable name pointing to a commit. Creating a topic branch allows new work to advance independently of the shared default branch. A merge integrates histories. Git can move the target pointer forward when it is an ancestor of the incoming commit. When histories diverge it can combine changes using their common ancestor. A conflicting edit must be resolved and the result retested. Rebasing replays commits on a new base and creates new commit identities.' },
      { title: 'Review and test the integration result', text: 'A merge request (MR) proposes integrating a branch and gathers review and automated evidence. GitLab merge request pipelines normally test the source branch. A merged results pipeline tests a temporary merge commit that combines source and target, when available and mergeable. A merge train tests the expected combination of a queued change and earlier queued merges. GitLab Free supports ordinary merge request pipelines. Merged results and merge trains require Premium or Ultimate. Confirm the tested revision before relying on a green result, and revalidate if the target changes before merge.' },
      { title: 'Protect the shared branch', text: 'A protected branch restricts who can push or merge. Use short-lived changes, independent review for high-impact files and successful required checks before merge. A conflict-free merge can still be wrong when two edits change the meaning of a field. Prefer a test that covers the station-to-ingest contract over an inspection of changed lines alone.' },
    ],
    figureAfter: 'Review and test the integration result',
    examples: [{ title: 'Trace the snapshot each check tested', text: [
      'Two branches start from commit A. The target branch advances to C, where the parser now publishes water level in metres. The topic branch adds B, where the converter still assumes centimetres. Git can combine them without a text conflict because the changes are in different files. Read the graph from left to right. Each letter is a commit, and a diagonal line joins a commit to its parent.',
      `\`\`\`text
default   A ------- C ------- M
           \\               /
topic       B -------------+

merge     C ---- Q ---- B*
queue
\`\`\``,
      'M is the commit the merge would create from C and B, so a merged results pipeline tests a temporary copy of M before it exists. In this example another change, Q, is already queued ahead of B. The merge queue (train) therefore tests B*, which is B’s change applied on top of C and then Q. Compare what each check could have verified.',
      `| Check | Snapshot it tested | Includes C’s metres input? | Record the check verified | Result for 1.25 m |
| --- | --- | --- | --- | --- |
| Source branch pipeline | A with B’s changes | No | Pipeline for commit B | Passes: centimetre input converts to 1.25 m |
| Merged results pipeline | Temporary merge of B and C | Yes | Pipeline for the temporary merge commit | Fails: 1.25 m is divided by 100 and gives 0.0125 m |
| Merge train | C, then Q, then B | Yes, plus Q | Pipeline for the queued snapshot | Fails for the same reason, and would also expose a clash with Q |`,
      'The first row passes because commit B has never met the metres input. Its green result is true for B and silent about C. The second row is the first record that covers the combination. The third row also covers the changes queued ahead of B. Neither merge-based result proves anything about a later commit D that lands after the check starts. Revalidate if the target moves.',
      'Test the combined behaviour with a record that carries 1.25 m and require 1.25 m at ingest. An output of 0.0125 m reveals that centimetre conversion still runs. Fix the converter or the parser contract, then repeat the combined check.',
    ].join('\n\n') }],
    questions: [
      { prompt: 'A source branch passed checks at commit F. The default branch later moves from D to E, where E changes a format F reads. What code does the existing green result cover?', answer: 'It covers the tested snapshot F. It gives no evidence about F combined with the new format in E.' },
      { prompt: 'A source branch at F passed before target commit E changed the file format that F reads. What test evidence would support merging now?', answer: 'Run the contract checks against the combined F and E result, using a merged-results pipeline or an equivalent updated branch. Record the tested snapshot and confirm E is still the target at merge time.' },
      { prompt: 'Would one year-long development branch or small reviewed branches make integration risk easier to locate?', answer: 'Small reviewed branches narrow each integration to fewer related changes. Repeated integration exposes interactions earlier, provided the checks exercise shared contracts.' },
    ],
    takeaways: 'Record the commit checked by the pipeline and the commit eventually merged. Verify the behaviour of the combined changes.',
    sources: [s.git, s.mr, s.merged],
  },
  {
    id: 'continuous-practices',
    title: 'Distinguish integration, delivery and deployment',
    summary: 'Distinguish combining changes, keeping them ready to release and putting each accepted change into production.',
    outcome: 'Identify the production decision in a continuous delivery workflow.',
    prerequisites: ['git-integration'],
    intuition: 'A verified station update is ready Tuesday morning. Operators choose to install it when they can watch data freshness together. The next update could proceed automatically.',
    concepts: [
      { title: 'Integrate in small verified batches', text: 'Continuous integration (CI) combines frequent changes into a shared line of development and verifies the result with automated checks. A job is one unit of pipeline work. Running jobs on isolated branches without regularly integrating leaves compatibility and timing risks until later.' },
      { title: 'Keep a deployable result ready', text: 'Continuous delivery keeps the software releasable on demand through a repeatable build, verification and release process. A production gate is a decision the workflow must satisfy before deployment. It can include a human approval. Continuous deployment automatically deploys each qualifying change to production once its automated conditions pass. Both approaches can use the same verification and staged production rollout.' },
      { title: 'Classify by policies and events', text: 'A test environment runs isolated verification. Staging is a pre-production environment used to exercise a representative deployment. Production serves the intended users. A staging deployment on every merge says little about how production starts. An experiment toggle controls when already-deployed code is visible, so the user-facing release can follow an automatic production installation.' },
    ],
    figureAfter: 'Keep a deployable result ready',
    examples: [{ title: 'A first GitLab pipeline for a synthetic station', text: [
      'In a disposable GitLab project, add the following as `.gitlab-ci.yml`. Use a dedicated disposable Linux runner and restrict this exercise to your own trusted branches. The Shell executor shares its host between jobs. Use a separate isolated container executor for work requiring a separate job boundary. This exercise needs POSIX shell tools, without privilege, private dependencies or credentials. GitLab uses `workflow: rules` to choose when a pipeline is created. The script converts a synthetic reading in centimetres to metres and checks the expected result. Change 125 to 120 on the input only and observe the failing check.',
      `\`\`\`yaml
workflow:
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'
stages: [verify]
check_fixture:
  stage: verify
  script:
    - |
      convert() {
        awk -F, '$3 == "cm" {printf "%.2f,m", $2 / 100}'
      }
      result="$(printf '%s' '2026-12-03T08:00:00Z,125,cm' | convert)"
      test "$result" = "1.25,m"
\`\`\``,
      'Open a merge request. Expect its pipeline to pass. Change the record unit to `cm` and expect the job to fail. The exercise verifies a unit field, so a wrong value labelled metres can still pass. The next unit extends this fixture into build and test jobs.',
    ].join('\n\n') }],
    questions: [
      { prompt: 'Per-merge checks build a package and install it on staging. An operator selects when to install a verified package in production. Which continuous practices does this demonstrate?', answer: 'Frequent shared integration with automated checks supports continuous integration. The production-ready package and repeatable operator-triggered deploy support continuous delivery. The human trigger makes this a manual production deployment.' },
      { prompt: 'Production installs every qualifying change, but users see its new alert format after a scheduled toggle. Is the production deployment continuous?', answer: 'Yes. Production installation follows every qualifying change automatically. The separate toggle schedules the user-facing release.' },
    ],
    takeaways: 'Ask what triggers shared integration, what evidence makes a result ready and what triggers production activation.',
    sources: [s.cd, s.yaml, s.mr, s.runnerSecurity],
  },
];

export const pipelineEngineering = [
  {
    id: 'pipeline-graphs',
    title: 'Schedule pipeline jobs by dependency',
    summary: 'Use a job graph to distinguish unavoidable dependencies from barriers, runner scarcity and queueing.',
    outcome: 'Compute a critical path and predict when available runners change elapsed time.',
    prerequisites: ['continuous-practices'],
    intuition: 'The integration test needs the built station program, but it does not use the style check’s result. Draw an arrow only where one job needs another’s output or decision. Then you can tell which waits the pipeline really needs.',
    concepts: [
      { title: 'Draw prerequisites and find the longest chain', text: 'A directed acyclic graph (DAG) connects jobs with arrows from prerequisites to dependents and contains no directed cycles. A stage is a group of jobs that can normally run together, with later stages waiting for earlier ones by default. GitLab `needs` expresses specific job prerequisites and can let work start before an entire earlier stage completes. A failed required job prevents a downstream job that requires its success from continuing under ordinary success rules.' },
      { title: 'Treat runner capacity separately', text: String.raw`A runner is an agent that picks up eligible jobs and executes them on a configured executor, such as a shell or container. Runner tags route jobs to matching capabilities. Two ready jobs can still queue for one eligible slot. Under fixed job times, zero queue overhead and unlimited eligible slots, elapsed time equals the longest prerequisite path.

$$
T_\mathrm{crit}=\max_P\sum_{j\in P}t_j
$$

The path $P$ lists dependent jobs, $t_j$ is job $j$’s duration in minutes, and $T_\mathrm{crit}$ is critical-path time in minutes. With fewer slots, this value is a lower bound.` },
      { title: 'Port the graph before porting syntax', text: 'GitLab uses events and rules, jobs, `needs` and runners. GitHub Actions uses workflow events under `on`, `jobs.<id>.needs` and `runs-on`. Jenkins Declarative Pipeline uses a `Jenkinsfile`, `agent`, ordered stages and `parallel` branches. A Jenkins parallel block normally rejoins before the next stage. Redraw the required order and artifact handoff before translating a flexible graph into blocks. Keep trusted release runners separate from untrusted change checks.' },
    ],
    figureAfter: 'Draw prerequisites and find the longest chain',
    examples: [{ title: 'Compute a path with and without barriers', text: 'Build takes 4 min and style takes 8 min. Unit tests take 1 min and integration takes 7 min. Both need build. Package takes 3 min and needs both tests and style. With stage barriers and two runners, elapsed time is 8 + 7 + 3 = 18 min. With unlimited runners and direct dependencies, the longest path build → integration → package is 4 + 7 + 3 = 14 min. The lab shows why two runners reach 15 min with the direct graph and a fixed ready-job order.' }],
    lab: 'pipeline',
    labPrompt: 'Switch from stage barriers to explicit dependencies. Observe which test starts at minute 4 and compare two runners with three.',
    labModelNote: 'The displayed lower bound applies to the selected graph. Runner tags, external queuing, retries and artifact transfer overhead are outside this schedule.',
    questions: [
      { prompt: 'Which should cut more time from the unlimited-runner explicit graph, saving 2 min on style or 2 min on integration?', answer: 'Saving time on integration reduces its 14 min path to 12 min. Style plus packaging is 11 min, and unit plus build plus packaging is 8 min, so integration still sets elapsed time. Saving time only on style leaves 14 min.' },
      { prompt: 'Why might an eligible deployment job still show as pending after verification?', answer: 'Its required work may be complete while a matching runner slot is busy or unavailable. Compare the ready timestamp, tags and eligible runner inventory before modifying the dependency graph.' },
    ],
    takeaways: 'Distinguish dependency readiness from capacity readiness. A scheduling change must preserve every material prerequisite.',
    sources: [s.yaml, s.runners, s.actions, s.jenkins],
  },
  {
    id: 'build-inputs',
    title: 'Make build inputs explicit',
    summary: 'Record what went into a build so a fresh worker can make the same result as a worker with saved files.',
    outcome: 'Diagnose a missing input and identify whether to restore a cache, a mirror entry or an artifact.',
    prerequisites: ['pipeline-graphs'],
    intuition: 'A clean runner cannot build the station while yesterday’s warm runner still succeeds. Both checked out the same commit.',
    concepts: [
      { title: 'Record the input closure', text: 'A dependency supplies functionality the application needs. Direct dependencies are declared by the application. Transitive dependencies are needed by other dependencies. A version range describes allowable resolutions. A lockfile records a specific resolved dependency tree and can include integrity values. Also fix the toolchain, target platform, generated inputs and base system. A repeatable build procedure controls those inputs. A reproducible build yields byte-identical output under its stated conditions, which also requires controlling sources of variation such as timestamps and file order.' },
      { title: 'Give each store a job', text: 'A package mirror is a managed local copy of inputs. A cache is a performance copy that a runner may lose. An artifact is a recorded output of a job, such as a built application or a test report. GitLab can hand an artifact to its downstream consumers through `needs` with artifact download enabled. A release registry stores published versions that must outlive transient jobs. Build correctness should survive cache eviction. Review lockfile changes and use approved package origins and integrity verification on every build.' },
      { title: 'Make a cold build an ordinary event', text: 'In a Node.js project with a committed package lock, `npm ci` requires consistency with `package.json` and performs a clean install without rewriting the lock. Cache downloads rather than the ambient installation, and incorporate the lock, platform and toolchain in the cache identity when they affect stored inputs. Keep cache namespaces across trust levels isolated. A cached copy cannot substitute for a missing approved input under a policy that requires a complete mirror.' },
    ],
    figureAfter: 'Give each store a job',
    examples: [{ title: 'Add build and test jobs to the station exercise', text: [
      'Keep the `workflow` from the first example. Replace its `stages` and `check_fixture` with the fragment below. It uses the same dedicated disposable runner and trusted branches. The generated CSV is a stand-in for a compiled deliverable. Reading it back checks artifact transfer and shape, while the earlier conversion fixture checked behaviour. The style job is independent of build, while the unit check reads the build artifact.',
      `\`\`\`yaml
stages: [build, verify]
build_station:
  stage: build
  script:
    - mkdir -p dist
    - printf "%s\\n" "2026-12-03T08:00:00Z,1.25,m" > dist/observation.csv
  artifacts:
    paths: [dist/observation.csv]
    expire_in: 1 day
check_style:
  stage: verify
  needs: []
  script:
    - test -f .gitlab-ci.yml
check_unit:
  stage: verify
  needs:
    - job: build_station
      artifacts: true
  script:
    - test "$(cut -d, -f3 dist/observation.csv)" = m
\`\`\``,
      'Set `artifacts: false` in `check_unit`. The job still waits for `build_station`, but a clean job workspace lacks the generated file and the check fails. In a real Node.js build, the build job could run `npm ci --cache .npm` and cache `.npm/` using a lockfile-based key. The `dist/` file would still travel as a job artifact.',
    ].join('\n\n') }],
    lab: 'dependency',
    labOptions: { showAdvisoryAge: false },
    labPrompt: 'Warm the download cache, then remove one package from the approved mirror snapshot. Observe the build decision. Restore the mirror and compare warm and cold input times.',
    labModelNote: 'The required mirror snapshot is part of the station’s local release policy. Cache speed in this model is illustrative.',
    questions: [
      { prompt: 'The package manifest allows version 2.3 or 2.4. The lockfile resolves 2.3. The mirror contains only 2.4. What should the release build do?', answer: 'Stop because the exact approved 2.3 input is missing. Restore verified 2.3 through the mirror process or review and test a lockfile change to 2.4 as a distinct build.' },
      { prompt: 'A cached station binary matches the version shown on screen. Can the next job use it in place of a missing build artifact?', answer: 'The version label gives no assurance that the bytes came from the right revision and toolchain. Retrieve the identified build artifact, or build and verify a new candidate with its own evidence.' },
    ],
    takeaways: 'Cache downloads for speed. Preserve identified outputs for handoff, publication and diagnosis.',
    sources: [s.install, s.cache, s.artifacts, s.yaml],
  },
  {
    id: 'test-evidence',
    title: 'Choose tests that support a release decision',
    summary: 'Choose tests that catch mistakes in a function, in exchanges between services and in the released system.',
    outcome: 'Match a station failure mode to the smallest test that can detect it.',
    prerequisites: ['build-inputs'],
    intuition: 'The water-level conversion passes every local example. Ingest discards the corrected record because the station omitted the measured-at timestamp.',
    concepts: [
      { title: 'Choose the smallest boundary that can fail', text: 'A unit test isolates one behaviour, such as converting 125 cm to 1.25 m. An integration test exercises collaborating components, such as encoding and decoding a record with an ingest implementation. A contract test checks a shared interface promise, including required fields and rejection rules. An end-to-end test observes a full user path, such as a station update reaching the dashboard. Smaller tests locate failures quickly and a few broad tests cover wiring and deployed behaviour.' },
      { title: 'Preserve the evidence behind a green job', text: 'Record the test scope, fixture version, candidate identity, result and diagnostic output. A report and a build have different retention needs. GitLab can read a JUnit-format report declared in `artifacts:reports:junit`, but the test command must fail the job when a required assertion fails. Inspect skipped cases and missing reports separately from passed assertions. A flaky test gives inconsistent outcomes for the same inputs and should be diagnosed, owned and tracked when temporarily quarantined.' },
      { title: 'Validate the failure path', text: 'Test that an invalid record is rejected and diagnosed without erasing previously accepted observations. A smoke test checks a small essential path after deployment. Compare what it observes with the release decision: one process responding can establish basic liveness while a numbered fixture successfully stored at ingest establishes a limited user-path result.' },
    ],
    figureAfter: 'Choose the smallest boundary that can fail',
    examples: [{ title: 'Add one contract failure and one success', text: 'In a separate disposable exercise branch, keep the build output and add an integration job with a `needs` entry for `build_station`. Keep a failing case even if both cases reach the same code path. Line coverage tells you which code ran, and the assertions establish what happened. Have the test runner feed a dated observation and an otherwise identical record without the timestamp to the ingest test instance. Expect one durable stored record and one explicit rejection. Attach the runner’s report and keep its failing exit status. One success out of two inputs is correct here because rejection was required for the second input. The later CSV promotion example keeps the build, style and unit graph. If you extend that graph, add the integration job to the staging job’s required needs so staging waits for success.' }],
    questions: [
      { prompt: 'What test should explain an incorrect conversion from 125 cm to 1.25 m?', answer: 'A conversion unit test can isolate the calculation with a known input and expected value.' },
      { prompt: 'What test should establish that an encoded water-level record reaches and is accepted by ingest?', answer: 'Use an integration test of encoding and the ingest boundary. Extend it end to end when the claim includes the production-like transport and storage path.' },
      { prompt: 'A required test passes only after three unchanged retries. How should the release owner treat that history?', answer: 'Preserve all attempts and investigate flakiness, for example unstable timing or test data. Report the scope of the uncertainty and follow the release policy for retryable infrastructure faults or explicitly approved quarantines.' },
    ],
    takeaways: 'A green result supports only the tested behaviour, candidate and environment. Keep failed and skipped evidence visible.',
    sources: [s.tests, s.yaml, s.artifacts],
  },
];
