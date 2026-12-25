import { sources } from './sources.js';

export const applied = [
  {
    id: 'api-communication',
    title: 'Choose how software components communicate',
    summary: 'Compare local calls, network requests and acknowledged background work with an explicit retry policy.',
    outcome: 'Select a communication pattern and specify its acceptance, retry and compatibility rules.',
    minutes: 14,
    prerequisites: ['software-contracts', 'deployment-boundaries'],
    intuition: 'At the desk, some questions need an answer now: “Is this room free?” Others do not: “Please print last month’s list.” You would not stand at the desk for ten minutes waiting for the printer. Software has the same choice each time one part asks another for something.',
    markdown: true,
    figureAfter: 'Choose the interaction by the answer the caller needs',
    conceptFigures: { 'Budget time and preserve intent': 'spend-the-budget', 'Keep mixed versions compatible': 'old-and-new-messages' },
    concepts: [
      {
        title: 'Choose the interaction by the answer the caller needs',
        text: 'An application programming interface (API) describes how one piece of software can use another. There are three common ways to use one.\n\nA call inside the process is the quickest. Both sides live and stop together.\n\nA synchronous request goes to another process, and the caller waits for the reply. Now either side can fail, and so can the network between them.\n\nWith asynchronous work, the receiver accepts the job and does it later. Say precisely what “accepted” means. Is the job only in memory, stored safely, or already done? In HTTP, the protocol of the web, the status code 202 means “accepted, not finished”. The job can still fail. So give the caller a way to ask how it went.',
      },
      {
        title: 'Budget time and preserve intent',
        text: 'A deadline is the latest moment at which the caller still wants the answer. Treat the time until then as a budget. Each step spends part of it, and the next step gets only what is left.\n\nA retry also costs time and work. Before you repeat a request, ask two questions. Is there enough time left? And is it safe to do this twice?\n\nHTTP gives a partial answer to the second question. GET only reads. PUT sets a value, so doing it twice has the same intended effect as doing it once. POST has no such general promise. A booking is normally sent with POST, so the contract has to add a key that makes repeats safe. Even a safe repeat still uses capacity on the server.',
      },
      {
        title: 'Keep mixed versions compatible',
        text: 'A new version never reaches every kiosk at the same moment. For a while, old and new programs talk to each other. A compatibility rule says which versions must understand each other.\n\nAdding an optional field is usually harmless, but only if two things are true. Old receivers must ignore a field they do not know. New receivers must know what a missing field means.\n\nChanging what a field means is not harmless, and neither is a new field that is required. In that case keep the old interface running until everyone has moved.\n\nTest both directions: send old requests to the new receiver, and send new requests to an old one.',
      },
    ],
    examples: [{
      title: 'Allocate a booking deadline and decouple an export',
      text: 'For a 0.40 s budget, reserve 0.10 s for client and network overhead. If access checks take 0.08 s, 0.22 s remains for the booking write and response work. After a transient timeout, retry the same payload and idempotency key at most once if at least 0.10 s of the overall deadline remains. With less time, surface the unknown outcome and let the caller check the original key. A monthly export can return an accepted job identifier and use a separate status call after 5 s. Give the job a defined expiry and a visible failed state.',
    }],
    questions: [
      { prompt: 'A new client expects a branchZone field which older servers omit. What should ship first?', answer: 'First verify that old clients tolerate the extra field. Deploy the servers that send branchZone and check that all servers the new client can reach send it. Then deploy the new client. For a rollout with mixed servers, give the new client a safe behaviour when the field is absent.' },
      { prompt: 'The export endpoint responds with HTTP 202 in 0.04 s. Can the dashboard report that 99% of exports completed within 0.04 s?', answer: 'No. The observation measures acceptance latency. Completion needs its own terminal status, timestamp and denominator that includes accepted jobs which fail or never finish.' },
    ],
    sources: [sources.http, sources.parallel],
  },
  {
    id: 'events-and-delivery',
    title: 'Publish committed facts and handle repeats',
    summary: 'Save a booking and its message together, then handle messages that arrive late or repeat.',
    outcome: 'Explain how an outbox, durable duplicate handling and version checks protect a consumer projection.',
    minutes: 16,
    markdown: true,
    prerequisites: ['api-communication', 'state-and-invariants'],
    lab: 'event-sequence',
    labPrompt: 'Step through the ordered delivery. Then choose “Latest first” and “Repeat first” and watch which messages change the view. Finally let Reporting apply everything. Which order now ends with the wrong report?',
    labModelNote: 'Each message here carries the full state of one booking. The version check could not repair missing messages that carry only a change.',
    intuition: 'A reader cancels a booking. A minute later, a delayed copy of the old message “room booked” reaches the reporting program. It does what the message says and marks the room as booked again. Nobody did anything wrong, and yet the report is wrong. How can a program tell old news from new?',
    figureAfter: 'Handle duplicates and ordering at the destination',
    conceptFigures: { 'Separate the request from the fact': 'ask-then-tell', 'Keep publication tied to the write': 'relay-crash', 'Handle duplicates and ordering at the destination': 'whole-state-or-change' },
    concepts: [
      {
        title: 'Separate the request from the fact',
        text: 'A command asks for something to be done: CancelBooking. It can be refused. An event states something that has already happened: BookingCancelled. It cannot be refused, only noticed.\n\nThe program that states the fact is the producer. A program that reacts to it is a consumer. Reporting changes its counts, and Reminders drops a message that is no longer needed.\n\nBetween them often stands a message broker, which is software that takes in messages and passes them on. The producer can then finish its work without waiting for the consumers.\n\nWrite down which facts are stored safely, whether messages about one booking keep their order, and how far behind a consumer may be.',
      },
      {
        title: 'Keep publication tied to the write',
        text: 'Saving a booking and sending a message are two separate actions, and a crash can happen between them. Save first, and the message may never be sent. Send first, and you may announce a booking that was never saved.\n\nA transactional outbox closes this gap. In the same transaction as the booking, Bookings also saves a note: “E1 still has to be sent.” Either both are stored or neither is. A small program, the relay, reads these notes and sends the messages.\n\nOne gap stays open. The relay can crash after it has sent E1 but before it has marked it as sent. When it starts again, it sends E1 a second time. This is called at-least-once delivery: under the stated conditions a message is not lost, but it can arrive more than once.',
      },
      {
        title: 'Handle duplicates and ordering at the destination',
        text: 'The consumer therefore has to be able to deal with repeats and with old news. Two numbers help.\n\nThe event ID names one message and stays the same each time it is sent. The consumer stores each ID it has processed, in the same transaction as its own change. If the ID comes again, it skips the message.\n\nThe version counts the changes to one booking. If each event carries a complete snapshot, which is the full state of the booking, the consumer keeps the highest version and ignores a lower one.\n\nBe careful with events that carry only a change, also called a delta. “One more booking” cannot be skipped because a later one has already arrived. Each change must be applied, or the state must be loaded again from a snapshot.\n\nSending a message to a reader’s phone is a separate matter. The consumer cannot take it back or check it in its own database. Use a provider that recognises repeats, or mark the case as uncertain so that a person can check it.',
      },
    ],
    examples: [{
      title: 'Recover a published booking after a relay crash',
      text: `Bookings commits reservation R401 at version 1 and records event E1 in the outbox in the same transaction. The relay publishes E1. In this trace reporting consumes it before the relay records broker acceptance. “Pending” means the outbox has no sent marker yet.

| Step | Booking store | Relay outbox | Reporting store |
| --- | --- | --- | --- |
| Just before crash | R401 booked, v1 | E1 pending | R401 booked, v1. E1 processed |
| Just after crash | R401 booked, v1 | E1 pending | R401 booked, v1. E1 processed |
| Relay restarts | R401 booked, v1 | Retry E1, then mark sent when broker confirms | E1 already processed. Keep projection |

The crash leaves those durable records intact. The relay retries the message with ID E1, and reporting skips a second application because it has the E1 marker. If the first delivery had never reached reporting, there would be no marker and reporting would apply the retry once. A later cancellation is a new fact with ID E2 and describes R401 at version 2.`,
    }, {
      title: 'Apply a cancellation before the booking snapshot',
      text: 'In a separate delivery order, reporting receives E2 before E1 for R401. Record Cancelled at booking version 2 and mark E2 processed. E1 arriving late describes booking version 1, so keep version 2 even though the consumer has never seen E1. When E2 is delivered again, its stored event ID marks a replay. Monitor age of the oldest unsent outbox record to catch slow publication that a healthy request path might conceal.',
    }],
    questions: [
      { prompt: 'R502 is cancelled at version 3. The broker accepted E7 but the outbox row is still pending. Reporting has R502 at version 2 with no E7 marker. What can the relay retry safely after restart?', answer: 'Republish E7 with the original event ID and payload, then mark the outbox row sent after broker confirmation. The cancellation itself is already committed.' },
      { prompt: 'R502 is cancelled at version 3. The broker accepted E7 but the outbox row is still pending. Reporting has R502 at version 2 with no E7 marker. What should the reporting consumer persist when it first applies E7?', answer: 'In one transaction, update R502 to cancelled at version 3 and record E7 as processed. Any duplicate delivery finds the marker.' },
      { prompt: 'An event stream adds one booking to a count at version 1 and adds one more at version 2. Can you apply version 2 first and discard version 1?', answer: 'Apply both increments. Their order does not affect the result because addition commutes. Discarding version 1 leaves a count of 1 instead of 2. Skipping a lower version works in the lab because each event carries a complete snapshot.' },
    ],
    sources: [sources.outbox, sources.transactions],
  },
  {
    id: 'communicating-views',
    title: 'Show the view that answers the question',
    summary: 'Communicate software context, code ownership, runtime interaction and deployment with explicit labels.',
    outcome: 'Choose a view for the reader and keep names and claims consistent across views.',
    minutes: 14,
    prerequisites: ['deployment-boundaries', 'events-and-delivery'],
    intuition: 'A release engineer wants to know whether reporting runs in the same process as bookings. On the wall is a diagram with three boxes and a drum. It looks tidy, and it does not answer the question. A map of the bus lines does not help you to find a water pipe either.',
    markdown: true,
    figureAfter: 'Give each diagram one question',
    conceptFigures: { 'Follow behaviour in a dynamic view': 'confirm-before-reminder', 'Keep the views aligned to evidence': 'one-name-two-views' },
    concepts: [
      {
        title: 'Give each diagram one question',
        text: 'An architecture view is a drawing or description that answers one kind of question about a system. A viewpoint is the recipe for it: what may appear, and what the shapes and arrows mean.\n\nThree views answer most questions. A context view shows who uses the system and which outside systems it talks to. A module view shows how the source code is divided and which part must know which. A deployment view shows what runs where.\n\nThe same name can look different in each. In a module view, Bookings is a piece of code. In a deployment view, it is part of a running application.\n\nYou may also meet the C4 model, which offers a fixed set of levels from context down to code. What it calls a container is any application or data store that runs. It does not have to be a container in the sense of a tool such as Docker.',
      },
      {
        title: 'Follow behaviour in a dynamic view',
        text: 'Some questions are about order. Does the reader get the confirmation before or after the booking is saved? A dynamic view answers this by following one scenario step by step.\n\nA common form is the sequence diagram. Each participant has a vertical line, time runs down the page, and an arrow is a message from one to another.\n\nDraw the unhappy path too. What happens if the reply is lost, or if Reminders is down?\n\nAlways say what an arrow means. In a module view it may mean “imports”, in a sequence diagram “sends”, and in a deployment view “connects to”. One arrow style for all three misleads the reader.',
      },
      {
        title: 'Keep the views aligned to evidence',
        text: 'Use the same name for the same part in every view. If the module view says Reminders and the deployment view says Notifier, a reader cannot know whether they are the same thing.\n\nA drawing also ages. Write on it what it covers, its date or version, and which connections are not confirmed.\n\nCompare it with evidence, such as the settings on the server and the logs of real requests. A deployment view with two processes does not prove that they fail separately. They may still share one machine.\n\nFinally, link each view to the requirement or decision that it explains.',
      },
    ],
    examples: [{
      title: 'Answer three Brookfield review questions',
      text: 'For “who talks to the library system?” show Reader, Librarian and the identity provider on the context view. For “what runs separately?” show Booking App and Reminder Worker on the deployment view and add their database connections. For “does a failure prevent confirmation?” show the order of reserve request, durable booking and outbox commit, response, and later reminder delivery on the dynamic view. Mark the independent delivery step as deferred.',
    }],
    questions: [
      { prompt: 'The module view shows an arrow from Bookings to a store port. Can you use it to count network calls for confirmation?', answer: 'No. It shows a source dependency on an interface. Use the dynamic view for actual calls on a stated scenario and the deployment view to identify which of those cross processes.' },
      { prompt: 'The deployment diagram shows the reminder service on a different node and the sequence shows a required synchronous call before confirming. What availability claim can a reviewer make?', answer: 'The reminder process can fail separately, but confirmation still depends on its answer on this path. Show the timeout outcome and check the promised degraded behaviour.' },
    ],
    sources: [sources.views],
  },
  {
    id: 'capacity-and-bottlenecks',
    title: 'Find the capacity bottleneck',
    summary: 'Estimate where a request path saturates and how quickly a burst creates queued work.',
    outcome: 'Compute the capacity of a simplified serial path and explain what a backlog estimate omits.',
    minutes: 14,
    markdown: true,
    prerequisites: ['deployment-boundaries', 'events-and-delivery'],
    lab: 'capacity',
    labPrompt: 'At 70 requests/s, add a second replica and then a third. Watch which stage sets the limit. Then raise the arrivals above 90 requests/s. Why does another replica no longer help?',
    labModelNote: 'The lab uses average rates and an endless queue. It cannot say how long a single request waits.',
    intuition: 'In the first week of term, everyone wants a study room. Requests pile up. The team starts a second copy of the application, and it helps. They start a third and a fourth, and nothing improves any more. More tills do not help if everyone then has to leave through one narrow door.',
    figureAfter: 'Build a limiting-rate model',
    conceptFigures: { 'Count waiting work during a burst': 'burst-of-a-minute', 'Choose the intervention with a measurement': 'replicas-need-connections' },
    concepts: [
      {
        title: 'Build a limiting-rate model',
        text: 'Throughput is how much work is finished per second. Capacity is the most that a part can keep up under stated conditions. The bottleneck is the part that sets the limit for the whole path.\n\nTake a simple model. Every request needs one piece of application work and one write to the store. The application runs as several identical copies, called replicas, which share the work evenly. The store has a fixed capacity. Then the slower of the two stages decides.\n\n$$C = \\min(n c_a, c_d)$$\n\nHere $C$ is the capacity of the path in requests/s, $n$ is the number of application replicas, $c_a$ is what one replica can finish in requests/s, and $c_d$ is what the store can finish in requests/s. The function $\\min$ takes the smaller of two numbers.',
      },
      {
        title: 'Count waiting work during a burst',
        text: 'If requests arrive faster than they are finished, the difference has to wait. The number of waiting requests is the backlog. Every second adds the same amount, so the backlog grows in a straight line.\n\n$$B(T) = \\max(0, \\lambda - C)T$$\n\nHere $B(T)$ is the backlog in requests, $\\lambda$ (lambda) is the rate at which requests arrive in requests/s, and $T$ is the time in seconds since the burst began. The function $\\max$ takes the larger of two numbers, so the backlog does not become negative. The queue starts empty, and both rates stay constant.\n\nReal arrivals are uneven. Even when this model says zero, some requests will wait for a moment. It also leaves out requests that are being worked on and requests that are repeated.\n\n[Load testing and capacity](#course/software-performance-engineering/load-and-capacity) calls $\\lambda$ the offered rate and calls measured completions per second $X$, system throughput. In this ideal path, $C$ limits $X$ and $\\lambda$ can exceed both. Its mean in-system count $L$ covers waiting and active requests when the boundary spans the whole path. $B(T)$ counts waiting requests at one instant, including during a burst when the model has no steady mean. The performance lesson\'s tested capacity also requires a latency and error target to hold.',
      },
      {
        title: 'Choose the intervention with a measurement',
        text: 'There are two ways to add capacity. Horizontal scaling adds more copies. Vertical scaling makes each copy stronger. Before you do either, measure which part is saturated, that is, close to its limit.\n\nEvery copy also needs something from the others. A connection pool is a set of open database connections that a process keeps and reuses. If each replica holds 12 connections, a fourth replica may ask for more than the database allows.\n\nAfter a change, repeat the same load. Look at the time the database needs, at how long requests wait for a connection, and at the tail latency, which is the time of the slowest requests.\n\nSometimes adding capacity is not possible in time. Load shedding means refusing some requests on purpose, early and with a clear message. With a queue of limited length, the requests that are accepted still finish in time.',
      },
    ],
    examples: [{
      title: 'A sixty-second burst',
      text: 'One replica handles 40 requests/s and the store handles 90 requests/s. With 70 requests/s arriving, path capacity is min(40, 90) = 40 requests/s. Backlog after 60 s is (70 − 40) requests/s × 60 s = 1,800 requests. Two replicas yield 80 requests/s and no net growth in the simplified model. A third raises capacity to 90 requests/s, where the store starts limiting throughput.',
    }],
    questions: [
      { prompt: 'At 100 requests/s with three 40 requests/s replicas and a shared 90 requests/s dependency, how much backlog accumulates in 60 s from empty?', answer: 'Capacity is 90 requests/s. The 10 requests/s excess grows the backlog to 600 requests.' },
      { prompt: 'At 100 requests/s with four 40 requests/s replicas and a shared 90 requests/s dependency, how much backlog accumulates in 60 s from empty?', answer: 'The shared dependency still caps throughput at 90 requests/s, so the backlog still grows to 600 requests.' },
      { prompt: 'At 70 requests/s and two replicas, can the team claim that 99% of requests complete within 0.40 s?', answer: 'The model indicates 10 requests/s of nominal headroom. It makes no estimate of the latency distribution. Run controlled burst and steady-load tests, measure from eligible request to successful response, and include timeouts in the result.' },
    ],
    sources: [sources.overload, sources.monitoring],
  },
  {
    id: 'reliability-and-resilience',
    title: 'Keep the useful operation working during faults',
    summary: 'Keep bookings working when reminders fail, and limit extra work during recovery.',
    outcome: 'Draw the critical path, bound retries and write a recovery test based on user outcomes.',
    minutes: 14,
    prerequisites: ['api-communication', 'capacity-and-bottlenecks'],
    lab: 'runtime-dependency',
    labOptions: { initialMode: 'separate' },
    labPrompt: 'With separate processes and a blocking handoff, let the reminder process fail. Then switch to the deferred handoff and compare the booking outcome and the reminder outcome.',
    labModelNote: 'The lab shows which steps must succeed before the reader is confirmed. How long the recovery takes is outside it.',
    intuition: 'The reminder service is down for 30 seconds. That should not matter much for bookings. But the kiosks notice that something is slow and send each request again, and then again. Now Bookings has three times the work, and nobody gets a room. A small fault became a large one, because everyone tried to help.',
    markdown: true,
    figureAfter: 'Name the operation and the failure',
    conceptFigures: { 'Keep retries inside a budget': ['retries-multiply', 'spread-the-retries'], 'Degrade deliberately and test recovery': 'outage-then-drain' },
    concepts: [
      {
        title: 'Name the operation and the failure',
        text: 'Reliability means that a system does its job correctly over a stated time and under stated conditions. Availability is the share of time, or of requests, for which it works. Resilience is the ability to stay useful during a disturbance, or to return to normal soon.\n\nAll three need an answer to “does what?” A health check that only asks whether the program is running can say “up” while no reader can book a room.\n\nSo name the operation, and find its critical path: the steps that must succeed before the reader gets the confirmation. A request that was received is not yet a booking that was stored.',
      },
      {
        title: 'Keep retries inside a budget',
        text: 'Retries multiply. If a kiosk tries three times, and for each of these Bookings tries three times, and for each of those Reminders tries three times, then one press of a button can cause 3 × 3 × 3 = 27 calls at the last stage.\n\nA retry budget sets a limit, for example two attempts per booking or a small share of all calls. Let one layer do the retries, and let the others pass the failure on. Repeat only failures that may go away, and keep the idempotency key.\n\nTiming matters as well. Backoff means waiting longer before each new attempt. Jitter adds a random part to the wait, so that all the kiosks do not come back in the same instant.\n\nA circuit breaker goes one step further. After many failures it stops calling the broken part for a while. Then it lets a few test calls through, and returns to normal only if they succeed.',
      },
      {
        title: 'Degrade deliberately and test recovery',
        text: 'Graceful degradation means giving up something less important on purpose, so that the core still works. Brookfield can send reminders later. It cannot confirm a booking that it was unable to store.\n\nA bulkhead divides a resource, like the walls that divide the hull of a ship. If bookings and reminders each have their own connections, a flood of reminders cannot use up those of the bookings.\n\nThen plan the recovery. Work that waited must be caught up, while new work keeps arriving. Two targets describe what is acceptable. The recovery time objective says how long it may take until the operation works again. The recovery point objective says how much recent data may be lost, measured as time before the failure.\n\nPractise the recovery and compare the result with both targets.',
      },
    ],
    examples: [{
      title: 'Use failure isolation and a bounded queue',
      text: 'A delivery outage lasts 30 s at 20 bookings/s. With one intent per booking and no delivery, 600 intents collect. After recovery, a delivery rate of 50 intents/s against continuing arrivals of 20 intents/s drains 600 intents at 30 intents/s, taking 20 s under constant-rate assumptions. With first-in, first-out service, the oldest pending intent is 30 s old when delivery restarts. Its age decreases as the worker serves old arrivals faster than new ones arrive. A 1,000-intent queue would fill after 50 s without delivery at the same arrival rate. Decide how to preserve durable pending work when that limit is reached, then test age and recovery.',
    }],
    questions: [
      { prompt: 'Failover restores reads and writes after 70 s using a state measured 4 s before failure. Does this meet a 60 s recovery time objective?', answer: 'No. Service took 70 s to return, exceeding the objective by 10 s.' },
      { prompt: 'Failover restores reads and writes after 70 s using a state measured 4 s before failure. Does this meet a 5 s recovery point objective?', answer: 'Yes. The restored state is 4 s older than the failure, within the allowed 5 s of data loss.' },
      { prompt: 'The team separated worker processes but a retry flood exhausts their shared connection pool. Which change addresses that shared dependency?', answer: 'Set separate pool quotas for booking and reminder work, reserve sufficient booking capacity, and bound retries and concurrent delivery. Test that the same failing delivery workload leaves the booking operation within its target.' },
    ],
    sources: [sources.overload, sources.objectives, sources.services, sources.recovery],
  },
  {
    id: 'observability',
    title: 'Instrument decisions and service outcomes',
    summary: 'Use counts, event records and request timelines to tell a slow booking from a slow reminder.',
    outcome: 'Define an eligible-operation indicator and correlate it to diagnostic signals across components.',
    minutes: 14,
    prerequisites: ['communicating-views', 'reliability-and-resilience'],
    intuition: 'Readers complain that booking is slow. The dashboard shows a green light and an average of a quarter of a second. Both are true, and neither helps. The average hides the few who waited in vain. What would you need to see to notice them, and to find out why?',
    markdown: true,
    lab: 'timely-rate',
    labPrompt: 'All connections were busy on this day. Read the average and the rate, then count the bookings that got no reply. Compare with the day on which the reminders were down. Which panel shows the trouble each time?',
    labModelNote: 'All numbers are invented. A real pool or queue changes from second to second, and one snapshot can miss it.',
    figureAfter: 'Measure the promise at the user boundary',
    conceptFigures: { 'Correlate metrics, logs and traces': 'follow-one-booking', 'Watch both symptoms and causes': 'average-hides-the-tail' },
    concepts: [
      {
        title: 'Measure the promise at the user boundary',
        text: 'A service level indicator (SLI) is a number that describes how well the service does, seen from the user’s side. A service level objective (SLO) is the target for that number over a stated period, such as 99% within ten minutes.\n\nFor “confirmed in time”, take all valid booking requests that did not run into a taken slot. Count those that received a stored confirmation within 0.40 s, and divide by all of them. Requests that got no answer belong to the total, or the worst cases disappear from the number.\n\nThe error budget is what the target leaves over. If 1% of 1,000 requests may miss the limit, the budget is 10. Fifteen misses overspend it by five.',
      },
      {
        title: 'Correlate metrics, logs and traces',
        text: 'Three kinds of record answer three questions.\n\nA metric is a number collected over time, such as the count of slow bookings. It tells you that something is wrong. A trace follows one request through all the parts it touches. It consists of spans, and each span is one step with a start and an end. It tells you where the time went. A structured log is a list of single events with named fields. It tells you what exactly happened.\n\nGive each request an ID and write it into all of them. Then you can go from the metric to a trace and from there to the log line.\n\nDo not use such an ID as a label of a metric, because each new value creates another series to store. Use few, fixed labels there, such as the operation and the outcome. Leave out names and other details of the reader that you do not need, and limit who can see the records and how long they are kept.',
      },
      {
        title: 'Watch both symptoms and causes',
        text: 'You can watch a service from outside or from inside. Black-box monitoring sends a test request, as a reader would, and sees the symptom: no booking within the limit. From inside you see possible causes, such as a pool with no free connection or a reminder that has waited for seven minutes.\n\nWake someone up only when a promise to users is at risk, and tell them what to do first.\n\nDo not trust an average on its own. It can look good while a tenth of the readers wait far too long. Publish the period, the number of requests and something about the slowest ones.\n\nTraces are often recorded only for a sample of requests. If you find no trace of a problem, it may simply not be in the sample.',
      },
    ],
    examples: [{
      title: 'Diagnose a synthetic ten-minute window',
      text: 'During 10 min there are 1,000 eligible operations and 985 timely durable replies. The indicator is 985/1,000 = 98.5%. A 99% objective allows 10 misses this window, and the observed 15 exceed that by 5. Compare traces for slow bookings, queue metrics and the oldest reminder age. If booking writes are timely but the reply path misses its deadline, the remedy differs from a delivery-only backlog.',
    }],
    questions: [
      { prompt: 'Of 500 eligible operations, 490 confirm on time, five confirm late and five time out. What is the timely confirmation rate?', answer: 'All 500 eligible operations count, including timeouts. The rate is 490/500 = 98%.' },
      { prompt: 'Of 500 eligible operations, 490 confirm on time. Does the service meet a 99% timely confirmation target?', answer: 'No. The target allows five operations to miss the deadline and ten missed it.' },
      { prompt: 'Which observations distinguish a reminder backlog from an insufficient number of booking database connections?', answer: 'Compare end-to-end confirmation success and latency against pool wait and utilisation for booking. Check oldest pending delivery age and delivery completions for reminders. Follow traces or correlated logs through the two paths and keep the user-level objective separate for each.' },
    ],
    sources: [sources.objectives, sources.monitoring, sources.signals],
  },
];
