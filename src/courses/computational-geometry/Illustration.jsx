import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import foundations from './figures/foundations.jsx';
import polygons from './figures/polygons.jsx';
import search from './figures/search.jsx';
import meshes from './figures/meshes.jsx';
import fields from './figures/fields.jsx';
import applications from './figures/applications.jsx';

const drawings = { ...foundations, ...polygons, ...search, ...meshes, ...fields, ...applications };

// Preserve the original illustration key for existing links.
drawings['marching-squares-and-cubes'] = drawings['saddle-crossings'];

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} fitPhone viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
