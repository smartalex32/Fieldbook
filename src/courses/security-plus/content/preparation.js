import { objectiveSource } from './exam.js';

export const orientation = {
  id: 'exam-orientation',
  markdown: true,
  title: 'Start here: the SY0-801 study plan',
  summary: 'Use the official objective numbers to plan your study and use practice results to find what to revisit.',
  intuition: 'Before a long hike you look at the map and check your shoes. You do not spend equal time on every kilometre: the steep part gets more practice. This lesson is the map for the exam. It shows how the points are shared out and helps you check whether you are ready to start.',
  figureAfter: 'Five exam domains',
  conceptFigures: { 'Check your preparation before objective 1.1': 'two-logs' },
  concepts: [
    {
      title: 'What the certification measures',
      text: 'As of December 2026 two versions of the exam are on offer. This course follows SY0-801, which started on 17 November 2026. The older SY0-701 retires on 11 June 2027 in English, and on 13 August 2027 in Japanese, Portuguese, Spanish and Thai. Check the code on your booking before you study.\n\nSecurity+ V8 tests how somebody at the start of a security career thinks. It asks you to choose controls, which are measures that reduce risk, to read evidence, and to manage an organisation’s risks.\n\nStart each question with what would make a service safe enough and still usable. Take a customer portal. The right answer depends on the task. You may have to prove who a user is, or limit what that user may do. You may have to keep evidence after an incident, or decide how long the portal may be out of service.',
    },
    {
      title: 'Check your preparation before objective 1.1',
      text: `“Basic IT experience” is too broad to show whether you are ready, so try these five questions without notes. Each answer follows the question.

1. A resolver returns 192.0.2.24 for \`portal.example.test\`. What has that proven? *Only that the name resolved to an address. It does not show a connection, a valid certificate or a login.*
2. Which common services use TCP port 443 and TCP port 22? *HTTPS and SSH. A port is a clue, not proof of the service.*
3. What is the difference between an event and an alert? *An event is an observation. An alert is an event or pattern flagged for review.*
4. Log A reads 09:58:12Z and log B reads 04:58:20-05:00. Which happened first? *Convert B to UTC by adding 5 hours, which gives 09:58:20Z. Log A is 8 seconds earlier.*
5. An alert names the address 10.20.4.17. What else do you need to name the asset and its owner? *The time of the observation and an address-assignment or inventory record for that time.*

If two or more answers were unfamiliar, work [Networking and systems before security](#course/security-plus/network-and-system-primer) next. That lesson builds each skill from a worked example, and the optional Networking and Linux courses are only for further study. Exam vocabulary remains in the course glossary and reference page if you need to look up a term.`,
    },
    {
      title: 'Five exam domains',
      text: 'The blueprint is the official plan of the exam. For SY0-801 it assigns 16% to general concepts, 24% to threats and vulnerabilities, 19% to architecture, 27% to operations, and 14% to programme management.\n\nEach numbered objective has a corresponding lesson here. Learn the core concepts first, then use the weights to decide where to spend additional time after your first diagnostic pass.\n\nSome objectives ask you to explain a difference. Others describe a situation and ask what you would do. For the second kind, practise two things: say which evidence makes your answer right, and name one fact that would change it.',
    },
    {
      title: 'Multiple-choice and performance-based items',
      text: 'CompTIA lists up to 90 questions in 90 minutes, including both multiple-choice and performance-based questions. A performance-based question gives you something to work with, such as a log or a network plan, and may ask for several decisions. The invented cases in this course let you practise that: read the evidence, choose, and give your reason.\n\nThe published passing score of 750 uses a 100–900 scale. It is not a percentage. Your result here shows which topics need work, but it cannot be converted into a CompTIA score.',
    },
    {
      title: 'An efficient practice loop',
      text: 'For each lesson, close the notes and explain each term in your own words. Answer the practice question before revealing the reasoning.\n\nRevisit an objective a day later with a different scenario. Then record why you missed a question. You may have lacked a definition, read the evidence wrongly, made a time error, or misunderstood what was asked.\n\nIn a scenario, find three things: what has to be protected, what must not happen, and what limits your choice. Then separate the first step from the lasting repair. Stopping an incident protects the service today. Removing its cause keeps it from coming back.',
    },
  ],
  questions: [
    { prompt: 'A learner scores 80% on a practice form. Can they infer they passed at a scaled score of 750?', answer: 'No. Scaled scores and item weighting on the official exam are different from a raw practice percentage. Review performance by objective, then retest with different questions.' },
    { prompt: 'You can recite the definition of MFA but cannot choose a factor for a remote administrator. What should your next study session practice?', answer: 'Work through an access scenario with known threats, device constraints and recovery procedures. Explain which authenticators resist the relevant risk and why a plausible alternative is weaker in that situation.' },
    { prompt: 'You know what logs are available in a scenario. What can make a proposed log source the best answer?', answer: 'Choose the source that directly tests the claim the prompt asks about, in the correct time window and system scope. A useful event from the wrong service may remain irrelevant.' },
  ],
  sources: [objectiveSource('exam format and domain weights', 3)],
};

export const primer = {
  id: 'network-and-system-primer',
  markdown: true,
  title: 'Networking and systems before security',
  summary: 'Follow a request through a network and review the terms you will need for the security lessons.',
  intuition: 'You want to visit a friend in a building you do not know. You look up the address, find the street, ring at the right door, check that it is really your friend who opens, and only then say why you came. If nobody lets you in, it helps to know at which of these steps you stopped. A browser goes through the same kind of steps.',
  figureAfter: 'Trace one request',
  conceptFigures: { 'Follow one benign sign-in on a timeline': 'sign-in-steps', 'Hosts, workloads, identity, and data': 'data-places', 'Begin with inventory and observations': 'lease-record' },
  concepts: [
    {
      title: 'Trace one request',
      text: 'A client, such as your browser, asks for a service. The Domain Name System (DNS) turns the name into an Internet Protocol (IP) address, which identifies a destination on the network. A port is a number that identifies one service at that destination. TCP and UDP are the two usual ways to carry the data.\n\nSeveral devices stand on the way. A switch passes traffic on inside the local network. A router passes it from one network to another. A firewall allows or refuses it according to rules. A proxy receives requests and passes them on for one of the two sides.\n\nAn answer from DNS shows only that the name was found. The connection, the check of the certificate and the login can still fail. Follow the request step by step before you decide which control failed.',
    },
    {
      title: 'Follow one benign sign-in on a timeline',
      text: `Here is one ordinary sign-in by the synthetic user \`analyst1\` to \`portal.example.test\`. Times are in UTC. Read each row as a step that a different system records.

| Time | Step | Where a defender sees it | Success looks like | Failure looks like |
| --- | --- | --- | --- | --- |
| 09:00:00.000 | Name lookup | Resolver query log | \`portal.example.test\` answered 192.0.2.24 (NOERROR) | NXDOMAIN (no such name), SERVFAIL, or no answer |
| 09:00:00.030 | Connection | Firewall or flow log | Allowed TCP 443 to 192.0.2.24, bytes in both directions | Denied, reset, or no reply |
| 09:00:00.080 | Service identity | TLS or proxy log, certificate record | Certificate name matches, chain is trusted, dates are valid | Name mismatch, expired certificate, untrusted chain |
| 09:00:00.200 | Request | Web server access log | \`GET /login\` returns 200 | 4xx or 5xx status |
| 09:00:04.500 | Login | Application or identity log | \`login success user=analyst1\` | \`login failure user=analyst1\` with a reason, or lockout |

The table follows one connection attempt. If the browser stops after a certificate failure, the site receives no login from that attempt. Start with the earliest observed failure and check whether the application had received the request. Missing entries can also mean that a system never logged or forwarded the event.`,
    },
    {
      title: 'Layer and distinguish the common protocols',
      text: 'A protocol is an agreement about how systems talk to each other. IP brings packets to the right destination. TCP sets up a connection, keeps the data in order and sends lost pieces again. UDP simply sends single messages and leaves such checks to others.\n\nHTTP is the protocol for web pages. TLS encrypts the traffic and lets the client check whom it is talking to. HTTPS is HTTP protected by TLS.\n\nEach service has a usual port. HTTP uses TCP port 80, HTTPS commonly uses TCP port 443, and HTTP/3 commonly uses UDP port 443. SSH normally uses TCP 22. DNS commonly uses UDP or TCP 53.\n\nA port is a useful clue and requires other evidence to identify the actual traffic.\n\nSome more ports appear often in questions. Mail servers send mail to each other with SMTP on TCP 25, and a mail program usually hands in its mail on TCP 587. Kerberos, a sign-in protocol, uses TCP or UDP 88. LDAP, which looks up users in a directory, uses TCP 389, and its protection depends on the settings. Never judge by the number alone. Look at the service, the encryption and the rules too.',
    },
    {
      title: 'Hosts, workloads, identity, and data',
      text: 'An endpoint is a device that runs applications, holds data and communicates, such as a laptop or a server. Its operating system manages running programs, memory, devices and files.\n\nSeveral systems can share one machine. A virtual machine behaves like a separate computer with its own operating system. A container is lighter: it keeps an application and its parts separate, but usually shares the core of the host’s operating system, the kernel.\n\nPrograms need identities too. An account that a program uses is called a service account. Like every other account, it needs an owner and a clear limit on what it may do.\n\nData can be at rest in storage, in transit between systems, or in use while it is processed or shown. For each of these, ask who controls the settings, who can see the data, and who keeps a copy that could be restored.',
    },
    {
      title: 'Begin with inventory and observations',
      text: 'An asset inventory lists what exists, who owns it and how important it is. A baseline records what is normal, for example the usual settings or the usual amount of traffic.\n\nAn event is something that was observed. An alert is an event, or a group of events, that a rule has marked for review. An incident is an event that harms or threatens security and needs a response, by the rules of the organisation.\n\nTo join records from different systems you need clocks that agree, names that do not change, and some context. Always note where an observation comes from. An application log may name a user and an action. A network flow record may show which two addresses exchanged data, but not what was inside.',
    },
  ],
  questions: [
    { prompt: 'A host resolves a domain correctly but fails the hostname check during connection to the web service. Which layer of evidence should you examine?', answer: 'Inspect the TLS certificate presented by the service, the name used by the client and the trust chain. A successful DNS answer only provided an address.' },
    { prompt: 'The flow log shows two endpoints exchanging bytes over port 443. Does that establish that customer data left the organization?', answer: 'No. It shows traffic metadata. Corroborate purpose, identity, application or proxy records, and classification before concluding what information moved.' },
    { prompt: 'Why inventory service accounts in addition to employees?', answer: 'Software identities can hold valuable access and may outlive an application or owner. Inventory supports least privilege, credential rotation, and removal during retirement.' },
  ],
  sources: [
    { label: 'IETF · Internet protocol suite requirements', url: 'https://www.rfc-editor.org/rfc/rfc1122' },
    { label: 'IANA · Service names and transport protocol port numbers', url: 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml' },
    { label: 'IETF · TLS 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
  ],
};

export const casework = {
  id: 'defensive-casework',
  markdown: true,
  title: 'Performance practice: investigate and contain',
  summary: 'Use identity, device and network records to decide how to contain a synthetic incident and explain what remains uncertain.',
  intuition: 'A smoke detector goes off in a block of flats. You do not begin by blaming someone. You note the time, find the flat, close its door and keep the place as it is, so that the cause can be found later. An incident on a network asks for the same calm order.',
  figureAfter: 'Make a timeline before naming the cause',
  conceptFigures: { 'Choose an action proportional to the evidence': 'isolate-or-shutdown' },
  concepts: [
    {
      title: 'Refresh three reading skills before the case',
      text: `The case uses three skills from [Networking and systems before security](#course/security-plus/network-and-system-primer). Refresh them on one small example first.

**Event or alert.** An event is an observation, such as \`02:14:07Z login failure analyst1 from 203.0.113.9\`. An alert is a rule firing on events, such as “five failures in 60 seconds”. Several events can sit behind one alert, and many events never raise one.

**Timestamps.** Convert every record to one time zone before ordering them. A firewall record at \`21:14:30-05:00\` equals 02:14:30Z on the next UTC day, so it follows the login failure at 02:14:07Z by 23 seconds. If devices are not synchronised, allow for clock offset before claiming an order.

**Asset and owner.** An identifier points to an asset only at a time. Match each observation to the inventory or assignment record for that moment.

| Observation | Identifier | Record to consult | Asset | Owner |
| --- | --- | --- | --- | --- |
| Alert: five failures for \`analyst1\` at 02:14:07Z | Account \`analyst1\` | Identity directory | User account analyst1 | Finance operations |
| Flow: 10.20.4.17 to 198.51.100.8 port 443 at 02:15:10Z | Address 10.20.4.17 at 02:15:10Z | Address-lease log for that minute | Laptop LT-0417 | Finance operations IT custodian |

Only the time-matched lease record ties the flow to LT-0417. An address can be reassigned later, so a lookup without the time can name the wrong asset.`,
    },
    {
      title: 'Make a timeline before naming the cause',
      text: 'Bring all times to one time zone and connect each record to something that stays the same, such as a device or an account. Then make three lists: what was directly observed, what you only conclude from it, and what is missing.\n\nA sign-in from a new place and a large amount of outgoing data shortly afterwards are a good reason to look closer. Together they form a hypothesis, an explanation that still has to be tested. Before you say that both have one cause, an identity or a record from the device has to link them.',
    },
    {
      title: 'Choose an action proportional to the evidence',
      text: 'Suppose the evidence strongly links one managed workstation to an incident that is still going on. An approved isolation then stops it from sending more data and keeps the machine for the investigation. Switching off everything would stop the incident too, but nobody could work.\n\nWhen the evidence is weak, first collect the one record that would confirm or remove the suspicion. For very important systems, follow the escalation policy. It says who has to be asked.',
    },
    {
      title: 'Preserve what the team needs to learn',
      text: 'Keep the original observation with its time, the hashes of files and disk images, every handover, and every action that was taken.\n\nSome data is volatile: it is lost when the machine restarts, like the contents of memory. The authorised forensic team decides whether to collect it first or to stop the harm first, and keeps an untouched reference copy.\n\nWrite each decision in the ticket. Another team should be able to follow the chain of events later.',
    },
  ],
  questions: [
    { prompt: 'An incident starts with a sign-in to a new device. What additional evidence makes a later network alert attributable to that session?', answer: 'Match a stable identity or device identifier and reconcile times. Use access, endpoint and network records to support the account-to-device-to-traffic chain.' },
    { prompt: 'Why can an incident require two different executive summaries, one during and one after containment?', answer: 'Early communication describes known scope, immediate actions and uncertainties. A post-incident report can incorporate verified impact, root cause, recovery metrics and preventive actions.' },
  ],
  sources: [
    objectiveSource('investigation and response objectives', 18),
    { label: 'NIST SP 800-61r3 · Incident response recommendations', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final' },
  ],
};

export const practiceExam = {
  id: 'practice-exam',
  title: 'Security+ V8 mixed-domain practice exam',
  summary: 'Answer 50 practice questions, review your results by domain and revisit the lessons you missed.',
  intuition: 'A driving lesson with an examiner’s form shows what to practise next. One mistake at a roundabout is not the end, but four mistakes at roundabouts tell you where to go tomorrow. Use this practice exam in the same way.',
  figureAfter: 'Use the assessment to guide revision',
  concepts: [
    {
      title: 'Respond as you would on a first pass',
      text: 'Read what each question really asks for. It may want the cause of a problem, a type of control, a source of evidence, the first step, or a lasting change. Then use the facts of the case and choose the strongest answer.\n\nYou can go back and forth between the questions, and you submit the form when you are ready. A question without an answer counts as missed.',
    },
    {
      title: 'Use the assessment to guide revision',
      text: 'The fifty questions follow the published weights as closely as whole numbers allow, and every numbered objective appears at least once. After you submit, each explanation names its objective. Open that lesson again and find what you missed: a definition, or a piece of evidence.\n\nUse this form together with the cases in the lessons. The result counts correct answers only. It guides your study and does not predict an exam score.',
    },
  ],
  questions: [
    { prompt: 'You missed several related questions with different terminology. How should you review?', answer: 'Review their shared objective first, then use different scenario examples to see which distinction transfers. Treat a memorized phrase as recognition only until you can explain the decision.' },
  ],
  sources: [objectiveSource('published exam weights and format', 3)],
};
