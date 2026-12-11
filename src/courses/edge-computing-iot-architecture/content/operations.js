import { intro, lab, practice, unit } from './lesson.js';
import {
  azureOffline, brski, cs2023, fogBook, mlOperations, nist800193, nist800213, nist8259a, nistFog,
  rats, rfc8576, satya, shadow, suit,
} from './citations.js';

export const trust = unit('device-trust', 'Device identity and trust',
  intro('trust-orientation', 'Why devices need their own identity', 'Explain what a device needs to prove throughout its working life.', [
    ['Give each node its own identity', 'A spare node and N07 share the password printed on the shipping label. The operator cannot revoke the spare without affecting N07. A per-device credential lets the operator admit, replace or retire one node at a time. Link the identity to its current owner and field location through the device lifecycle.'],
    ['Separate proof and permission', '**Authentication** establishes which device is talking. **Authorisation** defines what that device is allowed to do. A node may speak for its own sensor stream. A gateway may forward data from its assigned cluster. The regional operator separately controls changes to fleet policy.'],
    ['Understand what a key proves', 'A **private key** stays under the device’s control. A **public-key certificate** binds a public key to an identity through a signer that the receiver trusts. A configured **trust anchor** is a key or certificate from which the receiver starts checking that trust. The next lessons use these ideas to commission a new node and update it safely.'],
  ], [rfc8576, nist8259a]),
  practice('device-identity', 'Device identity and authentication', 'Design a way to authenticate gateway G3 and limit what it is authorised to report.', {
    teach: [
      ['Use one identity per physical device', 'Give each gateway a stable inventory identifier and a separate credential. An initial device identifier (IDevID) can be a factory-installed certificate. A locally significant device identifier (LDevID) binds a device to the operator’s domain. Record the relationship between device, site and valid credential so a replacement can be enrolled without sharing the old key.'],
      ['Prove possession and check scope', 'In mutual TLS, each endpoint verifies the other and each proves control of its own key. A **digital signature** lets a receiver check that a message came from the holder of a known key and that the signed contents are intact. Generate or keep a device key in hardware designed to prevent routine export where the platform supports it. After proof, enforce the cluster’s authorisation. Record the original node identity in forwarded readings.'],
      ['Check device state separately when needed', 'In remote attestation, an **Attester** produces Evidence about its state. A **Verifier** evaluates that Evidence against its policy. A **Relying Party** uses the Attestation Result for a decision such as admission to an update channel. Attestation is a claim about measured state under a trust model. Check how recently the Evidence was produced and which components it covers.'],
    ],
    example: ['Replace G3 while keeping readings attributable', 'Enrol the replacement with its own key and certificate. Assign that identity Cluster 3 ingestion permission and record the handover. Revoke the retired gateway’s permission. When N07 uploads through the replacement, the regional centre authenticates the gateway and still stores N07 as the observation origin.'],
    questions: [
      ['G3 proves possession of a valid key and sends a report for Cluster 4. What decision remains?', 'Check authorisation. If G3 can report only for Cluster 3, reject or quarantine the Cluster 4 report and record the discrepancy.'],
      ['Which role decides whether an attestation result allows a gateway to join the update channel?', 'The Relying Party makes that admission decision using its own policy and the Verifier’s result.'],
    ],
    check: ['Which record lets the fleet retire one gateway credential without affecting others?', ['A common fleet password', 'A per-device credential mapped to the inventory entry', 'The site’s upload rate'], 1, 'A distinct credential and inventory binding let the operator revoke or replace just that device.'],
    review: ['What does a successful mutual TLS session establish before application policy runs?', ['Both endpoints proved control of credentials accepted under the configured trust policy', 'Every reading was calibrated', 'The field device runs the latest software'], 0, 'The session authenticates the peers. Calibration and software state have separate evidence.'],
    sources: [nist8259a, brski, rats],
  }),
  practice('secure-provisioning', 'Secure device provisioning', 'Trace how a new gateway joins the operator’s domain and how to transfer its ownership.', {
    teach: [
      ['Start with the device and its assigned owner', '**Provisioning** gives an installed device its domain identity, permissions and configuration. In Bootstrapping Remote Secure Key Infrastructure (BRSKI), the joining device is the **pledge**. The owner’s **registrar** manages enrolment. A **manufacturer authorised signing authority** signs a **voucher** that tells the pledge which domain trust anchor to accept.'],
      ['Verify before writing permanent state', 'Use the factory identity to identify the pledge and validate the ownership assignment. The pledge validates the voucher and its binding before accepting the domain. The registrar then supports issuing the operator’s credential. BRSKI is a reference for connected devices with adequate resources. A small battery node may instead be commissioned on an approved local fixture before it goes into the field.'],
      ['Record the whole lifecycle', 'Record the inventory ID, installed credential, approved domain, site, assigned scope, commissioner and date. For ownership transfer, remove the previous operator’s authorisation, clear its local credentials and sensitive data under the documented process, then enrol for the new domain. Update the inventory and retain the transfer evidence.'],
    ],
    example: ['Commission a ridge gateway at the depot', 'The technician compares the factory identity with the purchase inventory, then requests enrolment through the basin registrar. With the verified voucher and issued local credential, the gateway can authenticate to its assigned service. The technician checks that the device can submit a synthetic Cluster 3 record and that its role has only Cluster 3 permission. They record those results before deployment.'],
    questions: [
      ['A replacement arrives with a valid factory credential but is absent from the basin’s ownership inventory. Should it join automatically?', 'Hold enrolment. The credential identifies the device. The registrar still needs an approved ownership assignment and an allowed device role.'],
      ['The manufacturer service is unreachable at a disconnected station. How can the operator prepare a supported device for installation?', 'Commission it using the approved connected depot workflow beforehand, verify the local credential and scope, then transport it with a retained inventory record.'],
    ],
    check: ['What does the voucher tell the joining pledge?', ['Which domain trust anchor to accept under the verified assignment', 'Its current battery percentage', 'Which readings already reached the cloud'], 0, 'The signed voucher binds the domain decision to the joining device.'],
    review: ['Which evidence should travel with a replacement node to the field?', ['A shared operator key on its label', 'Its physical location only', 'An inventory entry linking the device to its credential, site and authorised scope'], 2, 'That record supports enrolment, permission review and retirement.'],
    illustration: true, figureAfter: 'Verify before writing permanent state',
    sources: [brski, nist8259a, nist800213, rfc8576],
  }),
  practice('firmware-updates', 'Firmware and software updates', 'Design and review a signed, recoverable rollout for remote field devices.', {
    teach: [
      ['Verify the package before activation', 'A **signed manifest** describes the expected firmware image, compatible hardware and release version. Verify its signature using the device’s update trust anchor and check that the image matches the authenticated digest, a short value computed from its contents. Check compatibility and the allowed version policy before activation. **Anti-rollback** rejects versions below a committed security floor.'],
      ['Keep a recovery path during a trial boot', 'An **A/B update** uses two bootable slots. A runs the approved image while the updater writes and verifies B. The device tries B on reboot. Confirm B only after storage, sensors and local services pass health checks. A watchdog or failed trial may return to the previously approved slot. Advance the version floor with a recovery policy that still permits an approved fallback. Test power loss during download, write, boot and confirmation.'],
      ['Limit how many devices change together', 'A **canary** is a small initial cohort. Pick devices that cover real conditions, including a cold site and a weak uplink. Distribute the package in resumable chunks and schedule activation around sufficient power and safe operating windows. Halt expansion on failed checks or missing evidence. Record verified package identity, device version, trial result and recovery outcome. The same staged approach applies to signed gateway applications.'],
    ],
    example: ['Recover a valid release that fails its cold boot', 'One of four canary nodes boots the signed new image but fails its sampler self-check. The watchdog returns it to the previous approved slot. Three nodes confirm the new image. A policy that pauses on any canary failure holds the remaining 44 nodes. The operator investigates with the saved health and rollback evidence before approving another trial.'],
    questions: [
      ['A signed release targets a different hardware revision. What should this device do?', 'Reject activation. The manifest is authentic, but the compatibility conditions fail for this device. Report that decision.'],
      ['A trial starts during a cellular outage and its health report cannot reach the operator. When should the next cohort start?', 'Wait for the required evidence and review. A missing report cannot satisfy the rollout gate. The trial device follows the local confirmation or recovery policy.'],
    ],
    check: ['When should a trial image become the approved boot image?', ['Once the download starts', 'As soon as the image is signed', 'After signature and compatibility checks and a successful trial health check'], 2, 'Package checks establish eligibility. The trial checks whether the device can safely run it.'],
    review: ['A staged release has a confirmed canary regression. What is the next fleet decision?', ['Advance all sites before the link fails again', 'Hold the next cohort and preserve the trial and recovery evidence', 'Delete the last approved slot'], 1, 'Holding the rollout limits the affected cohort while the operator diagnoses the release.'],
    illustration: true, figureAfter: 'Keep a recovery path during a trial boot',
    ...lab('ota', 'Choose a signed release with a cold-start fault. Advance by one rollout stage, then compare staged and all-at-once exposure. Inspect which devices recover locally.', 'This deterministic exercise uses synthetic health outcomes and demonstrates a defensive update policy.'),
    sources: [suit, nist8259a, nist800193],
  }),
);

export const fleet = unit('fleet-operations', 'Fleets, observability and recovery',
  intro('fleet-orientation', 'Running devices you rarely see', 'Read a fleet view and explain which evidence supports its health claims.', [
    ['Start with the quiet gateway', 'Nobody has visited gateway G4 for five months. The operator needs to know what software it is running, when it last checked in and whether its stream data are arriving. A **fleet** is the set of managed devices. Its inventory tells the operator which devices should be reporting.'],
    ['Distinguish requested and applied changes', 'Desired state is the requested version of a configuration. Reported state is the version a device says it applied. For a gateway that has not been heard from, a new request stays pending. Keep the time and source of both records.'],
    ['Collect evidence that fits the link', '**Telemetry** is evidence sent from a remote device. A **metric** is a numeric measurement over time. A **log** records an event. A **trace** connects related steps such as local enqueue and archive commit. A **heartbeat** is a periodic sign of contact. These signals help choose whether to wait, recover remotely or schedule a site visit.'],
  ], [shadow, nist8259a]),
  practice('fleet-management', 'Device fleet management', 'Apply a versioned setting to a fleet and tell which devices changed.', {
    teach: [
      ['Represent the device you want and the one you have', 'A **device shadow**, also called a device twin, stores a representation of the device that remains readable while it is offline. Desired and reported settings can differ. A **delta** identifies desired fields still unmatched by the report. **Configuration drift** is a difference from approved configuration. Distinguish an expected pending change from a persistent mismatch.'],
      ['Make a change repeatable and bounded', 'Send the authorised setting with its version. A device validates the allowed range, applies the change together with the version and reports the applied state after restart if needed. Ignore older requests. In staged changes, a **cohort** is a named group selected for common hardware or conditions. Expand only after the current cohort produces the required evidence.'],
      ['Track eligibility as part of inventory', 'Record firmware, hardware revision, owner, link and site for each node. Avoid applying a power-hungry schedule to low-battery nodes. If a device cannot comply, record the reason and keep the last known applied version visible.'],
    ],
    example: ['Move part of the basin to storm sampling', 'Version 18 requests a 10-second interval on four test nodes. Two report applied version 18, one reports version 17 and one has not checked in. The dashboard shows two confirmed, one mismatched and one unknown. The fleet operator checks the latter two before extending the setting to the remaining nodes.'],
    questions: [
      ['A version 17 request arrives after version 18 has been confirmed. What should the device report?', 'Keep 18 and report it as applied. An older message should not revert a newer setting.'],
      ['A low-battery node rejects the requested rate. What information helps the operator respond?', 'Keep the current applied version and record the requested version, rejection reason and age of the report.'],
    ],
    check: ['Which state proves that a sampling interval has been applied?', ['An up-to-date device report of the applied version', 'The desired update alone', 'A job queued for delivery'], 0, 'The report comes from the application path on the device.'],
    review: ['How does an operator distinguish offline devices from nodes that confirmed a rollout?', ['By sorting the same desired version', 'By comparing applied version with last report time for each device', 'By grouping them by latitude'], 1, 'The version answers what happened, and report age tells how current that evidence is.'],
    illustration: true, figureAfter: 'Represent the device you want and the one you have',
    sources: [shadow, nist8259a],
  }),
  practice('edge-observability', 'Edge observability', 'Budget health telemetry and expose stale evidence when a link or sensor goes quiet.', {
    teach: [
      ['Measure what each hop can see', 'Record last observation, last contact and last committed upload separately. A fresh gateway heartbeat only shows that its heartbeat path worked. Track node silence, sample quality, local queue depth and oldest undelivered age. The regional service marks old evidence stale or unknown according to its own thresholds.'],
      ['Reserve a budget for small, useful signals', 'A health report should fit a known byte budget. Send counters and latest status regularly, and keep detailed logs locally for bounded retention. Use a shared record ID to connect receipt, spool and archive logs when tracing failures. Prioritise unusual events and summarise repetitive ones.'],
      ['Track defensive state changes', 'NIST calls out **cybersecurity state awareness** as a device capability. Track outcomes such as a credential rotation, a blocked update and a recovery boot, with times and device IDs. Limit access to those records and omit credentials from logs. Define a separate alert for missing evidence.'],
    ],
    example: ['Budget a health record', 'A 120 B health record every 5 minutes gives 288 records per node per day. Across 48 nodes that is 1,658,880 B/day before headers and retries. The inventory says N12 should check in every 5 minutes. If its last observation is a day old while its gateway reports now, investigate the node or field hop first and show N12 as stale.'],
    questions: [
      ['A gateway reports its queue has 5,000 records. What additional value helps determine urgency?', 'The age of the oldest undelivered record, measured against the freshness target. Also separate urgent records from bulk history if their targets differ.'],
      ['One 200 B heartbeat per hour from each of 48 nodes costs how much payload per day?', '200 × 24 × 48 = 230,400 B per day before overhead.'],
    ],
    check: ['A green gateway sent a heartbeat just now. N12’s last observation is a day old. What label fits N12?', ['Confirmed healthy', 'Stale observation', 'Confirmed retired'], 1, 'Gateway reachability and node observation freshness are separate measurements.'],
    review: ['Which record helps trace one observation across the gateway and cloud archive?', ['A stable observation ID present in both logs', 'The gateway model number only', 'The latest daily byte count'], 0, 'A shared ID connects the lifecycle steps for that observation.'],
    sources: [nist8259a, azureOffline, nistFog('§2.5 Manageability')],
    refreshers: [['observability-reliability-engineering', 'traces-and-dependencies', 'Review how identifiers connect evidence across services.']],
  }),
  practice('fault-tolerance-and-recovery', 'Fault tolerance and recovery', 'Keep the sampler safe during gateway failure and verify what recovery restored.', {
    teach: [
      ['Keep immediate action close to the stream', 'A **watchdog** restarts a device when progress stops. A **safe state** defines what an actuator should do when control is uncertain. For Alder Basin the last approved local rule can still start the sampler. Persist a start record with a stable action ID and check the actuator’s state before repeating an uncertain action after reboot.'],
      ['Place backups in different failure domains', '**Redundancy** supplies another component for the same job. **Failover** moves the job to it. A **failure domain** is the set of resources affected by the same fault. Two gateways sharing one solar controller can both fail on the same supply **brownout**, a fall in supply voltage. Separate power or keep an independent local mode. Deduplicate telemetry from overlapping sessions.'],
      ['Prove restoration before declaring the incident over', 'A recovery runbook states how to detect faults, switch modes and verify restoration. Check local function first, then that the archive sees fresh data. Reconcile pending records and record gaps, version changes and actions. Rehearse at a bench or during a planned maintenance window before storm season.'],
    ],
    example: ['Recover from a ridge power drop', 'G3 restarts after a brownout. Node N07 keeps its local trigger and records a sampler action during the gap. G3 validates its database, resends committed pending IDs and checks fresh node contact. The archive deduplicates repeated IDs. The operator compares the local sampler log with the exported action and records the gap before closing the incident.'],
    questions: [
      ['Two backup gateways use the same uplink modem. What outage will fail both?', 'A modem or upstream link outage. Separate the modem or choose an independent data path if that failure must be tolerated.'],
      ['What observations would prove that a restored gateway is catching up?', 'Look for fresh node data, a falling oldest-pending age or backlog, and archive acknowledgements matching the retained ranges.'],
    ],
    check: ['Which sampler design still meets its target if the gateway hangs?', ['Run the trigger and permitted action on the node', 'Wait for the cloud to promote a replacement', 'Raise the gateway’s CPU frequency'], 0, 'The local trigger needs neither the gateway nor the cloud link.'],
    review: ['Which result is sufficient evidence to close the ingestion portion of recovery?', ['The gateway pings', 'The status page shows its last uptime', 'Fresh observations commit and every older range is received or accounted for as a gap'], 2, 'Recovery covers recent operation and the retained history.'],
    sources: [nist800193, azureOffline, nistFog('§2.5 Autonomy')],
    refreshers: [['infrastructure-cloud-architecture', 'ha-and-failure-domains', 'Review which components a shared failure can remove.']],
  }),
);

export const systems = unit('edge-systems', 'Hybrid systems and trade studies',
  intro('systems-orientation', 'Putting the tiers together', 'Prepare a design decision that connects the field case to budget and operations.', [
    ['Give the basin authority a decision', 'Alder Basin needs a funded design that works through a storm. A **trade study** compares choices against the same requirements and assumptions. In the final unit you will compare designs, keep links and costs visible, and record which observations would change the choice.'],
    ['Draw the paths people approve and data travels', 'The **data plane** carries readings, estimates and archives. The **control plane** carries policy, permissions, versioned configuration and update decisions. Some control rules must already be present on the device when its link fails.'],
    ['Leave a record the next team can read', 'A **decision record** names the problem, assumptions, options, result and evidence to revisit. Use a row for each workload. Add budgets for time, storage, energy, link and money. State how each critical requirement was checked.'],
  ], [nistFog('§§2.1–2.5'), fogBook('ch. 1 IoT and New Computing Paradigms')]),
  practice('hybrid-edge-cloud', 'Hybrid edge/cloud systems', 'Design a local inference loop with regional training and traceable feedback.', {
    teach: [
      ['Divide jobs by inputs and availability', 'A **hybrid** design runs some jobs locally and others in the regional centre. The gateway evaluates smoke images and issues local advisory evidence during a backhaul gap. The cloud combines observations across clusters and trains on a larger labelled archive. Name each dependency and mark the regional products that age during an outage.'],
      ['Version the whole inference package', 'The control plane approves a package with model version, preprocessing, threshold, compatible runtime and fallback. The data plane carries observation IDs, model scores, health outcomes and selected raw inputs. An estimate links to the model and preprocessing versions. An alert links to the estimate and approved threshold rule.'],
      ['Close the loop with feedback you can audit', 'Have reviewers label a sample of both flagged and unflagged images, with weather, time of day and camera site. Sending only suspected smoke obscures missed events and biases retraining. Validate the next package on held-out field conditions and test it alongside the old package before changing the active version.'],
    ],
    example: ['Keep model v8 explainable', 'G3 records image G3-42, estimate 0.87 from v8 and a local advisory from rule R3. During the outage, it retains one review image and the estimate metadata. On reconnect an analyst labels G3-42 as fog. Keep that label with the source image and use it in a future training split without overwriting the original estimate.'],
    questions: [
      ['Which part of the system can continue if only the regional training service fails?', 'On-site inference with the last approved package, assuming the local camera, runtime, power and policy are available. New model training and approval can wait.'],
      ['Why keep a sample of low-score images for review?', 'It provides evidence about false negatives and changing field conditions that a high-score-only sample would miss.'],
    ],
    check: ['Which item belongs on the control plane?', ['A raw stream-stage observation', 'An approved model package and its activation rule', 'A stored camera image'], 1, 'The package and rule direct what the gateway should run.'],
    review: ['Which evidence lets an analyst reconstruct an old alert after the model has changed?', ['Only today’s model version', 'Only the location of the camera', 'The original record ID, estimate and versions of its model and rule'], 2, 'That provenance ties the alert to the inputs and the decision used at the time.'],
    illustration: true, figureAfter: 'Version the whole inference package',
    sources: [nistFog('§2.1'), satya, mlOperations],
  }),
  practice('restricted-networks', 'Restricted-network and disconnected environments', 'Choose a compliant exchange path for a station with limited or no connectivity.', {
    teach: [
      ['Read the actual boundary', 'A **restricted network** limits which traffic and services are allowed. A partner station permits an **outbound-only connection** to its approved relay. The gateway initiates the connection and receives responses through it. The design has no dependency on remote systems initiating a connection to the gateway.'],
      ['Plan disconnected transfer as a documented job', 'An **air gap** means no normal network path crosses a boundary. If policy permits, an approved courier or **data mule** physically transports a reviewed export. State which IDs and hashes it carries, who authorises the transfer, how the destination acknowledges receipt and what happens when a delivery is missed. The same accountability applies to packages imported through an approved process.'],
      ['Export only allowed data', '**Data residency** specifies where data must remain or be processed under an agreement or policy. The site might retain images internally and release hourly counts with quality flags. Keep a documented schema and approver for the export. Verify the receiving service meets the agreement before enabling a new data route.'],
    ],
    example: ['Export hourly water quality to a partner relay', 'The station retains its raw measurements and queues approved summaries. Every two hours it opens a session to its relay, sends stable summary IDs and waits for a durable acknowledgement. If the relay is unavailable, the site keeps the backlog to its approved limit. During a permitted weekly physical transfer, the receiving operator checks the export manifest and records which ranges arrived.'],
    questions: [
      ['The partner permits outbound HTTPS to one relay. How could the gateway receive a reviewed configuration?', 'Have it ask for a signed approved package through its outbound session if policy permits. Apply it locally under the same compatibility and trial checks.'],
      ['A site may never export raw images. How can analysts still review a smoke classifier’s performance?', 'Review labelled examples on site and export allowed aggregate evaluation counts by condition with the model version and sample size.'],
    ],
    check: ['An air-gapped site has a permitted weekly physical export. What provides evidence of receipt?', ['The courier leaves the site', 'The disconnected device can ping the relay', 'The destination verifies and acknowledges the allowed record ranges'], 2, 'A received manifest and acknowledgement let the sender account for retained and missing ranges.'],
    review: ['Which action preserves an agreement that raw camera images remain at the site?', ['Upload images when utilisation drops', 'Run inference on site and send only the approved summaries', 'Temporarily export the last month’s images'], 1, 'The choice of product and boundary enforces the agreed location of raw records.'],
    sources: [nist800213, nistFog('§2.5'), cs2023('NC-Reliability and SEC-SEP')],
  }),
  practice('edge-economics', 'Edge infrastructure economics', 'Compare feasible designs over the same interval and find the assumption that changes the choice.', {
    teach: [
      ['Screen for feasibility before comparing costs', 'A design that misses the five-second local trigger deadline is outside the feasible set. Compare options that meet the same deadlines, retention and outage requirements. Give central analysis and reviews the same scientific quality target across options.'],
      ['Count purchase and recurring costs', '**Capital cost** is an upfront investment such as a gateway or panel. **Operating cost** recurs for backhaul, power, support and visits. **Amortisation** spreads an upfront cost across a chosen service life for comparison. Total cost of ownership includes acquisition, operation, replacement and disposal. State the time horizon, what costs are excluded and how you treat the value of money over time.'],
      ['Find which uncertain inputs matter', 'A **sensitivity analysis** changes one or more assumptions and recalculates. Try the measured range of upload rates, the number of site visits and the lifetime of the solar battery. Compare a regional route with a local route at the same expected alert quality. For a break-even link price, divide extra monthly local cost by monthly gigabytes saved.'],
    ],
    example: ['Compare local and remote camera classification', 'Two cameras would upload 345.6 MB/day in raw images to the regional classifier. Local inference sends 6.336 MB/day of results and review images, saving 339.264 MB/day or 10.178 GB in 30 days. At a synthetic 8 currency units per GB, the saving is about 81.42 units per month. An extra 600 units upfront spread across 36 months is 16.67 per month. With another 20 per month in site support, local processing breaks even near 3.60 units/GB. Test the outage and power requirements alongside that cost.'],
    questions: [
      ['A gateway upgrade costs 360 units and lasts 36 months. Extra support is 8 units per month. What recurring saving breaks even?', '360 ÷ 36 + 8 = 18 units per month over that comparison horizon.'],
      ['Local inference appears cheaper, but its winter energy budget comes up short and there is no approved reserve. What is the design decision?', 'Treat this option as infeasible as stated. Size a reserve or reduce the load, then recalculate both the energy margin and cost for the revised option.'],
    ],
    check: ['A design adds 40 units/month and saves 10 GB/month. What synthetic link price breaks even?', ['4 units/GB', '0.25 units/GB', '400 units/GB'], 0, 'The monthly costs match at 40 ÷ 10 = 4 units per GB.'],
    review: ['Which uncertainty can reverse a cost result based mostly on avoided site visits?', ['The name of the site', 'The font on a status display', 'How often the design actually requires a visit'], 2, 'Visit frequency changes the expected operating cost and should be included in sensitivity analysis.'],
    ...lab('placement', 'Compare cloud and gateway smoke processing with the same flood trigger. Change the price per GB and record the savings before adding hardware and visit costs.', 'This lab prices payload only, over a 30-day month, with synthetic currency units.'),
    sources: [fogBook('ch. 1 IoT and New Computing Paradigms'), satya, nistFog('§2.3')],
    refreshers: [['infrastructure-cloud-architecture', 'cost-and-utilisation', 'Review cost drivers and resource use.']],
  }),
);
