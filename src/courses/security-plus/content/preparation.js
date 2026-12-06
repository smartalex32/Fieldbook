import { objectiveSource } from './exam.js';

export const orientation = {
  id: 'exam-orientation',
  markdown: true,
  title: 'Start here: the SY0-801 study plan',
  summary: 'Know the exam you are studying for, use the official objective numbers, and build an evidence-based review routine.',
  concepts: [
    {
      title: 'What the certification measures',
      text: 'Security+ V8 assesses the reasoning an entry-level security practitioner uses to choose controls, interpret evidence, and manage organizational risk. Start with what would make a business service safe enough and usable. For a customer portal, for example, the appropriate answer depends on whether the task involves proving a user’s identity, limiting their access, preserving evidence after an incident, or choosing a tolerable downtime.',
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
      text: 'The published SY0-801 blueprint assigns 16% to general concepts, 24% to threats and vulnerabilities, 19% to architecture, 27% to operations, and 14% to program management. Each numbered objective has a corresponding lesson here. Learn the core concepts first, then use the weights to decide where to spend additional time after your first diagnostic pass.\n\nSome objectives ask you to explain distinctions, while scenario objectives ask you to choose an action under constraints. Practice by stating the evidence that makes an answer appropriate, and by naming the fact that would change your decision.',
    },
    {
      title: 'Multiple-choice and performance-based items',
      text: 'CompTIA lists up to 90 questions in 90 minutes, including both multiple-choice and performance-based questions. Performance-based questions can ask you to interpret artifacts or apply several decisions in a single scenario. Use the course’s synthetic workbooks to practice reading a diagram, triaging alerts, evaluating access and justifying what you would do next.\n\nThe published passing score of 750 uses a 100–900 scale. A practice percentage is an indicator of topic gaps. It cannot be converted directly into a CompTIA scaled score.',
    },
    {
      title: 'An efficient practice loop',
      text: 'For each lesson, close the notes and explain each term in your own words. Answer the practice question before revealing the reasoning. Revisit an objective a day later with a different scenario, then record whether the miss came from a missing definition, incorrect evidence, a time error, or confusion about what the question asked.\n\nIn a scenario, identify the asset, the undesired outcome, and the constraint. Distinguish the first appropriate action from the long-term corrective action. For example, containing an active incident protects services today, while changing a policy or fixing its root cause reduces recurrence later.',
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
  summary: 'Build enough shared vocabulary to read network, identity, endpoint, and cloud scenarios without guessing.',
  concepts: [
    {
      title: 'Trace one request',
      text: 'A client asks for a service. The Domain Name System (DNS) looks up names, an Internet Protocol (IP) address identifies a network destination, and a port identifies a service endpoint for a transport such as TCP or UDP. A switch forwards local link traffic. A router forwards packets between networks. A firewall permits or denies traffic according to security policy, and a proxy receives and relays requests on behalf of one side.\n\nA successful DNS answer shows that a name resolved. It does not establish that a connection, certificate validation, or application login succeeded. Trace the request through each boundary before deciding what control failed.',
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
      text: 'IP is the network layer. TCP provides an ordered byte stream with connection and loss handling. UDP sends datagrams without that connection machinery. HTTP is an application protocol. TLS protects application traffic and helps authenticate endpoints, and HTTPS applies it to HTTP. Conventional HTTP uses TCP port 80, HTTPS commonly uses TCP port 443, and HTTP/3 commonly uses UDP port 443. SSH normally uses TCP 22. DNS commonly uses UDP or TCP 53. A port is a useful clue and requires other evidence to identify the actual traffic.\n\nOther common scenario clues include SMTP server-to-server mail on TCP 25, mail submission commonly on TCP 587, Kerberos on TCP or UDP 88, and LDAP on TCP 389 with security depending on the configured protection. Diagnose based on the service, encryption and policy as well as the number.',
    },
    {
      title: 'Hosts, workloads, identity, and data',
      text: 'An endpoint is a device or workload that runs applications, holds data, and communicates. An operating system manages running processes, memory, devices and files. A virtual machine runs with virtualized hardware and its own guest OS. Containers usually share a host kernel and isolate processes and dependencies. Each identity, including a service account used by software, needs a defined scope and owner.\n\nDescribe data as it rests in storage, travels in transit, or is processed in use. At each boundary ask who controls the configuration, who can see the data, and who owns a recoverable copy.',
    },
    {
      title: 'Begin with inventory and observations',
      text: 'An asset inventory lists which resources exist, who owns them, and how critical they are. A baseline records normal configuration or behavior. An event is an observation. An alert is an event or combination flagged for review. An incident is a security occurrence requiring response according to the organization’s criteria.\n\nConsistent timestamps, stable identifiers and context let you join evidence across systems. Record where an observation came from. For example, an application log may identify a user and action, while a network flow record can identify communicating endpoints without showing application contents.',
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
  summary: 'Work through a multi-step synthetic incident using identity, endpoint and network evidence. Explain both your decision and its limits.',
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
      text: 'Normalize timestamps and tie records to stable identifiers such as a device or account. Write which facts are directly observed, which are inferred, and what evidence is missing. A new sign-in location and unusual egress close in time create a reasonable investigation hypothesis. They still need to be linked by identity or endpoint evidence before claiming a common cause.',
    },
    {
      title: 'Choose an action proportional to the evidence',
      text: 'If a managed workstation is associated with a high-confidence ongoing incident, approved isolation can reduce outbound impact while preserving the endpoint for investigation. Broad shutdown is a different intervention with a larger availability cost. When the evidence is weak, gather a useful confirming data source first and follow escalation policy for high-impact assets.',
    },
    {
      title: 'Preserve what the team needs to learn',
      text: 'Record the original observation, timestamps, file or image hashes, custody transfers and responder actions. Volatile data can disappear on reboot. The authorized forensic team weighs collection needs against immediate harm and preserves a reference copy. Track every decision in the ticket so later teams can reconstruct the chain of events.',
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
  summary: 'Complete an original fifty-question form, then review your score by domain and return directly to the lessons you missed.',
  concepts: [
    {
      title: 'Respond as you would on a first pass',
      text: 'Use the scenario constraints and choose the strongest answer among the choices. Read whether the prompt asks for a root cause, type of control, evidence source, first response, or longer-term adjustment. You can navigate between questions and submit once you are satisfied. Unanswered items count as missed.',
    },
    {
      title: 'Use the assessment to guide revision',
      text: 'The fifty items are allocated approximately by the published weights and collectively test every numbered objective. After submission, find the objective attached to each explanation and revisit the lesson for overlooked evidence or definitions. Pair this form with the performance exercises embedded in the course. The practice result is a study diagnostic and uses raw scoring.',
    },
  ],
  questions: [
    { prompt: 'You missed several related questions with different terminology. How should you review?', answer: 'Review their shared objective first, then use different scenario examples to see which distinction transfers. Treat a memorized phrase as recognition only until you can explain the decision.' },
  ],
  sources: [objectiveSource('published exam weights and format', 3)],
};
