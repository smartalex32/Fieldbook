import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import orientation from './figures/orientation.jsx';
import solar from './figures/solar.jsx';
import flares from './figures/Flares.jsx';
import wind from './figures/Wind.jsx';
import plasma from './figures/Plasma.jsx';
import boundary from './figures/Boundary.jsx';
import storm from './figures/Storm.jsx';
import air from './figures/Air.jsx';
import electronics from './figures/Electronics.jsx';
import materials from './figures/Materials.jsx';
import debris from './figures/Debris.jsx';
import forecast from './figures/Forecast.jsx';
import qualification from './figures/Qualification.jsx';

const drawings = {
  ...qualification,
  ...forecast,
  ...debris,
  ...materials,
  ...electronics,
  ...air,
  ...storm,
  ...boundary,
  ...plasma,
  ...wind,
  ...flares,
  ...orientation,
  ...solar,
};

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
      <Drawing />
    </StaticFigure>
  );
}
