// Orientation lives on each unit's starting lesson, including when opened from a bookmark.
export const unitOrientation = {
  'what-is-radar': {
    minutes: 8,
    outcome: 'Explain where an echo comes from and what distance alone can tell you.',
  },
  'radar-history-and-bands': {
    minutes: 12,
    outcome: 'Relate carrier frequency and wavelength before comparing civil radar bands.',
    relevance: 'Start with the radio wave from What is radar? This unit adds what happens to the wave as it travels.',
  },
  'decibels-model-ledgers': {
    minutes: 16,
    outcome: 'Read a power ratio in decibels and explain which quantities still need linear units.',
    relevance: 'This unit moves from measured echo time to measured power and phase. Start by reading ratios and units. The I/Q lesson introduces rotation and links to optional math and sampling refreshers.',
  },
  'antenna-aperture-patterns': {
    minutes: 15,
    outcome: 'Read the main part of an antenna pattern and relate its width to the area being observed.',
    relevance: 'Bring forward wavelength and the distinction between a bearing estimate and the spread of angles the antenna sees.',
  },
  'transmitters-tr-isolation': {
    minutes: 14,
    outcome: 'Follow the transmit and receive paths through hardware and identify which stage needs protection.',
    relevance: 'Recall where the outgoing wave and returned echo travel in Radar architecture & viewing geometry.',
  },
  'radar-principle-families': {
    minutes: 16,
    outcome: 'Compare continuous and pulsed measurements by the observations each mode records.',
    relevance: 'Before working through the later processing examples, be able to read a sampled signal and explain phase and frequency bins in Complex I/Q signals, phase & spectra.',
  },
  'rcs-micro-doppler': {
    minutes: 15,
    outcome: 'Explain why reflections from a civil object vary with its shape, viewing angle or motion.',
    relevance: 'The unit moves from interpreting echoes to deciding whether to report them. Hypothesis testing, ROC & fluctuating targets walks through the alert counts before introducing the probability model.',
  },
  'digital-beamforming-adaptive': {
    minutes: 18,
    outcome: 'Distinguish a measured signal in one antenna channel from the result of combining channels.',
    relevance: 'Recall phase and the pair of I and Q readings before interpreting a combination of antenna signals.',
  },
  'rf-coexistence-assurance': {
    minutes: 15,
    outcome: 'Distinguish loss of trustworthy civil measurements from a change in the observed scene.',
    relevance: 'Use the receiver chain and the independent observations from the detection unit when interpreting apparent failures.',
  },
  'echo-synthesis-monte-carlo': {
    minutes: 18,
    outcome: 'Explain what a synthetic observation can check and what needs independent measured evidence.',
    relevance: 'Bring forward the difference between verification and physical validation and the role of the sampled echo.',
  },
  'capstone-echo-chain': {
    minutes: 20,
    outcome: 'Trace a civil observation from the echo to reported evidence and state its limits.',
    relevance: 'Use the results of the signal, detection and display exercises when explaining the records you would keep.',
  },
  'civil-radar-landscape': {
    minutes: 12,
    outcome: 'Compare civil radar uses by their purpose and the quantity each sensor observes.',
    relevance: 'Start with the introductory distinction between what a radar measures and what a person infers from the display.',
  },
  'air-traffic-surveillance': {
    minutes: 14,
    outcome: 'Identify which evidence in a civil traffic display comes from an observation and which comes from a tracking estimate.',
    relevance: 'Review the difference between an individual radar mark and a track made from several observations.',
  },
  'sar-earth-observation': {
    minutes: 16,
    outcome: 'Interpret an Earth observation image using viewing geometry, contrast and evidence from the surface.',
    relevance: 'Recall phase and slant range before reading the image examples. The ground location and the sensor-to-object distance need different labels.',
  },
  'radar-in-military-history': {
    minutes: 10,
    outcome: 'Describe how early radar measurement work informed later civil weather and air traffic services.',
  },
};
