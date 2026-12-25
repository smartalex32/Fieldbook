/** `[title, caption]` for each drawing. The key is a lesson ID or a name used in `conceptFigures`. */
export const diagrams = {
  'install-and-release': ['Installed on Monday, released on Wednesday', 'The new version is in place from Monday. Its new behaviour stays off for two days, so the users see it for the first time on Wednesday.'],
  'delivery-lifecycle': ['An old reading becomes a new test', 'The dashboard shows a reading from 08:00 again and again. The team writes a test that would have noticed this. The next version passes it, and the station sends fresh readings.'],
  'two-authorities': ['The proposal is checked without the key', 'A proposed change runs on a runner that cannot reach production. Only the approved change gets to the runner that holds the key.'],

  'commits-and-names': ['A merge and the names of two branches', 'C and B both continue from A. The merge M joins them. After the merge the name “default” points to M, and the name “topic” still points to B.'],
  'git-integration': ['The same converter, before and after commit C', 'B divides by 100, because commit A sends centimetres. Commit C sends metres. Together with C, a level of 1.25 m comes out as 0.0125 m.'],
  'protected-branch': ['Two ways to the shared branch', 'Commit B is reviewed by a second person and passes the check with one real reading. Then it is merged as M. Commit X tries to get in without either and is refused.'],

  'small-batches': ['Finding the change that broke the build', 'In the upper row every change is checked as soon as it comes in, so the red one is known at once. Below, twelve changes were checked together, and any of them may be the cause.'],
  'continuous-practices': ['Who starts the installation', 'In both rows the version has passed its checks. In the upper row it waits until a person decides. In the lower row passing the checks is enough.'],
  'three-environments': ['Three places for the same software', 'Version 8 is being tested, version 7 is on trial, and the users have version 6. A version moves on only after it has done well in the place before.'],

  'pipeline-graphs': ['Five jobs and what they wait for', 'The width of a job is its time. Build, Integration and Package form the longest chain, 14 minutes. Style and Unit are finished earlier and do not delay the end.'],
  'runner-queue': ['Two jobs are ready at minute 4', 'Style is still using another runner until minute 8. If only one more is free, Integration has to wait for Unit and ends at minute 12. If two are free, both start at once, and Integration ends at minute 11.'],
  'rejoin-first': ['The same jobs in two shapes', 'In the upper plan everything waits until Build and Style have both finished. In the lower plan the tests wait only for Build. That saves 4 minutes.'],

  'dependency-tree': ['A package that nobody asked for', 'The station asks for the adapter, and the adapter needs the encoder library. Versions 2.3 and 2.4 would both be allowed. The lockfile records that 2.3 was chosen.'],
  'build-inputs': ['Four places for files', 'Follow the solid arrows from the approved packages to the published version. The dashed way through the cache only saves time. The build must also work without it.'],
  'cold-build': ['The same list on two computers', 'The list names only the adapter. On the first computer the encoder happens to be there from an earlier build. On the fresh one it is missing, and the build stops.'],

  'test-evidence': ['How far each test reaches', 'The unit test looks at the converter alone. The contract test covers the record that passes from the encoder to ingest. The end-to-end test follows the reading as far as the dashboard. The times are examples.'],
  'report-and-exit': ['What a green mark can hide', 'One test was skipped, so nobody knows its result. Another test failed three times and then passed, although nothing had changed.'],
  'one-stored-one-refused': ['A good record and a bad one', 'The record with a time is stored as number 42. The record without a time is refused with a reason. The earlier records 40 and 41 are still there.'],

  'version-and-digest': ['A readable number and an exact one', 'The three numbers say what kind of change to expect. The digest is calculated from the file, so another file has another digest. It is shortened here.'],
  'release-artifacts': ['Two copies of the same file', 'The copy of the job disappears after a day. The copy in the registry is still there on day 60, when it is needed. The periods are examples.'],
  'two-builds': ['One commit, two files', 'Both runs start from commit C and still produce different files. The tests were done with 5e0c, so they say nothing about b81f.'],

  'two-stage-image': ['What reaches the final image', 'The compiler, the test tools and the source text are needed only in the first step. The program and its library are copied onto the base system.'],
  'container-pipeline': ['One name for two images', 'The tag leads to an index, and the index lists one image for each kind of processor. The desktop runs a1, which was tested. The station would run b2, which was not.'],
  'same-digest-jobs': ['The same digest in every job', 'In the upper row the image that was tested is the one that is published. In the lower row a new image is built after the test, and nobody has tested it.'],

  'environment-promotion': ['The program stays, the settings change', 'Production gets exactly the file that was tried in staging. Only the settings differ, here the address of the service.'],
  'approval-names-digest': ['An approval for one file', 'Both files are called 1.5.0. The approval names digest A. File B is held, because nobody has approved it.'],
  'one-at-a-time': ['Overlap and order are two problems', 'Without a rule both installations run at once from minute 12 to 16. With the rule version 41 waits. It is still the older one, and it comes last.'],

  'plan-page': ['Reading a plan', 'One line of the plan removes the queue and the next line creates an empty one. The readings that are waiting in the queue would be lost.'],
  'settings-change': ['Same image, new settings', 'Only the number in the settings has changed. The service now has to handle twice as many readings.'],
  'configuration-and-secrets': ['A key for one job', 'The check of a proposal has no key and cannot reach production. The production job shows who it is and gets a key that works for ten minutes.'],

  'three-rollouts': ['Three ways to bring in a new version', 'Filled green squares run the new version. Rolling replaces one copy after another. Blue-green prepares a full second set and switches over at once. A canary gets only 10 of 100 requests at first.'],
  'mixed-rate': ['A small share can hide a bad version', 'The new version gets 10 of 100 requests and fails in 8% of them. Over all requests this is only 1.25%, which is below the limit of 2%. The limit for the new version alone is broken.'],
  'deployment-recovery': ['Can the old version read the new records?', 'In the upper row the new version only added a field, and the old version still finds “level”. In the lower row “level” is gone, so the old version cannot take over.'],

  'drift-found': ['The controller finds a difference', 'The approved record asks for image B. The controller looks at the station and finds image A.'],
  'gitops-reconciliation': ['Three things to check', 'The record, the running image and the readings are three separate facts. Each can be right while the next one is wrong.'],
  'two-ways-back': ['Going back to version A', 'A change by hand lasts until the controller checks. A change in the record is carried out by the controller itself, and it stays.'],

  'four-places-to-look': ['Four checks look at four things', 'Each eye sees only the thing below it. The system package in the image does not appear in the lockfile, so only the check of the image can find it.'],
  'defensive-checks': ['Three green jobs and one decision', 'All three jobs have finished. One report has a finding and one report is missing. Candidate B has to wait for two reasons.'],
  'exception-expires': ['An exception with an end', 'The exception allowed one finding, for digest B, until day 10. On day 11 it no longer counts, and somebody has to decide again.'],

  'software-inventory': ['How the encoder library got in', 'The team chose the adapter. The adapter brought the encoder library with it. The list shows the way from the image to the affected part.'],
  'one-part-two-formats': ['A field lost on the way', 'The same part is passed on in another format. The connection and the source arrive, but the version does not.'],
  'inventory-scope': ['Two lists, two views', 'The compiler is only in the list recorded during the build. The packages of the base image are only in the list made from the finished image. A lockfile alone would name just the application packages.'],

  'claim-and-signature': ['File, claim and signature', 'The claim names the file by its digest. The signature covers the claim. Each of the three answers a different question.'],
  'signing-and-provenance': ['Signer and build system belong together', 'Production accepts one pair only: release-bot speaking for municipal-release. Both release-bot and preview are known names, but this pair is not accepted.'],
  'six-gates': ['Where candidate B stops', 'The signature, the digest, the type of the claim and the source pass. The build system “preview” may not build for production. B is held here.'],

  'what-the-jobs-need': ['One missing item stops one job', 'Eight things have to be inside before the connection is cut. Seven are there.'],
  'restricted-delivery': ['Compare what arrived with the list', 'Two files have the digest that the list names. The third does not and is refused. The mirror gets a new snapshot of approved files, and the last good one is kept.'],
  'two-clocks': ['The packages stay good, the news does not', 'The files are the same on day 9 as on day 0. The list of known problems may be at most 7 days old, so it is out of date.'],

  'three-signals': ['One fault, seen in three ways', 'The metric shows that the newest reading gets older and older. The log names the event. The trace shows that sending took the time.'],
  'release-observability': ['Follow the version to the reading', 'The same digest B was built, admitted and is running. Reading 41 is the last one that ingest has. Reading 42 was kept at the station, so the fault is between the station and ingest.'],
  'running-is-not-recovered': ['Started again, but not yet recovered', 'The program is running again, and at first ingest still has nothing new. The late readings 42 to 44 arrive, and then the first fresh one.'],

  'five-measures': ['Five measures on two lines', 'The two upper bars are times. Below, each square is one installation: count them for the frequency, and count the red and the amber ones for the two rates.'],
  'station-ledger': ['Fourteen days of installations', 'Each square is one installation in production. Red ones failed. Amber ones were unplanned and followed an incident. The rates divide by all 20.'],
  'delivery-metrics': ['Where 90 minutes go', 'The two waits take 75 of the 90 minutes. A pipeline that is 3 minutes faster hardly changes the total.'],

  'release-evidence': ['Five records about one release', 'Each record was made by somebody else at another time. The review names commit C. The build record says that C became digest B, and the later records name B.'],
  'three-people': ['Three people, three duties', 'One person writes, another approves and a third keeps the record. The attempt to approve one’s own change is refused, and that is worth recording too.'],
  'one-of-forty': ['One release out of forty', 'One record was examined and it is complete. That says nothing yet about the other 39 releases of the quarter.'],
};
