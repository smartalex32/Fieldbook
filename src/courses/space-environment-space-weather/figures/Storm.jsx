import React from 'react';
import { c, Dot, EarthGlyph, Line, Mark, Slab } from './parts.jsx';
import { Graph } from './plots.jsx';
import { burtonStorm, recovery, syntheticCmeDriver } from '../labs/models.js';

function Front() {
  const { series } = burtonStorm({ driver: syntheticCmeDriver({}), hours: 30, stepHours: 0.25 });
  const x = t => 30 + (t * 340) / 30;
  const y = dst => 117 - (dst * 50) / Math.abs(Math.min(...series.map(row => row.dst)));
  return (
    <>
      <Mark x={30} y={24} anchor="start">
        Wind
      </Mark>
      <Slab x={98} y={68} w={68} h={110} opacity={0.06} color={c.accent} />
      <Slab x={166} y={68} w={136} h={110} opacity={0.06} />
      <Slab x={98} y={37} w={68} h={30} color={c.accent} />
      <Slab x={166} y={37} w={136} h={30} />
      <Mark x={132} y={57}>
        Sheath
      </Mark>
      <Mark x={234} y={57}>
        Cloud
      </Mark>
      <Mark x={30} y={94} anchor="start">
        Dst (nT)
      </Mark>
      <Line d={'M' + series.map(({ hour, dst }) => [x(hour), y(dst)]).join('L')} color={c.secondary} width={3} />
      {[0, 6, 12, 18, 24, 30].map(v => (
        <g key={v}>
          <Line d={'M' + (30 + (v * 340) / 30) + ' 181v6'} />
          <Mark x={30 + (v * 340) / 30} y={206}>
            {v}
          </Mark>
        </g>
      ))}
      <Mark x={200} y={228}>
        Hours from start
      </Mark>
    </>
  );
}

function Bins() {
  return (
    <>
      <Mark x={25} y={28} anchor="start">
        One Kp interval
      </Mark>
      <Slab x={36} y={45} w={324} h={36} />
      <Mark x={198} y={69}>
        3 hours
      </Mark>
      <Mark x={25} y={114} anchor="start">
        Three Dst intervals
      </Mark>
      {[0, 1, 2].map(i => (
        <g key={i}>
          <Slab x={36 + 108 * i} y={130} w={108} h={36} color={c.secondary} />
          <Mark x={90 + 108 * i} y={154}>
            1 hour
          </Mark>
        </g>
      ))}
    </>
  );
}

function Levels() {
  return (
    <>
      <Mark x={18} y={22} anchor="start">
        Kp over three hours
      </Mark>
      {[5, 6, 7, 8, 9].map((kp, i) => (
        <g key={kp}>
          <Slab x={21 + 72 * i} y={142 - i * 20} w={70} h={28} color={i === 4 ? c.accent : c.primary} />
          <Mark x={56 + 72 * i} y={161 - i * 20}>
            G{kp - 4}
          </Mark>
          <Mark x={56 + 72 * i} y={194}>
            {kp}
          </Mark>
        </g>
      ))}
      <Mark x={380} y={45} anchor="end" fill={c.accent}>
        10 May 2024
      </Mark>
    </>
  );
}

function Dst() {
  const model = burtonStorm({ driver: syntheticCmeDriver({}), hours: 48, stepHours: 0.25 });
  return (
    <Graph
      x={[0, 6, 12, 24, 36, 48]}
      y={[-500, -250, 0, 100]}
      bottom="Hours from start"
      top="Simulated Dst (nT)"
      line={model.series.map(p => [p.hour, p.dst])}
      at={[model.closest, model.minimum].map(p => [p.hour, p.dst])}
    />
  );
}

function Belts() {
  return (
    <>
      {[1, -1].map(s => (
        <g key={s} transform={'translate(184 110) scale(' + s + ' 1)'}>
          <path
            d="M68 -67Q151 0 68 67Q175 39 175 0Q175 -41 68 -67"
            fill={c.violet}
            fillOpacity=".24"
            stroke={c.violet}
          />
          <path
            d="M46 -48Q83 0 46 48Q104 45 104 0Q104 -45 46 -48"
            fill={c.accent}
            fillOpacity=".4"
            stroke={c.accent}
          />
        </g>
      ))}
      <EarthGlyph cx={201} cy={110} r={47} label="" />
      <circle cx={201} cy={110} r={61} stroke={c.primary} fill="none" strokeWidth="2.6" />
      <Dot x={262} y={110} />
      <Mark x={192} y={29}>
        450 km orbit
      </Mark>
      <Mark x={257} y={190} fill={c.accent}>
        Inner belt
      </Mark>
      <Mark x={332} y={36} fill={c.violet}>
        Outer belt
      </Mark>
    </>
  );
}

export function Passes({ width = 400, minutes = 4 }) {
  const length = (width - 64) / 5;
  return (
    <>
      <Mark x={width / 2} y={23}>
        15 visits
      </Mark>
      {Array.from({ length: 15 }, (_, i) => (
        <g
          key={i}
          transform={'translate(' + (12 + (length + 10) * (i % 5)) + ' ' + (42 + 40 * Math.floor(i / 5)) + ')'}
        >
          <Slab x={0} y={0} w={length} h={18} opacity={0} color={c.axis} />
          {minutes > 0 && <Slab x={0} y={0} w={(length * minutes) / 10} h={18} opacity={0.5} />}
        </g>
      ))}
      <Mark x={width / 2} y={173}>
        {minutes} min per visit · {minutes * 15} min total
      </Mark>
    </>
  );
}

export default {
  'storm-front': [240, Front],
  'index-time': [190, Bins],
  'kp-steps': [209, Levels],
  'dst-curve': [224, Dst],
  'recovery-tail': [
    224,
    () => (
      <Graph
        x={[0, 7.7, 15.4, 23.1, 30.8]}
        y={[-100, -75, -50, -25, 0]}
        top="Corrected Dst (nT)"
        bottom="Hours after driving stops"
        line={recovery}
        at={[7.7]}
      />
    ),
  ],
  'belt-slice': [208, Belts],
  'belt-count': [188, Passes],
};
