import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import StaticIllustration from './StaticIllustration.jsx';
import radarBasics from './figures/radar-basics.jsx';
import radarBasicsText from './content/diagrams/radar-basics.js';
import wavesAndPropagation from './figures/waves-and-propagation.jsx';
import wavesAndPropagationText from './content/diagrams/waves-and-propagation.js';
import signalsAndMeasurements from './figures/signals-and-measurements.jsx';
import signalsAndMeasurementsText from './content/diagrams/signals-and-measurements.js';
import antennasAndBeams from './figures/antennas-and-beams.jsx';
import antennasAndBeamsText from './content/diagrams/antennas-and-beams.js';
import radarHardware from './figures/radar-hardware.jsx';
import radarHardwareText from './content/diagrams/radar-hardware.js';
import waveformsAndProcessing from './figures/waveforms-and-processing.jsx';
import waveformsAndProcessingText from './content/diagrams/waveforms-and-processing.js';
import echoesAndDetection from './figures/echoes-and-detection.jsx';
import echoesAndDetectionText from './content/diagrams/echoes-and-detection.js';
import trackingAndDisplays from './figures/tracking-and-displays.jsx';
import trackingAndDisplaysText from './content/diagrams/tracking-and-displays.js';

const drawings = {
  ...radarBasics,
  ...wavesAndPropagation,
  ...signalsAndMeasurements,
  ...antennasAndBeams,
  ...radarHardware,
  ...waveformsAndProcessing,
  ...echoesAndDetection,
  ...trackingAndDisplays,
};
const diagrams = {
  ...radarBasicsText,
  ...wavesAndPropagationText,
  ...signalsAndMeasurementsText,
  ...antennasAndBeamsText,
  ...radarHardwareText,
  ...waveformsAndProcessingText,
  ...echoesAndDetectionText,
  ...trackingAndDisplaysText,
};

export default function Illustration({ lesson, figure = lesson.id }) {
  // Lessons without a new drawing keep the earlier one.
  if (!Object.hasOwn(drawings, figure)) return figure === lesson.id ? <StaticIllustration lesson={lesson} /> : null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
