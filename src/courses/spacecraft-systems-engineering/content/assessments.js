import { review } from './lesson.js';

export const assessments = {
  'mission-architecture': review('mission-architecture-review', 'Review mission architecture', [
    ['trace', 'requirements-from-science', 'What connects the science goal to a subsystem acceptance test?', ['A trace from a measurable mission requirement to an allocated requirement and method', 'A list of hardware ordered for the subsystem', 'A catalogue of possible camera operating modes'], 0, 'Traceability explains where the requirement came from and how its evidence supports the science goal.'],
    ['interfaces', 'payload-and-bus', 'The radiometer sends 20 Mbit/s to storage. Which interface owns that exchange?', ['The thermal contact', 'The power feed', 'The payload data connection'], 2, 'The data interface carries the stream and specifies its rate, format and timing.'],
    ['recovery', 'functional-architecture-and-modes', 'What makes a safe mode vulnerable to a failed primary sensor?', ['Using a different sensor with fewer dependencies', 'Requiring the failed sensor to enter safe mode', 'Suspending the highest-power science activity'], 1, 'Recovery requires a path that can operate despite the assumed initiating failure.'],
  ]),
  'resource-budgets': review('resource-budgets-review', 'Review resource budgets', [
    ['reserve', 'mass-budget-and-margins', 'Allocation is 95 kg and predicted mass including growth is 84 kg. How much system margin remains?', ['9.5 kg', '11 kg', '84 kg'], 1, 'Subtract the full predicted mass from the allocation. A required reserve, such as 9.5 kg, is a separate comparison.'],
    ['energy', 'power-modes-and-energy', 'A 60 W mode runs for 15 minutes. What energy does it use?', ['15 Wh', '40 Wh', '900 Wh'], 0, '15 minutes is 0.25 h. Multiply 60 W by 0.25 h.'],
    ['backlog', 'data-volume-and-downlink', 'The payload makes 12 Gbit/day and delivers 10 Gbit/day. What changes if storage doubles?', ['Daily generation falls to 6 Gbit', 'Daily delivery rises to 20 Gbit', 'Backlog still grows by 2 Gbit/day'], 2, 'Storage changes time to overflow. The difference between generation and delivery sets the growth rate.'],
  ]),
  'structures-and-launch': review('structures-review', 'Review structures and launch', [
    ['quasistatic', 'launch-loads', 'What is the approximate steady force on a 5 kg box at 4 times standard gravity?', ['20 N', '49 N', '196 N'], 2, '5 kg × 4 × 9.80665 m/s² is approximately 196 N.'],
    ['frequency', 'stiffness-and-natural-frequency', 'The same supported mass is mounted on a spring four times as stiff. What happens to its natural frequency?', ['It doubles', 'It quadruples', 'It halves'], 0, 'The single-degree-of-freedom frequency is proportional to the square root of stiffness.'],
    ['margin', 'strength-and-margins-of-safety', 'Applied stress is 120 MPa and allowable is 150 MPa. What is the margin using a factor of 1.25?', ['25%', '0%', '−25%'], 1, 'The factored stress is 150 MPa. The ratio of allowable to factored stress is one, leaving zero margin.'],
  ]),
  'electrical-power': review('electrical-power-review', 'Review electrical power', [
    ['sun', 'sunlight-and-eclipse', 'What happens when beta’s magnitude exceeds the critical angle of this circular orbit?', ['Eclipse doubles', 'There is no eclipse in the cylindrical-shadow model', 'The orbital period drops to zero'], 1, 'At that orientation the orbit misses the Earth shadow cylinder.'],
    ['capacity', 'batteries-and-depth-of-discharge', 'A 10 W load runs for 30 min at 80% discharge efficiency and 25% permitted discharge. How much nameplate energy is needed?', ['5 Wh', '20 Wh', '25 Wh'], 2, 'The load uses 5 Wh. Divide by 0.80 and 0.25 for 25 Wh.'],
    ['drift', 'orbit-energy-balance', 'End-of-daylight battery charge falls every orbit. Which conclusion follows from this trace?', ['Energy stored in sunlight is less than the modelled recurring draw', 'The battery reaches full charge every sunlight interval', 'The solar array must be delivering peak load at all times'], 0, 'Repeated loss between equivalent points of successive orbits signals a net deficit.'],
  ]),
  'thermal-control': review('thermal-control-review', 'Review thermal control', [
    ['flux', 'radiative-heat-transfer', 'Which input still contributes in eclipse for an Earth-facing surface?', ['Direct sunlight', 'Sunlight reflected by Earth in the simple eclipse case', 'Thermal infrared emitted by Earth'], 2, 'Earth itself emits infrared radiation in this model, including during eclipse.'],
    ['trade', 'coatings-insulation-and-radiators', 'A larger radiator solves the hot case. Which additional budget deserves a new check?', ['Cold-case heater energy', 'Packet sequence count', 'Star catalogue storage'], 0, 'More emitting area can increase the heat lost in cold conditions and raise heater use.'],
    ['heater', 'heaters-and-thermal-transients', 'What is the average electrical load of a 10 W heater on for one quarter of the orbit?', ['10 W', '2.5 W', '40 W'], 1, 'The average is the on power multiplied by the fraction of time on. Peak power remains 10 W.'],
  ]),
  'attitude-control': review('attitude-control-review', 'Review attitude and pointing', [
    ['sensors', 'attitude-sensors', 'Which method can bridge a short loss of star tracker data?', ['Integrate the gyro rate from the previous attitude estimate', 'Assume the tracker’s previous estimate never changes', 'Replace the attitude with the last battery reading'], 0, 'Gyro rate carries the estimate forward briefly. Bias means it will drift without a new absolute reference.'],
    ['integral', 'disturbance-torques', 'A constant 5 × 10⁻⁵ N·m acts for 1,000 s. How much momentum accumulates?', ['0.00005 N·m·s', '0.05 N·m·s', '5 N·m·s'], 1, 'Momentum change is the time integral of torque, which here is torque times 1,000 seconds.'],
    ['authority', 'reaction-wheels-and-magnetorquers', 'Which fact limits magnetic momentum dumping at an instant?', ['A wheel cannot change its speed at all', 'The spacecraft cannot exchange momentum with the field', 'Magnetic torque cannot point along the field'], 2, 'The cross product gives torque perpendicular to the field, so authority depends on orientation.'],
  ]),
  'avionics-and-data': review('avionics-review', 'Review avionics and communications', [
    ['time', 'flight-computers-and-buses', 'Which timestamp should associate an image with the matching pointing data?', ['Time of file receipt on the ground', 'Exposure time on a correlated clock', 'Time of the oldest image in the queue'], 1, 'Measurement time permits the team to identify the actual spacecraft attitude during exposure.'],
    ['gap', 'telemetry-telecommand-and-storage', 'A sequence gap appears during playback. Which action preserves evidence?', ['Record the gap and request recovery according to the playback plan', 'Write zeroes as measured values', 'Discard every later packet'], 0, 'A gap should remain visible until valid records are retrieved or the loss is confirmed.'],
    ['link', 'communications-subsystem', 'The rate doubles at the same received carrier power and noise density. How does Eb/N0 change?', ['It rises by 3 dB', 'It is unchanged', 'It falls by 3 dB'], 2, 'Doubling the rate halves energy per bit. The decibel change is approximately −3 dB.'],
  ]),
  'propulsion-fundamentals': review('propulsion-review', 'Review propulsion fundamentals', [
    ['thrust', 'thrust-and-specific-impulse', 'At the same ideal exhaust velocity, what doubles if mass flow doubles?', ['Specific impulse', 'Standard gravity', 'Thrust'], 2, 'Thrust is proportional to mass flow at fixed equivalent exhaust velocity.'],
    ['fraction', 'delta-v-and-propellant', 'Two spacecraft have equal mission delta-v and effective exhaust velocity. What is equal?', ['Their propellant fraction', 'Their propellant mass', 'Their installed dry propulsion mass'], 0, 'The rocket equation gives the same mass ratio, so propellant is the same fraction of initial mass.'],
    ['system', 'propulsion-technology-comparison', 'What could rule out an otherwise propellant-efficient option?', ['Its propellant fraction is smaller', 'Its electrical load and operating time exceed the spacecraft’s limits', 'The orbit team specified the mission delta-v'], 1, 'Installed power and manoeuvre time can constrain the option independently of propellant consumption.'],
  ]),
  'integration-and-testing': review('integration-review', 'Review integration and testing', [
    ['boundary', 'payload-interfaces', 'Which evidence best verifies that an instrument uses the same time reference as the bus?', ['A list of connector part numbers', 'An end-to-end comparison of both timestamps for a common event', 'A drawing of the radiator mounting surface'], 1, 'A common event tests time generation and transfer across both sides of the interface.'],
    ['method', 'assembly-integration-and-verification', 'Why repeat functional tests after environmental exposure?', ['To establish whether exposure changed the functions under test', 'To substitute for the pre-exposure reference', 'To make qualification levels identical to acceptance levels'], 0, 'Pre- and post-exposure results make changes diagnosable and support the required functions.'],
    ['correlate', 'environmental-testing', 'Which check supplies temperatures to compare with a thermal model?', ['An acoustic test alone', 'A visual inspection of insulation alone', 'A thermal balance test with known boundary conditions'], 2, 'The held boundaries and measured temperatures let the team compare observation with prediction.'],
  ]),
  dependability: review('dependability-review', 'Review dependability and lifecycle', [
    ['series', 'reliability-and-redundancy', 'Two independent functions must both survive. Their reliabilities are 0.95 and 0.90. What is the system reliability?', ['0.855', '0.950', '0.995'], 0, 'The series success condition multiplies 0.95 by 0.90.'],
    ['effects', 'radiation-effects-on-electronics', 'Which hardware evidence complements a passing dose test for memory upsets?', ['A mass measurement at room temperature', 'A one-time standby current measurement', 'An upset susceptibility test for the expected particle exposure'], 2, 'Cumulative degradation and individual upsets require different evidence.'],
    ['fault', 'fault-management', 'A single invalid reading occurs with healthy independent power measurements. What action matches a sustained low-voltage monitor?', ['Count missing data as a measured low voltage', 'Record the invalid reading and evaluate persistence using valid evidence', 'Begin disposal immediately'], 1, 'Keep missing and low values distinct and verify whether the actual voltage trend meets the monitor condition.'],
    ['reserve', 'lifecycle-and-end-of-life', 'When should the team reserve resources for a planned disposal action?', ['During design and throughout operations', 'Only once all science data have been collected', 'After passivation has removed stored energy'], 0, 'Disposal resources need to be available when the science mission ends.'],
  ]),
  'small-satellites': review('small-satellites-review', 'Review small-satellite architectures', [
    ['interface', 'cubesat-standards-and-architecture', 'What governs the dimensions for an actual launch?', ['A brochure for a different dispenser', 'The nominal U designation by itself', 'The approved dispenser interface and applicable requirements'], 2, 'The standard supplies a starting point. The approved launch interface controls the actual fit.'],
    ['area', 'small-satellite-constraints', 'All lengths fall by a factor of three in a geometric comparison. What happens to emitting area?', ['It falls to one third', 'It falls to one ninth', 'It falls to one twenty-seventh'], 1, 'Area scales as length squared. Volume follows the cube.'],
    ['pointing', 'small-satellite-constraints', 'What is a consequence to review before replacing a body-mounted panel with a flexible deployable?', ['Whether flexible motion affects pointing stability', 'Whether orbital gravity stops acting', 'Whether a higher packet count changes the mount size'], 0, 'The deployable adds a structural path that can interact with slewing and pointing.'],
  ]),
  'coupled-design': review('coupled-design-review', 'Review the coupled design', [
    ['coupling', 'tracing-subsystem-coupling', 'A cold-case heater compensates for a larger radiator. Which additional constraint can tighten?', ['Launcher interface diameter', 'Battery depth of discharge', 'Packet header length'], 1, 'Heating raises bus load and may draw more energy during the eclipse.'],
    ['binding', 'coupled-resource-trade', 'The margins for mass, power, thermal and data are 0.3, 0.1, 0.2 and −0.05. Which limit binds?', ['Mass', 'Power', 'Data'], 2, 'The smallest normalised margin is data, and its negative value also marks an infeasible case.'],
    ['open', 'larkspur-design-review', 'A proposed imaging schedule requires more contact than the ground team confirmed. How should it appear at review?', ['A conditional case with the remaining confirmation and a fallback', 'A verified increase in daily delivered science', 'An input that can be omitted if mass passes'], 0, 'Contact is supplied evidence. The trade can show the conditional result and the plan if the assumption changes.'],
  ]),
};

export const capstone = {
  ...review('larkspur-capstone', 'Capstone: Review the Larkspur Concept concept', [
    ['mass', 'mass-budget-and-margins', 'The spacecraft’s allocation is 95 kg and it must hold 9.5 kg in reserve. What is the largest allowed predicted mass after growth allowances?', ['85.5 kg', '95.0 kg', '104.5 kg'], 0, 'Reserve is held within the allocation, leaving 95 − 9.5 = 85.5 kg for predicted mass.'],
    ['energy', 'batteries-and-depth-of-discharge', 'The battery supplies 28.5 Wh to the load at 90% efficiency from 120 Wh nameplate. What is the approximate discharge fraction?', ['21%', '24%', '26%'], 2, 'The battery loses 28.5 ÷ 0.9 ≈ 31.7 Wh. Divide by 120 Wh to get about 26%.'],
    ['delivery', 'coupled-resource-trade', 'Ten minutes of imaging per orbit produces about 180.6 Gbit/day. At 172.8 Gbit/day of downlink, what happens?', ['No backlog grows', 'Backlog grows by about 7.8 Gbit/day', 'Backlog grows by 172.8 Gbit/day'], 1, 'The lossless storage queue accumulates the 7.8 Gbit/day difference.'],
    ['radiator', 'coatings-insulation-and-radiators', 'A larger radiator increases cold-case heater load. What should the reviewer ask for?', ['An updated thermal and eclipse energy budget', 'A higher quoted temperature limit with the same evidence', 'Only a revised drawing of the radiator'], 0, 'The heater recouples the thermal choice to the battery and power checks.'],
    ['evidence', 'larkspur-design-review', 'The concept passes each budget in the lab. Which evidence is still needed to close a pointing-verification requirement?', ['The same budget results rounded to more digits', 'The data queue’s maximum storage result', 'A verified alignment and control assessment under representative conditions'], 2, 'The resource model screens feasibility. It does not simulate the alignment, disturbances and control response needed for this claim.'],
  ]),
  description: 'Submit a reproducible conceptual design recommendation. The five scored questions check the reasoning used in the report.',
  task: 'Prepare a short Larkspur Concept design review with the Coupled resource trade lab and your own calculation of at least one budget. Reproduce the six-minute baseline with 0.45 m² array, 120 Wh battery, 0.05 m² radiator and 32 minutes of contact per day. Test ten imaging minutes per orbit with the same resources. Then compare a feasible alternative under either the existing contact scenario or a clearly labelled supplied scenario of 40 minutes per day. Record the margin and units for all five checks in each case. Change one uncertain input and give an evidence-based recommendation, a fallback schedule and the next verification action for the antenna link or the payload’s temperature and pointing.',
  criteria: [
    'Report each configuration and the supplied inputs so another learner can reproduce all three cases.',
    'Show an independent calculation with units, name the binding constraint in each case and explain the sign of its margin.',
    'Explain how one design choice changes at least two subsystem budgets and how your sensitivity case influences the recommendation.',
    'Distinguish model outcomes from supplied inputs and policy limits. Tie the fallback to a numeric condition.',
    'List at least two unresolved engineering claims and name the analysis or test that would resolve each.',
  ],
};
