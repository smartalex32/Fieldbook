import React from 'react';
import { Arrow, c, Dot, EarthGlyph, Line, Mark, Slab, Span } from './parts.jsx';
import { Graph } from './plots.jsx';
import { impactEnergy, impactProbability } from '../labs/models.js';

function Origins() {
  return (
    <>
      <EarthGlyph cx={286} cy={123} r={52} label="Earth" />
      <ellipse cx={282} cy={121} rx={102} ry={85} fill="none" stroke={c.primary} strokeWidth={2.5} />
      <Arrow x1={256} y1={39} x2={281} y2={36} head={12} />
      <Dot x={294} y={37} r={6} />
      <Mark x={285} y={22}>
        Fragment · 1 mm
      </Mark>
      <Arrow x1={20} y1={78} x2={164} y2={149} head={13} color={c.accent} />
      <Dot x={175} y={154} r={6} color={c.accent} />
      <Mark x={99} y={52}>
        Meteoroid · 1 mm
      </Mark>
    </>
  );
}

function Tracks() {
  return (
    <>
      <Line d="M30 92Q180 -14 369 88" color={c.primary} width={3} />
      {[
        [30, 92],
        [189, 38],
        [369, 88],
      ].map(([x, y], i) => (
        <g key={x}>
          <Dot x={x} y={y} />
          <Mark x={x + 12 - i * 12} y={i === 1 ? y - 15 : y + 25}>
            {i} min
          </Mark>
        </g>
      ))}
      <Slab x={24} y={129} w={352} h={56} color={c.secondary} opacity={0.1} />
      {Array.from({ length: 34 }, (_, i) => (
        <Dot key={i} x={35 + ((i * 97) % 330)} y={135 + ((i * 29) % 47) * 0.9} r={2} color={c.secondary} />
      ))}
      <Mark x={200} y={210}>
        Possible encounters
      </Mark>
    </>
  );
}

function Area() {
  return (
    <>
      {[0, 1, 2].map(i => (
        <g key={i} transform={'translate(' + (24 + 123 * i) + ' 0)'}>
          <Mark x={52} y={25}>
            Year {i + 1}
          </Mark>
          <Slab x={0} y={40} w={106} h={105} />
          <Mark x={53} y={97}>
            0.90 m²
          </Mark>
        </g>
      ))}
      <Span x={24} end={376} y={190}>
        2.7 m² years
      </Span>
    </>
  );
}

const probability = n => 100 * impactProbability(n, 1, 1);
export function Chance({ width = 400, counts = [0.0054, 1] }) {
  return (
    <Graph
      width={width}
      x={[0, 1, 2, 3]}
      y={[0, 25, 50, 75, 100]}
      top="At least one hit (%)"
      bottom="Expected count"
      line={probability}
      at={counts}
    >
      {(x, y) => (
        <Slab
          x={x(0)}
          y={y(probability(counts.at(-1)))}
          w={x(counts.at(-1)) - x(0)}
          h={y(0) - y(probability(counts.at(-1)))}
          opacity={0.08}
          dash="4 4"
        />
      )}
    </Graph>
  );
}

function Grain() {
  const { mass, energy } = impactEnergy({ diameterM: 0.001 });
  return (
    <>
      <Span x={30} end={142} y={41}>
        1 mm
      </Span>
      <Dot x={86} y={111} r={56} hollow />
      <ellipse cx={86} cy={111} rx={56} ry={14} fill="none" stroke={c.axis} />
      <Mark x={86} y={198}>
        {(mass * 1e6).toFixed(2)} mg
      </Mark>
      <Arrow x1={158} y1={111} x2={350} y2={111} head={14} width={3} />
      <Mark x={254} y={89}>
        10 km/s
      </Mark>
      <Mark x={254} y={143}>
        {Math.round(energy)} J
      </Mark>
      <Slab x={356} y={37} w={18} h={152} color={c.axis} />
    </>
  );
}

function Wall() {
  return (
    <>
      <Slab x={124} y={44} w={8} h={156} />
      <Slab x={320} y={44} w={23} h={156} color={c.secondary} />
      <Mark x={128} y={25}>
        Front sheet
      </Mark>
      <Mark x={326} y={25}>
        Rear wall
      </Mark>
      <Dot x={28} y={123} color={c.accent} />
      <Arrow x1={41} y1={123} x2={120} y2={123} head={14} color={c.accent} />
      {[-1, 1].map(s => (
        <Line key={s} d={'M132 123l188 ' + s * 71} dash="5 3" />
      ))}
      {Array.from({ length: 54 }, (_, i) => {
        const a = ((i * 41) % 55) / 55;
        return <Dot key={i} x={146 + 166 * a} y={123 + ((i % 11) - 5) * 12 * a} r={1.7} color={c.accent} />;
      })}
      <Span x={133} end={319} y={224}>
        Gap
      </Span>
    </>
  );
}

function Retirement() {
  return (
    <>
      <Arrow x1={25} y1={88} x2={373} y2={88} head={13} />
      <Dot x={85} y={88} />
      <Dot x={279} y={88} />
      <Mark x={91} y={33}>
        Last burn
      </Mark>
      <Mark x={277} y={33}>
        Release stored
      </Mark>
      <Mark x={277} y={53}>
        energy
      </Mark>
      {[85, 279].map((x, i) => (
        <g key={x}>
          <Line d={'M' + x + ' 96v41'} dash="4 4" />
          <Dot x={x} y={140} hollow color={c.secondary} />
          <Mark x={x} y={175}>
            {i ? 'Energy check' : 'Orbit check'}
          </Mark>
        </g>
      ))}
    </>
  );
}

export default {
  'origin-arcs': [219, Origins],
  'tracked-cloud': [224, Tracks],
  'area-time': [202, Area],
  'hit-prob': [224, Chance],
  'grain-size': [216, Grain],
  'spaced-wall': [238, Wall],
  'passivation-time': [197, Retirement],
};
