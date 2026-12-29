import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';

import Mission from './figures/Mission.jsx';
import Ground from './figures/Ground.jsx';
import Visibility from './figures/Visibility.jsx';
import Planning from './figures/Planning.jsx';
import Tracking from './figures/Tracking.jsx';
import Packets from './figures/Packets.jsx';
import Products from './figures/Products.jsx';
import Health from './figures/Health.jsx';
import Recovery from './figures/Recovery.jsx';
import Readiness from './figures/Readiness.jsx';
import Fleet from './figures/Fleet.jsx';
const drawings = {
  ...Fleet,
  ...Readiness,
  ...Recovery,
  ...Health,
  ...Products,
  ...Packets,
  ...Tracking,
  ...Planning,
  ...Visibility,
  ...Ground,
  ...Mission,
};

export default function Illustration({ lesson, figure = lesson.figureId }) {
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
      <Drawing />
    </StaticFigure>
  );
}
