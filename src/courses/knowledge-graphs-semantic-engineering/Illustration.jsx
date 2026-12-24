import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import meaning from './figures/meaning.jsx';
import integration from './figures/integration.jsx';
import queries from './figures/queries.jsx';
import records from './figures/records.jsx';
import retrieval from './figures/retrieval.jsx';
import validation from './figures/validation.jsx';

const drawings = { ...records, ...meaning, ...queries, ...integration, ...validation, ...retrieval };

export default function Illustration({ lesson, figure = lesson.id }) {
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
