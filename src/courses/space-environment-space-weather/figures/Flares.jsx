import React from 'react';
import { flareLevels } from '../labs/solar.js';
import { Arrow, c, Dot, EarthGlyph, Hatch, Line, Mark, Sun } from './parts.jsx';

export function FlareScale({ peak = 'M5', width = 400 }) {
  const x = value => 30 + Math.log10(value) * (width - 60);
  return (
    <>
      <Mark x={width / 2} y={23}>
        Peak in units of 10⁻⁵ W/m²
      </Mark>
      <Line d={`M30 99H${width - 30}`} />
      {Array.from({ length: 10 }, (_, i) => (
        <Line key={i} d={`M${x(i + 1)} 94v10`} />
      ))}
      {Object.entries(flareLevels).map(([key, { multiple, level }]) => (
        <g key={key}>
          <Mark x={x(multiple)} y={57}>
            {key}
          </Mark>
          <Mark x={x(multiple)} y={80} fill={c.muted}>
            {multiple}×
          </Mark>
          <Mark x={x(multiple)} y={130} fill={c.secondary}>
            {level}
          </Mark>
        </g>
      ))}
      <Dot x={x(flareLevels[peak].multiple)} y={99} r={7} />
      <Mark x={width / 2} y={163}>
        Log scale · one tenfold step
      </Mark>
    </>
  );
}

function Radio() {
  return (
    <>
      <EarthGlyph cx={228} cy={121} r={75} label="" />
      <Sun x={29} y={119} r={21} />
      {[91, 119, 147].map(y => (
        <Arrow key={y} x1={57} y1={y} x2={115} y2={y} color={c.accent} />
      ))}
      <Mark x={75} y={73}>
        X-rays
      </Mark>
      <Line d="M228 28V211" dash="5 4" />
      <Line d="M174 69Q82 121 174 173" color={c.primary} width={2.8} dash="4 5" />
      <Line d="M282 69Q374 121 282 173" color={c.primary} width={2.8} />
      <Hatch x={118} y={85} w={32} h={72} />
      {[-1, 1].map(s => (
        <g key={s}>
          <Dot x={228 + s * 54} y={69} />
          <Dot x={228 + s * 54} y={173} />
        </g>
      ))}
      <Mark x={159} y={26}>
        Day
      </Mark>
      <Mark x={293} y={26}>
        Night
      </Mark>
      <Mark x={121} y={222}>
        More absorption
      </Mark>
      <Mark x={308} y={222}>
        No direct X-rays
      </Mark>
    </>
  );
}

export default { 'flare-scale': [183, FlareScale], 'sunlit-path': [240, Radio] };
