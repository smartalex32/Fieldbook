import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import pressure from './figures/pressure.jsx';
import floating from './figures/floating.jsx';
import loading from './figures/loading.jsx';
import evidence from './figures/evidence.jsx';
import heel from './figures/heel.jsx';
import TwoSections from './figures/restoring.jsx';

const drawings = {
  ...pressure, ...floating, ...loading, ...heel, ...evidence,
  'why-a-float-returns': [222, TwoSections, 'How a small tilt moves the upward push',
    'The keel K and gravity centre G move with the box. Buoyancy acts through the wet centre B, now at B′. Its vertical line meets the tilted centreline near M. The gap from G to this vertical, marked GZ, lets the upward push turn the hull back.', 560],
};

export default function Illustration({ lesson, figure = lesson.figureId }) {
  const [height, Drawing, title, caption, width = 400] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 ' + width + ' ' + height}>
    <Drawing />
  </StaticFigure>;
}
