# Radar Engineering course plan, units 9 to 16

This plan covers the lessons from `how-several-antennas-listen-together` to `civil-radar-instrument-case-studies`: 50 lessons in eight unit folders of the course `radar`. It records the drawings, the labs with their opening settings, the colours and the state of every number that a learner reads.

Lesson, unit and assessment IDs are unchanged. Questions and answers keep their meaning. Five lessons only had abbreviations spelled out in them.

## Approach

- Each lesson opens with an everyday comparison before the first technical word.
- Each concept has a drawing beside it. There are 180 drawings in total, where the old version had 43.
- Each lesson with practice has a lab. The introductions have none.
- A lab prompt names results that the learner can read in the lab. `browser/radar-applications.spec.js` follows the prompts and compares the results.
- The military history lessons describe records, sources and weather service. They hold no weapon, targeting, jamming or evasion content.

## Colours and signs

| Meaning | Colour role |
| --- | --- |
| Transmitted wave | the warm series colour of the chart kit |
| Echo and measured value | green (`echo`) |
| Real value or reference | blue (`truth`) |
| Clutter, old or missing data | muted |
| Error or fault | danger |

The course brief asked for `--accent` for the transmitted wave. In the light theme that colour is almost the same as the blue of the reference curves, so the warm series colour is used.

- Closing speed is positive when the distance shrinks. Two labs differ and say so: the wind profiler and the ground movement lab count movement away from the radar as positive.
- Two-way phase is 720° for each wavelength of movement.

## Drawings and labs

### Digital arrays & imaging (`arrays-and-imaging`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `how-several-antennas-listen-together` | A slanted crest reaches the elements in turn; Line the waves up before adding them; One long cable puts one channel out of line | None. Introduction lesson |
| `digital-beamforming-adaptive` | One snapshot, three beams; A blind spot close to the beam costs signal; Extra time for the storm comes from somewhere | **Blind to one beacon** (`digital-beamforming-adaptive`). Beacon direction 6 (2 to 60); Add up the channels for: Beacon; Blind to the beacon: on |
| `moving-platform-clutter` | Still ground seems to move when the radar does; Two receivers that share one viewpoint; Direction and speed together reveal a mover | **Still ground seen from a moving radar** (`moving-platform-clutter`). Speed 60 (0 to 100); Look direction 60 (0 to 180); Beam width 10 (2 to 60) |
| `mimo-virtual-apertures` | Two transmitters and four receivers act like eight elements; A gap in the row raises the sidelobes; Two path lengths pin down one place | **Virtual positions and sidelobes** (`mimo-virtual-apertures`). Transmitter separation 2 (0.5 to 4) |
| `sar-coherent-imaging` | Many short looks stand in for one long antenna; Bandwidth sets one side of a cell and the path sets the other; A few millimetres turn the phase; A steep hill puts its top first; The grain is in the waves, not in the field | **Focus two reflectors** (`imaging`). Path length 20 (10 to 100); Path error 0 (0 to 15); Bandwidth 200 (50 to 400) |

### Radar systems engineering (`systems-engineering`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `what-makes-the-instrument-a-system` | The number was right and the meaning was lost; Accurate and fresh are separate demands; The antenna cannot choose what arrives | None. Introduction lesson |
| `rf-coexistence-assurance` | The echo stays the same and its surroundings do not; A burst beside the echo can hide it; Availability counts only valid time; Two ways to show the same gap | **One echo beside a noisy neighbour** (`rf-coexistence-assurance`). Interference power 4 (0 to 60); Where it falls: Across the echo |
| `spectrum-coordination-and-scheduling` | Three ways to keep two services apart; Three lost looks break the requirement; A neighbour can harm the radar in two ways | **A scan with lost looks** (`spectrum-coordination-and-scheduling`). Looks lost 3 (0 to 8); Spare looks 0 (0 to 4) |
| `requirements-trade-budgets` | From a wish to a pass mark; Range grows slowly with power; The best score can belong to a design that cannot be built | **Trade range against scan time** (`requirements-trade-budgets`). Improvement in equipment 6.5 (0 to 12); Dwell in each direction 8 (4 to 20); Horizon 40 (30 to 70) |
| `interfaces-lifecycle-safety` | One signal, three correct power figures; Each step can reveal something new; The same gain does not make it the same part | **Delay inside the instrument** (`interfaces-lifecycle-safety`). Delay inside 60 (0 to 120); Delay removed 0 (0 to 120) |
| `software-contracts-realtime` | Four records, each with its own time; A buffer buys time, not capacity; Delay and age start at different moments | **Usual and slow updates** (`pipeline`). Pulses in one group 64 (16 to 160); Compute time 10 (2 to 40); Slow updates 0 (0 to 10) |
| `pipeline-testing-hmi` | A test needs an answer it did not compute itself; Each kind of mark has its own shape; One object, two correct bearings; A command takes effect when the data says so | **A track without measurements** (`pipeline-testing-hmi`). Missed scans 3 (0 to 8); Turn after the last scan 20 (0 to 90); Mark predictions: on |

### Validation & evidence (`validation-and-evidence`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `what-evidence-can-a-model-give` | The answer is known because somebody chose it; Two checks with two different results; Repeating does not reveal what is missing | None. Introduction lesson |
| `echo-synthesis-monte-carlo` | Two echoes in one cell can add or cancel; The truth goes around the detector; What no events can prove; One good average, one dangerous case | **How rare is a false alert?** (`evidence`). Cells tested 2 (1 to 100); False alerts allowed: 1 in a million |
| `uncertainty-discrepancy-hil` | Three reasons to miss, three remedies; Which uncertainty moves the answer most; Each setup contains a different part of reality | **A model against the bench** (`uncertainty-discrepancy-hil`). Runs 5 (5 to 200); Delay inside the instrument 60 (0 to 120); Add the delay to the model: off |
| `research-claims-reproduction` | “15% higher” has two meanings; Three kinds of evidence, each with its own reach; Match the known curve before testing a new one | **Read a claim of “15% better”** (`research-claims-reproduction`). Baseline detection 70 (20 to 85); Noise-only cells 25 (25 to 2000) |
| `ablations-scientific-reporting` | Compare scene by scene; Changing everything hides the cause; 99.8% right and completely useless; A caption that lets the reader judge | **An average that changes its mind** (`ablations-scientific-reporting`). Share of hard scenes 20 (0 to 100) |

### Engineering capstone (`radar-capstone`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `what-an-acceptance-review-decides` | A decision with edges; Two records of the same moment; Passed, failed and open are three different answers | None. Introduction lesson |
| `capstone-echo-chain` | Decide what counts before you begin; A wrong cell tells you where to look; Fast boats appear with the wrong speed | **One launch, one known answer** (`capstone-echo-chain`). Closing speed 20 (-30 to 30); Pulses in one group 64 (32 to 128); Samples late 0 (0 to 6) |
| `capstone-acceptance-review` | One lost time stamp can mislead the operator; Five passes do not outvote one failure; What the tests covered, and what they did not | **Accept or hold** (`capstone-acceptance-review`). Coverage 92 (85 to 100); Display age, 99th percentile 92 (60 to 140); Detection trials 800 (100 to 2000) |

### Weather & oceans (`weather-and-environment`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `what-is-inside-a-weather-echo` | One patch on the map is a volume of air; Brightness and speed are separate readings; Two motions add up in one echo | None. Introduction lesson |
| `civil-radar-landscape` | One echo, several kinds of information; The beam widens, and the rain fills it; Where some civil radars sit; Which wave can make the journey?; A measurement and a conclusion | **One aircraft or a whole shower** (`civil-radar-landscape`). Distance 20 (20 to 150); Width of the shower 5 (1 to 5) |
| `weather-radar` | A few large drops outshine many small ones; More speed or more distance, not both; Two polarizations reveal the shape; The lowest beam can pass over the snow; Echoes that are not rain | **A storm in two views** (`weather`). Wind speed 20 (0 to 50); Pulse rate 1000 (500 to 2000); Show on the map: Velocity |
| `wind-profilers-scatterometers` | Layers half a wave apart help each other; Tilted beams feel the wind, and the upright one does not; The radar follows a sound; Ripples send some of the wave back; One look cannot give the direction | **Wind from a tilted beam** (`wind-profilers-scatterometers`). Wind 7 (0 to 15); Vertical motion 0.2 (-2 to 2); Use the vertical beam: on |
| `weather-radar-hydrology` | One picture of a storm takes minutes; One reading, a family of speeds; The same echo can mean twice the rain | **From the beam down to the ground** (`weather-radar-hydrology`). Distance to the town 60 (10 to 220); Rain rule: Typical rain |
| `hf-ocean-current-radar` | Two ways past the horizon; The current moves both peaks together; Crossing views share the work | **Two views of one current** (`hf-ocean-current-radar`). Angle between the views 35 (5 to 175) |
| `atmospheric-research-radars` | The beams move apart with height; Warm air or rising air?; Two instruments, one cloud | **Temperature from the speed of sound** (`atmospheric-research-radars`). Air temperature 10 (-20 to 30); Vertical wind 1 (-3 to 3); Take the wind away: off |

### Transportation & navigation (`traffic-and-navigation`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `what-a-traffic-display-knows` | An echo or an answer; Measured places and an expected one; The same event from two viewpoints | None. Introduction lesson |
| `air-traffic-surveillance` | An echo without a name; Take away the waiting time first; Calling one aircraft at a time; The same signal, used in two ways; Three sources, one line | **When the messages stop** (`air-traffic-surveillance`). Time 24 (0 to 30); Messages stop at 12 (0 to 30); Use primary radar: off |
| `marine-navigation-radar` | The shorter wave gives the narrower beam; The curve of the sea hides low things first; A control for near echoes can remove a boat; Two displays of the same sea; Marks that answer | **Past the edge of the sea** (`marine-navigation-radar`). Antenna height 15 (3 to 40); Target height 10 (1 to 30); Distance 25 (5 to 45) |
| `automotive-industrial` | A longer delay gives a larger step; Each chirp finds the phase a little farther on; Three times four makes twelve; Level is height minus distance; Cut out the damage, and say so | **How full is the tank?** (`automotive-industrial`). Level 5 (1 to 9); Bandwidth 2 (0.2 to 4) |
| `coexistence-safety` | Listen first, then make room; Moving blades pass the filter; High for a moment, low on average; The same power on four times the area | **Peak, average and distance** (`coexistence-safety`). Pulse length 1 (0.5 to 10); Pulse rate 1000 (200 to 2000); Distance 100 (50 to 500); Antenna turns: off |
| `airport-weather-and-surface-radar` | Air that falls and spreads; One object or two?; The radar needs a witness | **A wind map that grows old** (`airport-weather-and-surface-radar`). Age of the scan 1 (0 to 5); Strength of the outflow 7 (1 to 20) |
| `marine-arpa-relative-motion` | Take away the own motion; Follow the line to its nearest point; A cleaner picture with something missing | **How close will it pass?** (`marine-arpa-relative-motion`). Sideways distance 1 (-2 to 2); Closing speed 6 (2 to 20); Direction error 0 (-10 to 10) |
| `automotive-mimo-and-perception` | Transmitters that take turns; Motion that looks like an angle; A second car that is not there; Compare at one moment | **Taking turns while the car moves** (`automotive-mimo-and-perception`). Closing speed 5 (0 to 30); Time between slots 50 (10 to 80); Correct for motion: off |
| `mmwave-presence-and-privacy` | A tiny movement turns the phase; A rhythm is not proof of breathing; Send the answer, not the signal | **Breathing seen in the phase** (`mmwave-presence-and-privacy`). Movement 0.75 (0.25 to 5); Wavelength 5 (4 to 12); Join the jumps: off |

### Earth, subsurface & planetary sensing (`earth-observation`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `how-a-surface-becomes-a-radar-image` | From echoes to small squares; Dark does not mean black; A slanted length is not a place on a map | None. Introduction lesson |
| `sar-earth-observation` | A steep view makes coarse cells on the ground; Three ways a mountain is distorted; Grain that is not in the ground; Longer waves reach deeper into a forest; The phase starts again every 2.8 cm | **A hill in a radar image** (`sar-earth-observation`). Angle from vertical 35 (20 to 60); Bandwidth 100 (50 to 300); Slope of the hill 20 (0 to 50) |
| `radar-altimetry` | One measured length and one known height; Small delays, large errors; The middle for the range, the slope for the waves; Two heights over one hill | **Sea level and waves in one edge** (`radar-altimetry`). Wave height 2 (0 to 10); Sea level 0 (-1 to 1) |
| `what-a-buried-boundary-returns` | Part of the wave turns back; The same time, two depths; Traces side by side | None. Introduction lesson |
| `ground-penetrating-radar` | How far the wave gets in a billionth of a second; A larger contrast returns more; Deep or detailed, seldom both; Why a point becomes an arc; From a picture to a decision | **The arc of a buried pipe** (`gpr`). Relative permittivity 4 (1 to 16); Depth of the pipe 0.5 (0.1 to 1.5); Antenna position 0 (-1 to 1) |
| `spaceborne-sar-polarimetry-products` | Line up the looks, then add them; What each product still contains; Three surfaces, three patterns | **What a product keeps** (`spaceborne-sar-polarimetry-products`). Phase 90 (0 to 350); Amplitude 1 (0.2 to 1); What was kept: Complex |
| `insar-phase-and-deformation` | The second path is a little longer; Do neighbours agree?; Adding the missing turns; One arrow, several explanations; The trend continues, the weather does not | **Count the missing turns** (`insar-phase-and-deformation`). Sinking on the right 30 (0 to 100); River in the middle: off |
| `gpr-infrastructure-survey` | Cross the long objects; Measure the speed on something known; The wrong speed leaves a curve; Nothing found is not the same as not looked | **Find the right speed** (`gpr-infrastructure-survey`). Assumed permittivity 4 (1 to 16) |
| `civilian-passive-bistatic-radar` | One broadcast, received twice; Many places, one detour; Fast, and yet no Doppler shift; The highest peak is not the object | **A detour of a broadcast** (`civilian-passive-bistatic-radar`). Distance from the line 4 (0 to 8); Place along the line 4 (-1 to 9) |
| `planetary-delay-doppler-radar` | Direction from one, distance from the other; Near and far, coming and going; Each spot has its own path; Guess, calculate, compare, improve | **Two spots on an asteroid** (`planetary-delay-doppler-radar`). Turned by 30 (-90 to 90); Your latitude 0 (-60 to 60) |

### Radar history & public service (`military-history-and-public-service`)

| Lesson | Drawings | Lab and opening settings |
| --- | --- | --- |
| `how-a-radar-observation-becomes-a-public-record` | The mark fades, the note remains; Each kind of record answers other questions; From one instrument to a public service | None. Introduction lesson |
| `radar-in-military-history` | Three sources, three kinds of evidence; What reaches the page; Knowledge that moved on | **What could they know?** (`radar-in-military-history`). Time 12 (0 to 24); Who reads the log: In the room, then |
| `military-weather-and-flight-safety` | Several observers, one forecast; A turn tilts the view; A line of points or a block of air | **A storm in two views** (`weather`). Wind speed 20 (0 to 50); Pulse rate 1000 (500 to 2000); Show on the map: Velocity |
| `civil-radar-instrument-case-studies` | A pattern and its witness; One satellite, three ways to use an echo; The right view for the task | **Check against a tide gauge** (`civil-radar-instrument-case-studies`). Correction 0 (0 to 10); Compare with: First passes |

## Numbers calculated from stated inputs

These follow from formulas in the model files and are tested in `test/radar-applications-visuals.test.js`:

- array response, virtual elements, synthetic aperture resolution and phase error
- range error by instrument delay, dwell and scan time, rule of three and Wilson limits
- echo decrease with distance, clear speed and clear range, tilted beams, two-station current error, speed of sound
- radar horizon (4/3 Earth radius), beat frequency, average power, closest approach, phase between slots, chest phase
- slope scale and ground resolution, altimeter shift, echo time in the ground, fringes, bistatic detour, asteroid distance and speed

## Numbers and statements not checked against a primary source

These need a source or an explicit "example" label before anybody relies on them. The drawings and labs that use invented data say so.

- **Typical values:** usual positions of radar bands, distribution curve for changing echoes, tropical rain rule (250 and 1.2), melting layer strength (±8 dB) and heights, sea echo by wind direction, forest penetration by band, altimeter correction sizes (2.3, 0.4, 0.2 and 0.1 m), permittivity of moist soil, concrete wave speed.
- **Chosen examples:** receiver power chain, amplifier swap, storm speed of 8 m/s, antenna gain of 2,500 and a beam share of 1%, wavelengths of 1.25 m, echo of the ladder in the tank, shape of the blade spectrum, asteroid of 1 km radius that turns in 4 hours, all review and ablation scores, tornado chart inputs, ground movement trend, dropsonde curves, radar log, tide gauge passes and the time 15:40.
- **Historical statements:** accidents at airports before Terminal Doppler Weather Radar, the way teams filmed the Union City tornado, and the number of dots that a search and rescue transponder draws (12).

## Checks

- `test/radar-applications-visuals.test.js`: every captioned drawing is placed once, and the models give the numbers in the lessons.
- `browser/radar-applications.spec.js`: results named by the prompts, equation terms, and every combination of low, middle and high settings at 320 and 1280 px.
- `browser/radar-media.spec.js` and `browser/radar-specialist.spec.js`: all drawings of a lesson, with Reset in each lab.
