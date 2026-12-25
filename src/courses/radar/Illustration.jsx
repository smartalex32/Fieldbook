import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import StaticIllustration from './StaticIllustration.jsx';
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

const diagrams = {
  ...arraysCaptions,
  ...systemsCaptions,
  ...evidenceCaptions,
  ...capstoneCaptions,
  ...weatherCaptions,
  ...trafficCaptions,
  ...earthCaptions,
  ...historyCaptions,
};

const drawings = {
  ...arrays,
  ...systems,
  ...evidence,
  ...capstone,
  ...weather,
  ...traffic,
  ...earth,
  ...history,
};

export default function Illustration({ lesson, figure = lesson.id }) {
  // Lessons that are still waiting for a new drawing keep the old one.
  if (!Object.hasOwn(diagrams, figure)) return lesson.conceptFigures ? null : <StaticIllustration lesson={lesson} />;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
