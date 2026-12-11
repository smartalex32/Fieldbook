import { intro, practice, refresher, unit } from './lesson.js';
import { dataLevels, ecss, iadc, openMct, seHandbook, soa } from './citations.js';

export const readiness = unit('readiness-and-automation', 'Readiness and automation',
  'Rehearse operations with realistic interfaces, preserve configuration and assign authority to automation.',
  intro('readiness-orientation', 'How a team becomes ready', 'Name the evidence a readiness review should ask for before a first contact.', [
    ['Practise before the first live pass', 'Launch is three months away. The team must show that controllers, station staff, procedures and tools work together. A rehearsal is a timed practice run with real roles and decisions. A simulator represents selected spacecraft behaviour so the team can practise without a live vehicle.'],
    ['Ask how closely the test matches the job', 'Fidelity means how closely a test represents particular real behaviours. A simulator can reproduce packet contents and omit delays. That makes it useful for checking conversions but weak for testing timeouts. Validation asks whether the setup is suitable for the decision it supports.'],
    ['Bring evidence to the review', 'In a readiness review the team presents the procedures and versions exercised, the reviewed results and the remaining risks. A useful result states what the team observed, where assumptions entered and who owns the open actions.'],
  ], [ecss('§§5.5–5.7 Operations teams, validation and configuration'), soa('§11.7 End-to-end communications and compatibility testing')]),
  practice('simulation-and-rehearsal', 'Simulators and rehearsals', 'Design rehearsal cases that test nominal execution, failure handling and human coordination.', {
    outcome: 'Design an outage rehearsal with expected responses and identify which evidence must be refreshed when an interface changes.',
    teach: [
      ['Choose a setup for the question', 'A spacecraft simulator can produce expected state and messages from test inputs. A system validation test exercises people, procedures and equipment as an integrated system, often using representative flight hardware or software. An end-to-end compatibility test checks the path through radio, station equipment, network and centre. Use the minimum setup that actually represents the behaviour under test.'],
      ['Verify the model and validate the exercise', 'Verification checks that the model implements its intended rules. Validation checks that those rules and test conditions are adequate for the decision at hand. To test lost acknowledgement recovery, make the simulator commit the request, withhold the response and require operators to use later evidence. A successful nominal run gives little evidence about that branch.'],
      ['Observe decisions as well as telemetry', 'During a rehearsal give each role its normal tools and timing. Inject a plausible contact loss or clock discrepancy and let the team respond using the approved procedures. Capture messages, timestamps, decisions and debrief findings. Assign each finding an owner and a repeat test. Flight qualification needs separate evidence from the appropriate hardware, software and assurance processes.'],
    ],
    examples: [['Design an end-to-end interrupted pass', 'Give the station a nine-minute contact, fail the centre network after four minutes and retain frames locally. The team should recognise stale status, hold new commands, preserve original frame times when the network returns and identify the next viable booking. Compare earliest and latest timestamps, total unique frames and the decisions recorded by the controller. Repeat after correcting any failed criterion.']],
    questions: [
      ['A simulator always returns a response within 100 ms. What must change to test a 3 s no-response branch?', 'Inject a committed operation with no response before 3 s. Verify that the workflow checks the later operation state and follows the agreed hold or retry path.'],
      ['Packet decoding passes in a local simulator. Which test addresses compatibility with the partner station?', 'An end-to-end compatibility test through the representative antenna path, station equipment, provider network and mission system, using the agreed profile.'],
    ],
    check: ['What evidence validates a rehearsal for station outages?', ['An outage drill with expected operator and data responses checked', 'A nominal contact replay with expected telemetry responses checked', 'A failure list matched to the correct simulator software version'], 0, 'The exercise has to represent the outage and test the behaviour it is meant to support.'],
    review: ['An old rehearsal used a different station interface version. What must the readiness team do?', ['Record the change and test the affected station interface', 'Reuse the old run if its outcome met the previous criteria', 'Retest internal procedures and retain the interface result'], 0, 'Readiness evidence is tied to the versions and interfaces actually exercised.'],
    sources: [ecss('§§5.5–5.7 Team preparation, validation and configuration management'), soa('§11.7 End-to-end communications and compatibility testing')],
    relevance: refresher('modeling-simulation', 'verification-and-validation', 'Review verification and validation for a general simulation.'),
    minutes: 29,
  }),
  practice('ground-software-architecture', 'Ground software architecture', 'Draw the interfaces and configuration boundaries needed to reproduce an operations decision.', {
    outcome: 'Identify the software, data definitions, and versions needed to replay a decision from archived observations.',
    teach: [
      ['Separate responsibilities by evidence', 'Ground software has components for contact planning, monitoring and control, flight dynamics, station interfaces, science processing and archiving. An interface defines the data and behaviour two components agree on, such as time units, frame quality and what to do on duplicates. The operations database makes command fields, telemetry calibrations and limits available from one versioned source.'],
      ['Release related configuration as a baseline', 'Configuration management tracks versions of software, schemas, calibrations, limits and procedures. A baseline is the approved set that works together. Validate a new baseline with captured, synthetic and edge-case data. During rollout retain the old definitions for historical samples and a tested route back when one system cannot consume the new revision.'],
      ['Reuse components where the contract fits', 'NASA’s Open Mission Control Technologies (Open MCT) project supplies tools for visualising mission data. A display can often reuse these components while operators still own the meaning of parameters and limits. Where a service is new, test its boundary for delayed, missing, repeated and out-of-order evidence. Log decisions with the parameter and procedure versions.'],
    ],
    examples: [['Release a calibration change', 'A battery calibration changes in version 8. Validate representative counts against the new curve in the archive replay and console. Publish the version together with its operating limits and effective interval. A sample from before the change still uses version 7. Check the archive and console agree for samples on both sides of the boundary.']],
    questions: [
      ['Two displays compute different temperatures from the same count. Which evidence do you collect first?', 'The raw sample, source identity and time, plus the calibration and software versions used by both displays. This distinguishes presentation differences from inconsistent conversions.'],
      ['A station interface can redeliver overlapping frames on reconnect. What belongs in its test contract?', 'Specify identity and time rules, replay markers and preserved original timestamps. Exercise duplicates and confirm that users see fresh status separately from replay.'],
    ],
    check: ['Why record a configuration baseline alongside a run?', ['To confirm every raw observation is within limits', 'To identify the exact definitions and software used', 'To show the same commands run on any configuration'], 1, 'A baseline makes the run’s conditions available for reproduction and review.'],
    review: ['Which release is ready to ship together?', ['Updated telemetry units with existing limits checked on test data', 'An updated packet profile with only the archive consumer checked', 'Compatible definitions and consumers checked on the approved baseline'], 2, 'A coordinated baseline avoids interpreting the same data with mixed rules.'],
    sources: [ecss('§5.7 Operational configuration management and §6.4 Verification'), soa('§§11.5.3 and 11.6.1 Ground and mission operations software'), openMct],
    illustration: true,
  }),
  practice('mission-automation', 'Automating routine operations', 'Specify an unattended pass workflow with guards, evidence and escalation.', {
    outcome: 'Choose an approved hold when an input is missing and specify how to verify an external action after a restart.',
    teach: [
      ['Automate a bounded sequence', 'Lights-out operations are routine activities that run without a person continuously staffing the console. A scripted pass can acquire a booking, check that the station is ready, receive health data and log the result. Specify what starts each step, evidence required to continue and when to stop.'],
      ['Make guards actionable', 'A guard is a condition checked before a step may run. Test freshness, mode, approved plan version and the control authority for each mission. Treat unknown input as a named branch. Escalation moves control to someone authorised to judge an unexpected situation, with the evidence and the decision deadline already assembled.'],
      ['Preserve evidence across interruptions', 'Use one operation identity across a retry so the ground records refer to the same intended effect. Where a remote effect might have occurred, inspect the recorded result or fresh state before retrying. Log what started, whether acceptance or completion was observed, and why a guard or escalation acted. Check that a restart recovers state instead of silently replaying the whole pass.'],
    ],
    examples: [['Make a missing update stop a routine uplink', 'The teaching script needs an approved plan, station ready and a battery sample no more than two minutes old. The plan and station are ready, but the latest sample is seven minutes old. The workflow records the stale guard, leaves the uplink on hold, continues receiving and notifies the on-call controller with the next contact time. The failed guard and the decision are both in the log.']],
    questions: [
      ['An unattended step times out after the request may have run. What evidence should the workflow request before retrying?', 'Look for reports under the same operation identifier and check current spacecraft state. Follow the approved retry rule for an ambiguous result.'],
      ['What should the escalation include when the health sample is stale?', 'The sample time, validity rule, affected activity, state of the contact and when the next decision is due.'],
    ],
    check: ['Which automated outcome fits a missing required input?', ['Proceed using the last plan that passed validation', 'Replace the input with the last accepted value', 'Log the missing input and take the approved hold'], 2, 'The guard cannot establish the precondition without valid evidence.'],
    review: ['Which drill best checks recovery across a controller restart?', ['Restart after a confirmed reply and replay the next planned action', 'Restart before the reply and reconcile whether the action took effect', 'Restart before the first request and check the selected plan version'], 1, 'That drill exercises an ambiguous boundary where a blind retry can repeat an effect.'],
    sources: [ecss('§§5.6–5.8 Validation, configuration and execution'), soa('§11.9.3 Scheduling and mission operations software')],
  }),
);

export const fleet = unit('fleet-science-and-end-of-life', 'Fleets, science and end of mission',
  'Plan shared services, deliver useful science and retain the means to close a mission responsibly.',
  intro('fleet-orientation', 'Beyond one spacecraft', 'Explain how shared services and end-of-life commitments change the daily plan.', [
    ['Share a service without sharing state', 'Larkspur-B may join the mission next year. A fleet is a set of vehicles operated together. A constellation usually has a planned arrangement of vehicles to provide a combined service. Several spacecraft can share antennas and consoles, while each keeps its own identity, limits and records.'],
    ['Tie tasks to science return', 'Science return is the usefulness of the delivered evidence for its intended purpose. For flooding, an image needs actual coverage, usable measurements, known quality and delivery while responders can act. More acquisitions can be wasted if processing, weather or downlink makes them unusable.'],
    ['Plan past the last useful image', 'End-of-mission work includes checking remaining spacecraft resources, completing the approved disposal process, preserving data and retiring ground services. Save the capacity and authority to do that work in the daily plan.'],
  ], [ecss('§§5.8–5.9 Operations execution and disposal'), soa('§§11.4 and 11.6 Ground services and centres')]),
  practice('multi-spacecraft-operations', 'Operating several spacecraft', 'Resolve a shared-service conflict and preserve spacecraft identity through every decision.', {
    outcome: 'Resolve a contested contact using a mandatory reporting interval and bind the approval to the intended spacecraft and configuration.',
    teach: [
      ['Carry the identity at each boundary', 'Tracking, jobs, queues and products need an explicit spacecraft identifier and configuration revision. Keep mission and spacecraft identity in command approvals and action logs. A shared console should show which spacecraft is selected and bind approvals to that identity. Two fleets may use the same local parameter number for different measurements.'],
      ['Allocate the scarce service explicitly', 'Fleet planners may share antennas, downlink processing and staff. Compare minimum contact needs, product deadlines, recorder fill and available alternatives. One terminal may need a turnaround before another mission uses it. Apply a shared policy before resolving a conflict, and tell both teams which requests were displaced.'],
      ['Watch by exception with coverage for escalation', 'Staffing by exception means the team watches combined health indicators and opens an individual spacecraft when its state requires attention. Assign ownership of each alert. During correlated outages, several alerts may point to the same shared service. Plan for simultaneous events that exceed the capacity of one person.'],
    ],
    examples: [['Resolve a 10:00 antenna conflict', 'Larkspur can move a routine science contact to Calder at 11:30 and stay below its recorder limit. Wren would go 14 hours without a health report if it misses Highmoor, above its 12-hour rule. Book Wren at Highmoor, move Larkspur to Calder and check the resulting latency. Tell both teams and record the two updated plan versions.']],
    questions: [
      ['Larkspur and Larkspur-B use parameter 77 for different values. Which fields identify the correct interpretation?', 'Use spacecraft identity, the operational database revision that applies at the sample time, and the parameter number.'],
      ['Two spacecraft lose downlink just after a common processing update. Where should the first comparison look?', 'Compare station receipts with the shared processor’s input and output evidence. The shared change is a candidate, while independent contact logs can test where receipts stopped.'],
    ],
    check: ['What is a hard reason to prefer one contact during a shared conflict?', ['It was entered before the competing request', 'It can return more data during the same window', 'It meets a mandatory health-report interval'], 2, 'Every feasible plan must satisfy the health-report rule.'],
    review: ['Which fields help prevent a plan authorised for one spacecraft being applied to another?', ['A fleet name and the location of the control console', 'The station identifier and the contact start time', 'The spacecraft identity and approved configuration'], 2, 'The action matches the exact spacecraft and configuration in the approval.'],
    sources: [ecss('§§4.2–4.3 Roles and systems, §5.8.2 Scheduling'), soa('§§11.4 and 11.9.3 Services and scheduling')],
  }),
  practice('payload-and-science-operations', 'Payload and science operations', 'Choose observations and quality reports that serve the customer within spacecraft constraints.', {
    outcome: 'Use coverage, quality flags, and delivery time to decide whether a flood product meets the customer’s need.',
    teach: [
      ['Translate the request into an acquisition', 'A science request names the area, time range, measurement and acceptable quality. An acquisition plan chooses when and where to use the instrument. Payload mode selects settings such as exposure, spectral bands and acquisition rate. Those settings determine volume, thermal and energy costs. Cloud cover is a prediction before imaging and quality evidence afterward.'],
      ['Keep calibration distinct from science', 'A calibration campaign measures a known site or reference to check sensitivity and geometry. Record its time, mode and applicable coefficients. A quality flag tells users a specific limitation, such as cloud, saturation or an absent strip. A calibrated sample can still be unsuitable for a water estimate.'],
      ['Decide with the mission and science teams', 'The science centre sets product and acquisition priorities. The mission centre checks health, contact and resource constraints. Where the requested repeat rate will overflow the recorder or exceed the latency budget, offer a smaller target, a better-timed station pass or an honest coverage window.'],
    ],
    examples: [['Select an acquisition that can be delivered', 'A six-minute strip at 100 Mbit/s uses 36 Gbit. The next contact has only 24 Gbit of science allowance before the six-hour deadline. A four-minute strip uses 24 Gbit and can cover the priority river segment in the teaching case. Agree the smaller coverage with the science centre, then flag clouds and any omitted regions in the product.']],
    questions: [
      ['One target is likely clear and can be delivered in time; a higher-priority target is predicted clouded. What record should accompany the choice?', 'Record the forecast’s quality, coverage and time limits, the relative science priorities and who decided. Check actual cloud once data arrive.'],
      ['An instrument configuration was changed after calibration. What should happen before publishing a converted result?', 'Check that the calibration applies to the new configuration, or obtain a new validated calibration and record its version.'],
    ],
    check: ['A cloud flag prevents a reliable water estimate. What does that pixel contain for users?', ['A verified dry sample with a usable estimate', 'An observation flagged as unsuitable for the estimate', 'A substitute estimate from a different acquisition'], 1, 'The flag explains why the observation cannot support the usual interpretation.'],
    review: ['Which conditions make a flood product meet its stated purpose?', ['Coverage and quality meet targets by the deadline', 'The acquisition collects the largest data volume', 'The plan schedules the requested acquisition time'], 0, 'The intended user needs valid evidence at a useful time.'],
    sources: [ecss('§4.3.3 Payload operations and data system'), soa('§11.6 Mission and science operations centres'), dataLevels],
  }),
  practice('end-of-life-operations', 'Ending a mission responsibly', 'Evaluate an extension decision and specify the evidence needed for space and ground close-out.', {
    outcome: 'Check whether an extension leaves enough resources for disposal and identify the records to retain at close-out.',
    teach: [
      ['Reserve enough capability to close', 'A mission extension spends resources after the original plan. Before extending, check the bounds on battery health, communications, spacecraft control and any resources needed for disposal. A disposal manoeuvre is a planned change of orbit or trajectory to support the approved end state. Current mission-specific authorisations and responsible authorities establish the applicable requirements.'],
      ['Work from the approved disposal plan', 'The Inter-Agency Space Debris Coordination Committee (IADC) treats the region up to 2,000 km as protected low Earth orbit. Its 2025 guideline prefers direct re-entry where applicable, then a suitable decay orbit with lifetime as short as practicable and at most 25 years. It gives a 90% minimum recommended success probability and a goal of at least 99%. Requirements applicable to a mission may be tighter. Passivation means removing or making safe stored energy that could cause a later breakup. Preserve evidence that the approved disposal and passivation steps achieved their intended state.'],
      ['Close the ground segment on purpose', 'Record final spacecraft state, procedures executed, expected follow-up and any issues still open. Deliver science products and preserve archival inputs, software and metadata for later reprocessing. Transfer responsibilities, end station bookings, revoke obsolete access and retire services after retention and availability obligations have been addressed.'],
    ],
    examples: [['Decline an extension with weak close-out margin', 'Mission planners estimate a deadline for retaining reliable control before winter. Two more imaging cycles would consume the only recovery margin in the team’s disposal plan. Keep that margin and end acquisition early. Book the final links, preserve the last valid orbit and resource estimates, finish the science archive and report actual disposal evidence against the approved plan.']],
    questions: [
      ['What evidence belongs alongside a statement that the disposal objective was met?', 'Include the approved requirement, final tracking or other required state evidence, its time and uncertainty, and the responsible review. Preserve any open obligations.'],
      ['The last science image was distributed. Which ground tasks may remain?', 'Final telemetry retention, catalogue and processing documentation, access and service retirement, station contract closure and later tracking responsibilities can still be due.'],
    ],
    check: ['Which margin matters before accepting a mission extension?', ['Resources and control reserved for disposal', 'Instrument time available for additional science', 'Station time available for routine contacts'], 0, 'The extension is feasible only if the mission can still meet its close-out obligations.'],
    review: ['How should a team treat the 25-year figure from the 2025 IADC document?', ['Apply it as the default even where a stricter rule governs', 'Use it as the target lifetime whenever disposal is possible', 'Apply it alongside the mission’s governing requirements'], 2, 'The guideline asks for as short a residual lifetime as practicable within the stated maximum. Governing mission requirements still apply.'],
    relevance: refresher('systems-engineering', 'operations-retirement', 'Review the operations and retirement phase. Further study includes Spacecraft Systems Engineering and Space Environment & Space Weather.'),
    sources: [iadc('§§3.3, 3.4.1, 5.2.1 and 5.3.2'), ecss('§§5.9 and 6.6 Space and ground segment disposal'), seHandbook('§3 Phase F Closeout')],
  }),
);
