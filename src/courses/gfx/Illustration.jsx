import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import fields from './figures/fields.jsx';
import geometry from './figures/geometry.jsx';
import images from './figures/images.jsx';
import light from './figures/light.jsx';
import raster from './figures/raster.jsx';
import scenes from './figures/scenes.jsx';

const drawings = { ...images, ...geometry, ...raster, ...light, ...scenes, ...fields };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
