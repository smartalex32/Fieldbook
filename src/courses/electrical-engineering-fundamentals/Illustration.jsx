import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import circuits from './figures/circuits.jsx';
import storage from './figures/storage.jsx';
import waves from './figures/waves.jsx';
import devices from './figures/devices.jsx';
import signals from './figures/signals.jsx';

const drawings = { ...circuits, ...storage, ...waves, ...devices, ...signals };

export default function Illustration({ lesson, figure = lesson.figureId }) {
  const [height, Drawing, title, caption] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
