import React, { lazy, Suspense } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import brightness from './figures/brightness.jsx';
import formation from './figures/formation.jsx';
import phase from './figures/phase.jsx';
import uses from './figures/uses.jsx';

const CaseBrowse = lazy(() => import('./CaseBrowse.jsx'));
const drawings = { ...formation, ...brightness, ...phase, ...uses };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  const picture = <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
  // The real Sentinel-1 pair, with its credits, belongs under the timeline of the flood case.
  return figure === 'flood-mapping-with-sentinel-1' ? <>{picture}<Suspense fallback={null}><CaseBrowse /></Suspense></> : picture;
}
