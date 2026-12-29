# Infrastructure & Cloud Architecture · visual and language plan

28 lessons. Drawings 7 → 62. Lessons with a lab 5 → 13.

## Live errors and misleading results

Corrected in this change. The original findings below refer to `42227862`. Each fix gives the updated lines relative to this course. Checked the affected lessons at 390 and 1280 px in light and dark.

- `labs/CapacityLab.jsx:97,178–179,206` against `labs/models.js:45–53`. The displayed rule omits the two-worker floor. At zero jobs/s it suggests zero workers. The accessible description calls the interval end a peak even at 140 jobs/s, 30 s and ceiling 2. No worker joins and the queue grows from 1200 to 2400 by 60 s. At 80 jobs/s no queue forms or clears. Use the full rule in lesson 15 and describe growing, flat, draining and always empty separately.
  - **Corrected.** `labs/CapacityLab.jsx:45,75–80,97,119,178–181,206` and `labs/models.js:63–68` now show the floor, chosen ceiling and actual queue outcome. Checked 140/30 with ceilings 2 and 4, 150/30/3 (1500 waiting), 80/30/4 and 0/30/12 (empty).
- `labs/RecoveryLab.jsx:92–113,170–171,192`. The header adds seconds to minutes. At 1.2 Gbit/s the transfer is 960/1.2=800 s. Divide by 60 before adding 45 min as the model already does. Draw the protected copy at the recovery site before loss. The current link appears to fetch from a crossed-out primary. At zero rate report “No restore path, time target unmet” consistently across status and metric.
  - **Corrected.** `labs/RecoveryLab.jsx:92–112,165–170,191` shows a saved copy and servers together, divides seconds by 60 and marks a missing path unmet in both places. Checked 58.33 min and no link.
- `labs/CostLab.jsx:37,70,122–125,139–141`. At 320 h and 1100 GB hybrid costs 1900+512+88=2500 cr, owned 2500, cloud 1392+1024+88=2504. Strict less-than reduction ticks only owned. Mark both minima.
  - **Corrected.** `labs/CostLab.jsx:69,100–110,121–140` and `labs/models.js:105–109` mark both winners at 320 h and 1100 GB. The crossing labels now distinguish 1050 from 1100 GB.
- `labs/StorageLab.jsx:33–45`. The local byte ceiling at 1 kB is 400000 operations/s. Clamping makes it look flat at 100000 until 4 kB. Clip with an off-scale indicator. At 32 in flight and 256 kB the concurrency line likewise represents 8192 MB/s above 2000. The minimum is sound.
  - **Corrected.** `labs/StorageLab.jsx:33–35` and `labs/models.js:26–30` extend both axes to whole decades. Checked 1 kB and 256 kB with 32 in flight. Even the remote byte ceiling of 500000 operations/s fits.

**Scored items.** No incorrect key found in lesson, unit or project answer comparisons. Preserve all keys.

## Sequence and shared parts

Assume the reader can follow a file request and divide by time. Introduce Alder Basin as a weather observatory making map tiles at 1. Use its same tile through 8. Before 9 say “Renting a machine changes who repairs it. Requests still need a working path.” Preview names and access before 12, ready workers before 15, and versions before 16. At 19 switch from starting workers to losing them. At 23 carry seconds per transfer into monthly quantities. Before 28 state that a lower bill counts only after location and recovery checks.

Share the existing board, racks, host outlines, disc glyphs and site contours. Use SystemFigure tracks for timelines and SystemPlot for capacity, transfer and cost. Factor the queue slope, per-pool reserve, decimal transfer time and monthly charges out of the existing models. Label decimal kB, MB, GB and 8 bits per byte. All loads, prices and targets belong to this example.

## Public checks and limits

Read 29 December 2026. Where no edition is stated these are the rolling web editions, with no release pin.

- 1–8. [Uptime tiers](https://uptimeinstitute.com/tiers) distinguish site classifications. No certification follows from two feeds. Hardware layout, storage timings and copy schedules are illustrative. No device benchmark, filesystem rename guarantee or retention promise verified.
- 9–14. [NIST SP 800-145, 2011](https://csrc.nist.gov/pubs/sp/800/145/final) gives five characteristics, three service and four deployment models. [AWS subnet scope](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) is one zone. [AWS filtering](https://docs.aws.amazon.com/vpc/latest/userguide/infrastructure-security.html) distinguishes stateful groups and stateless subnet lists. [Azure zones](https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview) separate zonal placement and zone redundancy. [Azure rules](https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview) describe interface filtering. [Google VPC](https://docs.cloud.google.com/vpc/docs/vpc) has global networks and regional subnets. No account-specific permissions or failover promises inferred.
- 15–18. [Lambda developer guide](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) explicitly names Lambda Event Functions. [Terraform CLI plan](https://developer.hashicorp.com/terraform/cli/commands/plan) previews changes without applying them. No function quota, trigger delivery guarantee, scheduler choice or provider-specific replacement tested.
- 19–28. [AWS reliability pillar REL13-BP02](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html) separates pilot light and warm standby. [Podman latest Quadlet manual](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html) documents rootless unit paths. Host mappings, actual accelerator demand, regional supply, legal compliance and contractual prices remain unverified.

## Reading the plan

Read with the [course plan](infrastructure-cloud-architecture-course-plan.md) and [visual guide](visualization-design-language.md). Line references use ea3499c7 under [the course](../src/courses/infrastructure-cloud-architecture), with bare lesson filenames relative to content/. Keep published routes, order, lesson, question and choice IDs and all answer keys. Use each opening as a lead or keep an equivalent one. Expand abbreviations on first use in each lesson. Add any extra example inputs beside the drawing as illustrative assumptions.

Each bullet is one inline StaticFigure directly after the quoted concept. Keep retains the subject and ID with the specified refinements. Replace redraws under the same ID. Follow Security+ and Photonics with a local diagram catalogue, conceptFigures, FigureKit and pure model functions shared with the lab. Use the named quantities as short direct labels, the calculation in accessible text or an adjacent table and the final observation in the caption. Draw requests in accent, replies in teal, commands dashed, limits dotted, failures crossed and unknowns hollow. Use ink and theme tokens. Avoid sentences in artwork.

Lab controls use whole steps unless specified. Parentheses give defaults. Show the stated comparison while paused. Use LabBench, keyboard controls and reset. For sequences, show the full path with a single cursor, step and pause. Recompute every readout before rounding. Keep zero distinct from missing. Unlisted lessons use the fixed comparisons. At 320 and 375 px stack subject, aligned plot, controls and reading. Keep the deciding tick visible. For implementation, verify the cases below and extremes, then check both themes there and at 1280 px with touch, keyboard, reduced motion, 200% text, zoom and focus return. These are handoff checks. This plan used source inspection and arithmetic without running the app or test suites.

## Hosts and facilities

### 1. Where does a workload run? · `host-and-site-introduction`

A weather map is late. Would a faster computer get the next square of the map out on time?

`introductions.js:7` “A tile is one small square of the map. A worker is a program that makes one.”

- Add `tile-journey` after “The job needs several resources at once”. Follow one tile through a drive, memory and processor back to disk. In a serial second mark read 0–0.6, calculate 0.6–0.9, write 0.9–1. Reading takes 0.6/1=60%.

- Add `shared-plug` after “The site keeps the host running”. Draw two virtual machines inside one physical server. Pull its single plug, 2−2=0 running. Both rely on one host.

### 2. Follow work through a physical server · `servers-and-bottlenecks`

A faster processor arrives. The map still grows by only five squares a second.

`foundations.js:11` “A frame is a parcel of data on one network link. A bus carries data between parts of the machine.”

- Keep `servers-and-bottlenecks` after “A server is a path through finite resources”. Trace a 20 MB tile over the existing board, from drive through memory to one of eight cores. Label the input link 100 MB/s. It feeds 100/20=5 tiles/s.

- Add `tile-ceiling` after “Measure work and waiting at the same time”. Plot completed tiles/s against input MB/s as min(input/20,8). Mark (100,5), knee (160,8), (200,8). A second limit takes over.

- Add `memory-fit` after “Size the working set as well as the processor”. Fill a 64 GB memory strip with 8 reserved and 48 active. 64−8−48=8 GB spare. Capacity differs from speed.

**Lab `tile-rate`** “Double the input rate. Where does a faster link stop helping?” Input 20–240 MB/s by 20 (100), processor 1–12 tiles/s (8). Move the point and planning limit on tile-ceiling with the same rule. At 100 and 200 get 5 and 8. At 200 and 12 get 10. Assume independent stages working steadily, no startup or output limit.

### 3. Trace dependencies beyond the server · `data-centre-dependencies`

Two cabinets lose power together although each has its own cable.

`foundations.js:29` “Several servers can send more together than the single link out of the rack can carry. That link is oversubscribed.”

- Keep `data-centre-dependencies` after “Draw independent paths and shared dependencies”. Follow the two rack cables to one panel and two switches to one upstream switch. Cross the panel, 2−2=0 live racks. Separate cables can share a failure.

- Add `feed-margin` after “Distinguish spare capacity and safe maintenance”. Draw a 12 kW scale for one surviving feed. Mark 10 kW and 10+3=13 kW. Spare 2 becomes short 1.

### 4. Place virtual machines on physical hosts · `virtualisation-and-placement`

One machine has to take over all the work while its neighbour is repaired.

`foundations.js:48` “A virtual switch connects the guests in software. An uplink takes traffic out of the host.”

- Keep `virtualisation-and-placement` after “Trace the guest and its virtual network”. Two guest kernels, two virtual adapters, one switch and one physical uplink. Cut that link. Both lose the outside route.

- Add `guest-reserve` after “Reserve by resource and placement”. Pack 12 GB slices after an 8 GB reservation on 64 GB. 56−4×12=8 GB left, 56−5×12=−4. The fifth crosses the edge.

**Lab `guest-fit`** “Add a fifth guest. How much memory must you free?” Guests 1–6 (5), platform 0–16 GB (8). Redraw the surviving host, spare=64−platform−12×guests. Five gives −4, four +8, five with platform 4 gives 0. Memory only, no restart guarantees.

## Data infrastructure

### 5. Trace a reading from a write to a restore · `data-infrastructure-introduction`

Someone deletes yesterday’s reading. Can a second copy bring it back?

`introductions.js:16` “An interface is the set of requests the store accepts. A key is the name you give it to fetch one object.”

- Add `reading-address` after “The application sees an interface”. Point three magnifiers at one reading. Show block 2048, path /obs/a.nc and key v3/tile-17 as three alternative ways to address data. The caller’s instructions differ.

- Add `delete-ripple` after “Copying data and recovering it answer different questions”. Draw delete at minute 5 propagating to both live discs. Keep one detached copy at 0. Two live copies yield zero surviving live records but one older version.

### 6. Choose block, file or object storage · `storage-interfaces`

A scientist wants to rename a shared file. A map viewer just needs to fetch a finished tile.

`foundations.js:68` “Check what the application programming interface (API) promises if two people change the same name.”

- Keep `storage-interfaces` after “Start with what the application addresses”. Move the numbered grid, directory tree and bucket here. Highlight block 2048, /obs/a.nc and v3/tile-17. A slash in a key need not create a directory.

- Add `block-distance` after “Attachment describes the path to the device”. Fork one request for block 2048 to a local drive or through a storage switch to a remote disc. Count 0 versus 1 external switch in this example. The same address style can travel different paths.

### 7. Estimate storage throughput and latency · `storage-performance`

A drive finishes thousands of small reads each second. Why is a large file still slow?

`foundations.js:91` “Sort 100 waits from shortest to longest. Here the 95th percentile is wait 95 in that list.”

- Add `byte-parcels` after “Count operations and bytes separately”. One-second strips of 1,000 equal transfers at 4 and 8 kB. 1,000×4/1,000=4 MB versus 8 MB. Same count, twice the data.

- Add `flight-knee` after “Concurrency can expose a different limit”. Plot local rate against operations in flight at 64 kB. Rise by 1,000/s per slot to min(8,000,400,000/64)=6,250/s at slot 7. Further slots cannot widen the link.

**Reuse `storage`** “Raise operations in flight to eight. Change 4 kB to 50, then 64. Which ceiling takes over?” Local block (default), shared file, remote object use (ms, operations/s, MB/s) of (1,8000,400), (4,3000,250), (20,1500,500). Size b 1–256 kB (4), in flight n 1–32 (1). Plot q=min(operations/s,1000n/ms,1000×MB/s÷b) and qb/1000 MB/s with linked markers. Default 1000 and 4. At eight and 50 all tie at 8000 and 400. At eight and 64 get 6250 and 400. Fixed delays, no contention. Explain equal log distances as equal factors.

### 8. Protect and restore data over its lifecycle · `durable-data-lifecycle`

A broken edit reaches both drives. Which saved version can you trust?

`foundations.js:112` “A mirror writes the same data twice. A stripe splits it across drives. Parity adds information that can help rebuild missing data.”

- Add `mirror-stripe` after “Redundancy addresses specific failure scenarios”. Lay pages A and B across two discs. Remove disc 2. Mirror retains 2/2 pages, simple stripe 1/2. Parallel writes alone give no spare copy.

- Keep `durable-data-lifecycle` after “Separate snapshots, backups and restoration”. Live and replica timelines, protected copies at minutes 0, 10, 20, 30. Bad write at 25. Restore minute 20 to a separate disc, 25−20=5 min at risk. The latest copy can be bad.

- Add `archive-age` after “Policies follow records from ingestion to deletion”. Mark creation, move at day 30 and expiry at 90 on a ruler. 90−30=60 days in the cheaper tier if no hold. Moving and deleting are separate decisions.

## Cloud services and traffic

### 9. Who runs the service and where does traffic go? · `service-and-traffic-introduction`

The team rents a computer. Who fixes it when the website stops answering?

`introductions.js:26` “Resolving a name means looking up the address to try.”

- Add `patch-seam` after “A service includes a division of responsibility”. Cut through two stacks of hardware, operating system and app. Team patches two software layers on a rented machine and one on this managed platform. Mark the moving boundary.

- Add `failed-journey` after “Reachability needs several choices to agree”. Draw phone, name lookup, road to a closed gate and idle server. Two checks pass, one blocks, one unseen. Knowing an address is only a start.

### 10. Choose a cloud service boundary · `cloud-service-models`

You can rent a kitchen, bring a recipe or buy a finished meal. Who does the work in each case?

`cloud.js:12` “The US National Institute of Standards and Technology (NIST) lists five features. A virtual machine (VM) is a computer provided in software.”

- Add `pooled-hours` after “Recognise a cloud operating model”. Draw a shared bank of six workers. A team requests 2→5→2 for one hour each over a network. Meter 2+5+2=9 worker-hours. Released capacity returns to the pool.

- Add `service-seam` after “Move the management boundary”. Shade responsibility across hardware, operating system, code and data decisions. Typical team layers 3, 2, 1 for IaaS, PaaS, SaaS. Data decisions remain.

- Add `hybrid-crossing` after “Choose a deployment model independently”. Draw two distinct cloud boundaries with one approved tile crossing and zero raw files crossing. A connection says what moves, separately from who patches software.

### 11. Place services in regions and zones · `regions-zones`

Half the machines are still running. Why has every map stopped updating?

`cloud.js:30` “Amazon Web Services (AWS) and Microsoft Azure each define their own placement boundaries. Check what survives for this particular service.”

- Add `queue-map` after “Scope each dependency”. Nest zones A and B in a region. Three worker dots each, six lines to A’s single queue. 3+3=6 consumers share one dependency.

- Add `orphan-workers` after “Use geographic separation with an explicit reason”. Cross A and its queue. B retains 3/6 machines, 0/6 can take new work. Show the queue copy needed in B as a dashed proposal.

**Lab `zone-work`** “Lose A. Move the queue to a tested two-zone service. Who can work now?” Loss none/A/B (A), queue A only/survives either (A only). Draw active links. Live=6 or 3, productive=live if queue reachable else 0. Default 3/0, resilient 3/3, intact 6/6. No replication delay or backlog model.

### 12. Trace a request through a cloud network · `cloud-network-topology`

The map opens, but one square comes back blank. How far did the request get?

`cloud.js:47` “A subnet groups addresses. A prefix is the first part they share. In Amazon Web Services (AWS), check the route and the traffic rules separately.”

- Add `edge-return` after “Draw entry and service paths”. Draw a phone and nearby cache with a short return arc on a hit. On a miss extend to the origin. Two requests, one hit, 2−1=1 origin fetch.

- Add `return-gate` after “Read addresses, routes and filters in order”. Draw outward and returning packets over the same subnet boundary. One allowed inbound rule, zero matching return rules in a deny-by-default stateless list. Only one direction passes.

- Add `subnet-scope` after “Map intent across providers”. Nest two zones per region. One AWS subnet covers one zone, one Google Cloud subnet has regional scope across both pictured zones. Scope changes the map.

**Reuse `topology`** “Switch off the app route and archive read. Restore the route first. What can you tell about permission now?” DNS, route, ingress, archive read toggles all on. Trace name → balancer → route → ingress → app → read. Default draw full request and reply, 6 passes. Stop at first false, both off gives 2 passed, 1 blocked, 3 unseen. Route restored gives 5, 1, 0. Assume cache miss, healthy target and return route. No policy precedence simulation.

### 13. Grant access at the right boundary · `delivery-and-identity`

A caretaker can unlock the building. Can they open every filing cabinet?

`cloud.js:66` “A principal is the person or program making the request. A grant says what it may do.”

- Add `two-identities` after “Separate user, workload and control-plane access”. Fork at deployment. Operator changes the worker version once, three tile reads leave with the worker identity. Label 1 change, 3 reads. The owner of the change need not read files.

- Add `worker-evidence` after “Verify access from the actual execution environment”. Draw paths to approved input, raw and result. Tick read and write, cross raw read. Two allowed plus one expected denial give 3/3 expected outcomes.

## Deployment and scaling

### 14. How do more workers start serving jobs? · `deploy-and-scale-introduction`

An extra checkout opens after the queue has already formed.

`introductions.js:34` “Desired means how many workers you asked for. Ready means how many can take a job now.”

- Add `late-workers` after “Desired capacity takes time to become useful capacity”. Step desired 2→4 at 0 s, ready 2→4 at 30 s. Shade 2×30=60 missing worker-seconds. Capacity arrives late.

- Add `requested-version` after “Record the intended deployment”. Align intended v2 with three running copies v2, v2, v1. Ring the 3−2=1 mismatch. A saved description can differ from reality.

### 15. Choose elastic workers or event functions · `elastic-compute`

The storm brings 140 map jobs each second. How long until the queue disappears?

`cloud.js:87` “Round up to a whole worker, then stay between the smallest and largest counts allowed.”

- Add `target-load` after “Distinguish capacity, demand and ready workers”. Draw four worker dials at 35 of 50 jobs/s. 50×0.7=35 and 140/35=4. Leave the 15 per worker visible.

- Add `storm-drain` after “Use a workload-shaped model”. Overlay ready capacity 100→200 at 30 s and arrivals 140. Below, queue vertices (0,0), (30,1200), (50,0). It takes 1200/(200−140)=20 more seconds.

**Reuse `capacity`** “Cut the ceiling from four to two. Is the queue at 30 seconds the largest it gets?” Demand d 0–400 jobs/s by 5 (140), startup t 0–120 s by 5 (30), ceiling c 2–12 (4). Draw workers and synchronised traces. Ready=min(c,max(2,ceil(d/35))), backlog=max(0,d−100)t. After t add d−50×ready each second, floor at zero. Default as above. At c=2 backlog reaches 2400 at 60 s. At d=100,c=2 always zero. No rejected jobs, staggered starts or cooldown.

### 16. Review infrastructure as code · `infrastructure-as-code`

A change to a road sign should leave the warehouse intact. Why does the change plan also remove a disc?

`cloud.js:106` “A reconciler checks what exists against what you asked for and tries to close the gap.”

- Add `provision-config` after “Separate provisioning from configuration”. Draw one empty drive attached to a host, then the same drive mounted at /tiles. One drive, two operations. Creating it and making it usable differ.

- Add `plan-surprise` after “Plan changes against state and drift”. Overlay current and proposed routes on the same subnet map. Ring the removed volume and new empty one. One expected reroute plus one unexpected replacement warrants review.

**Lab `plan-review`** “Choose replacement. Which copy will the app read after the switch?” Route old/new (new), volume keep/replace (replace), verified copy no/yes (no). Draw paths from app to original or new disc. Start 12 tiles. Reachable=12 if retained or copied, else 0. Default 0, copy 12, keep 12. Route changes one edge only. Illustrative review, no provider replacement rules or execution.

### 17. Place and discover container workloads · `containers-and-orchestration`

A worker disappears. Can a replacement pick up the same address people use to find the service?

`cloud.js:123` “The kernel is the core of the operating system. A virtual machine (VM) runs its own.”

- Add `kernel-pair` after “Package a workload and choose its isolation boundary”. Compare two ordinary containers sharing one kernel with two virtual machines running 2×1 guest kernels. Count the separate cores of the operating systems.

- Keep `containers-and-orchestration` after “Separate placement from execution”. Trace scheduler assignment and node start as dashed arrows to one new Pod. Place 2+1 Pods in two zones of capacity 2 each. Client traffic follows the Service route separately.

- Add `surviving-endpoint` after “Give clients a stable service identity”. Remove the larger zone. One of three endpoints remains behind the same service name. 2−1=1 spare slot on the survivor, too few to rebuild both.

### 18. Promote an immutable release across environments · `delivery-environments`

Yesterday’s tested release is ready. How can you tell the live site got the same files?

`cloud.js:141` “A digest is a fingerprint of the contents. A migration changes how stored data is organised.”

- Add `single-build` after “Replace a runtime from a versioned artefact”. Draw a single sealed image D fanning to test and live, settings T and L attached separately. One digest, two configurations.

- Add `mixed-readers` after “Keep rollout and rollback executable”. Show old/new workers 3/0→2/1→0/3 over one table. Cross the old reader if a needed column disappears. Reverting three workers restores zero removed columns.

## Reliable operation

### 19. What must still work after a failure? · `reliable-operation-introduction`

Two lamps go out together. Are both bulbs broken?

`introductions.js:43` “A dependency is something the worker needs to run. Trace each worker back to its supply.”

- Add `common-feed` after “Find what fails together”. Draw two machines in separate racks plugged into one cut supply, 2−2=0 running. Moving racks may leave a shared risk.

- Add `two-clocks` after “A recovery question has two clocks”. Mark copy −25 min, outage 0, working +58⅓. Bracket 0−(−25)=25 back and 58⅓ forward. The measurements face opposite ways.

### 20. Keep critical service running through failures · `ha-and-failure-domains`

One counter closes. Can the other serve everyone who arrives?

`operations.js:13` “A pool is a group of workers. Failover sends work to the group that still runs.”

- Add `pool-loss` after “Count the resources available after failure”. Draw two 60 requests/s streams against a 90 line. Lose one. 120−90=30 spare becomes 60−90=−30.

- Add `common-queue` after “Look for common-mode failure”. Suspend both streams at one closed queue. Two healthy groups, 0 useful requests/s. Count completed work.

**Lab `surviving-load`** “Lose one pool. How many pools would you need before the fault to carry 90?” Pools 1–4 (2), lose one yes/no (yes), demand 30–180 requests/s by 10 (90). Draw before and after with margin 60×survivors−demand. Default −30, three +30, three at 120 exactly 0. Assume instant routing and independent healthy paths.

### 21. Screen recovery time and recoverable data · `recovery-objectives`

The archive comes back in an hour. How much of the morning’s work came back with it?

`operations.js:30` “Follow every chain of steps that has to finish. The longest sets the earliest possible finish.”

- Add `recovery-ruler` after “Anchor two objectives to the disruption”. Mark last usable copy −25, outage 0, verified +58⅓ min. Draw limits −30 and +90. Margins 5 and 31⅔ min measure different promises.

- Add `restore-slope` after “Estimate the critical recovery path”. Plot minutes against sustained Gbit/s, 45+16/rate. Mark (0.2,125), (1.2,58⅓), crossing 16/45≈0.356. No point at zero.

**Reuse `recovery`** “Slow the link to 0.2. Shorten the backup interval. Which deadline still fails?” Routine/lost pool/site loss (site), pools 1–4 (2), interval 5–60 min by 5 (20), link 0–2 Gbit/s by 0.1 (1.2). Reuse surviving-load at 90 for first two modes, margins +30/−30. For site draw copy at standby, restore 45+120×8/rate/60 min, age bound interval+5. Default 58⅓/25, at 0.2 and 10 get 125/15, zero link gives unavailable time. Pass at ≤90 and ≤30 respectively. No retries, live writes or proof of correctness.

### 22. Size from measured workload and failure evidence · `observe-and-size`

A chart shows no errors while unfinished jobs pile up.

`operations.js:49` “Tail latency describes the long waits near the slow end of a sorted list of times.”

- Add `queue-slope` after “Tie signals to customer work and resources”. Align demand 160 and successes 120 jobs/s above backlog at 0, 10, 30 s of 0, 400, 1200 jobs. Slope 160−120=40/s despite no errors.

- Add `missing-minute` after “Choose a boundary and denominator”. Plot 120, unknown, 0 completions/s in three successive seconds. Break the line at the gap. Only 2/3 seconds are observed.

## Location and economics

### 23. What changes when a job runs somewhere else? · `location-and-economics-introduction`

A distant workshop is faster. Will delivery wipe out the saving?

`introductions.js:52` “Count the time to send the files as well as the time to run the job.”

- Add `local-race` after “The job and its data travel differently”. Align local 35 min with transfer 30 then remote work 10. 40−35=5 min behind. The quicker worker finishes later.

- Add `peak-area` after “Pay for the service you actually propose”. Draw demand of four slots for 720 h with eight extra for 60 h. Shade unused owned capacity 8×660=5280 slot-hours. A monthly bill covers quiet hours too.

### 24. Compare utilisation, transfer and total cost · `cost-and-utilisation`

A low hourly price looks attractive. How much will moving the data cost?

`operations.js:69` “Amortisation spreads a purchase cost over the months you expect to use it.”

- Add `slot-area` after “Track the cost of unused capacity and movement”. Mark 4×720+8×60=3360 used slot-hours under a 12×720=8640 envelope. Utilisation 38.9% if busy throughout the allocations.

- Add `cost-crossing` after “Change one assumption at a time”. At 60 h draw costs against GB. Owned 2500 flat, cloud 1584+0.08G, hybrid 1996+0.08G. Mark hybrid tie (2500−1996)/0.08=6300 GB. Transfer can change the ranking.

**Reuse `cost`** “Hold 60 hours. Move from 2,000 to 11,500 GB. Which line crosses owned last?” Burst h 0–720 by 10 (60), GB G 0–20000 by 100 (2000). Link stacked charges to curves. Owned 2500 cr, cloud 240+0.4(2880+8h)+0.08G, hybrid 1900+1.6h+0.08G. Default 2500/1744/2156. At 11500 get 2500/2504/2916. Check tie above in live issues. Fictional matched monthly service, no price tiers or location screening.

### 25. Place scientific compute and local inference · `specialised-compute`

The remote machine finishes the calculation in ten minutes. Can it beat 35 minutes here?

`operations.js:90` “A model’s weights are the numbers it has learnt. Leave room on the device for those numbers and its working data.”

- Add `synchronised-work` after “Place tightly coupled work as a connected allocation”. Draw four solver lanes with three meeting points at seconds 2, 4, 6. Delay the last arrival at the second to 5. All finish at 7 if the last phase takes 2. One late message delays everyone.

- Add `staging-deadline` after “Compare procurement and scheduling risk”. Draw 90 GB crossing at 0.4 Gbit/s for 90×8/0.4=1800 s then 10 min execution. Compare the 35 min local line. Only 25 min are available for transfer.

**Lab `remote-race`** “Increase the link rate until remote wins. How much time is left for waiting?” Rate r 0.1–1 by 0.1 Gbit/s (0.4), queue q 0–20 min (0). Slide finish at 12/r+10+q against 35. Default 40, 0.5 gives 34, plus 1 min ties. Derived data only, no validation or output transfer.

### 26. Design for location constraints and disconnected sites · `restricted-and-hybrid`

A field station loses its link for three hours. Where do new readings go?

`operations.js:107` “A local queue holds work until the link returns. Give it a size limit and decide what happens when it fills.”

- Keep `restricted-and-hybrid` after “Trace every data class and derivative”. Map station, approved second site and public workers. Two permitted raw locations, zero raw paths to cloud. Draw a single checked tile export and a separate log path stopping for review.

- Add `offline-space` after “Plan for edge, hybrid and air-gapped operation”. Plot raw MB against minutes. At 4 MB/min mark 0, 90×4=360, 180×4=720. A 720 MB store leaves no spare space.

**Lab `station-buffer`** “Extend the outage by half an hour. When does the store fill?” Minutes 0–300 by 10 (180), free MB 400–1200 by 40 (720). Plot 4t with a capacity line, unmet=max(0,4t−free). Default touches limit, 210 needs 120 more, 840 MB fits exactly. No compression or metadata, never imply permission to export raw data.

## Architecture study

### 27. How do you compare deployment alternatives? · `architecture-study-introduction`

The cheapest quote sends private records away. Can it go on the shortlist?

`introductions.js:61` “First cross out any design that breaks a rule the team must meet.”

- Add `eligible-price` after “Screen each design against the same constraints”. Plot quotes 1744, 2156 and 2500 cr. Cross the public-only point for four misplaced raw slots. Two of three remain.

- Add `revisit-cost` after “Give a recommendation a condition”. Bracket 2500−2156=344 cr between eligible alternatives. At 0.08 cr/GB this buys 4300 more GB before a tie. Set a review point.

### 28. Compare deployment architectures for Alder Basin · `architecture-decision`

A storm arrives as the outside link fails. Which readings can the observatory still process?

`operations.js:127` “A slot is enough capacity for one share of this job. Four shares must keep running locally.”

- Add `storm-slots` after “Screen the requirements before ranking costs”. Show four raw and eight tile marks inside a 12-slot peak. Keep raw marks inside the site boundary throughout. 4/12 must run locally even offline.

- Add `severed-link` after “Compare candidates on the same job and boundary”. Place four raw plus four tiles locally and four tiles remotely. Cut the link and ghost four queued assignments. 12−8=4 wait.

- Add `decision-evidence` after “Keep the recovery and cost ledgers auditable”. Align signed margins for recovery time 90−58⅓=31⅔ min, age 30−25=5 min and cost 2500−2156=344 cr on separate labelled scales. All are estimates pending a drill.

**Lab `storm-choice`** “Cut the link, then require all tiles immediately. Which design still qualifies?” Owned/hybrid/cloud (hybrid), link up/down (down), may wait yes/no (yes). Show local slots 12/8/0, remote 0/4/12. Require ≥4 local for raw, then ≥12 reachable if waiting forbidden. Hybrid offline passes with four waiting, fails without deferral. Owned offline passes with none waiting. Cloud always fails location. Hold recovery assumptions fixed, no queue duration estimate.
