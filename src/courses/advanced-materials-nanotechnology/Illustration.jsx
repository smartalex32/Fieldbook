import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import assembly from './figures/assembly.jsx';
import responses from './figures/responses.jsx';
import processFigures from './figures/process.jsx';
import structure from './figures/structure.jsx';
import carbon from './figures/carbon.jsx';
import manufacturing from './figures/manufacturing.jsx';
import service from './figures/service.jsx';
import foundations from './figures/foundations.jsx';

const drawings = {
  ...assembly,
  ...responses,
  ...processFigures,
  ...structure,
  ...foundations,
  ...service,
  ...manufacturing,
  ...carbon,
};

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  const [height, Drawing, title, caption] = drawings[figure];
  return (
    <StaticFigure fitPhone viewBox={'0 0 400 ' + height} title={title} caption={caption}>
      <Drawing />
    </StaticFigure>
  );
}
