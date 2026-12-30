export const diagrams = {
  'observe-a-service': {
    title: 'A reply and a display are different finish lines',
    caption: 'Follow the outgoing calls down and the replies back. The shorter bracket ends at the reply. The longer one includes display. Of 2,000 successes, 120 displayed stale data, or 6%.',
  },
  'one-slow-reading': {
    title: 'Three records of the same wait',
    caption: 'One 350 millisecond span ends when the warning appears and the counter rises by one. These are three views of one request.',
  },
  'idle-queue': {
    title: 'Waiting for a free connection',
    caption: 'All eight database connections are busy and four callers wait. Only two of eight web workers are busy, or 25%. The quiet tier hides the queue.',
  },
  'signed-gauge': {
    title: 'Taking and returning connections',
    caption: 'The solid counter counts every connection ever taken. The dashed UpDownCounter adds one when a connection is taken and subtracts one when it is released. Three takes and one release leave two busy.',
  },
  'reset-trace': {
    title: 'A reset between two samples',
    caption: 'From 400 to 520 in 60 seconds gives two requests per second. A known reset just after that sample means 30 new requests in the next minute, or half a request per second.',
  },
  'label-lattice': {
    title: 'One grid for each instance',
    caption: 'Four route columns and three outcome rows give twelve positions per instance. Five grids give 60 possible series. The ghost stack shows where 200 station values would multiply the count to 12,000.',
  },
  'buffered-log': {
    title: 'One event, two times',
    caption: 'The event occurs 200 milliseconds into the request. On the same clock the collector sees it at 260. The extra 60 milliseconds measure reporting delay.',
  },
  'parent-change': {
    title: 'Which field changes at the next hop?',
    caption: 'Read down from A to B to C. The caller puts its own span ID in the parent field. These schematic fields have 2, 32, 16 and 2 hexadecimal characters. Three separators bring the total to 55. Trace T stays fixed while the immediate caller changes from A to B.',
  },
  'join-record': {
    title: 'Two calls share a trace',
    caption: 'Trace T selects both database calls. The database timeout also names span B, so the second lookup is the one to inspect.',
  },
  'ranked-tail': {
    title: 'The mean hides six long waits',
    caption: 'After 94 waits of 90 milliseconds, the next six take 350. Rank 95 is already in that group, far above the mean of 105.6 milliseconds.',
  },
  'bucket-differences': {
    title: 'Subtract neighbouring totals',
    caption: 'The running totals are 94, 94, 100 and 100. Their increases are 94, 0, 6 and 0. The last row includes every request regardless of duration.',
  },
  'hidden-threshold': {
    title: 'A deadline inside a bucket',
    caption: 'Move six readings from 350 to 200 milliseconds. The bucket still contains six, but the share on time changes from 94% to 100%. The stored count alone cannot distinguish these cases.',
  },
  'nested-lookup': {
    title: 'A handler inside a client call',
    caption: 'All three bars lie on the critical path. The request lasts 80 milliseconds. The metadata client spans 10 to 70 and its handler spans 20 to 60. The 40 milliseconds inside the handler are already part of the 60 spent by the client.',
  },
  'parallel-finish': {
    title: 'Wait for the later of two finishes',
    caption: 'The blue bars determine the finish. The teal bar shows work that finishes early. Both branches start at 10 milliseconds. The database ends at 50 and metadata at 70. With ten more to return the result, the total is 80 milliseconds.',
  },
  'shifted-join': {
    title: 'A longer database read moves the finish',
    caption: 'On the same scale, the database now finishes at 270 milliseconds. The response arrives at 280, missing the 250 millisecond deadline by 30.',
  },
  'collect-and-sample': {
    title: 'Three streams into storage',
    caption: 'The reading service sends a point, a log record and a span through three Collector pipelines. Each receives, processes and queues records for export to its store. Here each trace queue segment holds 4,000 spans. Three filled segments mean 12,000 waiting.',
  },
  'export-fill': {
    title: 'A full queue at ten seconds',
    caption: 'The dashed vertical line marks export restarting at 12 seconds. Arrivals have already exceeded the 20,000-span ceiling by 4,000. Sending 2,000 per second just matches new arrivals.',
  },
  'sampling-time': {
    title: 'When can a sampler see the failure?',
    caption: 'Both requests fail at 100 milliseconds. At the start, the head sampler keeps A and drops B. Only A reaches the tail sampler. After waiting 150 milliseconds, it can see the failed call in A and keep the trace. B is already gone.',
  },
  'trace-exemplar': {
    title: 'From one slow measurement to its log',
    caption: 'Each dot represents a request that took 350 milliseconds. The filled dot has an exemplar. Its trace ID opens trace T. A database call accounts for 300 milliseconds. Find the log with both trace T and span B.',
  },
  'selection-bias': {
    title: 'Failures dominate the selected sample',
    caption: 'The first segment shows failures in each group. Keeping all 100 failures and 99 successes raises the visible failure share from 1% to about 50.25%.',
  },
  'pooled-latency': {
    title: 'Count the requests on each instance',
    caption: 'Filled marks show replies within 250 milliseconds. There are 94 of 100 across both rows. Giving the smaller row equal weight would give 93.75%.',
  },
  'absent-rate': {
    title: 'What did the recorder see?',
    caption: 'Solid marks mean the recorder reported. The first row has no attempts. Empty rings in the second show missing samples. Only the third gives a measured share on time.',
  },
  'raw-retention': {
    title: 'Seven days at 100 records per second',
    caption: 'The solid line shows 500 bytes per record. Storage grows by 4.32 gigabytes a day. The dashed line shows 250 bytes per record and reaches half the volume. After day seven, old data expires as fast as new data arrives.',
  },
  'interrupted-shift': {
    title: 'Two outages of equal length',
    caption: 'Each service works for 99 of 100 hours. Only the upper outage interrupts the first eight hours inside the outline.',
  },
  'clock-endpoints': {
    title: 'Start the clock at failure',
    caption: 'After 99 hours operating, diagnosis takes a quarter of an hour. Restoration takes another three quarters. The whole hour counts as downtime.',
  },
  'cycle-fraction': {
    title: 'A longer repair changes the fraction',
    caption: 'Keep 99 operating hours. With one hour down the share is 99%. With three hours down it is 99 out of 102, about 97.06%.',
  },
  'qualifying-events': {
    title: 'Which reading counts?',
    caption: 'The first reply meets the deadline exactly. The second misses by one millisecond. The third is fast but stale. Only one of three qualifies.',
  },
  'budget-ledger': {
    title: 'Each mark is one bad outcome',
    caption: 'At a 99.9% target, 50,000 attempts allow 50 failures. Each uses 0.002 percentage points. Filling 35 marks leaves room for 15.',
  },
  'rolling-edge': {
    title: 'Slide the window forward one day',
    caption: 'Day one takes three failures out of the count. Day 31 adds one. The total falls from 35 to 33 without a reset.',
  },
  'budget-pace': {
    title: 'Spend 14.4 hourly shares in an hour',
    caption: 'Each upper division is a day. The lower strip enlarges the first day into hours. At steady demand, 14.4 of 720 hourly shares uses 2% of the monthly budget.',
  },
  'uneven-demand': {
    title: 'Same burn, different cost',
    caption: 'Bar length shows failures. Both hours have one failure per 60 attempts. The busier hour uses ten times as much of the 25,920 allowed failures.',
  },
  'nested-burn': {
    title: 'The recent five minutes also count in the hour',
    caption: 'Twenty failures use twenty times the recent allowance of one. All 180 use fifteen times the hourly allowance of twelve. Both bars cross the dashed threshold.',
  },
  'page-window': {
    title: 'The short window clears the page first',
    caption: 'At steady traffic, a 2.4% error rate gives 24 times the allowed rate. The shaded band starts as hourly burn crosses 14.4 at minute 36. The fault ends at minute 45. At minute 47 the five-minute burn falls to 14.4, clearing the page while hourly burn is still 18.',
  },
  'waiting-room': {
    title: 'Four places to wait',
    caption: 'Eight desks serve one person each. Four chairs take the rest. In the second round those four go first. Four new arrivals have nowhere to wait.',
  },
  'retry-wave': {
    title: 'A second attempt without a new customer',
    caption: 'With no chairs, four refused callers return once alongside twelve new arrivals. Follow the squares. New arrivals go first here, so all four retries are refused again. Attempts rise to sixteen. Eight still finish each round.',
  },
  'retry-timing': {
    title: 'Four callers try again',
    caption: 'Crosses mark the initial failures. Each caller makes two more attempts, shown by dots. Identical waits bring all four back together. Growing waits with a random spread separate the calls in this example.',
  },
  'stable-work': {
    title: 'A steady stream through one boundary',
    caption: 'Ten completions per second times 0.4 seconds gives four requests inside on average. At sixteen arrivals per second with no refusals, unfinished work would grow.',
  },
  'useful-throughput': {
    title: 'When extra work stops helping',
    caption: 'At 80 and 150 requests per second all finish correctly on time. At 180, only 160 do. The short vertical gap shows the remaining 20. This assumes they can be refused cheaply. Otherwise useful output can fall below 160.',
  },
  'shared-limit': {
    title: 'Two copies share one database',
    caption: 'Two live copies can handle 160 requests per second together. The database limits that to 140. The demand mark at 150 now lies ten beyond useful capacity.',
  },
  'degraded-screen': {
    title: 'A reading with and without the map',
    caption: 'Both phones show the correct reading at the same time. The second reports the missing map. This contract allows that omission if clearly marked.',
  },
  'recovery-and-backups': {
    title: 'Two clocks start at the interruption',
    caption: 'Read backwards eight minutes to the copy and forwards twelve to verified service. Dashed outlines show the five and fifteen minute limits. Only the time to return passes.',
  },
  'replica-deletion': {
    title: 'One primary, two kinds of loss',
    caption: 'If the primary fails, a healthy replica can serve the reading. In the second case a deletion reaches both live copies. The separate noon backup still holds the reading.',
  },
  'replay-point': {
    title: 'Replay five more writes after noon',
    caption: 'Starting from noon, apply the separate log through 12:05. The gap at 12:08 shrinks to three minutes. The 12:06 and 12:07 writes are still missing.',
  },
  'restore-check': {
    title: 'Test the isolated copy before reopening',
    caption: 'The latest verified write at 12:05 leaves three minutes at risk. The missing records are known and the five-minute limit is met. Traffic resumes at 12:20, twelve minutes after the interruption.',
  },
  'matched-slices': {
    title: 'Count late readings in comparable groups',
    caption: 'Crosses mark late attempts. Twenty of 100 versus none of 100 is a gap of twenty percentage points. Timing alone cannot identify the cause.',
  },
  'handler-gap': {
    title: 'The inner handler stays at 40 milliseconds',
    caption: 'The outer call grows from 60 to 260 milliseconds. The wait outside the handler grows from 20 to 220. Its position is illustrative.',
  },
  'same-latency': {
    title: 'Two ways to spend 280 milliseconds',
    caption: 'Preparation takes 210 milliseconds in the first row and ten in the second. The metadata call takes 60 and 260 respectively. Returning the reading adds ten to each.',
  },
    'incident-clock': {
    title: 'Protect users while diagnosis continues',
    caption: 'In this example, 20 in 100 readings arrive late after the update. The team detects the delay at minute three and starts rolling back at seven. By minute twelve it has confirmed recovery. It confirms the cause at minute twenty.',
  },
  'warm-reader': {
    title: 'Alive while warming up',
    caption: 'Startup succeeds at five seconds. The reader stays alive and becomes ready for traffic at twenty. The fifteen second gap needs no restart.',
  },
  'blind-session': {
    title: 'One journey goes missing',
    caption: 'Ten visits reach the edge. Nine browser reports come back. The missing report leaves one outcome unknown.',
  },
  'controlled-fault': {
    title: 'Fail one optional lookup in five',
    caption: 'Rings mark twenty missing maps with visible notices. All 100 required readings still arrive on time. The first phone view shows the fallback.',
  },
  'browser-shift': {
    title: 'Separate the browser and edge populations',
    caption: 'The dashed line marks the release of v42 at 08:00. The median browser delay rises by 160 milliseconds between the two checks. The edge p95 is 90 at both checks. The dots give no timing information between those checks. These are different measures and cannot be subtracted to locate the delay.',
  },
  'post-collection': {
    title: 'Four samples at 50 requests per second',
    caption: 'Read each row on its own scale. After clean-up the heap grows by 110, 120 and 120 megabytes. Longer pauses and slower requests warrant a closer look.',
  },
  'timeout-track': {
    title: 'Where 240 milliseconds went',
    caption: 'From 09:10:01.200 the request spends ten milliseconds queued, twenty in the handler, 200 waiting and ten returning. The timeout uses about 83.3% of elapsed time.',
  },
  'throttled-periods': {
    title: 'A busy container on a quiet machine',
    caption: 'The solid segment is time running. The three example periods show what happens when the thread uses the whole allowance or finishes early. Across the full sample, 45% of periods are throttled. The rest use about 11 milliseconds each. That gives roughly 150 millicores, 75% of the limit. The whole node averages 30% use.',
  },
  'task-peak': {
    title: 'Which task used the most memory?',
    caption: 'The largest recorded task peak is 500 mebibytes. The peaks add to 1,000 but may have occurred at different times.',
  },
  'offline-gap': {
    title: 'Two reports arrive together',
    caption: 'Jobs finish locally at minutes five and ten. Both reports arrive at minute fifteen. The solid path takes ten minutes and the dashed path five.',
  },
  'buffer-volume': {
    title: 'Space needed while disconnected',
    caption: 'At 200 records a second and 300 bytes each, arrivals total 60,000 bytes a second. Ten minutes need 36 megabytes and twenty need 72.',
  },
  'fixed-offer': {
    title: 'Repeat the same 100 starts',
    caption: 'The first start is at zero and the last at 99 times 400 milliseconds. Tall ticks mark the twenty affected starts. Eighty others provide a comparison.',
  },
  'five-causes': {
    title: 'Five affected requests on one clock',
    caption: 'Each pair shows the database above the metadata call. The short inner bar is its handler. A cross marks a failed handler. Processor work and a pause extend preparation to 210 and 230 milliseconds. A transport delay and a scan stretch different calls to 260. With the failed overlay, the 40 millisecond database read sets the wait and the reply fails at 60.',
  },
  'fast-errors': {
    title: 'Rank 95 stays at 80 milliseconds',
    caption: 'Twenty failures at 60 milliseconds become twenty readings with a missing map overlay notice at the same speed. The other eighty requests still take 80 milliseconds. The vertical line marks rank 95. Good readings rise from 80 to 100.',
  },
};
