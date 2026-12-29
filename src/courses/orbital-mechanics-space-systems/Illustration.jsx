import React, { useId } from 'react';
import { AngleArc, Arrow, Dimension, EarthGlyph, HaloLabel, svgColors } from '../../components/lab/FigureKit.jsx';
import StaticFigure from '../../components/StaticFigure.jsx';

import { diagrams } from './content/diagrams.js';
import gravity from './figures/gravity.jsx';
import shape from './figures/shape.jsx';

import time from './figures/time.jsx';

import earth from './figures/earth.jsx';

import dynamics from './figures/dynamics.jsx';

import design from './figures/design.jsx';

import operations from './figures/operations.jsx';

const drawings = { ...gravity, ...shape, ...time, ...earth, ...dynamics, ...design, ...operations };

function Determination() {
  // Station at (60, 176), equal-range locus radius = 205, sightline at -25 deg.
  const sx = 60;
  const sy = 176;
  const obsX = 245.8;
  const obsY = 89.4;
  const predX = 336.4;
  const predY = 47.1;

  return (
    <StaticFigure fitPhone
      title="Observed range and predicted range"
      caption="An observed range constrains the spacecraft to a sphere around the station. The arc is one cross-section of that sphere. A propagated trial orbit gives one trial position and range. The residual is observed minus predicted."
      viewBox="0 0 450 236"
    >
      {/* Equal-range sphere cross-section arc (radius 205 around station) */}
      <path d="M 197 24 A 205 205 0 0 1 264 197" fill="none" stroke={svgColors.secondary} strokeWidth="2.6" strokeDasharray="6 4" />

      {/* Trial orbit segment passing through trial position */}
      <path d="M 294 16 Q 336 47 368 102" fill="none" stroke={svgColors.muted} strokeWidth="1.5" strokeDasharray="4 4" />
      <HaloLabel x={372} y={102} anchor="start" size={14.2} fill={svgColors.muted}>Trial orbit</HaloLabel>

      {/* Observed range vector (upper-left offset by 4.5px) */}
      <Arrow x1={sx - 2} y1={sy - 4.5} x2={obsX - 2} y2={obsY - 4.5} color={svgColors.secondary} width={2.3} head={7.5} />

      {/* Predicted range vector (lower-right offset by 4.5px) */}
      <Arrow x1={sx + 2} y1={sy + 4.5} x2={predX + 2} y2={predY + 4.5} color={svgColors.primary} width={2.3} head={7.5} />

      {/* Dimensioned range residual bracket between locus and trial position */}
      <Dimension x1={obsX} y1={obsY} x2={predX} y2={predY} offset={28} color={svgColors.warning} />
      <HaloLabel x={334} y={128} anchor="middle" size={14.2} mono fill={svgColors.warning}>
        Δρ = ρ<tspan dy="3" fontSize="9">obs</tspan><tspan dy="-3"> − ρ</tspan><tspan dy="3" fontSize="9">pred</tspan>
      </HaloLabel>

      {/* Key markers */}
      <circle cx={obsX} cy={obsY} r="4.4" fill={svgColors.secondary} stroke={svgColors.plot} strokeWidth="1.6" />
      <circle cx={predX} cy={predY} r="4.8" fill={svgColors.primary} stroke={svgColors.plot} strokeWidth="1.6" />
      <rect x={sx - 6} y={sy - 6} width="12" height="12" rx="2" fill={svgColors.ink} stroke={svgColors.plot} strokeWidth="1.5" />

      {/* Haloed labels */}
      <HaloLabel x={60} y={208} anchor="middle" size={14.2} fill={svgColors.ink}>Station</HaloLabel>
      <HaloLabel x={208} y={22} anchor="start" size={14.2} fill={svgColors.secondary}>Equal-range locus</HaloLabel>
      <HaloLabel x={144} y={110} anchor="end" size={14.2} mono fill={svgColors.secondary}>
        ρ<tspan dy="3" fontSize="9">obs</tspan>
      </HaloLabel>
      <HaloLabel x={182} y={154} anchor="start" size={14.2} mono fill={svgColors.primary}>
        ρ<tspan dy="3" fontSize="9">pred</tspan>
      </HaloLabel>
      <HaloLabel x={346} y={46} anchor="start" size={14.2} fill={svgColors.primary}>Trial position</HaloLabel>
    </StaticFigure>
  );
}

const figures = {
  'orbit-determination': Determination,
};

export default function Illustration({ lesson, figure = lesson.mainFigure ?? lesson.id }) {
  if (Object.hasOwn(diagrams, figure)) {
    const [title, caption] = diagrams[figure];
    const [height, Drawing] = drawings[figure];
    return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}><Drawing /></StaticFigure>;
  }
  const Figure = figures[figure];
  return Figure ? <Figure /> : null;
}
