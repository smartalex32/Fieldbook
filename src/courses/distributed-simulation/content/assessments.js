function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

const lessonItems = [
  item('run-boundary', 'federation-basics', 'A cab simulator and traffic model exchange vehicle and signal changes throughout one exercise. How should the exercise be classified?', [
    'Independent replications with common input data',
    'A federation mixing virtual and constructive participants',
    'A federation mixing live and virtual participants',
  ], 1, 'The models participate in the same run. A person operates the simulated cab, while simulated drivers operate simulated traffic.'),
  item('frame-contract', 'interoperability-contracts', 'Two tram models publish valid positions in metres but place the same vehicle on opposite sides of a marker. Which agreement should the team inspect first?', [
    'Origin, axis direction and frame identifier',
    'Integer width, encoding and packet checksum',
    'Subscriber group, retry count and traffic routing',
  ], 0, 'Origins and axis directions determine what the same number represents. Correct reception and decoding cannot fix a frame mismatch.'),
  item('clock-kind', 'simulation-clocks', 'A message describes a crossing at 12 s and arrives 4 s after a run starts. The receiver’s Lamport counter becomes 17. Which number can a scenario replay use for the crossing time?', [
    '4 s, from elapsed receive time',
    '17, from the updated logical counter',
    '12 s, from the scenario timestamp',
  ], 2, 'The scenario timestamp identifies when the crossing happened in the model. Receive time measures the execution, and the counter tracks ordering.'),
  item('advance-grid', 'step-and-event-execution', 'A controller samples on a 1 s grid. An input changes at model time 3.2 s and travel is instantaneous. When does a polling implementation first observe the change?', [
    'At 3.0 s, the opening boundary',
    'At 4.0 s, the next sample boundary',
    'At 3.2 s, the event timestamp',
  ], 1, 'Polling checks at integer seconds. A discrete-event implementation could act at 3.2 s under a matching event contract.'),
  item('safe-boundary', 'conservative-synchronization', 'A sender is at 8 s and promises lookahead of 2 s. Previously sent work below the bound is accounted for. Under the strict rule, which receiver event is safe?', [
    'An event at 9 s',
    'An event at 10 s',
    'An event at 11 s',
  ], 0, 'The earliest allowed new timestamp is 10 s. With ties still possible there, only events strictly below 10 s are safe.'),
  item('state-restoration', 'optimistic-synchronization', 'A federate has run events at 10, 12 and 14 s. An 11 s event changes the effects of the later events. Which action repairs local state?', [
    'Keep the 14 s state and apply the 11 s input now',
    'Restore through 12 s and replay 11 and 14 s',
    'Restore through 10 s and replay 11, 12 and 14 s',
  ], 2, 'The saved state must precede the new event. Effects from 12 and 14 s might depend on that input and need re-execution.'),
  item('dis-exchange', 'interactive-state-exchange', 'What feature of a Distributed Interactive Simulation entity position helps a receiver draw motion between fresh updates?', [
    'A federation-wide grant for the next position',
    'State and motion data for local dead reckoning',
    'A broker record of all positions in timestamp order',
  ], 1, 'The receiver can extrapolate using the state and agreed motion model. The interactive path does not grant safe simulation time.'),
  item('age-or-delay', 'latency-and-dead-reckoning', 'A sample taken at 2.0 s arrives at 2.2 s and is used for a display at 2.5 s. The clocks share a time basis. Which age belongs in constant-velocity projection?', [
    '0.2 s, from sample to arrival',
    '0.3 s, from arrival to render',
    '0.5 s, from sample to render',
  ], 2, 'The sampled position describes time 2.0 s, so the projection extends over the entire interval to render time.'),
  item('authority', 'hla-object-models', 'Which combination authorises a federate to send updates for a position attribute on a particular HLA object instance?', [
    'Publish the attribute and acquire ownership of that instance attribute',
    'Subscribe to the attribute and discover the object instance',
    'Declare the attribute in a SOM and discover the object instance',
  ], 0, 'The publisher declares the capability, and instance attribute ownership supplies authority. Discovery and subscriptions are separate.'),
  item('ordered-work', 'hla-federation-lifecycle', 'A recorder needs HLA time-stamp ordered delivery for a managed input stream. What must the run agreement configure?', [
    'Receive order with application timestamps but no time roles',
    'Timestamped services with applicable ordering and time roles',
    'Ownership transfer with a later federation stop marker',
  ], 1, 'Time-stamp order depends on the relevant timestamped services, order and time management configuration. Faster wall clocks and ownership do not supply it.'),
  item('granted-time', 'helics-time-grants', 'A HELICS model requests 10 s and gets an eligible interrupting grant at 7 s. What should it do?', [
    'Advance to 10 s, then mark 7 s data as delivered',
    'Advance to 10 s using the 7 s data from the start',
    'Advance to 7 s and apply the declared input policy',
  ], 2, 'The grant sets the time the federate may process at this stage. The 10 s request is a proposed target.'),
  item('unit-conversion', 'coupling-and-model-interfaces', 'A tank uses a held inflow of 6 L/s over a 2 s coupling interval. Which volume is in cubic metres?', [
    '0.012 m³',
    '0.003 m³',
    '12 m³',
  ], 0, '6 L/s is 0.006 m³/s. Multiplying by the 2 s interval gives 0.012 m³.'),
  item('coupled-stability', 'synthetic-co-simulation', 'At a 4 s communication step the tank levels swap each exchange and total volume stays exactly 4 m³. What does that show?', [
    'The exchange satisfies conservation and the gap converges',
    'The exchange satisfies conservation and the gap fails to decay',
    'The exchange violates conservation and the gap converges',
  ], 1, 'The coupling multiplier is −1, so the gap flips sign without shrinking. Conservation remains exact because both tanks use opposing transfers.'),
  item('transport-choice', 'architecture-selection', 'An environmental dashboard must receive recent field measurements while a separate planning simulation is offline. Which approach supplies the immediate exchange needed here?', [
    'A shared HLA time grant for each field timestamp',
    'A coupled HELICS run for the dashboard’s display clock',
    'An MQTT topic stream with a sample-age policy',
  ], 2, 'Operational telemetry needs delivery and freshness semantics. The disconnected planning simulation has its own time policy.'),
  item('replay-evidence', 'lifecycle-and-replay', 'An operator introduces an external input during a run. What record best supports reproducing its effect?', [
    'Input identity, data, source and applied times, and order key',
    'Total event count, wall duration, and last recorded state',
    'Seed, stop time, and the operator workstation’s host name',
  ], 0, 'Replay must know what entered the model, when it applied and how it ordered against other inputs.'),
  item('validation-target', 'scaling-and-credibility', 'A coupled model agrees with an analytical reference for a synthetic case. What tests suitability for a related real basin?', [
    'A stronger exact hash comparison of synthetic traces',
    'A comparison with relevant observations and uncertainty',
    'A comparison of the same scenario on more workers',
  ], 1, 'Analytical agreement verifies the implementation for the test case. Validation compares model adequacy with evidence from the intended domain.'),
];

export const lessonChecks = Object.fromEntries(lessonItems.map(question => [
  question.lessonId,
  { id: question.lessonId + '-check', title: 'Check your understanding', questions: [question] },
]));

export const unitAssessments = {
  'federation-and-contracts': item('contract-probe', 'interoperability-contracts',
    'A trainee’s cab receives decoded software traffic positions, but vehicles appear on the wrong branch. Which diagnosis connects the participant role and the interoperability issue?', [
      'The cab is live and a transport route is missing.',
      'The cab is virtual and the frame agreement needs a test.',
      'The cab is constructive and there is an integer encoding mismatch.',
    ], 1, 'The trainee operates simulated equipment. The message arrived and decoded, so inject known branch positions to check its meaning.'),
  'clocks-and-execution': item('tick-and-pace', 'simulation-clocks',
    'A change at simulated 3.4 s is applied on the next 1 s tick. With both clocks anchored at zero and pacing of 2 simulated seconds per wall second, which deadline applies to that tick?', [
      '1.7 s elapsed wall time',
      '2.0 s elapsed wall time',
      '4.0 s elapsed wall time',
    ], 1, 'The applied tick is 4 s, and 4 simulated seconds divided by the pacing ratio of 2 gives 2 wall seconds.'),
  'time-management': item('bound-and-repair', 'optimistic-synchronization',
    'A bound promises no new input before 11 s. An optimistic receiver already processed 10 and 12 s when an admissible 11 s input arrives. What would the conservative receiver have been allowed to process, and what must the optimistic one repair?', [
      'Conservative through 10 s, optimistic replays 12 s after the input',
      'Conservative through 12 s, optimistic replays 10 and 12 s',
      'Conservative through 10 s, optimistic applies the input after 12 s',
    ], 0, 'The strict bound allows local 10 s but excludes 12 s. The new input belongs between them and invalidates the optimistic 12 s state.'),
  'real-time-state': item('profile-and-stale', 'latency-and-dead-reckoning',
    'A Distributed Interactive Simulation display gets an update aged 0.35 s under a 0.30 s freshness limit. An older update arrives just afterwards. What should the receiving application report?', [
      'Newer sample age becomes zero because another message arrived.',
      'Older sample replaces the newer one and clears the stale flag.',
      'Newer sample stays selected, and its stale state remains visible.',
    ], 2, 'The display contract uses the newest sample and its original timestamp. An older arrival changes neither its age nor the freshness decision.'),
  'hla-federations': item('ownership-and-time', 'hla-federation-lifecycle',
    'A successor advertises that it can publish an HLA door attribute. At a simulated handover, what evidence should precede its first timed update?', [
      'A matched SOM name and a published transfer request',
      'Confirmed ownership and the agreed state at the handover time',
      'A subscription for the attribute and a lower network latency',
    ], 1, 'Publication is a declaration. Validate confirmed ownership and consistent state at the handover boundary before allowing the successor to write.'),
  'co-simulation-interfaces': item('grants-and-units', 'coupling-and-model-interfaces',
    'At an early 4 s grant, a receiver accepts a new value of 3 L/s for the next held interval through 6 s. What time and volume describe the new input and its accumulated effect?', [
      'Applies at 4 s and adds 0.006 m³ by 6 s',
      'Applies at 6 s and adds 0.006 m³ by 6 s',
      'Applies at 4 s and adds 6 m³ by 6 s',
    ], 0, 'The grant sets the start of the interval. 3 L/s = 0.003 m³/s, and for 2 s this gives 0.006 m³.'),
  'applied-experiments': item('select-and-verify', 'architecture-selection',
    'For a coupled runoff and basin planning run, which plan addresses both temporal exchange and the reliability of the predicted levels?', [
      'Use a field telemetry broker and verify subscriber reconnects.',
      'Use an entity-state display protocol and verify position refresh rates.',
      'Use time coordination and verify level error as coupling steps change.',
    ], 2, 'Time coordination orders cross-model effects. Step sensitivity tests whether the coupled model’s numerical error is acceptable.'),
  'operating-and-validating': item('speed-and-evidence', 'scaling-and-credibility',
    'How should a team compare 4- and 8-worker runs for the same model at a fixed simulated horizon?', [
      'Compare wall durations after verifying equivalent inputs, policies and outcomes.',
      'Compare message counts after reducing inputs only for the larger deployment.',
      'Compare timestamp precision after changing the horizon on the larger deployment.',
    ], 0, 'A fixed workload and correctness oracle make performance results comparable. Record the operational measurements alongside those controls.'),
};

export const capstone = {
  id: 'coupled-city-study',
  title: 'Capstone · Defend a coupled city study',
  description: 'Closed questions check architecture, completion and model evidence. Use the criteria to review the experiment and design record separately.',
  task: `A municipal team wants to run an offline stormwater study and show its status on a field dashboard. A separate operator-in-the-loop transport rehearsal consumes simulated road closure status. Deliver a short decision record and a reproducible co-simulation evidence package.

1. Assign the models, publishers, consumers and authoritative writers. Compare Distributed Interactive Simulation (DIS), High Level Architecture (HLA), HELICS and conventional messaging, then choose an approach for each path and justify the clock boundary.
2. Run the two-tank example twice at 1 s and compare the CSV traces. Compare with 0.5 s and 4 s, and include 8 s as a negative case. Report the first invalid depth, conservation drift and largest sampled gap error.
3. Use **0.15 m maximum gap error** and **zero negative depths** as fictional teaching acceptance criteria. Select a passing step and name the evidence needed to apply a real basin threshold.
4. Introduce a deterministic late input or loss case using the synchronisation or latency lab. Record what arrived, when it could be applied or displayed, and how you recovered or labelled the run.
5. Document initial exchange, granted or applied timestamps, stop and drain conditions, versions, coordinate or datum metadata and reproducibility policy. Design a scaling experiment that preserves the accuracy checks.`,
  criteria: [
    'Participant, writer and consumer roles are explicit. The four-way comparison includes both timing and semantic contracts.',
    'Pacing, logical ordering and simulated time are separate. The run defines readiness, applied event order, failure policy and final drain.',
    'Two 1 s CSV files are compared, the other three traces and commands are recorded, and each synthetic result is tied to its configuration.',
    'Conservation, largest gap error and first negative depth are evaluated independently against stated criteria.',
    'The late or lost input is reproducible. The report explains its effect on acceptance, waiting, rollback or freshness.',
    'The study identifies what synthetic verification establishes, what physical validation would need, and how a scaling claim would be measured.',
  ],
  questions: [
    item('delivery-and-clock', 'architecture-selection', 'The dashboard reconnects during an offline coupled run. What should its stale subscription be allowed to do?', [
      'Update the dashboard only, with stale status labelled by the subscriber',
      'Advance the model to the dashboard’s most recent wall-clock sample',
      'Replace the model’s state with the last retained dashboard value',
    ], 0, 'An operational observer consumes the progress record. Its wall-time or retained delivery state cannot define grants for the experiment.'),
    item('independent-oracles', 'synthetic-co-simulation', 'At 8 s the two-tank trace contains a negative depth but preserves volume. Which check catches the failure directly?', [
      'Total volume conservation',
      'A check that no depth is below zero',
      'Exact repetition of the CSV outputs',
    ], 1, 'Conservation and replay can pass even for an invalid trajectory. The check that no depth is below zero addresses the failure directly.'),
    item('stop-evidence', 'lifecycle-and-replay', 'At the final grant a required recorder is missing results. Which completion status is supported before recovery?', [
      'Complete, because the grant ended simulated computation',
      'Complete, because the recorded initial state was valid',
      'Incomplete, because required end-of-run evidence is missing',
    ], 2, 'Completion includes the required final effects and records. A final time grant does not prove those records were stored.'),
    item('operating-claim', 'scaling-and-credibility', 'What would justify using the synthetic model to make a real basin decision?', [
      'Verified numerical behaviour and relevant basin validation data',
      'Identical synthetic trace hashes and a faster scheduler',
      'A conservative time manager and error-free message parsing',
    ], 0, 'Numerical verification and relevant physical validation support different parts of the decision. The synthetic test case supplies only the former.'),
  ],
};

export const unitFollowUps = {
  'federation-and-contracts': item('replication-or-federation', 'federation-basics',
    'Twelve independent traffic runs share a dated input file. A thirteenth process records their summaries after completion. Which change would make one run a federation?', [
      'Run all twelve scenarios at the same time on separate hosts.',
      'Copy the same input file to the recorder before running scenarios.',
      'Couple a traffic model and a signal model within one shared scenario.',
    ], 2, 'Participants in a federation exchange information as one shared simulation evolves. Copying inputs and collecting summaries can coordinate independent replications.'),
  'clocks-and-execution': item('ties-and-causality', 'step-and-event-execution',
    'A crossing and a signal decision have the same scenario timestamp. Lamport counters differ and there is no known message or same-process chain between the events. The scenario applies occupancy changes before signal decisions. How should a replay reproduce this phase policy?', [
      'Set crossing before signal by the scenario’s phase key.',
      'Set lower counter before higher because it proves causality.',
      'Set first wall arrival before second regardless of phase.',
    ], 0, 'The policy orders effects at a tied scenario timestamp. The counter inequality gives no proof of happens-before for this pair.'),
  'time-management': item('repair-or-wait', 'conservative-synchronization',
    'Two models have a circular dependency at the same time and one controls a physical actuator. What should the engineer establish before permitting actuator output?', [
      'An assumed lookahead equal to the measured wall latency.',
      'A same-time resolution rule and a committed output boundary.',
      'A larger history budget and an actuator rollback message.',
    ], 1, 'Resolve the model dependency explicitly, then release only final effects. Network delay cannot justify model lookahead, and physical actuation cannot be undone by simulation rollback.'),
  'real-time-state': item('age-under-loss', 'interactive-state-exchange',
    'A visual display last received a position at elapsed 3.5 s that was sampled at 3.2 s. At 3.8 s several newer reports are missing. Discarding any older arrivals, what should its freshness policy use?', [
      'An age of 0.3 s since successful receipt',
      'An age of 0.6 s since the last accepted sample',
      'An age of 0.0 s because the last report decoded',
    ], 1, 'The shared clock basis gives 3.8 s − 3.2 s = 0.6 s. Loss prevents receipt of newer samples, so the estimate ages.'),
  'hla-federations': item('shared-meaning-at-join', 'hla-object-models',
    'At startup a replacement HLA federate matches the model’s Position field and type but uses a different origin. What readiness check would directly catch it?', [
      'A successful connection and join callback',
      'A successful subscription to the declared class',
      'An initial known position checked in the shared frame',
    ], 2, 'The schema and run must establish shared meaning. A known position exposes the origin disagreement before the federation advances.'),
  'co-simulation-interfaces': item('step-solver-split', 'helics-time-grants',
    'A HELICS model integrates accurately with a 0.01 s internal step but exchanges values every 2 s. Errors spike between exchanges. Which experiment isolates stale-input coupling?', [
      'Keep the internal solver step and decrease the communication interval.',
      'Keep the communication interval and increase the internal solver step.',
      'Keep both intervals and increase the wall-clock pacing rate.',
    ], 0, 'Holding solver settings while refining the exchange changes the coupling approximation being investigated.'),
  'applied-experiments': item('step-acceptance', 'synthetic-co-simulation',
    'A 4 s run preserves volume but oscillates. A sponsor wants it for a study of settling time. Which finding could justify choosing a finer step?', [
      'It finishes sooner when the same number of wall-clock seconds is allocated.',
      'It reduces sampled gap error and gives a decaying gap against the reference.',
      'It produces identical CSV records when repeated at the same coarse step.',
    ], 1, 'The coupled state trajectory must represent decay. Repeatability and conservation alone miss the failure at 4 s.'),
  'operating-and-validating': item('invalid-comparison', 'lifecycle-and-replay',
    'A scale-up used fallback values after a participant timeout. The baseline completed normally. What should the comparison record?', [
      'The fallback run as equivalent once it reaches the target time',
      'The fallback run as equivalent once its event count matches',
      'The fallback run as degraded and the affected inputs and decisions',
    ], 2, 'Same stop time or event count does not imply the same workload or model effects. Record fallback and report the limited evidence scope.'),
};
