const airport = {
  id: 'airport-weather-and-surface-radar',
  prerequisites: ['air-traffic-surveillance', 'weather-radar'],
  title: 'Airport weather, runway surveillance & bird monitoring',
  summary: 'Compare the different measurements that help a terminal manage weather hazards and runway activity.',
  intuition: 'Turn on a kitchen tap and the water hits the sink and runs out on all sides. Cold air can fall from a storm in the same way. An aircraft that crosses the splash first meets wind from the front and, moments later, wind from behind.',
  conceptFigures: {
    'Terminal Doppler weather radar': 'airport-downburst',
    'Surface movement is a tracking and fusion problem': 'airport-two-reports',
    'Avian monitoring adds context': 'airport-birds',
  },
  lab: 'airport-weather-and-surface-radar',
  labPrompt: 'The radar measured the wind one minute ago. Since then the storm has moved about 500 m, so the dashed curve lags behind. Raise the age of the scan to 5 minutes and read how far apart the two are. Then raise the strength of the outflow to 15 m/s and find the change in wind that an aircraft would meet.',
  concepts: [
    {
      title: 'Terminal Doppler weather radar',
      text: 'Wind shear is a change of wind over a short distance or a short time. A microburst is one cause. Cold air falls out of a storm, hits the ground and spreads out on all sides. On one side the wind blows towards the radar and on the other side away from it.\n\n' +
        'Terminal Doppler Weather Radar (TDWR) looks low over an airport again and again to find this pattern. It measures only the motion along its own line of sight. The height of the beam, blocked directions and the age of the scan all limit what it can show.\n\n' +
        'The ordinary traffic radar of an airport also shows rain, in steps of intensity. That tells you where it rains. It does not tell you how the wind changes.',
    },
    {
      title: 'Surface movement is a tracking and fusion problem',
      text: 'On runways and taxiways a system such as ASDE-X (Airport Surface Detection Equipment, Model X) combines several sources. Radar sees every vehicle, even one that sends nothing. Position reports from aircraft add an identity. Ground stations locate the same transmissions by their arrival times.\n\n' +
        'Before two reports are joined, they have to be put on the same map and the same clock. Then the system decides whether they describe the same object. Buildings and wet ground can add false echoes.\n\n' +
        'A good system remembers where each piece came from. If a source fails, the symbol should show that less is known.',
    },
    {
      title: 'Avian monitoring adds context',
      text: 'Some airports use a radar to watch birds. It shows when and where groups of animals move, also at night. That helps the staff who manage wildlife on the field.\n\n' +
        'The echo does not give the species, and it does not give an exact number. Insects, rain and the ground can look similar.\n\n' +
        'Such a radar has to be tested against people who watch the same groups at the same time. Compare place and time, and note when nobody was watching, before you call a missing report a miss.',
    },
  ],
  questions: [
    { prompt: 'A storm has a strong reflectivity region, and an approach corridor crosses one edge. What additional radar evidence supports a wind-shear assessment?', answer: 'Compare recent radial velocity measurements at nearby locations and representative heights, checking view geometry and quality flags. Strength alone cannot establish the spatial change in wind.' },
    { prompt: 'An airport display loses a cooperative position source but still shows a radar return. Which information needs re-evaluation?', answer: 'The primary echo still supports location evidence, but continuity and identity may be weaker. Review track association, uncertainty and age using the remaining measurements.' },
  ],
  sources: [
    { label: 'FAA · Terminal Doppler Weather Radar', url: 'https://www.faa.gov/air_traffic/weather/tdwr' },
    { label: 'FAA · ASR-11', url: 'https://www.faa.gov/air_traffic/technology/asr-11' },
    { label: 'FAA · Airport Surface Detection Equipment, Model X', url: 'https://www.faa.gov/air_traffic/technology/asde-x' },
    { label: 'FAA · Airport Avian Radar Systems advisory circular', url: 'https://www.faa.gov/documentlibrary/media/advisory_circular/150_5220-25.pdf' },
  ],
};

const marine = {
  id: 'marine-arpa-relative-motion',
  prerequisites: ['marine-navigation-radar', 'tracking-models-kalman'],
  title: 'Marine ARPA, closest approach & sea clutter',
  summary: 'Use vessel-relative measurements to calculate closest approach and see how the answer depends on track quality.',
  intuition: 'Sit in a train and watch a car on a road beside the track. If it stays in the same place in your window while it grows larger, you will meet at the crossing. If it slides across the window, one of you gets there first. Ships judge danger in the same way.',
  conceptFigures: {
    'Plot relative position and motion': 'arpa-take-away-own-motion',
    'Closest point is a model prediction': 'arpa-closest-point',
    'Assess how clutter controls change available evidence': 'arpa-lost-boat',
  },
  lab: 'marine-arpa-relative-motion',
  labPrompt: 'The other ship is 3 NM ahead and 1 NM to the side, and it closes at 6 kt. It will pass at 1 NM in 30 minutes. Move the sideways distance and only the closest distance changes. Change the speed and only the time changes. Then set the direction error to 5°. The ship still passes at 1 NM, but the display predicts 0.73 NM.',
  concepts: [
    {
      title: 'Plot relative position and motion',
      text: 'An automatic radar plotting aid (ARPA) follows the echoes of another ship from scan to scan and works out how it moves. The relative position \\(\\mathbf r\\) is an arrow from the own ship to the other. The relative velocity \\(\\mathbf v\\) is the velocity of the other ship minus the velocity of the own ship. Both must belong to the same moment and the same directions.\n\n' +
        'The result can be wrong for ordinary reasons. An error in the heading turns every reported direction. An old value of the own speed shifts the predicted motion. Echoes from waves can be taken for a ship.\n\n' +
        'The plotted arrow is also an average over recent scans. After a turn it needs time to catch up.',
    },
    {
      title: 'Closest point is a model prediction',
      text: 'Suppose both ships keep their course and speed. After a time \\(t\\) the relative position is \\(\\mathbf r+t\\mathbf v\\). The distance is then smallest at \\(t=-\\mathbf r\\cdot\\mathbf v/\\|\\mathbf v\\|^2\\). The top of this fraction measures how much of the position lies along the motion. If the result is negative, the ships are already moving apart and the closest moment is now.\n\n' +
        'The smallest distance is called the closest point of approach (CPA). The time until then is the time to closest point of approach (TCPA).\n\n' +
        'Distances at sea are given in nautical miles (NM) and speeds in knots (kt). One knot is one nautical mile per hour, so the time comes out in hours. If the relative speed is almost zero, or if a ship turns, the prediction means little. This calculation explains the geometry and does not replace the collision rules.',
    },
    {
      title: 'Assess how clutter controls change available evidence',
      text: 'Waves near the ship send real echoes. How strong they are depends on the wind, the sea, the rain and the polarization of the radar.\n\n' +
        'A control that suppresses near echoes removes many of them. It can remove a small boat as well. Then no track is formed, and no closest point is calculated for it. Nothing on the screen tells you that something is missing.\n\n' +
        'Compare settings with an object you know, such as a buoy. Look at three things separately: whether it is detected, how long the track takes to form, and how exact the track is.',
    },
  ],
  questions: [
    { prompt: 'Two vessels have relative position (3, 1) nautical miles and relative velocity (−6, 0) knots in the constant-motion model. What is the distance at closest point of approach?', answer: 'The first coordinate reaches zero while the second stays at 1 nautical mile, so the closest distance is 1 nautical mile.' },
    { prompt: 'Two vessels have relative position (3, 1) nautical miles and relative velocity (−6, 0) knots in the constant-motion model. When will the vessels reach closest point of approach?', answer: 'The closest point is when the first coordinate reaches zero because the second stays at 1 nautical mile. The first coordinate changes at 6 nautical miles per hour, so it takes \\(3/6=0.5\\,\\mathrm{h}\\), or 30 minutes.' },
    { prompt: 'A vessel turns after a stable track was formed. Why can the CPA display change even with no new geometric obstruction?', answer: 'The prediction uses estimated relative velocity. A turn changes that velocity and the estimate can lag while new observations accumulate. Interpret the previous estimate with its timestamp and motion-model assumption.' },
  ],
  sources: [
    { label: 'IMO · Resolution MSC.192(79), radar performance and tracking', url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.192%2879%29.pdf' },
  ],
};

const automotive = {
  id: 'automotive-mimo-and-perception',
  prerequisites: ['automotive-industrial', 'mimo-virtual-apertures'],
  title: 'Automotive FMCW MIMO, angle & sensor fusion',
  summary: 'See how extra antenna channels can help tell directions apart. Trace false returns and decide what to test when a car combines radar and camera readings.',
  intuition: 'Photograph a running dog with two cameras side by side, but press the second button a moment later. The dog has moved, and the difference looks like a change of viewpoint. A car radar that uses its transmitters in turn makes the same mistake unless it corrects for motion.',
  conceptFigures: {
    'Bandwidth, chirp timing, and virtual positions': ['cars-taking-turns', 'cars-motion-step'],
    'Angle estimates and false associations': 'cars-ghost',
    'Compare measurements at a shared time and place': 'cars-shared-time',
  },
  lab: 'automotive-mimo-and-perception',
  labPrompt: 'The car is straight ahead and moves at 5 m/s. Between the two transmitters the phase moves on by 47°, and the radar sees the car at 2.8°. Switch on Correct for motion and it returns to 0°. Now raise the speed to 10 m/s. The clear limit is 9.6 m/s, so the radar corrects with a wrong speed and the angle is worse than before. Shorten the time between slots until it is right again.',
  concepts: [
    {
      title: 'Bandwidth, chirp timing, and virtual positions',
      text: 'Car radars work near 77 to 79 GHz. At 78 GHz the wavelength is 3.85 mm. A sweep of 1 GHz separates objects that are about 0.15 m apart in range, from \\(c/(2B)\\) with sweep bandwidth \\(B\\).\n\n' +
        'In a MIMO radar (multiple input, multiple output), every pair of a transmitter and a receiver counts as one virtual antenna. The radar has to know which transmitter an echo came from. In time-division multiplexing (TDM) the transmitters take turns. In Doppler-division multiplexing (DDM) they send together, and each has its own small shift in frequency.\n\n' +
        'Both have a price. With turns, each transmitter waits longer for its next chirp, so the highest clear speed falls. A moving object also changes its phase between the turns, and this looks like a change of direction. With shifts, the range of clear speeds is divided between the transmitters.',
    },
    {
      title: 'Angle estimates and false associations',
      text: 'The simplest way to find a direction is a Fourier transform over the virtual antennas. Two other methods, called MUSIC and ESPRIT, can separate objects that are closer together. They need good calibration, enough independent measurements and a correct guess of how many objects there are.\n\n' +
        'They can also fail. If the same signal arrives by two paths, for example directly and off a wall, the two copies are not independent, and the methods may give false directions.\n\n' +
        'A ghost is an object that is reported but does not exist. It can come from a reflection off a guard rail, from another radar, or from wrongly paired peaks. Check whether it moves sensibly over several frames, and whether another sensor sees it.',
    },
    {
      title: 'Compare measurements at a shared time and place',
      text: 'Driver assistance often combines radar with a camera. Radar measures distance and closing speed well. A camera shows what kind of object it is and gives a sharp direction.\n\n' +
        'The two do not measure at the same instant or from the same place on the car. Before they are compared, both measurements are moved to a common time and a common map. Then the system asks if they agree within their errors.\n\n' +
        'Test with real difficulties: crossing people, reflections, interference and a sensor that fails. Count false and double objects as well as missed ones. A ghost that stays and a camera that is blinded for a moment are different faults, and the records should show which one occurred.',
    },
  ],
  questions: [
    { prompt: 'At 78 GHz, a 10 m/s radial reflector is sampled by two TX slots separated by 50 μs. How much motion phase accrues between the slots?', answer: 'The Doppler is about 5.2 kHz because the wavelength is about 3.85 mm. Multiplying 5.2 kHz by 50 μs gives 0.26 cycles, or about 94°. That is substantial compared with angle-dependent phase and needs to be accounted for.' },
    { prompt: 'A high-resolution estimator splits one bright return into two near a metal wall. What controls would you ask for?', answer: 'Repeat with the wall absent or a different viewpoint, compare calibrated beamforming under the same data, and test with known separate reflectors. Multipath and mismatch may produce apparent extra sources.' },
  ],
  sources: [
    { label: 'Texas Instruments · MIMO Radar, SWRA554A', url: 'https://www.ti.com/lit/an/swra554a/swra554a.pdf' },
    { label: 'Texas Instruments · MIMO angle resolution application brief', url: 'https://www.ti.com/document-viewer/lit/html/swra841' },
    { label: 'R. Roy and T. Kailath · ESPRIT', url: 'https://doi.org/10.1109/29.32276' },
    { label: 'MIT Lincoln Laboratory · Graduate Radar Systems Engineering', url: 'https://www.ll.mit.edu/outreach/web-based-course-radar-graduate-level' },
  ],
};

const presence = {
  id: 'mmwave-presence-and-privacy',
  prerequisites: ['automotive-industrial', 'iq-phasors-spectra'],
  title: 'Millimeter-wave presence, respiration & privacy',
  summary: 'See how tiny repeated movement affects phase, then specify signal quality and privacy limits for a sensing product.',
  intuition: 'A person asleep under a blanket seems still, yet the blanket rises and falls by a few millimetres. You can see that without seeing a face. A small radar can measure such movement too, so it needs no picture to learn something private.',
  conceptFigures: {
    'Small motion can be measured inside one range bin': 'presence-small-motion',
    'Evaluate presence and rate as distinct claims': 'presence-breath-or-fan',
    'Privacy depends on what the system can infer': 'presence-less-data',
  },
  lab: 'mmwave-presence-and-privacy',
  labPrompt: 'The chest moves by 0.75 mm and the phase swings by 108°. Raise the movement to 2.5 mm, half a wavelength. The phase now makes a whole turn and jumps back on the way. Switch on Join the jumps to recover the movement. Then change the wavelength to 10 mm and see how much smaller the swing becomes.',
  concepts: [
    {
      title: 'Small motion can be measured inside one range bin',
      text: 'If a chest moves towards the radar by a small distance \\(\\Delta R\\), the wave saves that distance twice, on the way there and on the way back. The phase of the echo changes by \\(4\\pi\\Delta R/\\lambda\\).\n\n' +
        'With a wavelength of 5 mm, a movement of 0.5 mm changes the phase by 72°. The echo stays in the same range cell, because a cell is centimetres wide. The phase reveals what the range cannot.\n\n' +
        'Only motion along the line of sight counts. Clothes, a rocking chair or a turned body change the result. The electronics also drift slowly as they warm up, and a fixed reflector in view helps to notice it.',
    },
    {
      title: 'Evaluate presence and rate as distinct claims',
      text: 'That somebody is in the room and how fast they breathe are two different claims. Presence needs some movement that lasts for a while in the right place. A breathing rate needs a rhythm that can be found in the phase.\n\n' +
        'A fan also has a rhythm. So does a second person. If the body moves to another range cell, the phase jumps, and that has nothing to do with breathing.\n\n' +
        'Test each claim by itself. Try an empty room, ordinary walking, several positions, two people and a machine with a known rhythm. Show when no value could be given. A classroom test shows how the measurement behaves. It does not make the device a medical one.',
    },
    {
      title: 'Privacy depends on what the system can infer',
      text: 'A radar makes no picture, but it can show when a room is used, how people move and perhaps how they breathe. That is personal information.\n\n' +
        'Ask first what the decision needs. To switch on a light, “somebody is here” is enough. That can be worked out inside the sensor, and the detailed signal need never be stored or sent.\n\n' +
        'Tell people what is measured and where. Write down who can read the data and when they are deleted. Check that the sensor also works for people who sit differently or use a wheelchair.',
    },
  ],
  questions: [
    { prompt: 'At wavelength 5 mm, what displacement corresponds to one complete monostatic phase cycle?', answer: 'Half a wavelength, or 2.5 mm. The return path changes by twice the one-way displacement. A wrapped phase value alone cannot distinguish displacements separated by that amount.' },
    { prompt: 'An occupancy system only needs to report whether a meeting room is occupied. What would you review before storing individual phase histories?', answer: 'Review whether the output can be computed locally and whether raw history is necessary for a defined purpose. Consider notice, permission, access, retention, and potential inferences beyond the occupancy claim.' },
  ],
  sources: [
    { label: 'Texas Instruments · mmWave Vital Signs Lab demonstration', url: 'https://www.ti.com/en-us/design-development/educational-resources/video/5428037798001' },
    { label: 'NIST · Privacy Framework', url: 'https://www.nist.gov/privacy-framework' },
  ],
};

export const specialistTransportation = [airport, marine, automotive, presence];
