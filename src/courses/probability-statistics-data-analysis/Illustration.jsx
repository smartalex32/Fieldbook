import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import sampling from './figures/sampling.jsx';
import probability from './figures/probability.jsx';
import inference from './figures/inference.jsx';
import applications from './figures/applications.jsx';

const drawings = { ...sampling, ...probability, ...inference, ...applications };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, draw] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    {draw()}
  </StaticFigure>;
}
