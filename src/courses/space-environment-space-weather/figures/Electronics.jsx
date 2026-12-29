import React from 'react';
import { Arrow, c, Dot, Line, Mark, Slab, Span } from './parts.jsx';
import { Graph, Bars } from './plots.jsx';
import { doseMargin } from '../labs/models.js';

function Cells() {
  return (
    <>
      <Slab x={25} y={95} w={350} h={95} color={c.axis} />
      {[0, 1].map(i => (
        <g key={i}>
          <Slab x={47 + i * 166} y={108} w={139} h={50} color={i ? c.secondary : c.primary} />
          <Mark x={128 + i * 150} y={138}>
            {i ? '1 stays 1' : '1 → 0'}
          </Mark>
        </g>
      ))}
      <Arrow x1={145} y1={17} x2={56} y2={184} color={c.accent} width={3} head={12} />
      {[0, 1, 2, 3, 4].map(i => (
        <Dot key={i} x={100 - i * 8} y={115 + i * 15} r={2} color={c.accent} />
      ))}
      <Mark x={240} y={49}>
        Particle track
      </Mark>
      <Mark x={266} y={182}>
        Silicon
      </Mark>
    </>
  );
}

function Shield({ slant = false }) {
  return (
    <>
      <Slab x={143} y={28} w={76} h={148} color={c.axis} />
      <Span x={143} end={219} y={210}>
        2.5 mm
      </Span>
      <Mark x={182} y={19}>
        Aluminium
      </Mark>
      {slant ? (
        <>
          <Arrow x1={51} y1={47} x2={321} y2={47} head={12} />
          <Arrow x1={69} y1={48} x2={270} y2={201} color={c.secondary} head={12} />
          <Mark x={324} y={85}>
            Face-on
          </Mark>
          <Mark x={314} y={167}>
            Slant
          </Mark>
        </>
      ) : (
        <>
          <Slab x={320} y={39} w={35} h={143} />
          <Mark x={337} y={208}>
            Chip
          </Mark>
          <Arrow x1={25} y1={101} x2={323} y2={101} head={12} />
          <Line d="M182 101l11 -12 16 3 11 -12 16 3 11 -12 16 3 11 -12 16 3" color={c.accent} width={2.5} />
          <Arrow x1={290} y1={65} x2={320} y2={54} color={c.accent} />
          <Dot x={182} y={101} color={c.accent} />
          <Mark x={83} y={87}>
            Incoming
          </Mark>
          <Mark x={268} y={43}>
            X-ray
          </Mark>
        </>
      )}
    </>
  );
}

function Mass() {
  return (
    <>
      {[1, 2].map((mass, i) => (
        <g key={mass} transform={'translate(' + (100 + i * 200) + ' 0)'}>
          <Mark x={0} y={24}>
            1 joule
          </Mark>
          <Arrow x1={0} y1={35} x2={0} y2={91} color={c.accent} head={12} />
          <Slab x={-36 * mass} y={91} w={72 * mass} h={64} opacity={0.5 / mass} />
          <Mark x={0} y={128}>
            {mass} kg
          </Mark>
          <Mark x={0} y={184}>
            {1 / mass} Gy
          </Mark>
        </g>
      ))}
    </>
  );
}

function Depth() {
  const options = { years: 3, regime: 'leo-polar' };
  const dose = t => doseMargin({ ...options, shieldMm: t }).dose;
  return (
    <Graph
      x={[1, 2.5, 5, 7.5, 10]}
      y={[0, 3, 6, 9, 12]}
      top="Three-year dose (krad(Si))"
      bottom="Aluminium (mm)"
      line={dose}
      at={[2.5]}
    />
  );
}

function Oxide() {
  return (
    <>
      <Slab x={15} y={93} w={157} h={75} />
      <Slab x={15} y={50} w={157} h={43} color={c.accent} />
      <Mark x={91} y={32}>
        Oxide
      </Mark>
      {[35, 72, 112, 151].map(x => (
        <Mark key={x} x={x} y={78}>
          +
        </Mark>
      ))}
      <Mark x={91} y={135}>
        Silicon
      </Mark>
      <Mark x={212} y={20} anchor="start">
        Current
      </Mark>
      <Line d="M212 35V168H385" />
      <Line d="M212 156H308Q318 156 323 134L344 62" color={c.axis} dash="5 4" width={2.5} />
      <Line d="M212 156H256Q266 156 271 134L292 62" color={c.primary} width={3} />
      <Mark x={282} y={47} fill={c.primary}>
        After
      </Mark>
      <Mark x={356} y={47}>
        Before
      </Mark>
      <Mark x={291} y={198}>
        Gate voltage
      </Mark>
    </>
  );
}

function Vacancy() {
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <Dot key={i} hollow={i === 4} r={14} x={63 + (i % 3) * 72} y={36 + Math.floor(i / 3) * 72} />
      ))}
      <Arrow x1={152} y1={94} x2={224} y2={64} color={c.accent} head={12} />
      <Dot x={240} y={57} color={c.accent} r={14} />
      <Mark x={320} y={60}>
        Moved atom
      </Mark>
      <Line d="M148 116L245 146" />
      <Mark x={306} y={152}>
        Vacancy
      </Mark>
    </>
  );
}

function Pulse() {
  const charge = t => (t < 2 ? 0.8 * Math.sin((Math.PI * t) / 2) ** 2 : 1.2 * Math.sin((Math.PI * t) / 2) ** 2);
  return (
    <Graph
      x={[
        [0, 'Start'],
        [2, ''],
        [4, 'End'],
      ]}
      y={[0, 0.4, 0.8, 1, 1.2, 1.5]}
      top="Charge / critical charge"
      bottom="Time through two events"
      line={charge}
      at={[1, 3]}
    >
      {(x, y) => <Line d={'M' + x(0) + ' ' + y(1) + 'H' + x(4)} dash="6 4" color={c.warning} width={2} />}
    </Graph>
  );
}

function BinSum() {
  return (
    <>
      {['Flux', 'Area', 'Events/day'].map((t, i) => (
        <Mark key={t} x={54 + i * 133} y={25}>
          {t}
        </Mark>
      ))}
      {[
        [5, 0, 0],
        [0.2, 0.0002, 0.00004],
      ].map((values, i) => (
        <g key={i}>
          <Line d={'M21 ' + (49 + i * 55) + 'H379'} color={c.grid} />
          {[values[0], '×', values[1], '=', values[2]].map((v, j) => (
            <Mark key={j} x={54 + j * 66.5} y={82 + i * 55} fill={i ? c.primary : c.ink}>
              {v}
            </Mark>
          ))}
        </g>
      ))}
      <Mark x={199} y={184}>
        0.01461 events per device-year
      </Mark>
    </>
  );
}

export default {
  'chip-track': [206, Cells],
  'shield-path': [222, Shield],
  'dose-unit': [202, Mass],
  'shield-column': [222, () => <Shield slant />],
  'shield-dose': [224, Depth],
  'trapped-charge': [215, Oxide],
  'moved-atom': [216, Vacancy],
  'dose-gate': [
    176,
    () => (
      <Bars
        max={30}
        units="Silicon dose (krad(Si))"
        rows={[
          ['Requirement', 5.12],
          ['Part rating', 30, 30, c.secondary],
        ]}
      />
    ),
  ],
  'charge-pulse': [224, Pulse],
  'bin-sum': [201, BinSum],
};
