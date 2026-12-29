import React from 'react';
import { Arrow, c, Dot, EarthGlyph, Kittiwake, Line, Mark, Slab, Span, Sun } from './parts.jsx';
import { Graph } from './plots.jsx';
import { ionosphericDelay, orbitalLifetime, scaledDensity, thermosphereDensity } from '../labs/models.js';
import { orbitPath } from './Plasma.jsx';

function Gas() {
  return (
    <>
      <path d="M10 222Q200 160 390 222" stroke={c.secondary} fill={c.secondary} fillOpacity=".18" />
      {[0, 1, 2, 3, 4, 5, 6].map(i =>
        Array.from({ length: 2 + i * 3 }, (_, j) => {
          const x = 24 + (350 * (j + 0.45)) / (2 + i * 3);
          return <Dot key={i + '-' + j} x={x} y={22 + 24 * i + (x - 200) ** 2 / 1200} color={c.secondary} r={1.6} />;
        }),
      )}
      {[32, 122].map((y, i) => (
        <g key={y}>
          <Line
            d={'M10 ' + (y + 30) + 'Q200 ' + (y - 30) + ' 390 ' + (y + 30)}
            color={c.primary}
            dash={i ? undefined : '6 4'}
          />
          <Kittiwake x={137} y={y + 3} scale={0.7} tilt={-6} />
          <Mark x={291} y={y - 6}>
            {i ? '450' : '700'} km
          </Mark>
        </g>
      ))}
    </>
  );
}

function Profiles() {
  const series = (f107, ap) =>
    Array.from({ length: 61 }, (_, i) => {
      const h = 400 + 2.5 * i;
      return [h, thermosphereDensity({ altitudeKm: h, f107, ap }).value * 1e12];
    });
  const active = series(250, 100),
    moderate = series(140, 15);
  return (
    <Graph
      x={[400, 450, 500, 550]}
      y={[0, 5, 10, 15, 18]}
      top="Density (10⁻¹² kg/m³)"
      bottom="Height (km)"
      line={active}
      at={[active[20]]}
    >
      {(x, y) => (
        <>
          <Line
            d={'M' + moderate.map(([h, v]) => x(h) + ' ' + y(v)).join('L')}
            dash="6 4"
            color={c.secondary}
            width={2.5}
          />
          <Dot x={x(450)} y={y(moderate[20][1])} color={c.secondary} hollow />
          <Mark x={254} y={75} fill={c.primary}>
            Active
          </Mark>
          <Mark x={101} y={119} fill={c.secondary}>
            Moderate
          </Mark>
        </>
      )}
    </Graph>
  );
}

function Column() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={'translate(0 ' + i * 74 + ')'}>
          <Slab x={85} y={15} w={155} h={74} opacity={0.12} />
          {Array.from({ length: 15 }, (_, j) => (
            <Dot key={j} r={2} x={103 + 29 * (j % 5)} y={30 + 20 * Math.floor(j / 5)} />
          ))}
          <Arrow x1={70} y1={23} x2={70} y2={73} color={c.accent} head={12} />
          <Mark x={255} y={59} anchor="start">
            Equal weight
          </Mark>
        </g>
      ))}
      {[123, 201].map(x => (
        <Arrow key={x} x1={x} y1={213} x2={x} y2={165} color={c.secondary} head={12} />
      ))}
      <Mark x={223} y={201} anchor="start">
        Pressure below
      </Mark>
    </>
  );
}

function Heat() {
  return (
    <>
      <Sun x={36} y={135} r={26} />
      <circle cx={283} cy={138} r={91} stroke={c.secondary} strokeWidth={14} fill="none" strokeOpacity=".23" />
      <EarthGlyph cx={283} cy={138} r={77} label="" />
      {[110, 135, 160].map(y => (
        <Arrow key={y} x1={70} y1={y} x2={193} y2={y} color={c.accent} head={12} />
      ))}
      <Mark x={101} y={86}>
        Ultraviolet
      </Mark>
      {[0, 1, 2].map(i => (
        <Arrow key={i} x1={179 + 22 * i} y1={12} x2={241 + 17 * i} y2={58 - i * 5} color={c.primary} head={10} />
      ))}
      <Mark x={307} y={25}>
        Particles
      </Mark>
    </>
  );
}

function Event() {
  return (
    <>
      <Line d="M28 134H371" />
      <Dot x={99} y={134} />
      <Dot x={301} y={134} color={c.secondary} />
      <Kittiwake x={99} y={80} tilt={-18} />
      <Mark x={99} y={34}>
        Low orbit
      </Mark>
      <Mark x={299} y={34}>
        Density estimate
      </Mark>
      {Array.from({ length: 24 }, (_, i) => (
        <Dot key={i} color={c.secondary} x={252 + (i % 8) * 14} y={64 + Math.floor(i / 8) * 15} r={2} />
      ))}
      <Mark x={99} y={163}>
        3 Feb 2022
      </Mark>
      <Mark x={301} y={163}>
        4 Feb 2022
      </Mark>
    </>
  );
}

function Face() {
  return (
    <>
      <Slab x={56} y={28} w={106} h={126} />
      {[1, 2, 3, 4, 5].map(i => (
        <Line key={i} d={'M56 ' + (28 + 21 * i) + 'h106'} color={c.primary} />
      ))}
      <Slab x={82} y={67} w={54} h={48} color={c.ink} />
      <Mark x={109} y={93}>
        150 kg
      </Mark>
      <Span x={56} end={162} y={192}>
        0.90 m²
      </Span>
      <g transform="translate(235 0)">
        {[48, 92, 136].map(y => (
          <Arrow key={y} x1={-26} y1={y} x2={72} y2={y} head={12} />
        ))}
        <Slab x={83} y={28} w={12} h={126} />
        <Mark x={53} y={181}>
          Side view
        </Mark>
      </g>
    </>
  );
}

function Decay() {
  const low = orbitalLifetime({}),
    high = orbitalLifetime({ startKm: 700 });
  return (
    <Graph
      x={[0, 10, 30, 50, 70]}
      y={[150, 450, 700]}
      top="Height (km)"
      bottom="Years from start"
      line={high.track}
      at={[[high.years, 150]]}
    >
      {(x, y) => (
        <>
          <Line d={'M' + low.track.map(([t, h]) => x(t) + ' ' + y(h)).join('L')} width={3} color={c.secondary} />
          <Dot x={x(low.years)} y={y(150)} color={c.secondary} hollow />
          <Mark x={116} y={128} fill={c.secondary}>
            1.52 y
          </Mark>
          <Mark x={294} y={134}>
            66.70 y
          </Mark>
        </>
      )}
    </Graph>
  );
}

function Tube() {
  return (
    <>
      <path d="M17 139Q128 110 244 221" fill="none" stroke={c.secondary} strokeWidth="13" strokeOpacity=".25" />
      <g transform="translate(89 181) rotate(-29)">
        <Slab x={0} y={-14} w={257} h={28} />
        {Array.from({ length: 10 }, (_, i) => (
          <Dot key={i} x={13 + 25 * i} y={i % 2 ? 6 : -6} r={2.5} />
        ))}
      </g>
      <EarthGlyph cx={63} cy={204} r={32} label="" />
      <Kittiwake x={344} y={36} scale={0.85} />
      <Mark x={115} y={39}>
        10 groups of 10¹⁶
      </Mark>
      <Mark x={272} y={180}>
        1 m² cross-section
      </Mark>
    </>
  );
}

function Pulses() {
  return (
    <>
      {['Sent', 'Delayed', 'Fading'].map((name, i) => (
        <g key={name} transform={'translate(0 ' + (63 + 69 * i) + ')'}>
          <Mark x={16} y={0} anchor="start">
            {name}
          </Mark>
          <Line d="M96 0H380" />
          {[0, 1, 2].map(j => (
            <Line
              key={j}
              color={i === 2 ? c.accent : c.primary}
              width={3}
              d={orbitPath(t => [
                110 + 89 * j + 45 * t + (i === 1 ? 28 : 0),
                -(i === 2 ? [40, 9, 24][j] : 40) * Math.sin(Math.PI * t) ** 4,
              ])}
            />
          ))}
        </g>
      ))}
      <Arrow x1={100} x2={376} y1={224} y2={224} color={c.ink} />
      <Mark x={54} y={228}>
        Time
      </Mark>
    </>
  );
}

export default {
  'gas-section': [230, Gas],
  'hot-profile': [224, Profiles],
  'column-weight': [228, Column],
  'scale-fall': [
    224,
    () => (
      <Graph
        x={[0, 50, 100, 150]}
        y={[0, 1, 2, 3]}
        top="Density (10⁻¹² kg/m³)"
        bottom="Height gained (km)"
        line={scaledDensity}
        at={[50]}
      />
    ),
  ],
  'heat-routes': [246, Heat],
  'model-nodes': [
    224,
    () => (
      <Graph
        x={[
          [0, 'Quiet'],
          [1, 'Moderate'],
          [2, 'Active'],
        ]}
        y={[
          [-13, '10⁻¹³'],
          [-12, '10⁻¹²'],
          [-11, '10⁻¹¹'],
          [-10, '10⁻¹⁰'],
        ]}
        top="Density (kg/m³) · log scale"
        bottom="Activity case at 400 km"
        at={[
          [65, 7],
          [140, 15],
          [250, 100],
        ].map(([f107, ap], i) => [i, Math.log10(thermosphereDensity({ altitudeKm: 400, f107, ap }).value)])}
      />
    ),
  ],
  'event-strip': [182, Event],
  'area-mass': [206, Face],
  'initial-rate': [
    224,
    () => (
      <Graph
        x={[0, 6, 12, 18, 24]}
        y={[-120, -90, -60, -30, 0]}
        top="Height change (m)"
        bottom="Hours at the initial rate"
        line={h => -0.00122 * 3600 * h}
        at={[24]}
      />
    ),
  ],
  'decay-shape': [224, Decay],
  'electron-tube': [245, Tube],
  'group-delay': [
    224,
    () => (
      <Graph
        x={[0.5, 1, 1.5, 2]}
        y={[0, 4, 8, 12, 16, 20]}
        top="Extra path (m)"
        bottom="Frequency (GHz)"
        line={f => ionosphericDelay(10, f * 1e9)}
        at={[1, 2]}
      />
    ),
  ],
  'flicker-wave': [240, Pulses],
};
