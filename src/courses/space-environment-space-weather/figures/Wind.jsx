import React from 'react';
import { dynamicPressure, transitHours } from '../labs/models.js';
import { Arrow, c, Dot, EarthGlyph, Line, Mark, Slab, Span, Sun } from './parts.jsx';
import { Bars, Graph } from './plots.jsx';

function Parcel() {
  return (
    <>
      <Sun x={38} y={98} r={29} />
      {[-1, 1].map(s => (
        <Line key={s} d={`M64 ${98 + s * 12}L373 ${98 + s * 64}`} dash="5 5" />
      ))}
      {[1, 2].map(d => (
        <g key={d} transform={`translate(${d === 1 ? 115 : 335} 98)`}>
          <Slab x={-12} y={-22 * d} w={24} h={44 * d} />
          {[-1, 1].map(x => [-1, 0, 1].map(y => <Dot key={x + ':' + y} x={x * 6} y={y * d * 14} r={2} />))}
        </g>
      ))}
      <Arrow x1={139} y1={98} x2={307} y2={98} width={3} head={11} />
      <Mark x={222} y={85}>
        400 km/s
      </Mark>
      <Mark x={115} y={42}>
        Start
      </Mark>
      <Mark x={330} y={24}>
        1 hour later
      </Mark>
      <Span x={115} end={335} y={195}>
        1.44 million km
      </Span>
    </>
  );
}

function Travel() {
  return (
    <>
      <Mark x={24} y={26} anchor="start">
        Light · seconds
      </Mark>
      <Arrow x1={24} y1={51} x2={24 + (352 * 499) / 600} y2={51} color={c.accent} width={4} />
      <Mark x={24} y={79}>
        0
      </Mark>
      <Mark x={317} y={79}>
        499 s
      </Mark>
      <Line d="M16 99H187l6 -9 8 18 7 -9H384" color={c.muted} dash="6 4" />
      <Mark x={24} y={134} anchor="start">
        Wind at 400 km/s · days
      </Mark>
      <Arrow x1={24} y1={158} x2={24 + (352 * transitHours(400)) / 120} y2={158} width={4} />
      {[0, 1, 2, 3, 4].map(day => (
        <Mark key={day} x={24 + 70.4 * day} y={183}>
          {day}
        </Mark>
      ))}
      <Mark x={330} y={207}>
        4.33 days
      </Mark>
    </>
  );
}

export function Flow({ density, speed, width = 400, maximum = 22 }) {
  const pressure = dynamicPressure(density, speed) * 1e9;
  const length = ((width - 60) * speed) / 800;
  return (
    <>
      <Mark x={20} y={21} anchor="start">
        {density} protons/cm³ · {speed} km/s
      </Mark>
      {Array.from({ length: density }, (_, i) => (
        <Dot key={i} x={23 + (((i * 59) % 101) / 101) * (width - 60)} y={40 + ((i * 17) % 39)} r={3} />
      ))}
      <Arrow x1={20} y1={90} x2={20 + length} y2={90} width={3} head={10} />
      <Line d={`M${width - 22} 31v70`} width={5} />
      <Mark x={20} y={124} anchor="start">
        Pressure · {pressure.toFixed(2)} nPa
      </Mark>
      <Line d={`M20 146H${width - 20}`} color={c.grid} width={4} />
      <Slab x={20} y={137} w={((width - 40) * pressure) / maximum} h={18} color={c.secondary} />
      <Mark x={20} y={179}>
        0
      </Mark>
      <Mark x={width - 16} y={179} anchor="end">
        {maximum} nPa
      </Mark>
    </>
  );
}

function Field() {
  return (
    <>
      {[1, -1].map(s => (
        <g key={s} transform={`translate(${s > 0 ? 0 : 200} 0)`}>
          <Mark x={100} y={25}>
            400 km/s
          </Mark>
          {[65, 96, 127].map(y => (
            <Arrow key={y} x1={19} x2={181} y1={y} y2={y} />
          ))}
          <Arrow x1={100} x2={100} y1={96 + s * 54} y2={96 - s * 54} color={c.violet} width={4} head={12} />
          <Mark x={100} y={176} fill={c.violet}>
            {s > 0 ? 'North · +10 nT' : 'South · −10 nT'}
          </Mark>
        </g>
      ))}
    </>
  );
}

function Front() {
  return (
    <>
      <Arrow x1={40} y1={28} x2={346} y2={28} width={2.6} />
      <Mark x={195} y={19}>
        Outward motion
      </Mark>
      {[0, 1, 2, 3].map(i => (
        <ellipse
          key={i}
          cx="114"
          cy="118"
          rx={89 - 18 * i}
          ry={62 - 13 * i}
          fill={c.primary}
          fillOpacity=".09"
          stroke={c.primary}
          strokeWidth="2"
        />
      ))}
      <path d="M162 43Q350 119 162 195Q256 117 162 43" fill={c.warning} fillOpacity=".32" />
      <Line d="M162 43Q350 119 162 195" color={c.warning} width={3} />
      <EarthGlyph cx={354} cy={117} r={28} labelSize={15} />
      <Line d="M114 120V212M228 117L204 212M256 119L298 212" />
      <Mark x={101} y={231}>
        3 · Cloud
      </Mark>
      <Mark x={204} y={231}>
        2 · Sheath
      </Mark>
      <Mark x={313} y={231}>
        1 · Shock
      </Mark>
    </>
  );
}

export function Transit({ width, speeds = [800, 1000, 1200] }) {
  return (
    <Graph
      width={width}
      x={[400, 800, 1200, 1600, 2000]}
      y={[0, 30, 60, 90, 110]}
      line={v => transitHours(v)}
      at={speeds}
      top="Travel time (hours)"
      bottom="Cloud speed (km/s)"
    />
  );
}

function Burst() {
  return (
    <Graph
      x={[0, 1, 2, 3, 4]}
      y={[0, 100, 200, 300, 420]}
      top="Proton flux (pfu) · ≥10 MeV"
      bottom="Time (hours)"
      line={t => 20 + 400 * Math.exp(-(((t - 2) / 0.42) ** 2))}
      at={[2]}
    >
      {(x, y) => (
        <>
          <Line d={`M53 ${y(20)}H372`} color={c.secondary} dash="5 4" />
          <Mark x={115} y={140}>
            Base · 20
          </Mark>
        </>
      )}
    </Graph>
  );
}

function ProtonRange() {
  const x = value => 36 + Math.log10(value / 10) * 164;
  return (
    <>
      <Mark x={200} y={25}>
        Protons ≥10 MeV · flux (pfu)
      </Mark>
      <Slab x={200} y={82} w={164} h={24} color={c.secondary} />
      <Line d="M36 94H364" />
      {[10, 100, 1000].map((v, i) => (
        <g key={v}>
          <Line d={`M${x(v)} 80v29`} />
          <Mark x={x(v)} y={130}>
            {v}
          </Mark>
          <Mark x={x(v)} y={155}>
            S{i + 1}
          </Mark>
        </g>
      ))}
      <Dot x={x(420)} y={94} />
      <Mark x={x(420)} y={65}>
        420
      </Mark>
      <Mark x={200} y={191}>
        Each step multiplies flux by 10
      </Mark>
    </>
  );
}

export default {
  'wind-out': [212, Parcel],
  'arrival-rails': [223, Travel],
  'wind-bars': [
    195,
    () => (
      <Bars
        units="Proton pressure (nPa) · 5 per cm³"
        max={6}
        rows={[400, 800].map(v => [
          v + ' km/s',
          dynamicPressure(5, v) * 1e9,
          (dynamicPressure(5, v) * 1e9).toFixed(2),
          v === 400 ? c.primary : c.secondary,
        ])}
      />
    ),
  ],
  'wind-field': [195, Field],
  'front-shell': [247, Front],
  'front-time': [220, Transit],
  'particle-pop': [220, Burst],
  'proton-ruler': [210, ProtonRange],
};
