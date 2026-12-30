export default {
  'host-and-site': {
    intuition: 'A weather map is late. Would a faster computer get the next square of the map out on time?',
    title: 'Where does a workload run?',
    summary: 'Follow a scientific job from a request to the physical resources that perform it.',
    preparation: 'Start with a simple system diagram and everyday notions of time, capacity and rates.',
    concepts: [
      ['The job needs several resources at once', 'At the fictional Alder Basin observatory, a tile is one square of the weather map. A worker is a program that makes one. A host is the computer that runs it. The numbers in this course are examples. Each job reads a file, holds some data in memory, makes calculations and writes a result. Its completion time depends on which resource makes it wait. Adding more processors helps only if processing is what limits the job.'],
      ['The site keeps the host running', 'A server is a computer that does work for others. Servers share power, cooling and network equipment. Several virtual machines (computers provided in software) can still stop together if their host loses power. Trace both the workload’s resources and the physical services beneath them.'],
    ],
  },
  'data-infrastructure': {
    intuition: 'Someone deletes yesterday’s reading. Can a second copy bring it back?',
    title: 'Trace a reading from a write to a restore',
    summary: 'Recognise what an application asks of storage and what it needs after a loss.',
    preparation: 'Bring the host and network paths from Hosts and facilities. The next lessons use simple calculations with bytes, operations and seconds.',
    concepts: [
      ['The application sees an interface', 'An interface is the set of requests a store accepts. An operating system can ask for numbered blocks, a shared program can open a file path, and a client can retrieve an object using a key, the name that identifies that object. The interface influences how applications share data and which guarantees they must verify.'],
      ['Copying data and recovering it answer different questions', 'A second live copy helps if one device stops. It can also receive an unwanted deletion. Keep a suitable recovery copy and exercise restoration so you know which version can be recovered and how long that takes.'],
    ],
  },
  'service-and-traffic': {
    intuition: 'The team rents a computer. Who fixes it when the website stops answering?',
    title: 'Who runs the service and where does traffic go?',
    summary: 'Separate cloud responsibilities from the path a client request takes.',
    preparation: 'Bring the idea of a physical host and shared dependencies. Review [routing and neighbours](#course/computer-networking/routing-and-neighbours) before tracing cloud paths if prefixes and route selection are new.',
    concepts: [
      ['A service includes a division of responsibility', 'An infrastructure service can supply a virtual machine while the team maintains its operating system and application. A managed platform takes on more of that work. The team still has decisions about data, identity and how much service interruption is tolerable.'],
      ['Reachability needs several choices to agree', 'A client looks up the address for a name. This is called resolving the name. Next check the route to that address and permission to send traffic. It also needs a healthy service at the far end. A private network label alone supplies little evidence about the complete path.'],
    ],
  },
  'deploy-and-scale': {
    intuition: 'An extra checkout opens after the queue has already formed.',
    title: 'How do more workers start serving jobs?',
    summary: 'Follow a change in demand through provisioning, application readiness and queueing.',
    preparation: 'Bring request paths and service responsibilities from the previous unit. Rates and ratios support the capacity exercise.',
    concepts: [
      ['Desired capacity takes time to become useful capacity', 'Desired means how many workers you asked for. Ready means how many can take a job now. A sudden rush can queue jobs before a new worker starts and becomes ready. Count workers that can accept work and track the oldest queued job. Startup time can dominate a short spike.'],
      ['Record the intended deployment', 'A deployment description says which resources and settings belong in an environment. A tool can compare that description with current state and propose or perform changes. The team still needs a way to verify readiness and set limits between environments.'],
    ],
  },
  'reliable-operation': {
    intuition: 'Two lamps go out together. Are both bulbs broken?',
    title: 'What must still work after a failure?',
    summary: 'Describe how much service and how recent a copy the application needs after losing a dependency.',
    preparation: 'Bring the host and traffic diagrams and the difference between a live copy and a recovery copy.',
    concepts: [
      ['Find what fails together', 'A dependency is something a worker needs to run. Two workers on the same host both stop if it fails. Separating them across hosts can still leave both on one network or one power feed. Trace each worker back to its supply. Count how many stay up if that supply fails.'],
      ['A recovery question has two clocks', 'After a site loss, the team needs to know how soon the service can return and how far back the recovered data may be. That requires known backup or replication timing plus a timed restore and validation exercise.'],
    ],
  },
  'location-and-economics': {
    intuition: 'A distant workshop is faster. Will delivery wipe out the saving?',
    title: 'What changes when a job runs somewhere else?',
    summary: 'Compare local and remote computation using data movement, supervision and the same cost scope.',
    preparation: 'Bring worker capacity and recovery requirements. Use rates, hours and transferred bytes to put alternatives on a common basis.',
    concepts: [
      ['The job and its data travel differently', 'Count the time to send the files as well as the time to run the job. A byte holds eight bits. To send 90 gigabytes (GB) at 0.4 gigabits per second (Gbit/s), allow 90 × 8 ÷ 0.4 = 1,800 seconds, or 30 minutes. Some records may have to remain in an approved location. Measure the full path before comparing deadlines.'],
      ['Pay for the service you actually propose', 'One slot can run one share of the job. An owned site can cost the same each month even when slots sit idle. A slot-hour means one slot for one hour. Remote workers can add capacity during a burst and introduce variable charges. Include the same recovery obligations in each alternative and test what changes the ranking.'],
    ],
  },
  'architecture-study': {
    intuition: 'The cheapest quote sends private records away. Can it go on the shortlist?',
    title: 'How do you compare deployment alternatives?',
    summary: 'Use one set of requirements to compare owned, cloud and hybrid designs.',
    preparation: 'Bring the earlier traffic, capacity, recovery and cost estimates. Keep their assumptions visible in the trade study.',
    concepts: [
      ['Screen each design against the same constraints', 'First cross out any design that breaks a rule the team must meet. For example, raw readings must stay at the two approved sites. A low-cost option can miss a data-location constraint or leave too few workers after a site loss. Record the reason to reject or redesign it before choosing between the feasible options.'],
      ['Give a recommendation a condition', 'If an option depends on reliable connectivity or a fixed volume of data, show what changes when the assumption fails. Write down the test that would confirm the design and when the team should revisit the decision.'],
    ],
  },
};
