import { intro, practice, refresher, unit } from './lesson.js';
import { ecss, soa } from './citations.js';

const geometry = refresher('orbital-mechanics-space-systems', 'ground-tracks-and-visibility', 'For the geometry behind the prediction, revisit ground tracks and visibility.');
const linkBudget = refresher('communications-engineering', 'thermal-noise-and-budget', 'For a refresher on decibels and receiver noise, revisit the noise and link budget lesson.');

export const contacts = unit('contacts-and-visibility', 'Contacts and visibility',
  'Predict when an antenna can see Larkspur and estimate what each window can carry.',
  intro('contact-orientation', 'Why a satellite is reachable for minutes', 'Explain why a station can see Larkspur for only part of an orbit.', [
    ['Look up from the station', 'Calder hears Larkspur briefly, then the signal disappears. Radio travels along a line of sight. When the spacecraft slips behind Earth, the ground station loses that path. Elevation is the angle up from the station’s local horizontal. A spacecraft directly overhead is at 90°.'],
    ['Raise the working horizon', 'A station can require the spacecraft to clear a hill or keep away from noisy low angles. An elevation mask is the lowest angle the station plans to use. The prediction crosses that angle twice in a full pass. Teams often label the predicted start acquisition of signal (AOS) and the predicted end loss of signal (LOS). Actual radio acquisition and loss can occur at different times.'],
    ['Read the footprint', 'The visibility footprint is the region of Earth from which a spacecraft at this height clears the chosen mask. You can also draw the equivalent region around a station and ask whether the point beneath the spacecraft falls inside it. A track crossing the region gives a candidate contact. A booked antenna and a usable link are separate requirements.'],
  ], [soa('§11.5.1 Ground station operation')], { illustration: true, relevance: geometry }),
  practice('ground-tracks-for-operations', 'Ground tracks for operators', 'Use a circular orbit and a station mask to explain track spacing and contact opportunities.', {
    teach: [
      ['Draw the point under the spacecraft', 'A ground track joins the points directly below the spacecraft on Earth. An ascending crossing goes north across the equator. Inclination is the tilt of the orbit plane relative to the equator. For Larkspur’s 97.8° retrograde orbit, which moves against Earth’s rotation, the spherical-model track reaches about 82.2° north and south.'],
      ['Find the time for one lap', String.raw`For a circular orbit, $r=R_E+h$ and $T=2\pi\sqrt{r^3/\mu}$. Here $R_E$ is model Earth radius in kilometres, $h$ is altitude in kilometres, $r$ is orbit radius in kilometres, $\mu$ is Earth’s gravitational parameter in cubic kilometres per second squared, and $T$ is the period in seconds. Earth turns east during one lap. Larkspur’s orbit plane also turns slightly east, so the next ascending crossing is west by Earth’s turn minus that small drift.`],
      ['Convert the mask to an arc', String.raw`For the spherical model the footprint reaches a central angle $\lambda=\arccos(R_E\cos\varepsilon_m/r)-\varepsilon_m$ from the station. The central angle $\lambda$ and the mask $\varepsilon_m$ use the same angular unit. To get surface distance in kilometres, multiply $R_E$ by $\lambda$ in radians. Raising the mask shrinks the region. A daily repeat would require the track shift and the number of laps to line up with Earth’s turn.`],
    ],
    examples: [['Estimate Larkspur’s next equator crossing', 'Use 6,378.137 km for Earth’s radius and add 600 km to get 6,978.137 km. Substituting this radius and 398,600.4418 km³/s² gives 5,801 s, or 96.69 min. In that time Earth turns about 24.24° east and the model orbit plane drifts 0.066° east. The next ascending crossing is about 24.17° west, roughly 2,691 km along the equator. A 5° mask gives a 19.42° footprint radius, measured at Earth’s centre.']],
    questions: [
      ['At 600 km, what happens to Larkspur’s station footprint when the mask goes from 5° to 10°?', 'The central angle falls from about 19.42° to 15.82°. The usable region shrinks because the spacecraft must appear higher in a station’s sky.'],
      ['Roughly how many laps fit into a day if one takes 5,801 s?', 'Divide 86,400 s by 5,801 s per lap to get 14.89 laps. This count alone gives no guarantee of daily repeat tracks.'],
    ],
    check: ['What does the ground track connect?', ['The points on Earth directly below the spacecraft', 'The antennas that actually acquired the signal', 'The points where the antenna is at its mask'], 0, 'The track comes from the orbit and Earth’s rotation. Stations and masks are overlaid afterward.'],
    review: ['Which change shrinks a station’s footprint at fixed orbit altitude?', ['Show one more orbit', 'Raise the station’s elevation mask', 'Shift the track epoch by one hour'], 1, 'The mask sets the line-of-sight angle required for a point to qualify.'],
    sources: [soa('§§11.3.1 and 11.5.1')], relevance: geometry, lab: 'ground-track',
    labPrompt: 'Raise the mask from 5° to 20°. Watch the footprint shrink while the track stays fixed. Then raise the altitude and compare the track spacing.',
    labModelNote: 'The map uses a spherical rotating Earth, a circular orbit and a constant node drift. Longitude wraps at the map edge. The footprint has the same surface radius in every direction, even when its map outline looks distorted.',
  }),
  practice('contact-windows', 'Predicting contact windows', 'Read a pass table and choose an elevation mask with its timing trade-off in view.', {
    teach: [
      ['Find the crossings', 'An orbit estimate gives the spacecraft position at successive times. The planner converts each position to an elevation at a station. A change from below the mask to above it brackets the rise. Bisecting the bracket means testing its midpoint and keeping the half containing the crossing. The reverse crossing brackets the set. A pass also has a maximum elevation, which helps distinguish shallow and high passes.'],
      ['Read windows with their horizon', 'A table of predicted contacts names the station, rise, set and time above the mask. A display that ends during a pass may contain only part of its available time. A window in the lab is clipped to the selected planning horizon. The 10 s sampling grid can miss an excursion shorter than one step. Refining the bracket improves the numerical crossing time for this model, while orbit and station errors still limit real accuracy.'],
      ['Reserve time either side of a forecast', 'A forecast has an epoch, the time at which its orbit state is specified. Fit errors and forces missed by the model can shift predictions as they age. Use the agreed orbit product and station mask, record their versions, and leave operational time for antenna preparation and handover. During commissioning, compare actual acquisition and loss with the predictions.'],
    ],
    examples: [['Compare three masks at Highmoor', 'At a 5° mask the model predicts 11 passes covering about 89.7 min for Highmoor over 24 h. At 10° it predicts 9 covering about 59.7 min. That costs about 30 min, or a third of the 5° total. Which policy is useful depends on the link and on gaps between the remaining windows.']],
    questions: [
      ['A window runs from 02:11:20 to 02:19:50 on one clock. What is its geometric duration?', 'From 02:11:20 to 02:19:20 is 8 min, then another 30 s. The geometric duration is 510 s.'],
      ['Two crossings are refined to a millisecond but the prediction came from last week’s orbit. What evidence would justify relying on their timing?', 'Get a current orbit solution and its uncertainty, or compare a set of recent predictions with measured acquisition and loss. The millisecond precision only describes the numerical result.'],
    ],
    check: ['Which pair brackets a rise at a 5° mask?', ['3.8° then 4.9°', '4.8° then 5.2°', '5.2° then 4.8°'], 1, 'Elevation crosses upward through 5° between the two samples.'],
    review: ['What should you compare before raising a network’s mask?', ['Only the number of orbits', 'Only the peak of the strongest pass', 'The remaining durations and gaps between contacts'], 2, 'A higher mask can both shorten a pass and remove a window entirely.'],
    sources: [soa('§11.5.1 Ground station operation'), ecss('§4.3.2 Flight dynamics and §5.8.2 Planning')],
    lab: 'contact-windows', labPrompt: 'Compare 5° and 10° at Highmoor. Then select Calder and inspect which parts of the day have no coverage.',
    labModelNote: 'Nominal estimate based on a 10 s sampling grid and refined crossings. The station masks are policy inputs. The forecast has no terrain, refraction, or fitted orbit uncertainty.',
  }),
  practice('link-during-a-pass', 'What a pass can carry', 'Use a link margin and a rate profile to turn a geometric window into a data allowance.', {
    teach: [
      ['Follow the distance through the pass', String.raw`Slant range is the straight-line distance from the station to Larkspur. It usually falls towards the middle of the pass and then rises. The free-space loss is $L_{fs}=20\log_{10}(4\pi\rho f/c)$ in decibels. Use slant range $\rho$ in metres here, carrier frequency $f$ in hertz and light speed $c$ in metres per second. Larkspur’s motion also shifts the received frequency, called Doppler shift. The station needs a receiver that can follow it.`],
      ['Keep the decibel ledger', String.raw`Effective isotropic radiated power is the power an antenna would need to radiate equally in all directions to match the signal in the chosen direction. The station’s gain-to-noise-temperature ratio $G/T$ describes receive sensitivity in decibels per kelvin. Start with transmit power in decibels relative to a watt, subtract path and other losses, add station sensitivity and subtract the Boltzmann constant expressed in decibel units. The result is carrier-to-noise density $C/N_0$ in decibels relative to hertz. Subtract $10\log_{10}(R_b)$, with the bit rate $R_b$ in bit/s referenced to 1 bit/s, to get energy per bit to noise density $E_b/N_0$ in decibels. The margin $M$ in decibels is that value minus the receiver requirement.`],
      ['Add volume only where the link supports it', 'A fixed-rate policy counts seconds where the chosen rate meets the reserve. An adaptive policy changes rate as the link changes, up to the modem’s cap. Each time step contributes its rate in bit/s times its duration in seconds. An operational payload allowance also removes periods for acquisition and handover and accounts for framing and other overhead.'],
    ],
    examples: [['Follow a 50 Mbit/s link to a 5° mask', 'With 8.2 GHz, free-space loss is 166.29 dB at 600 km and 178.07 dB at 2,329 km. With 10 dBW transmitted, 3 dB other loss, 25 dB/K receiver sensitivity and a +228.6 dB constant term, the first carrier-to-noise density is 94.31 dBHz, the second 82.53 dBHz. A 50 Mbit/s rate subtracts 76.99 dB from each. Subtract the receiver requirement of 4.4 dB and the margins are 12.92 dB and 1.14 dB. The centre passes the 3 dB reserve. The edge does not, so some geometrically visible time carries no bits under this policy.']],
    questions: [
      ['A contact of 440 s spends 40 s on acquisition and handover. At 2 Mbit/s and 80% payload efficiency, how much payload fits?', 'Usable time is 400 s. Multiply by 2 Mbit/s and 0.8 to get 640 Mbit, or 80 MB with eight bits per byte and decimal units.'],
      ['All else equal, how does doubling the bit rate affect the link margin?', 'It subtracts another 10 log₁₀(2), about 3.01 dB. The receiver has less energy available per bit.'],
    ],
    check: ['The reserve is 3 dB and fixed-rate margin is 1.1 dB. What should the model count at this instant?', ['The full fixed rate', 'No transferred bits', 'The fixed rate multiplied by 1.1'], 1, 'The fixed-rate policy has a gate. A different rate needs its own margin check.'],
    review: ['Why can two ten-minute windows deliver different data volumes?', ['The range and usable rate can differ through each pass', 'A longer slant range always provides more usable time', 'The orbital period fixes the volume of each pass'], 0, 'Transfer accumulates from rates and usable seconds, which depend on geometry and the link policy.'],
    sources: [soa('§11.3.1 Link budget')], relevance: linkBudget, lab: 'pass-link',
    labPrompt: 'Start with the fixed rate and compare geometric and usable seconds. Switch to the adaptive rate and inspect the estimate near each end of the pass.',
    labModelNote: 'Nominal free-space budget with 3 dB of fixed additional loss. The sensitivity band shows a ±1.5 dB change in carrier-to-noise density, an illustrative perturbation. Displayed volume uses the nominal model and leaves out acquisition, handover and payload overhead.',
  }),
);

export const planning = unit('scheduling-and-resources', 'Scheduling and resource planning',
  'Turn station and science requests into a plan that fits the supplied spacecraft limits.',
  intro('planning-orientation', 'From requests to a timeline', 'Explain how requests become a schedule that people and a spacecraft can execute.', [
    ['Start with everyone’s requests', 'Larkspur wants imaging and downlink. Wren, another synthetic civilian mission, needs the same antenna. A planning horizon is the time covered by this plan. Each request needs a window, its duration, a priority and the resources it uses. A resource can be an antenna or a spacecraft capability such as the imager.'],
    ['Check the whole plan', 'A constraint is a condition the plan must meet. One antenna can only support one spacecraft at a time in this case. The recorder has a finite capacity and the battery has a charge floor. A conflict happens when requests cannot both be served as proposed. A schedule says what the team selected and what it left open.'],
    ['Keep commitments visible', 'A timeline orders activities and checks. An approved command load groups the commands that carry out the timeline. Keep versions, a record of decisions, and a plan for what to do if a contact or resource check fails. Later evidence says whether the approved plan actually ran.'],
  ], [ecss('§4.3.2 Mission operations system and §5.8.2 Operations execution'), soa('§11.9.3 Scheduling and mission operations software')], { illustration: true }),
  practice('station-scheduling', 'Allocating station time', 'Compare station allocation policies and explain which requests each leaves unserved.', {
    teach: [
      ['Find pairs that cannot coexist', 'In the teaching schedule, requests have fixed start and end times. One spacecraft cannot use two antennas at once. On one station an earlier contact must finish with enough time for turnaround, the work to repoint or reconfigure the antenna. A 5-minute turnaround after a contact ending at 10:10 permits a new contact at 10:15.'],
      ['Choose what to reward', 'A greedy policy ranks requests and accepts each one if it still fits. Earliest start, highest priority and largest volume encode different aims. The lab gives priorities 1, 2 and 3 weights of 3, 2 and 1, then adds weight times volume for selected requests. The weights are a decision. Use a hard requirement if missing a contact is unacceptable even with a higher score.'],
      ['Compare against the best feasible set', 'Exhaustive search tries every subset of the ten teaching requests, rejects conflicting sets and scores the rest. It supplies a benchmark for this small problem. Production planning has uncertain pass times, staffing and mission constraints, and needs search methods that scale beyond checking every subset.'],
    ],
    examples: [['Compare two valid plans', 'At 5 min turnaround the priority-first plan serves R2, R3, R6, R8 and R10. It carries 43 Gbit and scores 100 weighted units. The best feasible weighted plan serves R1, R3, R5, R6, R8 and R10. It carries 60 Gbit and scores 142. R2 is high priority but blocks a combination with more agreed value. Discuss R2 with Wren before treating the higher score as permission to drop it.']],
    questions: [
      ['One contact ends at minute 31 and another starts at 35 on the same antenna. What is the largest turnaround that fits?', 'The gap is 35 − 31 = 4 min. A 4 min turnaround fits exactly.'],
      ['One conflict offers 9 Gbit at priority 2 or 6 Gbit at priority 1. Which scores higher using weights 2 and 3?', 'Both score 18 weighted units. The tie needs a stated rule, for example choose the larger volume if the agreed objective permits it.'],
    ],
    check: ['Which pair conflicts in the teaching schedule?', ['Two different spacecraft at different stations at the same time', 'One spacecraft at two stations at the same time', 'Two contacts separated by more than the required turnaround'], 1, 'The same spacecraft is already committed even if another station is free.'],
    review: ['A partner must get one emergency pass. How should the planner express that rule?', ['Give volume the largest weight', 'Sort by the earliest start', 'Require the emergency pass in every eligible plan'], 2, 'A hard requirement rules out plans that omit the pass. A score expresses preference among eligible plans.'],
    sources: [ecss('§5.8.2 Planning, scheduling and schedule execution'), soa('§11.9.3 Scheduling and mission operations software')],
    lab: 'schedule', labPrompt: 'Compare highest priority first with the best weighted schedule at 5 min turnaround. Find one request whose status changes. Increase turnaround and check the conflict log.',
    labModelNote: 'The ten requests are separate synthetic planning inputs. They are held fixed as policy changes. The score assumes fixed requested volumes and excludes link outages and staffing.',
  }),
  practice('onboard-storage-and-downlink', 'Keeping the recorder from overflowing', 'Replay imaging and downlink to find peak recorder fill, science lost and the time left for delivery.', {
    teach: [
      ['Keep a running balance', 'The recorder is onboard storage. New images add to what it holds and a downlink removes the bits successfully sent. Multiply each rate in bit/s by the time in seconds to get a volume in bits. Use decimal units here, so 1 Gbit is one billion bits. A contact with an empty recorder has spare capacity, which cannot be saved for a later pass.'],
      ['Check the peak as well as the daily totals', 'A day can have enough total downlink time and still overflow before the first good pass. Replay the order of activities. If a step exceeds capacity, the teaching model discards the excess, then drains any available data. This order conservatively counts overflow when both activities occur in one time step. A mission sets its own overwrite or acquisition-stop rule and protects critical products with downlink priorities.'],
      ['Plan for delivery and delay', 'Latency is the time from acquisition to delivery. An image may wait in the recorder, then wait for processing or redistribution. Keep track of old high-priority files as well as total filler volume. When contacts fail, reduce the incoming load or allocate another opportunity before recovering the full imaging plan.'],
    ],
    examples: [['Account for a reference day', 'At 100 Mbit/s, 6 min of imaging makes 36 Gbit per completed imaging window. Starting at 40 Gbit, the day model generates 540 Gbit and downlinks 565 Gbit across three stations, with zero loss. The end fill is 40 + 540 − 565 = 15 Gbit. Its peak is 127 Gbit, well below the 256 Gbit capacity. Highmoor alone has a 240 Gbit peak at the same imaging rate, leaving just 16 Gbit of headroom.']],
    questions: [
      ['A 256 Gbit recorder has 230 Gbit stored. Another 36 Gbit arrives before any drain. How much is lost in this model?', 'The requested fill is 230 + 36 = 266 Gbit. Subtract 256 Gbit of capacity to get 10 Gbit lost.'],
      ['A 10-minute pass could carry 60 Gbit and the recorder holds 20 Gbit with no new imaging. How much drains?', 'Only 20 Gbit drains. The remaining capacity in the pass goes unused.'],
    ],
    check: ['Which check catches overflow before the day’s first good downlink?', ['Compare total daily rates only', 'Replay fill through each activity', 'Check fill only at the end'], 1, 'Overflow depends on when data arrive and leave.'],
    review: ['How much does 100 Mbit/s imaging write in two minutes?', ['12 Gbit', '20 Gbit', '120 Gbit'], 0, '100 Mbit/s × 120 s = 12,000 Mbit, which is 12 Gbit.'],
    sources: [ecss('§§4.3.2 and 5.8.2 Timeline planning and execution'), soa('§11.6 Mission and science operations centres')],
    lab: 'recorder', labPrompt: 'Keep six minutes of imaging and select Highmoor only. Then increase imaging to ten minutes and inspect when data start to be lost.',
    labModelNote: 'The 10 s replay assumes every selected opportunity can downlink at the chosen fixed rate. A station may be unavailable and a live link may carry less. The planner should compare the predicted peak with the capacity and keep spare headroom.',
  }),
  practice('activity-planning', 'Building and checking an activity plan', 'Trace an activity from request to validated command load and set a hold point for a missed uplink.', {
    teach: [
      ['Write activities with their preconditions', 'An activity names what runs, when it can start, how long it takes, which spacecraft mode it needs, and its demands on resources. A time-tagged command is accepted before its scheduled execution time. The plan needs an earlier uplink opportunity and time to verify acceptance.'],
      ['Run the checks together', 'A resource profile shows how a quantity such as energy or storage changes through time. Validate the plan against the same timeline for modes, pointing, storage, power, stations and people. Use the planned activity order and starting resource values. Two activities that fit alone can exceed a shared limit when they overlap.'],
      ['Publish the plan with recovery options', 'A plan release identifies the approved request set, command load, spacecraft configuration and the latest time to verify the load. A hold point is a planned stop until evidence supports continuing. If the approval or contact is missed, hold dependent activities and recalculate any resource balances before sending a revised load.'],
    ],
    examples: [['Catch an overlap before an uplink', 'Imaging at 13:40 uses 300 W including the base load. A simultaneous downlink adds 90 W. The teaching operating rule caps combined load at 360 W, so the overlap would use 390 W and exceed the rule by 30 W. Move the downlink to a later booked window. Recompute recorder fill, and set a 13:20 hold point for confirming the imaging command was accepted.']],
    questions: [
      ['A time-tagged image is due at 13:40 and its load is still unverified at the 13:20 hold point. What happens next?', 'Hold the dependent activity per the approved plan. Resolve whether the command was accepted, and verify a revised timeline if needed.'],
      ['Why recheck storage after moving a downlink to avoid a power conflict?', 'Images wait longer onboard. That can raise the peak recorder fill even if the load problem is gone.'],
    ],
    check: ['What must a released command load identify?', ['Only the science request title', 'Its approved timeline and spacecraft configuration', 'Only the first contact of the day'], 1, 'Operators need to know which plan and assumptions the load implements.'],
    review: ['Two activities are valid alone but exceed the combined power limit. Which check catches this?', ['A joint time-based resource check', 'A check of file names', 'A count of accepted requests'], 0, 'Compare the sum of simultaneous loads with the applicable limit.'],
    sources: [ecss('§4.3.2 Mission planning and scheduling and §5.8.2 Operations execution')],
  }),
  practice('operational-resource-budgets', 'Operating within energy and other budgets', 'Replay eclipse and sunlight loads against the spacecraft team’s energy limits.', {
    teach: [
      ['Translate power into energy', 'A watt is a joule per second. For battery bookkeeping, multiply power in watts by elapsed hours to get watt-hours. In sunlight, the solar array first serves the load. The example stores 90% of any surplus. A deficit comes from the battery. State of charge is the remaining energy divided by battery capacity. The spacecraft team supplies a 600 Wh capacity and permits up to 30% depth of discharge, so the planning floor is 70% state of charge.'],
      ['Use eclipse as an input to planning', 'Beta angle is the angle between the direction to the Sun and the orbit plane. In the lab a cylindrical Earth shadow gives an eclipse for low magnitudes of the angle and full sunlight above about 66° at 600 km. Eclipse length sets how long the battery serves the load without help from the array. A cylindrical shadow omits the gradual shadow edges. For real planning, use the approved eclipse forecast and battery inputs.'],
      ['Keep an operating margin', 'Orbit-average power is useful for judging whether a profile can repeat. The lowest charge during an orbit controls the immediate decision. Also check recharge before the next eclipse. Watch for a downward trend, temperature limits and separate restrictions on allowed modes. A model that continues below zero is showing an energy deficit after a failed plan, beyond where the model can represent a live battery.'],
    ],
    examples: [['Check the default eclipse', 'At a 30° beta angle the ideal model predicts about 33.34 min of shadow. With 180 W base load and no imaging or downlink during that eclipse, consumption is 180 W × (33.34/60) h = 100.0 Wh. A 600 Wh battery entering full drops to about 500 Wh, or 83.3%. That leaves about 13.3 percentage points above the 70% floor. Another eclipse with a partially charged battery starts with less headroom.']],
    questions: [
      ['If imaging adds 120 W during 12 minutes of shadow, how much extra energy does it draw?', 'Multiply 120 W by 12/60 h to obtain 24 Wh. That uses 4 percentage points of 600 Wh capacity.'],
      ['Why can two plans with identical average power reach different minimum charge?', 'The time of each load matters. Drawing power in eclipse uses battery energy directly. Moving the same activity into sunlight may use array output instead.'],
    ],
    check: ['What is the planning floor for a 600 Wh battery at 70% state of charge?', ['180 Wh', '420 Wh', '570 Wh'], 1, 'Multiply 600 Wh by 0.70. The allowable drop from a full battery is 180 Wh.'],
    review: ['Which result would make you revise a plan even if final charge is healthy?', ['One eclipse is shorter than the preceding eclipse', 'The array sometimes has surplus power', 'The minimum charge crosses below the approved floor'], 2, 'The minimum tests the instantaneous constraint. Recharge later does not undo an earlier violation.'],
    sources: [ecss('§5.8.2 Planning, scheduling and performance monitoring'), soa('§11.6 Mission and science operations centres')],
    lab: 'energy', labPrompt: 'Move six minutes of imaging from 20% to 45% of an orbit. Compare the charge minima, then raise beta angle far enough to remove eclipse.',
    labModelNote: 'A separate teaching replay uses fixed spacecraft loads and a cylindrical shadow, with a scheduled downlink at 70% of each orbit. Its times need to be aligned with the recorder replay before using both to validate one integrated plan.',
  }),
);
