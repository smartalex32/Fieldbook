// Each decision asks the learner to apply a control or interpret observed evidence.
const decision = (prompt, choices, correct, explanation) => ({ prompt, choices, correct, explanation });

export const cases = {
  'exam-orientation': {
    context: 'You can recognize most terms in a study guide. On a diagnostic form, you miss several questions that require selecting the next action.',
    observations: [['Recall prompts', 'Most terms recognized'], ['Scenario prompts', 'First response confused with long-term prevention']],
    decisions: [
      decision('What should you practice next?', ['A glossary-only drill', 'A timeline of decisions with a reason for each', 'A new reading order based on alphabet'], 1,
        'Practice switching from recall to action. A sequence forces you to identify evidence, immediate risk, and what belongs after recovery.'),
    ],
  },
  'network-and-system-primer': {
    context: 'A customer portal was reachable yesterday. The user can still resolve the hostname, but the browser rejects the connection before showing a sign-in form.',
    observations: [['DNS', 'portal.example.test → 192.0.2.24'], ['TLS check', 'Certificate issued to inventory.example.test'], ['Application', 'No authentication event']],
    decisions: [
      decision('Which finding best explains the failure?', ['DNS could not return an address', 'The password is invalid', 'The presented certificate does not match the hostname'], 2,
        'The network reached a TLS endpoint, but the certificate identity failed before application authentication.'),
      decision('Which evidence would localize the configuration issue?', ['The certificates selected by the reverse proxy and origin for this hostname', 'The user’s latest role assignment', 'The access log of an unrelated service'], 0,
        'A proxy may terminate TLS itself or route to an origin. Check which component presented the certificate for this request.'),
    ],
  },
  'objective-1-1': {
    context: 'A production reporting service is available to employees. Operators must see who exported payroll data and limit exports to one approved role.',
    observations: [['Existing control', 'Central authentication'], ['Incident record', 'Any signed-in user could download the report']],
    decisions: [
      decision('Which change prevents the demonstrated misuse?', ['Publish an acceptable use policy alone', 'Require the export permission at the service', 'Write a report of past downloads'], 1,
        'Enforcing the export permission is a preventive technical control. Authentication establishes identity but does not determine permitted actions.'),
      decision('Which change adds useful detective coverage?', ['Log successful and refused exports with the acting identity', 'Rename the reporting route', 'Display a warning on the sign-in page'], 0,
        'Protected and monitored accounting data supports attribution. A warning can deter, while hiding a route leaves the permission unchanged.'),
    ],
  },
  'objective-1-2': {
    context: 'A security update changes how a payment gateway checks client certificates. Some registered clients still rely on a legacy trust chain. The update goes first to a small group of real clients, called a canary.',
    observations: [['Test environment', 'Modern client passes'], ['Legacy client', 'Behaviour unknown'], ['Backout approver', 'Operations lead']],
    decisions: [
      decision('What is the strongest prerequisite to release?', ['Publish the release and test legacy clients the next morning', 'Remove the certificate check for the whole maintenance window', 'Test the legacy dependency and agree rollback conditions with the owner'], 2,
        'Impact analysis includes compatibility with dependent clients. A clear decision point and a tested backout path protect availability.'),
      decision('The first production canary shows payment failures beyond the threshold. What is next under the approved plan?', ['Execute the documented backout and record the evidence', 'Mark the change successful because the test environment passed', 'Silence monitoring until the change completes'], 0,
        'The operational threshold decides whether to proceed. Restore the approved state and preserve why the test failed.'),
    ],
  },
  'objective-1-3': {
    context: 'A build service releases signed packages, and customers download them from a public mirror. A separate portal stores password verifiers.',
    observations: [['Download', 'Check came from the same mirror as the package'], ['Distribution need', 'Public package with verifiable publisher'], ['Credential store', 'Identical passwords should not produce identical verifiers']],
    decisions: [
      decision('What gives clients evidence of publisher identity and package integrity?', ['Encryption with a password published on the mirror', 'A verified digital signature and a trusted publisher key', 'A CRC supplied by the same mirror'], 1,
        'A signature binds the package to the private key holder. The recipient needs an independently trusted public key or certificate chain. A CRC (cyclic redundancy check) finds only accidental damage.'),
      decision('How should the portal store a password verifier?', ['A reversible copy encrypted with a shared key', 'A fast unsalted hash', 'A unique salt and a suitable password-hashing function'], 2,
        'A salt prevents identical inputs from sharing stored verifiers and defeats precomputation across accounts. Use a deliberately expensive password hashing method.'),
    ],
  },
  'objective-2-1': {
    context: 'A scanner finds a severe issue on an isolated training host and a lower-scored issue on an exposed portal important to customer renewals.',
    observations: [['Training host', 'CVSS 9.8, isolated, owner available'], ['Portal', 'CVSS 7.5, exposed, known exploitation reported']],
    decisions: [
      decision('How should the patch queue be ordered?', ['Use CVSS alone to schedule the training host first', 'Verify the portal exposure and prioritize it given observed exploitation and impact', 'Treat all findings as identical because both have a CVE'], 1,
        'CVSS characterizes severity under its scoring model. Real exploitation, reachability, and business impact change remediation priority.'),
      decision('What does the CVE identifier contribute?', ['A shared way to refer to the issue across tools and advisories', 'A guarantee every version is affected', 'A prediction of incident likelihood for this company'], 0,
        'Use the identifier to join information. Check the vendor’s affected versions and local configuration to confirm applicability.'),
    ],
  },
  'objective-2-2': {
    context: 'An employee accidentally publishes a restricted project directory. Another incident involves repeated attempts to acquire product design files.',
    observations: [['Directory event', 'Owner reported the mistake immediately'], ['Design-file incident', 'Access attempts continue across several weeks']],
    decisions: [
      decision('What distinguishes the two hypotheses?', ['The first is an unintentional insider event, while the second needs further attribution', 'Repeated attempts prove a state actor', 'Both require a financial motive'], 0,
        'Actor access, persistence and resources inform hypotheses. They do not prove affiliation or motive without additional evidence.'),
      decision('Which control helps across both scenarios?', ['Rely only on a sign-in banner', 'Review who shares files, constrain public access, and monitor restricted access', 'Restrict all network access without reviewing file permissions'], 1,
        'Sharing guardrails reduce accidental disclosure and access review plus monitoring limit deliberate misuse.'),
    ],
  },
  'objective-2-3': {
    context: 'An employee scanning a QR image in an email sees a sign-in request for a service the company does not use. The email mentions a plausible invoice.',
    observations: [['Source', 'External message with embedded image'], ['Destination', 'Independently unverified sign-in domain'], ['Expected workflow', 'Invoices open inside a known vendor portal']],
    decisions: [
      decision('How should the employee handle the document?', ['Report the message and verify it through the independently known portal', 'Use a personal device to submit the credentials instead', 'Forward the message as a trusted invoice to the team'], 0,
        'Unexpected delivery and a separate sign-in route make the message untrusted. Use a known channel rather than the content supplied by the message.'),
      decision('Which layer can reduce similar exposure?', ['Open all image links in a default trusted zone', 'Combine mail analysis, reporting and phishing-resistant authentication', 'Trust any message that includes an invoice number'], 1,
        'Defenses span delivery, human response, and credential use because no single signal catches every fraudulent message.'),
    ],
  },
  'objective-2-4': {
    context: 'A self-service cloud application exposes a customer file publicly because its resource policy was copied from a test environment.',
    observations: [['Identity permissions', 'Authenticated staff read is intended'], ['Resource policy', 'Anonymous read is enabled'], ['Data', 'Customer-sensitive']],
    decisions: [
      decision('Which issue most directly explains the exposure?', ['An asset classification error alone', 'A permissive security misconfiguration', 'A failed high-availability check'], 1,
        'The resource policy creates the exposure even though other accounts have proper settings. Verify inherited permissions and default behavior.'),
      decision('Which response addresses recurrence?', ['Create another public copy', 'Wait for operating system patches', 'Enforce and test approved access baselines in deployment'], 2,
        'Prevent overly broad permissions in the configuration pipeline and check the effective policy at runtime.'),
    ],
  },
  'objective-2-5': {
    context: 'Finance receives a plausible request to change a vendor’s payment account. Separately a file server reports rapid changes across many shared files.',
    observations: [['Email', 'New payment details and unusual urgency'], ['Endpoint telemetry', 'Many unexpected file writes by one workstation'], ['Operations', 'The service is still available']],
    decisions: [
      decision('What is the justified first response to the payment request?', ['Approve it because the display name matches', 'Verify through an independently known contact and follow the invoice control', 'Reply asking the sender to approve the change'], 1,
        'Business email compromise can use a legitimate-looking sender. Independent verification and dual authorization test business intent.'),
      decision('Which data helps confirm the file-server concern?', ['Endpoint process activity and file access timestamps correlated to the workstation', 'The organization chart', 'The current password length policy alone'], 0,
        'Rapid unexpected changes are an indicator. Correlating the responsible process and account makes the finding actionable.'),
    ],
  },
  'objective-2-6': {
    context: 'An internal AI assistant summarizes supplier submissions. Some submissions contain text that appears to direct the assistant to ignore its task.',
    observations: [['Inputs', 'Untrusted supplier text and internal knowledge'], ['Proposed action', 'The assistant can send external messages'], ['Output', 'Sometimes contains unverifiable claims']],
    decisions: [
      decision('Which design best limits untrusted input influence?', ['Expand the assistant to additional privileged tools', 'Treat supplied text as data, constrain tools and require approval for external actions', 'Use larger outputs to improve transparency'], 1,
        'Untrusted text can influence model behavior. Permission boundaries and independent authorization contain consequences when it does.'),
      decision('What quality check directly addresses unverifiable claims?', ['Check supporting sources and sample factual accuracy before release', 'Assume confident wording indicates correctness', 'Keep raw supplier files forever'], 0,
        'Grounding and human verification test evidence. Data retention needs a separate decision and does not validate outputs.'),
    ],
  },
  'objective-3-1': {
    context: 'A manufacturing firm wants remote reporting for plant sensors. The controller network must continue operating if the city’s wide area network (WAN) fails.',
    observations: [['Plant', 'Physical operations depend on local timing'], ['Reporting', 'May tolerate several hours of delay'], ['Hosted platform', 'Elastic computing with shared responsibility']],
    decisions: [
      decision('Which architecture fits these requirements?', ['Keep the control loop local and publish limited telemetry through a controlled boundary', 'Move every control decision to a managed public API', 'Give reporting clients direct controller access'], 0,
        'Hybrid separation preserves local continuity while using hosted reporting. It also limits the effect of a remote service outage.'),
      decision('Who is responsible for access policy to the firm’s cloud data?', ['The network provider in every model', 'The customer for its identities and data policy, with provider duties defined by service model', 'Neither party when the service is serverless'], 1,
        'Managed infrastructure shifts operating tasks. Customer decisions about identities, permissions and data handling still need ownership.'),
    ],
  },
  'objective-3-2': {
    context: 'Contractors administer a production application during short support windows. Direct access from a general office VLAN currently reaches management ports.',
    observations: [['Admin identity', 'Privileged role used by two support staff'], ['Device inventory', 'Some sessions from unmanaged laptops'], ['Service', 'Customer-facing application']],
    decisions: [
      decision('Which architecture gives the narrowest useful access?', ['A dedicated access broker with identity, device and application checks plus time-bound roles', 'A broad office VPN route and permanent administrator privileges', 'Public management ports protected by IP obscurity'], 0,
        'Brokered, time-limited access constrains the user, device, destination and duration. Segment the management plane from ordinary user access.'),
      decision('Why record the intended failure mode at the boundary?', ['It removes the need for logging', 'It replaces access reviews', 'A failed control may block legitimate traffic or allow traffic under defined conditions'], 2,
        'Fail-open and fail-closed behavior have different confidentiality and availability consequences. Test the selected behavior and recovery path.'),
    ],
  },
  'objective-3-3': {
    context: 'A retailer wants analytics on customer transactions without handing the analytics group raw payment identifiers.',
    observations: [['Analytics needs', 'Stable linkage of repeat purchases'], ['Restricted data', 'Raw account identifiers'], ['Control', 'Processing in a separate role']],
    decisions: [
      decision('What best supports stable joins while limiting raw identifier exposure?', ['Tokenize identifiers and isolate the token vault', 'Copy identifiers into every analytics export', 'Display fewer rows but leave underlying values visible'], 0,
        'Tokens can preserve joins while moving the mapping to a separately controlled vault. Masking can help displays but may be insufficient for exported data.'),
      decision('Which decision belongs to a data owner?', ['Choose permissible use and approve classification and retention policy', 'Replace the network router', 'Disable audit evidence to simplify cataloging'], 0,
        'Owners decide business use and risk. Custodians and operators implement controls and data handling.'),
    ],
  },
  'objective-3-4': {
    context: 'An inventory service can be unavailable for no more than two hours. The business will tolerate loss of up to 15 minutes of transactions.',
    observations: [['Current plan', 'Nightly backup and manual full rebuild'], ['Recent exercise', 'Rebuild took 4.5 hours'], ['Threat', 'Destructive modification may replicate']],
    decisions: [
      decision('Which proposal directly addresses both objectives?', ['Daily backup retention only', 'Frequent recoverable checkpoints plus a tested rapid recovery design', 'One live replica and no historical recovery point'], 1,
        'Recovery time needs a fast tested restore or failover path. Recovery point needs a recent usable copy that is protected from correlated destruction.'),
      decision('Which measurement verifies the recovery point?', ['The time between ticket creation and assignment', 'The amount of storage used by the backup', 'The time gap between last intact recoverable data and the disruption'], 2,
        'The recovery point objective is the tolerated amount of lost history, measured in time.'),
    ],
  },
  'objective-4-1': {
    context: 'A web portal needs HTTP requests filtered by application behavior, and the network needs an authenticated admission check for managed workstations.',
    observations: [['Web risk', 'Unacceptable application-layer requests'], ['Network risk', 'Unmanaged device plugged into an access port']],
    decisions: [
      decision('Which combination fits both controls?', ['Web application firewall and 802.1X network access control', 'DNS caching and disk defragmentation', 'Cable replacement and a stronger web server certificate only'], 0,
        'A WAF can make application-aware decisions. 802.1X supports port-based access control and can be integrated with endpoint posture.'),
      decision('Which email control describes what to do when aligned authentication fails?', ['BIMI logo publication', 'DMARC policy', 'Local disk encryption'], 1,
        'DMARC evaluates alignment using SPF or DKIM and communicates a sender-domain handling and reporting policy.'),
    ],
  },
  'objective-4-2': {
    context: 'A department retires an inventory system. The data owner requires retained transaction records and closure of unused accounts.',
    observations: [['Storage', 'Encrypted disks in decommissioned machines'], ['Records', 'Retention schedule and one preservation hold'], ['Accounts', 'Service identities still provisioned']],
    decisions: [
      decision('What should happen before storage sanitization?', ['Preserve the required records and verify the retained copy', 'Destroy the only copy to save space', 'Delete the retention documentation'], 0,
        'Document retention and hold obligations, verify preservation, then authorize disposal of the remaining media.'),
      decision('Which action completes the identity portion of retirement?', ['Continue service credentials for possible reuse', 'Transfer administrative credentials to the vendor', 'Remove or disable unused identities after checking dependencies'], 2,
        'Retirement includes access, keys, monitoring and inventory. Checking dependencies prevents accidentally disabling still-used functions.'),
    ],
  },
  'objective-4-3': {
    context: 'A team applies a patch after discovering a susceptible service in production.',
    observations: [['Original evidence', 'Affected version on two servers'], ['Change record', 'Patch succeeded on server A and timed out on B'], ['Potential impact', 'The service remains reachable']],
    decisions: [
      decision('When is it appropriate to close the remediation?', ['As soon as the change is approved', 'After confirming effective versions and retesting both applicable servers', 'When only the less important server passes'], 1,
        'Verification tests whether the weakness is gone from every affected asset. A change record describes an attempt and can contain partial failures.'),
      decision('How should an unpatchable server be tracked?', ['Assign an owner, time-limited compensating control, and review date', 'Mark it remediated as soon as a patch is scheduled', 'Delete the asset from inventory'], 0,
        'A managed exception retains the exposure, rationale and review obligations while the team reduces immediate risk.'),
    ],
  },
  'objective-4-4': {
    context: 'The SOC receives three thousand alerts per day for a scheduled account reconciliation job, while a few genuinely unusual actions also trigger the same rule.',
    observations: [['Legitimate task', 'One known service identity, fixed time and host'], ['Alerts', 'Duplicates across two collectors'], ['Existing visibility', 'Central log aggregation']],
    decisions: [
      decision('Which tuning approach preserves useful detection?', ['Disable all alerts for that operation', 'Restrict an exception to verified job characteristics and deduplicate correlated alerts', 'Delete historical job logs'], 1,
        'Narrow filters reduce known noise while preserving unexpected identities or contexts. Track detection quality after tuning.'),
      decision('Which platform primarily aggregates and correlates the logs?', ['SIEM', 'An offline password vault', 'A UPS'], 0,
        'Security information and event management brings events together for correlation, alerting and analysis.'),
    ],
  },
  'objective-4-5': {
    context: 'A support engineer needs production read access for today’s shift. Earlier transfers left users with roles that no longer match their duties.',
    observations: [['Role request', 'Read-only support, one shift'], ['Access review', 'Several stale privileges'], ['Account types', 'Normal and privileged access are separate']],
    decisions: [
      decision('Which provisioning approach is best?', ['Permanent access to a global administrator account', 'Shared privileged identity for the team', 'Approved time-limited read access with an individual identity'], 2,
        'Just-in-time access limits duration, and a scoped individual identity supports accountability.'),
      decision('What addresses the old permissions?', ['Review entitlements against role requirements and remove unnecessary access', 'Increase all existing privileges to equalize roles', 'Update the password policy only'], 0,
        'Access reviews identify privilege creep. Joiner, mover and leaver workflows prevent it from recurring.'),
    ],
  },
  'objective-4-6': {
    context: 'A team wants a system to correlate endpoint alerts and automatically isolate machines. It supports endpoints and high-availability production servers.',
    observations: [['False positives', 'Occur occasionally'], ['Production cost', 'Isolation can interrupt customer traffic'], ['Existing process', 'On-call approval for high-impact action']],
    decisions: [
      decision('Which guardrail fits this automation?', ['Permit unreviewed isolation across all assets', 'Use asset criticality, confidence thresholds and human approval where impact is high', 'Ignore the asset inventory'], 1,
        'Automate repeatable low-risk steps and add approval to consequential actions. Record preconditions and decisions for audit.'),
      decision('What should the team exercise before broad rollout?', ['Retries, idempotence, rollback, alerts and failure behavior on safe fixtures', 'Production-wide irreversible actions with no rollback', 'Only the visual appearance of the dashboard'], 0,
        'Operational safety depends on what happens when a step partially fails or repeats. Use a representative fixture and a controlled rollout.'),
    ],
  },
  'objective-4-7': {
    context: 'An on-call analyst confirms an ongoing incident from one managed workstation. The incident playbook permits targeted isolation and requires forensic notification.',
    observations: [['Analyst', 'Corroborated ongoing activity'], ['Workstation', 'Supports no safety-critical service'], ['Central case', 'Assigned incident lead']],
    decisions: [
      decision('Which immediate response fits the confirmed scope?', ['Quarantine the workstation through the approved control and notify the incident lead', 'Wipe it before recording what happened', 'Disable every identity in the organization'], 0,
        'Containment limits ongoing impact while maintaining the opportunity for evidence collection. Record action, time and scope.'),
      decision('What should a post-incident review add?', ['A decision to remove all remaining logs', 'Root cause, lessons, owners and deadlines for corrective action', 'Only the name of the person who opened the ticket'], 1,
        'A review connects the evidence and impact to accountable improvements and checks follow-through.'),
    ],
  },
  'objective-4-8': {
    context: 'An employee ID is linked to an unusual session, and a firewall recorded a large transfer. You need to assess whether the two records describe the same activity.',
    observations: [['Authentication', 'Device ID, account ID, UTC timestamp'], ['Network flow', 'Endpoints, ports, byte counts'], ['Application', 'Request IDs and file access audit records']],
    decisions: [
      decision('Which combination most directly links the claims?', ['Normalize time and join device, session and request identifiers across sources', 'Assume shared port 443 means the same user', 'Treat the byte count as a filename'], 0,
        'Link records using reliable identifiers and consistent time. Flow data alone lacks application identity and file details.'),
      decision('How should an exported log become evidence?', ['Edit original timestamps to be easier to read', 'Hash the preserved original, record collection details and track custody', 'Keep only a screenshot with no time reference'], 1,
        'Use preserved originals and document transformations performed on working copies. Integrity and custody support later review.'),
    ],
  },
  'objective-5-1': {
    context: 'Leadership wants removable media restricted. Technicians need an exact process for recording an approved temporary exception.',
    observations: [['Management decision', 'Require authorization'], ['Operator need', 'A repeatable step sequence'], ['Technician reference', 'Handheld scanner configuration']],
    decisions: [
      decision('Which documents express the rule and the repeatable steps?', ['An incident ticket and a network cable label', 'A policy and a standard operating procedure', 'A data snapshot and a vendor quote'], 1,
        'An approved policy sets expectation. An SOP states the workflow by which people apply it.'),
      decision('What makes the policy useful over time?', ['Assign ownership, review frequency and a path for exceptions', 'Keep multiple contradictory versions live', 'Make the only copy an informal note'], 0,
        'Governance artifacts need ownership and lifecycle controls so that decisions remain traceable.'),
    ],
  },
  'objective-5-2': {
    context: 'A service interruption costs an estimated $20,000 per occurrence. Historical data suggests one interruption every two years under current conditions.',
    observations: [['Single loss estimate', '$20,000'], ['Baseline occurrence frequency', '0.5 per year'], ['Decision', 'Control costs $4,000 yearly']],
    decisions: [
      decision('What is the baseline annualized loss estimate?', ['$40,000', '$20,000', '$10,000'], 2,
        'Annualized loss expectancy equals single loss expectancy times annualized rate of occurrence. $20,000 × 0.5 is $10,000 per year.'),
      decision('What else determines the treatment decision?', ['Residual impact, uncertainty, obligations and whether the control changes likelihood or consequence', 'The estimated loss alone, with every other constraint ignored', 'Only whether the control price is above $1,000'], 0,
        'Expected annual cost informs decisions. Risk appetite and regulatory or safety obligations can make other constraints decisive.'),
    ],
  },
  'objective-5-3': {
    context: 'A service provider will process sensitive employee records. Procurement needs assurance before signing and the ability to review controls later.',
    observations: [['Supplier', 'Claims independent assessment'], ['Contract draft', 'Contains uptime target but no audit rights'], ['Data', 'Processing location and subcontractors matter']],
    decisions: [
      decision('Which addition best supports continued assurance?', ['A documented right to audit and requirements for supporting evidence and incident notice', 'An availability target alone', 'A purchase order without security terms'], 0,
        'Contract rights and monitoring support assurance after onboarding. A service-level agreement on uptime handles a different obligation.'),
      decision('What should you check about the claimed independent assessment?', ['Company colors on the cover page', 'Scope, period, controls covered, exceptions and relevance to the service', 'Whether it is longer than the contract'], 1,
        'An assessment that excludes the proposed service or a subcontractor may not support the commitment you need.'),
    ],
  },
  'objective-5-4': {
    context: 'A user asks to erase their account, while legal has placed transaction records associated with a dispute under preservation hold.',
    observations: [['Privacy request', 'Verified identity'], ['Preservation', 'Specific transaction records under hold'], ['Ordinary retention', 'Disposal routinely scheduled']],
    decisions: [
      decision('What is the appropriate first action?', ['Delete every related record immediately', 'Record the request, preserve held records and route the conflict to authorized privacy and legal teams', 'Reject all future requests from the user'], 1,
        'Account rights and preservation obligations can coexist. Identify scope and lawful exemptions with authorized stakeholders before acting.'),
      decision('Which evidence shows continuing operation of the compliance process?', ['Only a verbal statement that staff know the policy', 'A retention schedule with request records, hold scope, authorized decisions and audit trail', 'Only a screenshot of the public privacy page'], 1,
        'Operational records show how controls were applied and support later review.'),
    ],
  },
  'objective-5-5': {
    context: 'An audit committee asks whether access reviews operated over the past year. Management supplies a policy and a single demonstration.',
    observations: [['Policy', 'Quarterly review is required'], ['Demonstration', 'One review performed today'], ['Risk', 'One operating unit may be excluded']],
    decisions: [
      decision('What would strengthen the assessment?', ['A representative sample across quarters and units with evidence of follow-up', 'Another copy of the same policy', 'A generic marketing brochure for the system'], 0,
        'Operating effectiveness requires evidence across the intended scope and period. Documentation supports design but does not by itself prove operation.'),
      decision('If the team commissions a penetration assessment, what defines its working boundaries?', ['The number of slides in the audit report', 'Written authorization and rules of engagement', 'The training schedule of the finance team'], 1,
        'Authorization, scope, allowed methods, schedule, contacts and stop conditions protect people and systems.'),
    ],
  },
  'objective-5-6': {
    context: 'A training program records high completion, but support staff still seldom report suspicious requests.',
    observations: [['Completion', '97% finished this year'], ['Reporting', 'Long delay before escalation'], ['Survey', 'Many staff cannot find the reporting button']],
    decisions: [
      decision('Which intervention best targets the weak behavior?', ['A longer annual slide deck with the same workflow', 'Introduce an easy reporting channel and practice it with targeted examples', 'Measure completion of last year’s course again'], 1,
        'Behavior improves when the desired action is both understood and easy. Target the actual barrier and rehearse it.'),
      decision('Which data checks whether the intervention helps?', ['Only email attachment size', 'Only the total count of employees', 'Time to report and quality of reports for comparable situations'], 2,
        'Behavior measures show whether a user can apply training. Interpret them with context and protect employee privacy.'),
    ],
  },
  'defensive-casework': {
    context: 'At 10:42 UTC a managed workstation’s endpoint monitor and firewall reported suspicious activity. Finance asks whether the team can contain it without interrupting other systems.',
    observations: [
      ['10:35 Identity', 'A contractor session remained active after its approved window'],
      ['10:42 Endpoint', 'WIN-27 reported bulk changes in an approved share'],
      ['10:43 Network', 'WIN-27 sent 1.2 GB through the proxy to a new destination'],
      ['10:44 Application', 'File export records contain a matching session ID'],
    ],
    decisions: [
      decision('Select the evidence that most directly links the file export to identity.', ['Join application export to authentication on session ID and time', 'Compare URL lengths', 'Use transfer bytes as an account identifier'], 0,
        'A shared stable session correlates user activity and the application event. Device identifiers and normalized timestamps provide additional corroboration.'),
      decision('Select the proportionate containment step.', ['Wipe WIN-27 and erase central logs', 'Isolate WIN-27 through the approved control and revoke the verified active session', 'Take payment services offline across the company'], 1,
        'Scope containment to verified evidence. Preserve the workstation and central records for investigation and verify that the activity stopped.'),
      decision('Select one useful recovery condition.', ['Allow the same session back because alerts are quieter', 'Wait until the weekly dashboard refreshes', 'Resume approved access after remediation, validation and owner sign-off'], 2,
        'Recovery follows validated remediation. Monitor for recurrence and document the residual risk and account ownership.'),
    ],
  },
};
