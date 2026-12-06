export const radarBasics = {
  id: 'radar-basics-check',
  title: 'From echo to display',
  description: 'Use a synthetic harbor observation to connect radio echoes, pulse timing, geometry, resolution and display interpretation.',
  questions: [
    {
      id: 'source', lessonId: 'what-is-radar',
      prompt: 'A harbor has no daylight. Where does the radio signal that produces a buoy echo originate?',
      choices: ['The radar transmitter', 'The buoy’s passive reflector', 'The ambient light sensor'],
      correct: 0, explanation: 'The transmitter supplies the outgoing energy. The passive reflector scatters part of it back.',
    },
    {
      id: 'delay', lessonId: 'how-an-echo-measures-distance',
      prompt: 'An echo arrives 8 microseconds after transmission. What approximate range does a colocated sensor report in air?',
      choices: ['600 m', '1,200 m', '2,400 m'],
      correct: 1, explanation: 'At about 300 m per microsecond, 8 microseconds corresponds to 2,400 m of round-trip travel. One leg is 1,200 m.',
    },
    {
      id: 'bearing', lessonId: 'from-echo-to-display',
      prompt: 'Two marks have the same range and bearings 090° and 180°. How do they appear on a north-up plan view?',
      choices: ['On the same spot', 'North and west of the instrument', 'East and south of the instrument'],
      correct: 2, explanation: 'Bearings increase clockwise from north. The marks have equal distances from the origin and different directions.',
    },
    {
      id: 'spacing', lessonId: 'pulse-echo',
      prompt: 'A display uses more finely spaced range bins. What evidence would show improved ability to distinguish nearby reflectors?',
      choices: ['The display draws twice as many pixels', 'Two known nearby echoes can be separated in the measured response', 'The pulse repetition interval is printed with more digits'],
      correct: 1, explanation: 'Range resolution concerns the response to distinct echoes. Finer display or sample spacing by itself does not narrow the physical response.',
    },
    {
      id: 'projection', lessonId: 'architecture-viewing-geometry',
      prompt: 'A weather return arrives from above the local horizon. Which distance does its echo delay give directly?',
      choices: ['The horizontal distance along the map', 'The height above the radar', 'The slant distance along the line of sight'],
      correct: 2, explanation: 'The round trip follows the line of sight. Ground range is the horizontal projection and also depends on elevation.',
    },
  ],
};

export const radarCapstone = {
  id: 'radar-observation-review',
  title: 'Review a harbor radar observation',
  description: 'Combine foundational timing, display interpretation, validation and acceptance at a civil harbor. Use the score to check decisions and the project criteria to review your evidence package.',
  task: 'A colocated harbor radar records a buoy echo after 5.0 µs at bearing 090°. A second run under changed display settings has no visible mark. The harbor team requires agreement within 30 m of surveyed range and documented display behavior under both settings. Write a short review of what each run establishes and propose a repeatable comparison before acceptance.',
  criteria: [
    'Show the range calculation with units, the round-trip factor and the propagation assumption.',
    'Identify the expected location on a north-up plot and explain what you would check in the display legend.',
    'Specify a replay that isolates display settings, the independent range evidence needed, and when to hold acceptance.',
  ],
  questions: [
    {
      id: 'geometry', lessonId: 'how-an-echo-measures-distance',
      prompt: 'Which interpretation agrees with both the placement and the first delay?',
      choices: ['1,500 m east', '750 m east', '750 m west'],
      correct: 1, explanation: 'Five microseconds gives about 1,500 m of total travel, or 750 m range. The known bearing is east.',
    },
    {
      id: 'follow-up', lessonId: 'uncertainty-discrepancy-hil',
      prompt: 'Which follow-up best isolates a display-setting explanation for the missing mark?',
      choices: ['Use two new runs that also move the buoy', 'Compare still images from unrelated runs', 'Replay one recorded return under both settings'],
      correct: 2, explanation: 'Keeping the data fixed isolates the display change. A missing rendered mark alone says little about the physical scene.',
    },
    {
      id: 'acceptance', lessonId: 'capstone-acceptance-review',
      prompt: 'The display check passes, but no surveyed range was recorded. How should the reviewer handle acceptance?',
      choices: ['Hold acceptance and collect the range evidence', 'Pass the review based on display behavior', 'Treat the calculated range as the survey'],
      correct: 0, explanation: 'Both requirements need independent evidence. Agreement with surveyed range is unknown, so hold acceptance and document the missing check.',
    },
  ],
};

export const signalReadiness = {
  id: 'radar-signals-readiness',
  title: 'Check phase and frequency spacing',
  questions: [
    {
      id: 'phase', lessonId: 'iq-phasors-spectra',
      prompt: 'Two traces start at (1, 0). Their second samples are (0, 1) and (0, −1). Which information distinguishes the traces?',
      choices: ['The magnitude of the second sample', 'The sign of the vertical component', 'The time interval alone'],
      correct: 1,
      explanation: 'Both second samples are one unit from the origin, but their vertical signs reveal opposite quarter turns.',
    },
    {
      id: 'grid', lessonId: 'iq-phasors-spectra',
      prompt: 'You append zeros to the same recorded time series. What changes?',
      choices: ['The grid of plotted frequencies becomes finer', 'The recorded observation lasts longer', 'Closely spaced signals become physically easier to separate'],
      correct: 0,
      explanation: 'Zero-padding samples the spectrum on a finer grid. The observations and their duration are unchanged.',
    },
  ],
};

export const detectionReadiness = {
  id: 'radar-detection-readiness',
  title: 'Check which observations go in the denominator',
  questions: [
    {
      id: 'dry-group', lessonId: 'detection-roc-fluctuation',
      prompt: 'Six dry observations include two alerts. Four rainy observations include three alerts. What is the estimated false-alarm rate?',
      choices: ['2/5', '2/10', '2/6'],
      correct: 2,
      explanation: 'The false-alarm rate asks how often the instrument alerts when it is dry. There are six dry observations and two false alerts among them.',
    },
  ],
};

export const trackingReadiness = {
  id: 'radar-tracking-readiness',
  title: 'Check the prediction and correction',
  questions: [
    {
      id: 'innovation', lessonId: 'tracking-models-kalman',
      prompt: 'A buoy track predicts 110 m at the time of a new reading of 104 m. What is the innovation?',
      choices: ['−6 m', '+6 m', '104 m'],
      correct: 0,
      explanation: 'Subtract the prediction from the measurement. The reading is 6 m closer than predicted.',
    },
    {
      id: 'measurement-weight', lessonId: 'tracking-models-kalman',
      prompt: 'A second measurement has a larger error variance, with everything else held fixed. What happens to the correction from the same innovation?',
      choices: ['It grows', 'It shrinks', 'The prediction and measurement exchange roles'],
      correct: 1,
      explanation: 'With less reliable measurements, the filter gives them less weight. It moves by less from the same prediction.',
    },
  ],
};
