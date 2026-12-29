import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'integration-introduction', title: 'How does an instrument become part of a spacecraft?',
  summary: 'Move from parts that work on their own to evidence that they work together.',
  preparation: 'Recall the bus services and the difference between a requirement and its verification method.',
  figureAfter: 'Join two working parts',
  figureId: 'plug-load',
  conceptFigures: { 'Build evidence in stages': 'join-evidence' },
  concepts: [
    ['Join two working parts', 'Integration means joining parts and checking them together. The radiometer works on the bench. The spacecraft bus can power a test load. Putting them together introduces new questions about mounting, electrical connections, heating and timing. **Integration** is the work of joining the parts and checking their interactions.'],
    ['Build evidence in stages', 'Inspect the connections before first power. Check the instrument in its operating modes. Repeat key checks after exposing the assembled hardware to test conditions. **Verification** compares each measured or analysed result with a stated requirement. An evidence record lets a reviewer tell what the team actually checked.'],
  ],
  sources: [s.seh('Product integration and verification'), s.gevs('Verification programme')],
});

const interfaces = lesson({
  id: 'payload-interfaces', title: 'Payload interfaces and the interface control document',
  summary: 'Make mechanical, electrical, data, thermal and pointing agreements explicit and testable.',
  outcome: 'Write a checkable interface entry for a mismatch between the bus and instrument.',
  prerequisites: [opening.id],
  figureAfter: 'Describe the boundary in one place',
  figureId: 'pin-match',
  intuition: 'Two plugs fit together. Does that tell you which wire carries the supply?',
  conceptFigures: { 'Make each interface checkable': 'inrush-envelope' },
  concepts: [
    ['Describe the boundary in one place', 'An interface is the boundary where parts meet. Both teams need the same revision of the connector drawing. An approved **interface control document** records agreed boundaries and is maintained jointly. Identify the reference frames, connectors, limits, software format, heat paths, alignment targets and owners. The version and approval history matter because both sides change during design.'],
    ['Make each interface checkable', 'A mechanical entry includes mounting pattern, surfaces, loads and tolerances. An electrical entry names voltage, return, pins and start-up current. A data entry fixes rates, message definitions and time reference. A thermal entry describes where heat flows and the allowed interface temperature. The **alignment budget** allocates tolerable changes between mechanical, thermal and pointing sources.'],
    ['Verify the entire path', 'Inspect connector pinouts before applying power. Run an end-to-end test that timestamps a frame and associates it with pointing evidence. Perform alignment measurements at conditions relevant to science. Record the configuration and use a change request to update both sides if a requirement changes.'],
  ],
  examples: [['A verifiable electrical agreement', 'An example interface entry specifies 28 V nominal, 24–32 V in operation, a 2.5 A maximum start-up current for 100 ms, an identified return pin and who verifies it. The bus team can check a load simulator before plugging in the instrument. At 24 V the 50 W camera draws about 2.08 A, so a switch that trips at 1.9 A is set too low for this supply range. Choose a trip level above the running current at the lowest voltage, and a delay that allows the start pulse.']],
  practice: [['The payload requires timestamp error below 10 ms relative to the pointing data. Which parties own evidence at the interface?', 'The payload side documents when it captures the timestamp. The bus side documents time distribution, clock error and the pointing timestamp. An end-to-end check compares the two against a common event or reference.']],
  check: ['What is the best response when two approved interface copies disagree?', ['Choose the closest-looking connector', 'Reconcile the controlled revisions and agree the shared pinout', 'Power both configurations to see which works'], 1, 'Resolving the controlled specification keeps the connection reviewable and avoids energising a mismatched interface.'],
  sources: [s.seh('Interface management and product integration'), s.soaAvionics('Interfaces')],
});

const verification = lesson({
  id: 'assembly-integration-and-verification', title: 'Assembly, integration and verification flow',
  summary: 'Build a sequence of checks matched to requirements, test articles and build records.',
  outcome: 'Distinguish qualification, acceptance and protoflight evidence and place functional checks around exposure.',
  prerequisites: [interfaces.id],
  intuition: 'Does a test on a spare prove the delivered camera works?',
  figureAfter: 'Build and test in useful increments',
  conceptFigures: { 'Give each requirement a route to closure': 'verification-mark' },
  concepts: [
    ['Give each requirement a route to closure', 'Verification means showing that a named requirement is met. A **verification matrix** lists the requirement, its method, responsible team, evidence and closure status. Use analysis for modelled conditions, inspection for configuration, demonstration for observable operation and test for measured responses. The project can combine methods where one cannot cover the full claim.'],
    ['Build and test in useful increments', 'Inspect the assemblies and validate critical interfaces before closing access. Record a functional baseline before environmental exposure and repeat key checks afterwards. Changes between those results can reveal damage and help locate when it occurred. Keep configuration records so that evidence applies to the flight article.'],
    ['Choose the evidence strategy', '**Qualification** shows that a design survives its specified conditions plus the applicable qualification margin. **Acceptance** checks that the particular delivered item is free of relevant workmanship defects and functions as required. **Protoflight** applies qualification levels for a shorter time to the hardware that will fly. NASA Goddard’s random vibration table starts from the limit level, the strongest vibration expected in flight. A qualification prototype faces that level plus 3 dB (about twice the vibration power) for two minutes per axis. Protoflight uses that higher level for one minute per axis. Acceptance uses the limit level for one minute per axis. Other standards differ. Follow the project test plan.'],
  ],
  examples: [['Separate design and workmanship evidence', 'A representative mount survives the qualification envelope. On the flight unit an acceptance test and inspection confirm it was built correctly. To close a pointing requirement, add an alignment measurement after integration and exposure. Each result answers a different claim.']],
  practice: [['A science camera is replaced after a successful integrated test. Which evidence needs renewed attention?', 'Determine which interfaces and requirements the replacement can affect. Repeat applicable fit, power, data and alignment checks and assess whether relevant environmental evidence still applies to the new configuration.']],
  check: ['What does acceptance primarily check on the delivered hardware?', ['Whether the design survives the full qualification envelope', 'Whether the unit performs through every in-orbit anomaly', 'Workmanship and required functions of the delivered unit'], 2, 'Acceptance evidence is tied to the unit being delivered and the conditions stated in the project plan.'],
  sources: [s.seh('Product Verification'), s.gevs('Table 2.2-2, random vibration levels and durations'), s.ecssTesting],
});

const environment = lesson({
  id: 'environmental-testing', title: 'Environmental testing: vibration, thermal vacuum and EMC',
  summary: 'Match launch and orbital stressors to checks that preserve diagnostic evidence.',
  outcome: 'Explain what vibration, thermal-vacuum and electromagnetic compatibility tests establish.',
  prerequisites: [verification.id, 'launch-loads', 'heaters-and-thermal-transients'],
  intuition: 'A camera still switches on after a fall. Does it still point straight?',
  figureAfter: 'Check the mechanical response safely',
  figureId: 'sweep-peak',
  conceptFigures: { 'Separate operation in vacuum from model correlation': 'thermal-tests', 'Check the aim after vibration': 'alignment-shift' },
  concepts: [
    ['Check the mechanical response safely', 'A **sine sweep** shakes the mount at one frequency after another. A peak in the response can reveal a resonance. Random vibration exercises a band of frequencies and acoustic testing supplies fluctuating pressure. A failed bracket calls for preserving data and configuration, then checking fixture, levels, instrumentation and actual failure mechanism before retesting.'],
    ['Separate operation in vacuum from model correlation', '**Thermal vacuum** testing operates parts over specified temperatures in a vacuum. A **thermal balance test** holds defined conditions while measuring temperatures and heat flows so engineers can compare observations with the thermal model. One campaign can include both goals with different hold times and measurements. In the illustration the team tests operation at −10 and 30 °C. For a separate steady case the model predicts 20 °C and the readings settle near 18 °C. These are example values.'],
    ['Test compatible electrical operation', '**Electromagnetic compatibility** (EMC) means equipment works as intended in its electromagnetic environment without disturbing other equipment beyond allowed limits. Exercise representative mission modes, cabling, grounding and loads. For Larkspur Concept, measure whether transmitter operation corrupts sensitive readings when those modes can coexist.'],
    ['Check the aim after vibration', 'Use a fixed optical reference to measure the camera direction before and after shaking. A working camera can still have shifted on its mount.'],
  ],
  examples: [['Read post-test evidence', 'The camera passes a functional check after vibration, but its alignment shifted by 0.01°. Function and alignment close different requirements. The shift exceeds a 0.006° angular allocation and must be investigated even though images still arrive.']],
  practice: [['Which test evidence would help tune the heat leak from Larkspur Concept’s bus to the radiometer?', 'Measure bus and radiometer temperatures and known input power in defined cases during a thermal balance test. Compare them with the model and check whether a revised heat path predicts independent cases.']],
  check: ['Which evidence best tests whether a transmitter disturbs a sensitive channel?', ['A functional or EMC test with representative simultaneous modes', 'An isolated test of the transmitter in standby', 'A dimensional inspection of the radio box'], 0, 'The interaction is observable when the transmitter is active and the sensitive equipment operates in its flight-like configuration.'],
  sources: [s.gevs('Mechanical, thermal and electromagnetic verification'), s.ecssTesting],
});

export const integration = [opening, interfaces, verification, environment];
