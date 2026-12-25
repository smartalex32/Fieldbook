import { sources as s } from './sources.js';

export const collaboration = [
  {
    id: 'delivery-lifecycle',
    title: 'Follow a change through its lifecycle',
    summary: 'Follow a change from a code edit to the running service and see who checks it along the way.',
    outcome: 'Map a change to the people, evidence and operating signals that move it forward.',
    intuition: 'A restaurant changes a recipe. The cook tastes it, the waiter serves it, and then a guest sends the plate back because it is too salty. Tasting in the kitchen was useful, but the guest noticed something that the kitchen did not. The next version of the recipe starts with that plate. This course treats software in the same way.\n\nOur example is a small measuring station at a river. It sends the water level, the temperature and the rainfall to a service called **ingest**, which stores them. A dashboard shows the stored readings.',
    concepts: [
      { title: 'Start with the service outcome', text: 'The **software development lifecycle** is everything that happens to software: planning, writing, checking, releasing, running and finally switching it off.\n\nTwo words are easily mixed up. A **deployment** puts a version into place on a computer that runs it. A **release** lets the users have the new behaviour.\n\nThey can happen on different days. For example, the new version is installed on Monday, but a setting keeps its new behaviour switched off until the operators are ready on Wednesday.' },
      { title: 'Make feedback part of the workflow', text: '**DevOps** joins the words development and operations. The people who write the software and the people who run it share the responsibility for changing it safely.\n\nThe operators say what the service must do and report what they see in the field. The developers use those reports in the next change.\n\nA **pipeline** is a fixed series of tasks that a computer carries out after a change, such as building the program and testing it. Each task is carried out by a **runner**, a program that waits for work on some computer. The pipeline repeats the same checks every time, and everybody can look up what happened.' },
      { title: 'Build security into the same loop', text: '**DevSecOps** adds security to this shared work. The team asks early what must be protected, where trust changes and which failures would matter. This is called **threat modelling**.\n\nTake the station. Anyone in the team can propose a change, and a proposed change can also change the instructions that the pipeline carries out. The password for the production system must therefore not be available while a proposal is being checked. The team writes this down as a requirement and looks at the separation when it reviews the pipeline.\n\nThe work continues after the release, because new problems in old software become known later. The United States National Institute of Standards and Technology (NIST) describes such practices in its **Secure Software Development Framework** (SSDF). It has four groups: prepare the organisation, protect the software, produce well-secured software and respond to vulnerabilities.' },
    ],
    conceptFigures: { 'Start with the service outcome': 'install-and-release', 'Build security into the same loop': 'two-authorities' },
    lab: 'install-release',
    labPrompt: 'The new version is installed on Monday and switched on on Wednesday. Move Today from Monday to Friday and watch what the dashboard shows. Then move the installation to Thursday, so that the switch is on before the new version is there, and read what happens.',
    labModelNote: 'One station, one new version and one switch. The days and the reading are an example.',
    figureAfter: 'Make feedback part of the workflow',
    examples: [{ title: 'Turn an operator observation into a test', text: 'An operator reports three dated readings in the dashboard even though the station process is up. The team adds a fixture, meaning a saved example input, with numbered observations and timestamps. It checks freshness at ingest during verification, confirms it after deployment and assigns an owner to investigate a future freshness alert. This follows the service outcome across process boundaries.' }],
    questions: [
      { prompt: 'A new station version is installed on Monday and operators enable its new conversion on Wednesday. When was the version deployed?', answer: 'It was deployed on Monday, when the new version was installed in the environment.' },
      { prompt: 'A new station version is installed on Monday and operators enable its new conversion on Wednesday. When was the new behaviour released?', answer: 'It was released on Wednesday, when users first received that behaviour.' },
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
    intuition: 'Two people prepare the same dinner from a shared recipe. One rewrites the recipe from cups to millilitres. The other still has the old copy and doubles the number of cups. Each change makes sense alone. Put together they ruin the meal, and nobody notices until somebody cooks from the combined recipe. Code that several people change needs that combined test too.',
    concepts: [
      { title: 'Names move and commits identify snapshots', text: '**Git** is a program that keeps the history of a set of files. The set of files with its history is a **repository**. A **commit** is one saved state of all the files. It also remembers which commit came before it.\n\nA **branch** is a name that points to a commit. When you add a commit, the name moves on to it. The team shares one main branch, called the **default branch**. For your own work you make a **topic branch**, so that you can continue without disturbing the others.\n\nA **merge** brings two histories together. If nothing new has happened on the target, Git only moves its name forward. Otherwise Git combines both sets of changes, starting from the last commit they have in common. If both changed the same lines, a person has to decide. After that the result must be tested again.\n\n**Rebasing** is another way. It repeats your commits on top of a newer commit. The repeated commits are new ones with new identifiers.' },
      { title: 'Review and test the integration result', text: 'A **merge request** (MR) asks the team to bring a branch into another one. It collects the comments of the reviewers and the results of the checks.\n\nGitLab, the tool in our examples, can check three different things. An ordinary merge request pipeline normally tests your branch alone. A **merged results pipeline** tests a temporary merge of your branch and the target. A **merge train** tests your change together with the changes that are queued before it.\n\nThe free edition of GitLab has the first kind. The other two need the Premium or Ultimate edition.\n\nBefore you rely on a green result, look up which commit was tested. If the target has moved since then, check again.' },
      { title: 'Protect the shared branch', text: 'A **protected branch** has rules about who may push commits to it or merge into it.\n\nKeep changes small and short-lived. Ask somebody else to review files where a mistake would be costly. Allow the merge only after the required checks have passed.\n\nA merge without a conflict can still be wrong. Git compares lines of text. It does not notice that two files now disagree about the unit of a number. A test that sends one reading from the station to ingest does notice.' },
    ],
    conceptFigures: { 'Names move and commits identify snapshots': 'commits-and-names', 'Protect the shared branch': 'protected-branch' },
    lab: 'combined-check',
    labPrompt: 'The check of the topic branch alone is green. Choose Merged result and see what happens to the same reading of 1.25 m. Then repair the converter and compare all three checks again.',
    labModelNote: 'The commits, the converter and the reading are the ones from the worked example. The queued change Q does not touch the reading.',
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
    intuition: 'A bakery tastes every batch and puts the good loaves on a shelf. In one shop, the baker opens the door when enough staff are there. In another shop, every good loaf goes straight to the customers. Both bake in small batches and both taste the bread. They differ only in who decides that it goes out.',
    concepts: [
      { title: 'Integrate in small verified batches', text: '**Continuous integration** (CI) means that everybody brings small changes into the shared branch often, and that automatic checks test the result each time.\n\nOne task in a pipeline is called a **job**. Running jobs is not enough. If branches stay apart for weeks, their problems with each other stay hidden for weeks, even if every branch is green.\n\nSmall steps also make a failure easier to find. If one change came in, that change is the first suspect. If twelve came in together, you have twelve suspects.' },
      { title: 'Keep a deployable result ready', text: '**Continuous delivery** keeps the software in a state in which it could go out at any time. Building, checking and releasing follow the same repeatable steps.\n\nA **production gate** is a decision that must be made before the software goes to its users. It may include a person who approves it.\n\nWith **continuous deployment** nobody has to press a button. Each change that passes the automatic checks goes to production by itself.\n\nBoth ways can use the same checks, and both can start with a small group of users.' },
      { title: 'Classify by policies and events', text: 'An **environment** is a place where the software runs. A **test environment** is used for checks alone. **Staging** resembles the real thing and is used for a trial installation. **Production** serves the real users.\n\nTo tell which practice a team follows, ask what starts an installation in production. An installation in staging after every merge does not answer that.\n\nA switch in the software is a separate matter. Production may receive a version automatically while its new behaviour stays off until later.' },
    ],
    conceptFigures: { 'Integrate in small verified batches': 'small-batches', 'Classify by policies and events': 'three-environments' },
    lab: 'release-trigger',
    labPrompt: 'Five changes pass their checks in one week. An operator installs them on Tuesday and Thursday. Choose Automatically and compare how long each change waits and how many arrive together.',
    labModelNote: 'One change is ready on each working day at noon, and the operator installs at 16:00. Installing takes no time here.',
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
      'Open a merge request. Expect its pipeline to pass. Change the record unit from `cm` to `m` and expect the job to fail, because the converter accepts only centimetres. The check compares both the value and the unit. The next unit extends this fixture into build and test jobs.',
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
    intuition: 'Two people cook dinner. The sauce cannot start before the onions are chopped. The rice needs nothing and can start at once. If there is only one cook, the rice waits all the same, because nobody is free. So a task can wait for two reasons: something it needs is not finished, or no one is free to do it. The jobs of a pipeline wait for the same two reasons.',
    concepts: [
      { title: 'Draw prerequisites and find the longest chain', text: 'Draw one arrow from each job to every job that needs it. Such a drawing is a **directed acyclic graph** (DAG). Directed means that the arrows have a direction. Acyclic means that you never get back to where you started.\n\nMany pipelines use **stages** instead. A stage is a group of jobs that can run together. The next stage starts only when the whole stage before it has finished, even if a job needs just one of its results.\n\nIn GitLab the word `needs` names the jobs that one job really has to wait for. It can then start before the rest of the earlier stage is done. If a job fails, the jobs that need its success do not start under the ordinary rules.' },
      { title: 'Treat runner capacity separately', text: String.raw`A **runner** is a program that picks up waiting jobs and carries them out on some computer. A **tag** on a job says what kind of runner it needs. Two jobs can both be ready while only one runner is free. Then one of them waits.

Suppose for a moment that there are always enough runners and that starting costs no time. Then the pipeline takes as long as its longest chain of jobs:

$$
T_\mathrm{crit}=\max_P\sum_{j\in P}t_j
$$

A path $P$ is one chain of jobs that depend on each other. The time $t_j$ is how long job $j$ takes, in minutes. Add up the times along each chain and take the largest sum. That is $T_\mathrm{crit}$, the critical-path time in minutes.

With fewer runners the pipeline can take longer than this, but never less.` },
      { title: 'Port the graph before porting syntax', text: 'Other tools have the same ideas under other names. In GitLab you find events and rules, jobs, `needs` and runners. GitHub Actions has events under `on`, the prerequisites under `jobs.<id>.needs` and the runner under `runs-on`. Jenkins describes its pipeline in a file called `Jenkinsfile`, with an `agent`, ordered stages and `parallel` branches.\n\nThey do not all allow the same shapes. In Jenkins the branches of a `parallel` block normally all have to finish before the next stage starts.\n\nSo draw the graph first, with the files that pass between the jobs, and then write it in the new tool. Keep the runners that may release software separate from the runners that check proposals.' },
    ],
    conceptFigures: { 'Treat runner capacity separately': 'runner-queue', 'Port the graph before porting syntax': 'rejoin-first' },
    figureAfter: 'Draw prerequisites and find the longest chain',
    examples: [{ title: 'Compute a path with and without barriers', text: 'Build takes 4 min and style takes 8 min. Unit tests take 1 min and integration takes 7 min. Both need build. Package takes 3 min and needs both tests and style. With stage barriers and two runners, elapsed time is 8 + 7 + 3 = 18 min. With unlimited runners and direct dependencies, the longest path build → integration → package is 4 + 7 + 3 = 14 min. The lab shows why two runners reach 15 min with the direct graph and a fixed ready-job order.' }],
    lab: 'pipeline',
    labPrompt: 'With stage barriers every test waits for the style check. Switch to explicit dependencies and see which test starts at minute 4. Then let integration go first, and at last try three runners.',
    labModelNote: 'The times are fixed. Other pipelines, repeated attempts and the time to pass files on are left out.',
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
    intuition: 'You bake your usual cake in a friend’s kitchen and it does not rise. The recipe is the same. At home, though, you always used a packet of baking powder that was already in your cupboard, and nobody had ever written it down. A build can also succeed only because of something that was left on one computer.',
    concepts: [
      { title: 'Record the input closure', text: 'A **dependency** is software that your program needs from somebody else. A **direct** dependency is one that you asked for. A **transitive** dependency is needed by one of your dependencies.\n\nA program usually asks for a range, for example version 2.3 or 2.4. A **lockfile** writes down which exact version was chosen for each package. It can also hold a fingerprint of each file, so that a changed file is noticed.\n\nThe packages are not the only input. The build tools, the kind of computer the result is for, files made along the way and the base system count too.\n\nA **repeatable** build follows the same recorded steps with these inputs. A **reproducible** build goes further: it gives exactly the same bytes each time. For that, small differences such as the time of day and the order of files must be controlled as well.' },
      { title: 'Give each store a job', text: 'Four places hold files, and each has its own purpose.\n\nA **package mirror** is your own managed copy of the packages you have approved. A **cache** is a copy that saves time. It may disappear at any moment. An **artifact** is a recorded result of a job, such as the built program or a test report. In GitLab a job can receive the artifacts of the jobs it names under `needs`. A **release registry** keeps published versions long after the jobs are gone.\n\nThe build must still work when the cache is empty. Review changes to the lockfile, take packages only from approved places, and check their fingerprints in every build.' },
      { title: 'Make a cold build an ordinary event', text: 'A **cold** build starts on a clean computer with an empty cache. Run one regularly. It shows what is missing from the written list.\n\nHere is an example from Node.js, a common system for running JavaScript. The command `npm ci` installs exactly what the lockfile says and stops if the lockfile does not fit the list of wanted packages. It never rewrites the lockfile.\n\nKeep the downloaded packages in the cache, and not the finished installation. Give each cache a name that contains the lockfile, the kind of computer and the version of the tools when they affect its contents. Do not share a cache between trusted and untrusted jobs.\n\nIf the rule says that every package must be in the mirror, a copy in the cache does not count.' },
    ],
    conceptFigures: { 'Record the input closure': 'dependency-tree', 'Make a cold build an ordinary event': 'cold-build' },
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
    labPrompt: 'Turn on the warm cache and compare the time. Then take one package out of the mirror and see whether the cache can replace it. Put the package back and compare warm and cold once more.',
    labModelNote: 'A missing package may come from the approved outside source, but never from the cache. The times are examples.',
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
    intuition: 'You can test a bulb on its own and a battery on its own. Both are fine. Press the switch and the torch stays dark, because the battery is in the wrong way round. Testing the parts tells you about the parts. Only a test across two of them tells you whether they fit together.',
    concepts: [
      { title: 'Choose the smallest boundary that can fail', text: 'A **unit test** checks one small piece alone, for example that 125 cm becomes 1.25 m.\n\nAn **integration test** checks pieces that work together. A **contract test** is a special case. It checks a promise between two programs: which fields a record must have, and what is refused.\n\nAn **end-to-end test** follows the whole way of a user, for example from the station to the dashboard.\n\nSmall tests are quick and point straight at the fault. Large tests are slower, but they show whether everything is connected. Use many small ones and a few large ones, and pick the smallest test that can notice the mistake you are worried about.' },
      { title: 'Preserve the evidence behind a green job', text: 'A green mark says little by itself. Write down what was tested, with which input, on which build, with which result, and keep the messages.\n\nGitLab can read a test report in the JUnit format, which many test tools can write, from `artifacts:reports:junit`. The report alone does not stop the pipeline. The test command itself must end with an error when a required test fails.\n\nLook separately for tests that were skipped and for reports that never arrived. Neither is a pass.\n\nA **flaky** test sometimes passes and sometimes fails although nothing has changed. Somebody must own it and look for the reason, even if it is set aside for a while.' },
      { title: 'Validate the failure path', text: 'Test the wrong input too. A bad record should be refused with a clear message, and the records that were already stored should still be there afterwards.\n\nAfter an installation, a **smoke test** tries one short and important path. The name comes from switching on a new machine and looking for smoke.\n\nCheck what the smoke test really shows. If it only asks whether the program answers, you know that it is running. If it sends a numbered reading and finds that reading stored at ingest, you know that one reading made it all the way.' },
    ],
    conceptFigures: { 'Preserve the evidence behind a green job': 'report-and-exit', 'Validate the failure path': 'one-stored-one-refused' },
    lab: 'test-scope',
    labPrompt: 'The converter has a fault and the unit test finds it in 1 second. Choose the missing time instead. Find the smallest test that notices it. Then do the same for the dashboard.',
    labModelNote: 'Each case contains one planted fault. The test times are examples.',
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
