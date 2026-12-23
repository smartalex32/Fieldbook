import { lesson, reference, rfc } from './lesson.js';

export const programmingAndTime = [
  lesson({
    id: 'socket-programming',
    title: 'Build a local socket exchange',
    summary: 'See why one read can contain part of a record or more than one, and keep the parser working across reads.',
    outcome: 'Explain how binding, connecting, framing and acknowledgement work in a loopback exchange.',
    relevance: 'Read the annotated exchange to prepare for capacity calculations. Running the loopback program is optional.',
    minutes: 15,
    prerequisites: ['tcp-state', 'http-and-tls'],
    lab: 'record-framing',
    labPrompt: 'Start with 15 bytes per read and step until the first record is complete. Then raise the size to 86 bytes and see how many records one read delivers.',
    intuition: 'Pour two glasses of water into a pipe and you get one stream at the other end. Nothing shows where the first glass stopped. TCP carries bytes in the same way, so a program must mark where each record ends.',
    conceptFigures: {
      'Bind and connect': 'socket-endpoints',
      'Frame the application message': 'record-framing',
      'Bound resources and understand acceptance': 'stream-backpressure',
    },
    concepts: [
      ['Bind and connect', 'A **socket** is an operating-system communication endpoint exposed to a program. A server binds an address and a port, listens and accepts connections. Each accepted Transmission Control Protocol (TCP) connection has its own stream. The example binds only to the IPv4 loopback address 127.0.0.1 and lets the operating system allocate an available port. Both programs run inside one Node.js process for easy reproduction.'],
      ['Frame the application message', 'An **application protocol** defines message format, interpretation and response. This one sends a single JavaScript Object Notation (JSON) line, with a newline signalling the end. The collector accumulates chunks until it sees that delimiter and checks the first record. The fixture accepts one request per connection and ignores trailing data. The sender splits the write intentionally. The network stack can still coalesce those writes in one receive event. Other framing choices include a validated length prefix or a self-delimiting representation.'],
      ['Bound resources and understand acceptance', 'The example bounds the request and applies a local idle timeout. A production design also needs a whole-operation deadline, input validation, identity, and clear receipt semantics. A stream’s **backpressure** signal tells a producer to slow down when downstream buffers are full. Node.js can report this when a write returns false. Limit ongoing buffering and resume on the drain event. The example writes one small synthetic record. Its receipt confirms that the fixture was received and recognised in memory.'],
    ],
    examples: [{
      title: 'Read the loopback exchange on paper',
      text: `This is one possible trace for the included Node.js program. TCP can combine the two writes into one receive chunk or split them differently.

| Step | Observation | Meaning |
| --- | --- | --- |
| Connect | Client connects to 127.0.0.1 on the port returned by the server address API | The operating system has found the local listener and established the byte stream |
| First chunk | Collector buffers 15 bytes, no newline yet | The application has no complete reading |
| Second chunk | The remaining 28 bytes arrive, ending in a newline | The collector can parse and recognise the 43-byte record |
| Receipt | Client reads **accepted** and a newline | The application explicitly confirms recognition |

The record is 43 ASCII bytes including its delimiter, or 43 × 8 = 344 application bits. Packet headers would add bits on a physical link. The local program prints the receipt and uses no physical hop.`,
    }],
    applications: 'Copy the [loopback exercise source](#course/computer-networking/sources) into `loopback.mjs`. Run `node loopback.mjs` with Node.js 20 or later. Expect one line, `accepted`, then a clean exit. The receiver uses `buffer.indexOf("\n")` to find a complete line. Change the split position in a local copy and rerun. Insert `console.log(chunk.length)` inside the server’s data handler to compare chunk sizes with the same parsed reading. Keep the example bound to loopback.',
    practice: [
      ['A receiver sees the first 15 bytes with no newline. What should it send back?', 'Nothing yet. Keep the bounded partial data and wait for the delimiter or an error or timeout.'],
      ['A client disconnects after it writes but before it sees accepted. What does the client know about application acceptance?', 'The result is uncertain. The local write and transport delivery are earlier stages than a confirmed application receipt.'],
    ],
    check: ['What keeps the collector from treating the first receive chunk as a complete reading?', ['The order in which sockets are created', 'The newline delimiter and accumulated buffer', 'The use of a temporary TCP port'], 1, 'The delimiter signals a record boundary independently of receive chunk size.'],
    sources: [
      reference('Node.js Net API · listen, createConnection and socket timeouts', 'https://nodejs.org/api/net.html'),
      reference('Node.js Stream API · writable.write and drain', 'https://nodejs.org/api/stream.html'),
      rfc(9293, '§2.2', 'Byte-stream service'),
    ],
  }),
  lesson({
    id: 'latency-and-capacity',
    title: 'Delay, throughput and goodput',
    summary: 'Add up the reasons a reading takes time to travel and measure how much useful data arrives per second.',
    outcome: 'Calculate serialisation delay, measured rates and the data in flight needed to fill a path.',
    minutes: 14,
    prerequisites: ['socket-programming'],
    relevance: 'Be ready to distinguish connection setup, complete request delivery and the application receipt. The preceding socket transcript supplies those events without running code. Convert bytes to bits by multiplying by 8, milliseconds to seconds by dividing by 1,000, and Mb/s to bits/s by multiplying by one million.',
    figureAfter: 'Account for each delay',
    lab: 'queue-and-service',
    labPrompt: 'Leave the offered rates at 6 Mb/s bulk plus 1 Mb/s alerts. Compare a link capacity of 8 Mb/s, which delivers 7 Mb/s, with 6 Mb/s, which delivers at most 6 Mb/s and leaves work waiting.',
    conceptFigures: {
      'Account for each delay': 'first-and-last-bit',
      'Measure useful bits over a window': 'throughput-and-goodput',
      'Estimate how much must be in flight': 'data-in-flight',
    },
    intuition: 'A lorry full of memory cards carries a huge amount of data but takes hours to arrive. A phone call arrives at once but carries very little. How soon data arrives and how much arrives each second are different questions.',
    concepts: [
      ['Account for each delay', '**Latency** is elapsed time between specified events. A **store-and-forward** device receives the whole unit before it sends any of it on. For one such hop the simple budget is $T_s+T_p+T_q+T_f$, with all terms in seconds. Serialisation $T_s=L/C$ puts $L$ bits on the link at capacity $C$ bits/s. Propagation $T_p=d/v$ moves the signal over $d$ metres at $v$ metres/s. Queueing $T_q$ waits for service and processing $T_f$ covers device work. A path budget sums these terms across hops under the same assumptions. Round-trip time (RTT) includes both directions between the stated observation events.'],
      ['Measure useful bits over a window', 'Network engineers often use **bandwidth** to mean nominal link capacity in bits/s. **Throughput** $D$ is the measured delivery rate at a named layer. **Goodput** $G$ counts only useful unique application data that actually arrives. For observation duration $T_o$ seconds, divide the corresponding received bit count by $T_o$. Count headers and repeated bytes consistently with the measurement boundary. Collection rate at the sender may be greater than either measured received rate.'],
      ['Estimate how much must be in flight', 'For one long-lived stream, the **bandwidth-delay product** gives a useful sizing estimate. Using a round-trip interval $T_{rtt}$ in seconds and bottleneck capacity $C$ in bits/s, $CT_{rtt}$ is the number of bits sent at full rate during that interval. An in-flight budget of $W$ bytes gives an approximate window rate ceiling of $8W/T_{rtt}$ bits/s before other constraints. This estimate assumes steady conditions, bulk transfer and continuous acknowledgement. Setup and completion effects matter for short messages.'],
    ],
    examples: [{ title: 'Separate serialisation, propagation and payload', text: 'A frame counted as 1200 B on the measured link carries 9600 bits. At 2 Mb/s, 9600 bits ÷ 2,000,000 bit/s = 4.8 ms to serialize. A 200 km path at 200,000,000 m/s contributes 1 ms of propagation. With 2 ms queueing and 0.2 ms processing the hop contributes 8.0 ms. On a separate 8 Mb/s link, 1000 such units arrive over 2 s. Each has 1200 B in total and 1000 B of unique payload. Throughput is $1000 \\times 1200 \\times 8 / 2 = 4{,}800{,}000$ bits/s, or 4.8 Mb/s. Goodput is $1000 \\times 1000 \\times 8 / 2 = 4{,}000{,}000$ bits/s, or 4.0 Mb/s.' }],
    practice: [
      ['The station uplink has 20 Mb/s of bottleneck capacity and a 50 ms round trip. What in-flight byte budget corresponds to that bandwidth-delay product?', '20 × 10⁶ bit/s × 0.050 s = 1,000,000 bits. Divide by 8 bit/B for 125,000 B, or 125 kB.'],
      ['A sender permits only one 1500 B record in flight before waiting for its acknowledgement. At 50 ms RTT, what is its window ceiling?', 'The 1500 B budget is 12,000 bits. Divide by 0.050 s for 240,000 bit/s, or 0.24 Mb/s, even if the link can carry more. A sliding window can permit more data in flight as earlier bytes are acknowledged.'],
      ['A capture clock says the packet reached the collector 9 ms before the sensor sent it. What should you check?', 'Check clock synchronisation, timestamp sources and event definitions. A negative one-way reading across two devices suggests a measurement problem.'],
    ],
    check: ['Which change directly lowers serialisation time for the same packet on the same link?', ['Increase capacity in bits/s', 'Reduce the propagation distance', 'Reduce the number of queued packets'], 0, 'Serialisation time is length in bits divided by link capacity. The other changes affect different delay terms.'],
    sources: [rfc(6349, '§§2–4', 'TCP throughput, RTT and bandwidth-delay product'), rfc(3393, '§§2–4', 'Delay measurements'), reference('MIT 6.829 · L1 packet switching', 'https://ocw.mit.edu/courses/6-829-computer-networks-fall-2002/pages/calendar/')],
  }),
  lesson({
    id: 'congestion-and-loss',
    title: 'Queues, delay variation and loss',
    summary: 'Recognise congestion and explain why adding a buffer can make an application slower.',
    outcome: 'Use an offered rate, service capacity and buffer size to predict accumulation and loss.',
    minutes: 13,
    prerequisites: ['latency-and-capacity'],
    lab: 'queue-and-service',
    labPrompt: 'Bulk and alerts offer 11 Mb/s to an 8 Mb/s link. Keep the 4 Mb buffer, reset the clock and step through the first two seconds. Watch when the queue reaches its limit and work starts to drop. Then try a larger buffer.',
    labOptions: { initialBulk: 10 },
    intuition: "If a link can send only eight megabits per second, a burst of eleven adds three megabits to its waiting queue each second until the queue fills. A larger queue gives more room for that burst but can leave each packet waiting longer.",
    conceptFigures: {
      'Balance arrival and service': 'buffer-size',
      'Measure variation and loss separately': 'delay-variation',
      'Relate feedback to queue health': 'rate-feedback',
    },
    concepts: [
      ['Balance arrival and service', 'When offered rate $A$ in bits/s exceeds service capacity $C$ in bits/s, a queue can accumulate work at net rate $A-C$ while space remains. For a queue initially holding $Q$ bits with capacity $B$ bits, constant overload fills it after $T_{fill}=(B-Q)/(A-C)$ seconds. Once full, persistent excess must be dropped or held back elsewhere. **Congestion** describes load straining available service and can also create delays before any drop occurs.'],
      ['Measure variation and loss separately', '**Jitter** is a colloquial name for variation in packet delay. State the metric, such as a difference between the one-way delays of two selected packets. Specify which clocks, direction and sample selection are used. Over a window, an elementary loss fraction is $n_l/n_s$, with $n_l$ missing packets and $n_s$ sent, for $n_s>0$. State how late arrivals are treated. Reordering, path errors and capture loss complicate this estimate.'],
      ['Relate feedback to queue health', 'Transmission Control Protocol (TCP) and QUIC change their in-flight limits based on network signals. Loss and explicit congestion indications can trigger rate reductions, depending on the implementation. Active Queue Management (AQM) starts marking or dropping under selected conditions before the buffer is persistently full to limit standing queues. Extra buffering can absorb a burst, but persistent overload can create **bufferbloat**, excessive queueing delay. An application that retries too aggressively adds offered load during the failure.'],
    ],
    examples: [{ title: 'Size a short burst', text: 'At 11 Mb/s offered and 8 Mb/s service, an empty 4 Mb queue grows by 3 Mb/s and fills after 4/3 s. After 2 s it has received 22 Mb of work, served 16 Mb, retained 4 Mb and dropped 2 Mb. A single FIFO (first in, first out) queue holding 4 Mb at 8 Mb/s represents roughly 0.5 s of queued service.' }],
    practice: [
      ['The one-way delays of two successive readings are 25 ms and 70 ms on synchronised clocks. What is the second-minus-first delay variation?', '70 ms − 25 ms = +45 ms. The positive sign says this second reading was slower. This is one pair, not a distribution summary.'],
      ['The collector receives 990 of 1000 numbered packets within the defined wait bound. What fraction is missing?', '10/1000 = 0.01, or 1%. Distinguish the metric window from a diagnosis of the loss cause.'],
    ],
    check: ['What changes if a persistently overloaded 8 Mb/s link gets a larger buffer while offered rate stays fixed?', ['Its sustained service rate increases', 'Its queue fills later and can hold more waiting work', 'Its offered load automatically falls to 8 Mb/s'], 1, 'Buffer space increases the time until overflow and the potential queueing delay. The fixed service rate is unchanged by the model.'],
    sources: [rfc(7567, '§§1–3', 'Queue management'), rfc(3393, '§§2–4', 'Delay variation'), rfc(7680, '§2', 'One-way loss'), rfc(5681, '§3', 'TCP congestion control'), rfc(9002, '§§6–7', 'QUIC recovery and congestion control')],
  }),
];
