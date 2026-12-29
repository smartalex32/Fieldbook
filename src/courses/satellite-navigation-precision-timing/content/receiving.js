import { lesson, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const receiving = [
  reading({
    id: 'environmental-station',
    figure: true,
    mainFigure: 'river-pulse',
    figureAfter: 'Two jobs for the same observation',
    conceptFigures: {
      'Follow the information': 'broadcast-route',
    },
    title: 'Locate a station and date its readings',
    summary: 'A river monitoring team needs positions it can revisit and times it can compare.',
    outcome: 'Explain how the satellite, ground control and receiver each contribute to a station report.',
    sources: [s.gps, s.un, s.colorado],
    concepts: [
      ['Two jobs for the same observation', 'A field crew bolts a flood sensor to a surveyed mark. This is a fixed point whose position someone has measured and recorded. Next season it must find that mark again. When a flood pulse reaches two sensors, the team also needs to compare their timestamps. Suppose the same crest passes the first gauge at 10:00 and the second at 10:05. With clocks that agree, that gives a travel time of five minutes. A global navigation satellite system (GNSS) provides observations that let a receiver estimate its location and compare its local clock with a shared system time.'],
      ['Follow the information', 'Satellites form the space segment. They broadcast signals that a receiver can identify and messages describing their estimated orbits and clocks. The control segment uses ground monitoring stations to check those estimates and send updates to the satellites. The user segment contains receivers, such as the one at our river station. A receiver compares several received signals and computes its own result. The satellite can serve both stations without a request from either.'],
      ['From reading to decision', 'A coordinate needs a reference frame, which tells the crew what its axes and origin mean. A timestamp needs a time scale, which tells the crew how the clock readings are labelled. The course follows both outputs from the first measurement to an acceptance decision. All lab and practice observations are synthetic.'],
    ],
  }),
  lesson({
    id: 'satellites-and-visibility',
    figure: true,
    mainFigure: 'sky-time',
    figureAfter: 'Constellations give coverage over time',
    conceptFigures: {
      'Read a direction from the station': 'bearing-ray',
      'Visibility and usefulness': 'east-mask',
    },
    lab: 'sky-mask',
    labOptions: { bearing: 90, elevation: 15 },
    labPrompt: 'Keep elevation at 15°. Switch from east to west. Which direction clears its cutoff?',
    labModelNote: 'These two cutoffs describe one site. A clear direction alone cannot tell us signal quality.',
    title: 'Find the satellites a station can see',
    summary: 'A nearby ridge changes which satellites contribute, even while the system keeps operating.',
    outcome: 'Use bearing and elevation to decide which directions are available.',
    prerequisites: ['environmental-station'],
    relevance: 'Optional refresher on how altitude and inclination describe a path around Earth. [Describing an orbit](#course/orbital-mechanics-space-systems/describing-an-orbit)',
    sources: [s.un, s.constellations, s.gps],
    concepts: [
      ['Constellations give coverage over time', 'Can a tree hide a satellite that is above the horizon? A constellation is a collection of satellites arranged in orbit. The United States operates the Global Positioning System (GPS), the European Union operates Galileo, Russia operates the Global Navigation Satellite System (GLONASS), and China operates BeiDou. All four provide global navigation services. India and Japan also provide regional services. The four global systems use medium Earth orbit satellites. BeiDou also uses satellites in geosynchronous orbits, whose period matches Earth’s rotation. Picture one satellite in the east rising from 15° above the horizon to 30° an hour later. On a sky map, the rim is the horizon and the centre is straight overhead.'],
      ['Read a direction from the station', 'Bearing goes round the horizon. Elevation goes up from it. Measure bearing, also called azimuth, clockwise from north. East is 90° and south is 180°. A satellite at 180° bearing and 30° elevation lies 30° above the southern horizon. The point straight overhead is zenith, at 90° elevation. An orbit’s altitude and tilt influence where and when it appears. At the field station, a building or ridge can create a higher minimum visible elevation in one direction.'],
      ['Visibility and usefulness', 'An elevation mask is a cutoff below which the receiver or analyst discards observations. A low satellite may be useful for spreading directions, but the signal travels through more atmosphere and can be blocked or reflected. Combining systems can fill gaps. A receiver still needs compatible time references and coordinate frames and may need to estimate time differences between systems. Our ridge sets a 20° cutoff to the east and 10° elsewhere. A direction exactly at its cutoff passes.'],
    ],
    example: ['Ridge to the east', 'The site sketches a 20° minimum elevation towards the east and 10° elsewhere. A satellite at east/15° fails the east cutoff. A satellite at west/15° and one at south/50° both pass. The result describes these directions at one observation time. The changing orbits mean the same mask gives a different view later.'],
    practice: [
      ['A tree line raises the west cutoff to 25°. What changes in the same sketch?', 'West/15° now fails. East/15° still fails and south/50° still passes. Only the west rule changed.'],
      ['Why keep the rejected directions in the field notes?', 'Record where the cutoff removes observations so a later crew can compare coverage from another station or time. The number of satellites alone hides which parts of the sky are missing.'],
    ],
    check: ['At 180° bearing and 30° elevation, where is the satellite?', ['30° above the north horizon', '30° above the south horizon', '60° above the east horizon', '60° above the west horizon'], 1, 'Bearing fixes a horizontal direction. At 180° it points south, and elevation sets 30° above that horizon.'],
  }),
  lesson({
    id: 'signal-to-observable',
    figure: true,
    mainFigure: 'pattern-shift',
    figureAfter: 'A repeating pattern gives a time marker',
    conceptFigures: {
      'Three records from one passing satellite': 'three-records',
    },
    title: 'Read what a navigation receiver measures',
    summary: 'Follow code alignment, phase and frequency to three different observations.',
    outcome: 'Choose the observation that describes travel time, accumulated phase or rate of change.',
    prerequisites: ['environmental-station'],
    relevance: 'Optional refresher on what a carrier is and how timing differs from phase. [Timing and carrier](#course/communications-engineering/timing-and-carrier)',
    sources: [s.observables, s.measurements, s.gpsSpec, s.galileo],
    concepts: [
      ['A repeating pattern gives a time marker', 'How can you recognise a delayed tune even if you miss its beginning? The carrier is a steady radio wave. The code is a repeating pattern placed on that wave. On some signals a navigation message travels with the code. The receiver compares its expected pattern with the incoming one. The delay at which the patterns line up helps estimate when the signal left. Say a pattern sent at zero arrives 70 milliseconds (ms) later. Each repeat also lines up with another copy. The receiver needs timing information to choose the right match. The message supplies information such as the orbit description (ephemeris), satellite clock terms and health information. A coarse orbit listing called an almanac helps predict what may be visible.'],
      ['Three records from one passing satellite', 'An observable is a quantity the receiver records. The code observable gives a travel-time estimate expressed as distance. Carrier phase tells where the received wave is within its cycle and tracks subsequent cycle changes. A change of 2.25 cycles means two full turns and a quarter. The receiver still lacks the number of whole waves present when tracking began. Doppler is a frequency shift, measured in hertz (cycles per second), that contains the rate at which distance is changing and effects of clock rates. A shift of +400 Hz here means 400 more cycles per second than expected.'],
      ['What the observation leaves open', 'The antenna and radio front end receive a weak signal. The tracking stage follows its changing delay and frequency over time. Local obstruction, reflections, noise and interruption can weaken tracking or cause a lost phase count. One row of receiver output may include several observables, but each has a different meaning and error budget.'],
    ],
    example: ['Read a synthetic record', 'A receiver reports a code travel time of 70.0 milliseconds, carrier phase change of 2.25 cycles over an interval and Doppler of +400 hertz by its output convention. Use the code entry for a first distance estimate. Use the carrier change for a fine change measurement while tracking stays continuous. Use the frequency entry to study relative motion with a declared sign convention and a clock-rate model.'],
    practice: [
      ['The receiver restarts. Which reading needs a new whole-cycle count?', 'Carrier phase needs a fresh estimate of the whole count for the new period of continuous tracking. Code alignment can re-establish a rough travel time after tracking and time labels are recovered.'],
      ['Which part supplies parameters to predict the satellite position at transmission?', 'The navigation message carries the ephemeris. The received code delay is an observation to compare with the predicted distance.'],
    ],
    check: ['Which receiver observation directly measures a frequency shift?', ['Navigation message', 'Code delay', 'Doppler', 'Initial whole-cycle ambiguity'], 2, 'Doppler is a shift in frequency. Range rate and clock rates help explain the shift.'],
  }),
  lesson({
    id: 'pseudorange-and-clock',
    figure: true,
    mainFigure: 'one-trip',
    figureAfter: 'One trip and two time labels',
    conceptFigures: {
      'A clock reading adds a signed offset': 'late-clock',
      'Put the time offsets in range units': 'range-sign',
    },
    equationNotation: {
      P: 'Apparent distance from signal travel time, including the effect of clock offsets, in metres.',
      ρ: 'Actual distance between the satellite and receiver antennas, in metres.',
      c: 'Speed of light in a vacuum, 299,792,458 metres per second.',
      δ: 'Marks a clock offset. Subtract system time from the clock reading at the same instant.',
      t_r: 'Receiver clock reading at reception, in seconds. With δ, it gives the receiver clock offset.',
      t_s: 'Satellite clock reading at transmission, in seconds. With δ, it gives the satellite clock offset.',
    },
    title: 'Turn travel time and clock bias into metres',
    summary: 'A receiver clock ahead at reception makes the measured trip seem longer.',
    outcome: 'Convert one-way time to distance and keep the receiver and satellite clock signs straight.',
    prerequisites: ['signal-to-observable'],
    sources: [s.measurements, s.constants, s.gpsSpec],
    lab: 'range-clock',
    labOptions: { flightMs: 70, offsetNs: 100 },
    labPrompt: 'Keep flight time at 70 ms. Move receiver offset from +100 ns through zero to −100 ns. Read the clock contribution in metres and compare the two apparent ranges.',
    concepts: [
      ['One trip and two time labels', 'Your watch is fast. How long does a one-way journey appear to take? A signal travels from satellite to receiver once. Multiply the elapsed time in seconds by the speed of light in vacuum, 299,792,458 metres per second. In this ideal model the product is geometric range, the distance between the antennas. Each millisecond (ms) is one thousandth of a second and each nanosecond (ns) is one billionth.'],
      ['A clock reading adds a signed offset', 'Clock offset means the clock reading minus the system time at the same instant. A receiver clock ahead at reception gives a later time label and makes the difference appear longer. A satellite clock ahead at transmission gives a later starting label and makes the difference appear shorter. These effects depend on the offsets at those instants, even when both clocks tick at the same rate. Pseudorange means apparent distance from the two clock readings. A receiver 100 ns ahead reads 70.0001 ms when the true trip takes 70 ms and the satellite clock is exact.'],
      ['Put the time offsets in range units', String.raw`Suppose the receiver is 60 ns ahead and the satellite is 20 ns ahead. The apparent trip gains 40 ns, or about 11.99 m at light speed.

Let \(P\) be code pseudorange, \(\rho\) geometric range, and \(c\) light speed. Let \(\delta t_r\) and \(\delta t_s\) be receiver and satellite clock offsets in seconds. The clock-only model is \(P=\rho+c(\delta t_r-\delta t_s)\), in metres. A single receiver offset adds the same number to each code observation at one reception time within this one-system model. The lab holds satellite clock and other effects at zero.`],
    ],
    example: ['A 70 millisecond path', 'Convert 70 ms to 0.070 s. Multiplication gives 20,985,472.06 m geometric range. The receiver is +100 ns ahead, so 299,792,458 m/s × 0.000000100 s adds 29.9792458 m. With a zero satellite offset the pseudorange is 20,985,502.0392458 m.'],
    practice: [
      ['Keep the path the same and set the receiver clock to −100 ns. What does the code report?', 'The clock term is −29.9792458 m. Subtract that magnitude from 20,985,472.06 m to get 20,985,442.0807542 m. The negative clock offset makes the travel time appear shorter.'],
      ['Both clock offsets are +80 ns. What is the net clock contribution?', 'Their difference is zero. Both timestamps move forward by the same amount and the apparent elapsed time stays fixed.'],
    ],
    check: ['The receiver is +60 ns ahead and the satellite is +20 ns ahead. What is the net clock-range contribution?', ['−24.0 m', '−12.0 m', '+24.0 m', '+12.0 m'], 3, 'Reception minus transmission adds the 40 ns difference. Each nanosecond contributes about 0.3 m.'],
  }),
];
