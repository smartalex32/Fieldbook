import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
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
import arraysCaptions from './content/diagrams/arrays-and-imaging.js';
import arrays from './figures/arrays-and-imaging.jsx';
import systemsCaptions from './content/diagrams/systems-engineering.js';
import systems from './figures/systems-engineering.jsx';
import evidenceCaptions from './content/diagrams/validation-and-evidence.js';
import evidence from './figures/validation-and-evidence.jsx';
import capstoneCaptions from './content/diagrams/radar-capstone.js';
import capstone from './figures/radar-capstone.jsx';
import weatherCaptions from './content/diagrams/weather-and-environment.js';
import weather from './figures/weather-and-environment.jsx';
import trafficCaptions from './content/diagrams/traffic-and-navigation.js';
import traffic from './figures/traffic-and-navigation.jsx';
import earthCaptions from './content/diagrams/earth-observation.js';
import earth from './figures/earth-observation.jsx';
import historyCaptions from './content/diagrams/military-history-and-public-service.js';
import history from './figures/military-history-and-public-service.jsx';

const drawings = {
  ...radarBasics,
  ...wavesAndPropagation,
  ...signalsAndMeasurements,
  ...antennasAndBeams,
  ...radarHardware,
  ...waveformsAndProcessing,
  ...echoesAndDetection,
  ...trackingAndDisplays,
  ...arrays,
  ...systems,
  ...evidence,
  ...capstone,
  ...weather,
  ...traffic,
  ...earth,
  ...history,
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
  ...arraysCaptions,
  ...systemsCaptions,
  ...evidenceCaptions,
  ...capstoneCaptions,
  ...weatherCaptions,
  ...trafficCaptions,
  ...earthCaptions,
  ...historyCaptions,
};

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
