export default {
  'protection-requirements': {
    title: 'What needs protection in Cedar Watch?',
    summary: 'Follow a reading, an acknowledgement and an export to identify what the application must protect.',
    preparation: 'Start with HTTP requests and responses and the idea of a shared database. [Security+](#course/security-plus/overview) provides a refresher before discussing trade-offs.',
    concepts: [
      ['Begin with a consequence', 'A wrong river level can change which station gets dispatched for inspection. An export can reveal records that belong to another organisation. Name the information and actions that matter, and write down the consequence if a control fails.'],
      ['Notice where trust changes', 'The browser, application and storage each know different things. A trust boundary is a place where data or requests cross between parts that have different privileges or obligations. Map the crossings before choosing which checks to put where.'],
    ],
  },
  'input-and-browser': {
    title: 'Where does untrusted data go?',
    summary: 'Trace submitted values from a form to storage, display and outbound services.',
    preparation: 'Bring the data-flow sketch from Protection requirements. It helps to recognise how the browser sends a form and how a server renders text.',
    concepts: [
      ['Each boundary has its own contract', 'A field operator sends a station name and a batch of readings. Check the allowed fields, the quantity of data and what those values mean before accepting them. A stored value may later reach a database query or a page, where the receiving interface needs an appropriate data-handling rule.'],
      ['A request can exercise another privilege', 'File storage and a server’s network access are resources the browser does not directly control. Let the application choose paths and approved destinations from its own configuration. Record that choice separately from the text the user enters.'],
    ],
  },
  'processing-and-data': {
    title: 'What can go wrong after a request is accepted?',
    summary: 'Follow an accepted request through parsing, concurrent changes and logging.',
    preparation: 'Bring type and size contracts from the input unit. This unit adds numeric ranges, simultaneous requests and rules about what may appear in a log.',
    concepts: [
      ['Parsing consumes resources', 'A file can be small on arrival and need substantial memory when unpacked. Choose an accepted format and bound the work before allocating memory or constructing objects. Verify that computed sizes stay in the intended numeric range.'],
      ['The world can change between two steps', 'Two operators can read the same unacknowledged state and act at almost the same time. The write must check the state while it changes it. Keep enough information to audit the result and omit unnecessary private values from the log.'],
    ],
  },
  'identity-and-access': {
    title: 'Who may do what with which record?',
    summary: 'Separate proving identity, retaining a session and authorising one action on one object.',
    preparation: 'Bring HTTP requests and the trust-boundary diagram. Review the [Applied Cryptography course](#course/applied-cryptography/overview) before the token and service-identity lesson if signatures are new.',
    concepts: [
      ['A sign-in supplies an identity', 'When Cedar Watch verifies a user, the service needs a way to recognise subsequent requests. A session ties those requests to the authenticated identity for a limited time. Expiry and revocation matter because circumstances change.'],
      ['The action and object still need a decision', 'An operator can acknowledge a record for an assigned station. An approver has a different grant and must be independent of the export requester. Verify each requested action against the current role, membership and record owner.'],
    ],
  },
  'delivery-and-release': {
    title: 'What evidence follows a release?',
    summary: 'Follow a build from source and dependencies to a running service with local permissions.',
    preparation: 'Bring the earlier control requirements and a basic understanding of building and deploying an application. [DevSecOps and CI/CD](#course/devsecops-ci-cd/overview) covers the operational pipeline.',
    concepts: [
      ['A build combines many inputs', 'Source, dependencies and build tooling all influence the resulting artifact. An inventory tells the reviewer which components it includes. Provenance records where it came from and how it was built so the reviewer can compare it with the expected process.'],
      ['A release also makes a placement decision', 'The environment controls which network paths, credentials and data the running service can reach. Join verification records to the exact build and environment being released. A result from a different artifact cannot support that decision.'],
    ],
  },
  'verification-and-response': {
    title: 'How do we know a control keeps working?',
    summary: 'Turn a security requirement into evidence that can be checked after every change.',
    preparation: 'Bring the earlier control requirements, tests and release evidence. Read a short statement of a control and identify the expected result before selecting a test.',
    concepts: [
      ['Write the expected behaviour first', 'If a station member leaves an organisation, both a new request and an existing session should stop granting access after the stated transition. Identify the expected decision and evidence before selecting a code review, automated check or runtime observation.'],
      ['Follow a finding through resolution', 'A report starts an investigation. Record the affected versions and context, prioritise the remediation, and rerun the check against the repaired build. The maintainer needs evidence that the fix works and that the relevant releases received it.'],
    ],
  },
};
