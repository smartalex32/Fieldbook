import React, { useId, useState } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, Dimension, EarthGlyph, HaloLabel, LegendStrip, svgColors as c } from '../../components/lab/FigureKit.jsx';
import './illustration.css';

const W = 450;
const paths = [
  ['all', 'All paths'], ['power', 'Electrical power'], ['data', 'Digital data'],
  ['physical', 'Mechanical and thermal'],
];
const dash = { data: '7 4', physical: '2 4', dashdot: '8 3 2 3' };

function Text({ x, y, children, anchor = 'middle', size = 14.2, weight = 600, fill = c.ink, mono = false, halo = c.plot }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono} halo={halo}>{children}</HaloLabel>;
}

/** Rounded block with one or two centred lines. */
function Node({ x, y, w, h = 44, lines, stroke = c.axis, tint, size = 14.2, step }) {
  const rows = Array.isArray(lines) ? lines : [lines];
  const first = y + h / 2 - (rows.length - 1) * (size * 0.62) + size * 0.36;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} stroke={stroke} strokeWidth="2" />
    {tint && <rect x={x} y={y} width={w} height={h} rx="6" fill={tint} fillOpacity="0.12" />}
    {rows.map((row, index) => <text key={row} x={x + w / 2} y={first + index * size * 1.24} textAnchor="middle"
      fontSize={size} fontWeight={index === 0 ? 650 : 500} fill={index === 0 ? c.ink : c.muted} fontFamily="var(--font-sans)">{row}</text>)}
    {step && <g>
      <circle cx={x + 2} cy={y + 2} r="11" fill={stroke} />
      <text x={x + 2} y={y + 6.5} textAnchor="middle" fontSize="14.2" fontWeight="700" fill={c.plot} fontFamily="var(--mono)">{step}</text>
    </g>}
  </g>;
}

/** Polyline route that ends in an arrowhead. */
function Route({ points, color = c.axis, dashed, width = 2, opacity = 1 }) {
  const head = points.slice(-2);
  return <g opacity={opacity}>
    {points.length > 2 && <polyline points={points.slice(0, -1).map(point => point.join(',')).join(' ')}
      fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed} strokeLinejoin="round" />}
    <Arrow x1={head[0][0]} y1={head[0][1]} x2={head[1][0]} y2={head[1][1]} color={color} width={width} dashed={dashed} head={8 + width} />
  </g>;
}

function Sun({ cx, cy, r = 16 }) {
  return <g>
    {Array.from({ length: 8 }, (_, index) => {
      const a = index * Math.PI / 4;
      return <line key={index} x1={cx + (r + 4) * Math.cos(a)} y1={cy + (r + 4) * Math.sin(a)}
        x2={cx + (r + 10) * Math.cos(a)} y2={cy + (r + 10) * Math.sin(a)} stroke={c.warning} strokeWidth="2" strokeLinecap="round" />;
    })}
    <circle cx={cx} cy={cy} r={r} fill={c.warning} fillOpacity="0.85" stroke={c.warning} strokeWidth="1.5" />
  </g>;
}

/** Isometric box: width a along x, depth b along y, length L up. Returns faces and anchor points. */
function isoPoint(x, y, z, s) {
  return [(x - y) * 0.866 * s, (x + y) * 0.5 * s - z * s];
}

function IsoBox({ ox, oy, a, b, L, s, units = [1, 1, 1], tone = c.primary, name, nameY }) {
  const p = (x, y, z) => {
    const [px, py] = isoPoint(x, y, z, s);
    return [ox + px, oy + py];
  };
  const poly = points => points.map(point => point.map(value => value.toFixed(1)).join(',')).join(' ');
  const top = [p(0, 0, L), p(a, 0, L), p(a, b, L), p(0, b, L)];
  const right = [p(a, 0, 0), p(a, b, 0), p(a, b, L), p(a, 0, L)];
  const left = [p(0, b, 0), p(a, b, 0), p(a, b, L), p(0, b, L)];
  const [nx, ny, nz] = units;
  const divisions = [];
  for (let i = 1; i < nz; i += 1) {
    const z = L * i / nz;
    divisions.push([p(a, 0, z), p(a, b, z), p(0, b, z)]);
  }
  for (let i = 1; i < nx; i += 1) {
    const x = a * i / nx;
    divisions.push([p(x, b, 0), p(x, b, L), p(x, 0, L)]);
  }
  for (let i = 1; i < ny; i += 1) {
    const y = b * i / ny;
    divisions.push([p(a, y, 0), p(a, y, L), p(0, y, L)]);
  }
  const apex = p(0, 0, L);
  return <g>
    <polygon points={poly(left)} fill={tone} fillOpacity="0.2" stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points={poly(right)} fill={tone} fillOpacity="0.32" stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points={poly(top)} fill={tone} fillOpacity="0.1" stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />
    {divisions.map((line, index) => <polyline key={index} points={poly(line)} fill="none" stroke={tone} strokeWidth="0.9" strokeOpacity="0.7" />)}
    <Text x={apex[0]} y={nameY ?? apex[1] - 10} size={15} weight={750}>{name}</Text>
  </g>;
}

const figures = {
  'mission-architecture-introduction': {
    title: 'Larkspur Concept at a glance',
    caption: 'The synthetic mission places a radiometer in a circular near-polar orbit at 550 km. Its teaching inputs include a 95 kg allocation and 20 Mbit/s while imaging. A bus provides services and downlinks data during supplied ground contacts.',
    box: `0 0 ${W} 280`,
    draw: () => <>
      <ellipse cx="96" cy="128" rx="84" ry="66" fill="none" stroke={c.secondary} strokeWidth="2" strokeDasharray="6 3" transform="rotate(-28 96 128)" />
      <EarthGlyph cx={96} cy={128} r={50} sunDir={-1} labelSize={14.2} />
      <rect x="152" y="66" width="14" height="14" rx="2" fill={c.violet} />
      <line x1="140" y1="73" x2="178" y2="73" stroke={c.violet} strokeWidth="3" />
      <Text x={96} y={232} size={14.2}>Circular orbit</Text>
      <Text x={96} y={252} size={14.2} weight={500} fill={c.muted} mono>550 km · near-polar</Text>
      <Node x={208} y={22} w={232} h={56} stroke={c.violet} tint={c.violet} lines={['Radiometer', 'water colour and temperature']} size={14.2} />
      <Node x={208} y={112} w={232} h={56} stroke={c.secondary} tint={c.secondary} lines={['Spacecraft bus', '95 kg total allocation']} size={14.2} />
      <Node x={208} y={202} w={232} h={56} stroke={c.primary} tint={c.primary} lines={['Ground station', 'supplied contact windows']} size={14.2} />
      <Arrow x1={324} y1={110} x2={324} y2={80} color={c.secondary} />
      <Arrow x1={324} y1={170} x2={324} y2={200} color={c.primary} dashed="6 4" />
      <Text x={332} y={99} anchor="start" size={14.2} weight={500} fill={c.muted}>services</Text>
      <Text x={332} y={190} anchor="start" size={14.2} weight={500} fill={c.muted}>downlink</Text>
      <Route points={[[180, 73], [206, 50]]} color={c.violet} width={1.6} dashed="3 3" />
    </>,
  },
  'payload-and-bus': {
    title: 'Payload and bus resource paths',
    caption: 'Solid lines carry electrical power. Dashed lines carry digital commands and data. Dotted lines carry load or heat through physical interfaces. The pointing and propulsion systems have their own services and command links.',
    box: `0 0 ${W} 292`,
    draw: selected => {
      const focus = key => selected === 'all' || selected === key;
      const weight = key => (selected === key ? 3.6 : 2.2);
      const fade = key => (focus(key) ? 1 : 0.28);
      return <>
        <Node x={150} y={12} w={150} h={44} stroke={c.violet} tint={c.violet} lines="Radiometer" />
        <rect x="6" y="84" width="438" height="164" rx="8" fill="none" stroke={c.axis} strokeDasharray="5 4" />
        <Text x={436} y={240} anchor="end" size={14.2} weight={500} fill={c.muted}>Bus subsystems</Text>
        <Route points={[[86, 100], [86, 34], [148, 34]]} color={c.accent} width={weight('power')} opacity={fade('power')} />
        <Route points={[[302, 34], [364, 34], [364, 98]]} color={c.primary} dashed={dash.data} width={weight('data')} opacity={fade('data')} />
        <Route points={[[372, 146], [372, 178]]} color={c.primary} dashed={dash.data} width={weight('data')} opacity={fade('data')} />
        <Route points={[[225, 100], [225, 58]]} color={c.secondary} dashed={dash.physical} width={weight('physical')} opacity={fade('physical')} />
        <Route points={[[167, 56], [167, 160], [148, 160], [148, 178]]} color={c.secondary} dashed={dash.physical} width={weight('physical')} opacity={fade('physical')} />
        <Node x={13} y={100} w={146} lines="Electrical power" stroke={c.accent} tint={selected === 'power' ? c.accent : undefined} />
        <Node x={175} y={100} w={100} lines="Structure" stroke={c.secondary} tint={selected === 'physical' ? c.secondary : undefined} />
        <Node x={291} y={100} w={146} lines="Command and data" stroke={c.primary} tint={selected === 'data' ? c.primary : undefined} />
        <Node x={14} y={180} w={84} h={40} lines="Attitude" />
        <Node x={108} y={180} w={80} h={40} lines="Thermal" stroke={c.secondary} tint={selected === 'physical' ? c.secondary : undefined} />
        <Node x={198} y={180} w={100} h={40} lines="Propulsion" />
        <Node x={308} y={180} w={128} h={40} lines="Communications" stroke={c.primary} tint={selected === 'data' ? c.primary : undefined} />
        <LegendStrip x={18} y={276} gap={140} size={14.2} items={[
          { label: 'Power', color: c.accent },
          { label: 'Data', color: c.primary, pattern: 'dashed' },
          { label: 'Heat and load', color: c.secondary, pattern: 'dotted' },
        ]} />
      </>;
    },
  },
  'functional-architecture-and-modes': {
    title: 'Representative transitions between Larkspur Concept modes',
    caption: 'After separation, detumble and acquire the Sun before scheduling science or downlink. A fault can call for safe mode from any active mode. Return to standby after health and pointing are confirmed.',
    box: `0 0 ${W} 300`,
    draw: () => <>
      <Arrow x1={92} y1={42} x2={124} y2={42} />
      <Arrow x1={272} y1={42} x2={308} y2={42} />
      <Route points={[[340, 66], [340, 92], [238, 92], [238, 120]]} color={c.primary} />
      <Arrow x1={392} y1={66} x2={392} y2={120} color={c.primary} />
      <Arrow x1={238} y1={166} x2={238} y2={218} color={c.warning} dashed="6 4" />
      <Route points={[[392, 166], [392, 192], [300, 192], [292, 218]]} color={c.warning} dashed="6 4" />
      <Route points={[[310, 242], [442, 242], [442, 42], [422, 42]]} color={c.secondary} dashed="4 3" />
      <Text x={246} y={198} anchor="start" size={14.2} fill={c.warning}>fault</Text>
      <Text x={432} y={288} anchor="end" size={14.2} weight={500} fill={c.secondary}>recover through standby</Text>
      <Node x={8} y={20} w={84} lines="Launch" />
      <Node x={124} y={14} w={148} h={56} lines={['Detumble', 'acquire Sun']} />
      <Node x={308} y={20} w={112} lines="Standby" stroke={c.secondary} tint={c.secondary} />
      <Node x={180} y={122} w={116} lines="Imaging" stroke={c.primary} tint={c.primary} />
      <Node x={334} y={122} w={98} lines="Downlink" stroke={c.primary} tint={c.primary} />
      <Node x={176} y={220} w={134} lines="Safe mode" stroke={c.warning} tint={c.warning} />
    </>,
  },
  'resource-budgets-introduction': {
    title: 'A mass estimate and reserved headroom',
    caption: 'The 73.3 kg basic estimate plus 10.055 kg of modelled growth is 83.355 kg. The 95 kg allocation leaves 11.645 kg of reserve, above the 9.5 kg policy. The solid, dashed and dash-dot marks identify three different uses of mass.',
    box: `0 0 ${W} 236`,
    draw: () => {
      const x = kg => 20 + kg * 410 / 95;
      return <>
        {[0, 25, 50, 75, 95].map(tick => <g key={tick}>
          <line x1={x(tick)} x2={x(tick)} y1="70" y2="150" stroke={c.grid} />
          <Text x={x(tick)} y={168} size={14.2} weight={500} fill={c.muted} mono anchor={tick === 0 ? 'start' : tick === 95 ? 'end' : 'middle'}>{tick + (tick === 95 ? ' kg' : '')}</Text>
        </g>)}
        <rect x={x(0)} y="86" width={x(95) - x(0)} height="48" rx="3" fill="none" stroke={c.axis} strokeWidth="1.5" />
        <rect x={x(0)} y="86" width={x(73.3) - x(0)} height="48" rx="3" fill={c.primary} fillOpacity="0.3" stroke={c.primary} strokeWidth="2" />
        <rect x={x(73.3)} y="86" width={x(83.355) - x(73.3)} height="48" fill={c.accent} fillOpacity="0.22" stroke={c.accent} strokeWidth="2" strokeDasharray="5 3" />
        <line x1={x(85.5)} x2={x(85.5)} y1="62" y2="150" stroke={c.warning} strokeWidth="2.4" strokeDasharray={dash.dashdot} />
        <Text x={x(36.6)} y={115} size={14.5}>73.3 kg basic estimate</Text>
        <Text x={x(78.3)} y={58} size={14.2} fill={c.accent} anchor="end">growth 10.1 kg ↘</Text>
        <path d={`M${x(83.355)} 192V180M${x(83.355)} 186H${x(95)}M${x(95)} 180V192`} fill="none" stroke={c.secondary} strokeWidth="1.8" />
        <Text x={x(95)} y={212} anchor="end" size={14.2} fill={c.secondary}>held reserve 11.6 kg</Text>
        <Text x={x(85.5) - 8} y={30} anchor="end" size={14.2} fill={c.warning}>dash-dot · 9.5 kg policy threshold</Text>
        <line x1={x(85.5) - 4} x2={x(85.5)} y1="36" y2="60" stroke={c.warning} strokeWidth="1.2" />
        <Text x={20} y={212} anchor="start" size={14.2} weight={500} fill={c.muted}>95 kg allocation</Text>
      </>;
    },
  },
  'launch-loads': {
    title: 'Different forms of launch loading',
    caption: 'Illustrative time traces show a slow push, repeated acceleration, fluctuating sound pressure and a rapid separation shock. These sketches compare shapes. The launch provider supplies actual levels, durations and spectra.',
    box: `0 0 ${W} 280`,
    draw: () => {
      const panels = [
        ['Quasi-static', 'slow, steady push', c.secondary, (t) => -0.6 + 1.35 * t ** 1.6],
        ['Vibration', 'repeated acceleration', c.primary, (t) => 0.75 * Math.sin(t * 2 * Math.PI * 5.5)],
        ['Acoustics', 'random sound pressure', c.violet, (t) => 0.8 * Math.sin(t * 61) * Math.sin(t * 23 + 1) * Math.cos(t * 9)],
        ['Shock', 'rapid separation event', c.warning, (t) => (t < 0.3 ? 0 : 0.95 * Math.exp(-(t - 0.3) * 11) * Math.sin((t - 0.3) * 95))],
      ];
      return <>
        {panels.map(([name, note, color, fn], index) => {
          const px = 12 + (index % 2) * 222;
          const py = 10 + Math.floor(index / 2) * 128;
          const mid = py + 68;
          const points = Array.from({ length: 121 }, (_, i) => {
            const t = i / 120;
            return (px + 10 + t * 190).toFixed(1) + ',' + (mid - fn(t) * 34).toFixed(1);
          }).join(' ');
          return <g key={name}>
            <rect x={px} y={py} width="210" height="118" rx="7" fill="none" stroke={c.line} />
            <Text x={px + 10} y={py + 20} anchor="start" size={14.5} weight={700}>{name}</Text>
            <Text x={px + 10} y={py + 37} anchor="start" size={14.2} weight={500} fill={c.muted}>{note}</Text>
            <line x1={px + 10} x2={px + 200} y1={mid} y2={mid} stroke={c.axis} strokeDasharray="3 3" />
            <polyline points={points} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          </g>;
        })}
        <Text x={W / 2} y={272} size={14.2} weight={500} fill={c.muted}>time → · each panel has its own scale</Text>
      </>;
    },
  },
  'electrical-power-introduction': {
    title: 'Power routes in sunlight and eclipse',
    caption: 'Solid arrows show power through the converter and to the loads. The battery charges from daylight surplus and supplies the bus in eclipse. Branch protection lets essential loads continue after an instrument short.',
    box: `0 0 ${W} 262`,
    draw: () => <>
      <Sun cx={22} cy={22} r={9} />
      <Arrow x1={120} y1={74} x2={160} y2={74} color={c.accent} width={2.4} />
      <Arrow x1={290} y1={74} x2={318} y2={74} color={c.accent} width={2.4} />
      <Arrow x1={205} y1={100} x2={205} y2={150} color={c.accent} width={2.4} />
      <Arrow x1={248} y1={150} x2={248} y2={100} color={c.primary} width={2.4} dashed="6 4" />
      <Arrow x1={380} y1={100} x2={380} y2={150} color={c.secondary} width={2.4} />
      <Node x={8} y={52} w={112} lines={['Solar array', 'daylight']} stroke={c.accent} tint={c.accent} />
      <Node x={160} y={52} w={130} lines={['Regulate', 'and switch']} stroke={c.secondary} />
      <Node x={318} y={52} w={124} lines={['Bus and', 'protection']} stroke={c.secondary} />
      <Node x={160} y={152} w={130} lines="Battery" stroke={c.primary} tint={c.primary} />
      <Node x={318} y={152} w={124} lines={['Spacecraft', 'loads']} stroke={c.secondary} />
      <Text x={198} y={130} anchor="end" size={14.2} fill={c.accent}>charge</Text>
      <Text x={256} y={130} anchor="start" size={14.2} fill={c.primary}>eclipse</Text>
      <Text x={W / 2} y={238} size={14.2} weight={500} fill={c.muted}>duration × load → energy budget → reserve</Text>
    </>,
  },
  'sunlight-and-eclipse': {
    title: 'Circular orbit through an ideal cylindrical shadow',
    caption: 'In the zero-beta plane, the orbit passes through the centre of the shadow cross-section. The shaded area is the modelled umbra and the dashed arc marks eclipse. A larger absolute beta angle shortens the arc until the orbit misses it.',
    box: `0 0 ${W} 270`,
    draw: () => {
      const cx = 176;
      const cy = 126;
      const R = 50;
      const r = 92;
      const half = Math.asin(R / r);
      const arc = (from, to) => `M${cx + r * Math.cos(from)} ${cy - r * Math.sin(from)} A ${r} ${r} 0 ${Math.abs(to - from) > Math.PI ? 1 : 0} 0 ${cx + r * Math.cos(to)} ${cy - r * Math.sin(to)}`;
      return <>
        <rect x={cx} y={cy - R} width={W - 8 - cx} height={R * 2} fill={c.primary} fillOpacity="0.16" stroke={c.primary} strokeDasharray="4 3" />
        <path d={arc(half, 2 * Math.PI - half)} fill="none" stroke={c.secondary} strokeWidth="3" />
        <path d={`M${cx + r * Math.cos(-half)} ${cy - r * Math.sin(-half)} A ${r} ${r} 0 0 0 ${cx + r * Math.cos(half)} ${cy - r * Math.sin(half)}`}
          fill="none" stroke={c.warning} strokeWidth="5" strokeDasharray="8 4" />
        <EarthGlyph cx={cx} cy={cy} r={R} sunDir={-1} labelSize={14.2} />
        {[-34, 0, 34].map(dy => <Arrow key={dy} x1={10} y1={cy + dy} x2={70} y2={cy + dy} color={c.warning} width={2.2} />)}
        <Text x={12} y={cy - 46} anchor="start" size={14.2}>Sunlight</Text>
        <Text x={cx - 18} y={cy - r - 10} size={14.2} fill={c.secondary}>sunlit arc</Text>
        <Text x={cx + r + 8} y={cy - 18} anchor="start" size={14.2} fill={c.warning}>eclipse arc</Text>
        <Text x={W - 14} y={cy + R + 22} anchor="end" size={14.2} fill={c.primary}>cylindrical umbra</Text>
        <Text x={W / 2} y={258} size={14.2} weight={500} fill={c.muted}>orbit plane at β = 0° · orbit radius exaggerated</Text>
      </>;
    },
  },
  'thermal-control-introduction': {
    title: 'Five heat paths in a radiative balance',
    caption: 'Direct Sun, reflected sunlight, Earth infrared and electrical dissipation heat the spacecraft. Radiation leaves the radiator. Conduction can move heat inside the spacecraft. Outside, vacuum provides no useful convective cooling.',
    box: `0 0 ${W} 300`,
    draw: () => <>
      <Sun cx={38} cy={40} r={18} />
      <circle cx="40" cy="500" r="240" fill={c.primary} fillOpacity="0.12" stroke={c.primary} strokeWidth="2" />
      <Text x={14} y={290} anchor="start" size={14.2}>Earth</Text>
      <rect x="168" y="92" width="140" height="122" rx="8" fill={c.plot} stroke={c.ink} strokeWidth="2" />
      <rect x="308" y="92" width="10" height="122" fill={c.secondary} fillOpacity="0.85" />
      <Text x={238} y={84} size={14.2} weight={500} fill={c.muted}>spacecraft bus</Text>
      <rect x="174" y="140" width="88" height="40" rx="4" fill={c.violet} fillOpacity="0.18" stroke={c.violet} strokeWidth="1.8" />
      <Text x={218} y={165} size={14.2} fill={c.violet} halo="transparent">electronics</Text>
      <Text x={220} y={128} size={14.2} fill={c.violet}>dissipation</Text>
      <Arrow x1={262} y1={160} x2={306} y2={160} color={c.warning} width={2.6} />
      <Text x={244} y={204} size={14.2} fill={c.warning}>4 · conduction</Text>
      <Arrow x1={62} y1={62} x2={168} y2={110} color={c.warning} width={2.6} />
      <Arrow x1={98} y1={242} x2={168} y2={190} color={c.accent} width={2.4} dashed="7 4" />
      <Arrow x1={150} y1={262} x2={196} y2={214} color={c.danger} width={2.4} dashed="2 4" />
      {[110, 153, 196].map(y => <Arrow key={y} x1={322} y1={y} x2={386} y2={y} color={c.secondary} width={2.6} />)}
      <Text x={70} y={100} size={14.2} fill={c.warning}>1 · direct Sun</Text>
      <Text x={20} y={222} anchor="start" size={14.2} fill={c.accent}>2 · albedo</Text>
      <Text x={180} y={258} anchor="start" size={14.2} fill={c.danger}>3 · Earth infrared</Text>
      <Text x={440} y={70} anchor="end" size={14.2} fill={c.secondary}>5 · radiator emission</Text>
      <Text x={440} y={286} anchor="end" size={14.2} weight={500} fill={c.muted}>vacuum · no convection</Text>
    </>,
  },
  'attitude-control-introduction': {
    title: 'A feedback loop for pointing',
    caption: 'The computer compares estimated attitude with a requested direction. Its command makes the actuator change the body’s motion. New sensor measurements close the loop. An external torque can change the motion between measurements.',
    box: `0 0 ${W} 300`,
    draw: () => <>
      <Arrow x1={108} y1={44} x2={146} y2={44} />
      <Arrow x1={256} y1={44} x2={300} y2={44} color={c.accent} />
      <Arrow x1={366} y1={66} x2={366} y2={118} color={c.secondary} />
      <Arrow x1={366} y1={164} x2={366} y2={214} color={c.secondary} />
      <Arrow x1={310} y1={238} x2={256} y2={238} color={c.primary} dashed="7 4" />
      <Arrow x1={200} y1={214} x2={200} y2={68} color={c.primary} dashed="7 4" />
      <Arrow x1={214} y1={142} x2={308} y2={142} color={c.warning} width={2.4} dashed="3 3" />
      <Text x={256} y={116} size={14.2} fill={c.warning}>external</Text>
      <Text x={256} y={132} size={14.2} fill={c.warning}>torque</Text>
      <Node x={8} y={22} w={100} lines={['Aim', 'request']} />
      <Node x={146} y={22} w={110} lines="Controller" stroke={c.accent} tint={c.accent} />
      <Node x={300} y={22} w={132} lines="Actuator" stroke={c.secondary} />
      <Node x={310} y={120} w={122} lines={['Body', 'motion']} stroke={c.secondary} tint={c.secondary} />
      <Node x={310} y={216} w={122} lines="Sensors" stroke={c.primary} />
      <Node x={130} y={216} w={126} lines={['Estimate', 'attitude']} stroke={c.primary} tint={c.primary} />
      <Text x={16} y={286} anchor="start" size={14.2} weight={500} fill={c.muted}>dashed · observation feeds the next estimate</Text>
    </>,
  },
  'attitude-sensors': {
    title: 'Pointing sensors by measurement and availability',
    caption: 'Direction sensors can anchor an attitude estimate when reference objects or fields are usable. A gyro tracks rate through a gap and accumulates bias if left uncorrected.',
    box: `0 0 ${W} 330`,
    draw: () => {
      const rows = [
        ['Star tracker', 'pattern of stars', 'needs a clear, glare-free field', c.primary, 'star', 'direction'],
        ['Sun sensor', 'direction to the Sun', 'needs sunlight', c.warning, 'sun', 'direction'],
        ['Earth sensor', 'direction to Earth', 'needs a suitable view of Earth', c.secondary, 'earth', 'direction'],
        ['Magnetometer', 'local field vector', 'needs a clean field and a model', c.violet, 'mag', 'direction'],
        ['Gyroscope', 'angular rate', 'bridges gaps · bias accumulates', c.danger, 'gyro', 'rate'],
      ];
      const glyph = (kind, x, y, color) => {
        if (kind === 'star') return <path d={`M${x} ${y - 11}l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z`} fill={color} fillOpacity="0.85" />;
        if (kind === 'sun') return <Sun cx={x} cy={y} r={7} />;
        if (kind === 'earth') return <EarthGlyph cx={x} cy={y} r={11} label="" />;
        if (kind === 'mag') return <g><path d={`M${x - 12} ${y}h24`} stroke={color} strokeWidth="2.2" /><path d={`M${x + 12} ${y}l-6 -4v8z`} fill={color} /><circle cx={x - 12} cy={y} r="3" fill={color} /></g>;
        return <g><circle cx={x} cy={y} r="11" fill="none" stroke={color} strokeWidth="2" /><path d={`M${x + 11} ${y - 2}l-4 -6M${x + 11} ${y - 2}l5 -5`} stroke={color} strokeWidth="2" /><circle cx={x} cy={y} r="3" fill={color} /></g>;
      };
      return <>
        {rows.map(([name, measures, needs, color, kind, type], index) => {
          const y = 14 + index * 62;
          return <g key={name}>
            {index === 4 && <line x1="10" x2="440" y1={y - 6} y2={y - 6} stroke={c.axis} strokeDasharray="4 4" />}
            <rect x="10" y={y} width="430" height="52" rx="7" fill={color} fillOpacity="0.06" stroke={c.line} />
            {glyph(kind, 36, y + 26, color)}
            <Text x={62} y={y + 21} anchor="start" size={14.5} weight={700}>{name}</Text>
            <Text x={62} y={y + 41} anchor="start" size={14.2} weight={500} fill={c.muted}>{measures}</Text>
            <Text x={432} y={y + 21} anchor="end" size={14.2} weight={700} mono fill={color}>{type}</Text>
            <Text x={432} y={y + 41} anchor="end" size={14.2} weight={500} fill={c.ink}>{needs}</Text>
          </g>;
        })}
      </>;
    },
  },
  'flight-computers-and-buses': {
    title: 'An avionics layout with separate traffic paths',
    caption: 'The example separates a protected low-rate control path from high-rate science storage. A common time reference and message definitions connect both paths. The radio can then play back stored science without relying on continuous contact.',
    box: `0 0 ${W} 262`,
    draw: () => <>
      <Arrow x1={120} y1={44} x2={168} y2={44} color={c.primary} dashed="7 4" />
      <Arrow x1={282} y1={44} x2={330} y2={44} color={c.primary} dashed="7 4" />
      <Arrow x1={120} y1={164} x2={168} y2={164} color={c.secondary} width={2.6} />
      <Arrow x1={282} y1={164} x2={330} y2={164} color={c.secondary} width={2.6} />
      <Arrow x1={225} y1={70} x2={225} y2={138} color={c.violet} dashed="2 4" width={2.4} doubleEnded />
      <Text x={234} y={109} anchor="start" size={14.2} fill={c.violet}>time reference</Text>
      <Node x={8} y={18} w={112} h={52} lines={['Health and', 'attitude']} />
      <Node x={168} y={18} w={114} h={52} lines={['Flight', 'computer']} stroke={c.primary} tint={c.primary} />
      <Node x={330} y={18} w={112} h={52} lines={['Essential', 'devices']} />
      <Node x={8} y={138} w={112} h={52} lines="Radiometer" stroke={c.secondary} />
      <Node x={168} y={138} w={114} h={52} lines={['Onboard', 'storage']} stroke={c.secondary} tint={c.secondary} />
      <Node x={330} y={138} w={112} h={52} lines={['Science', 'radio']} stroke={c.secondary} />
      <LegendStrip x={14} y={240} gap={150} size={14.2} items={[
        { label: 'Control traffic', color: c.primary, pattern: 'dashed' },
        { label: 'Science data', color: c.secondary },
        { label: 'Time', color: c.violet, pattern: 'dotted' },
      ]} />
    </>,
  },
  'telemetry-telecommand-and-storage': {
    title: 'Consultative Committee for Space Data Systems Space Packet',
    caption: 'The primary header is six bytes. Its three 16-bit words contain identification and flags, sequence control, and packet data length. The packet data field can carry a mission-defined secondary header followed by user data.',
    box: `0 0 ${W} 272`,
    draw: () => <>
      <Node x={8} y={22} w={162} h={52} lines={['Primary header', '6 bytes · 48 bits']} stroke={c.primary} tint={c.primary} />
      <Node x={172} y={22} w={270} h={52} lines={['Packet data field', 'secondary header + user data']} stroke={c.secondary} tint={c.secondary} />
      <path d="M8 78L8 108M170 78L442 108" fill="none" stroke={c.axis} strokeDasharray="4 3" strokeWidth="1.5" />
      {[['Identification', '16 bits', ['version, type,', 'flag, ID']], ['Sequence', '16 bits', ['flags and', 'count']], ['Data length', '16 bits', ['data octets', 'minus one']]].map(([name, bits, notes], index) => {
        const x = 8 + index * 146;
        return <g key={name}>
          <Node x={x} y={110} w={142} h={52} lines={[name, bits]} stroke={c.primary} />
          <Text x={x + 71} y={188} size={14.2} weight={500} fill={c.muted}>{notes[0]}</Text>
          <Text x={x + 71} y={206} size={14.2} weight={500} fill={c.muted}>{notes[1]}</Text>
        </g>;
      })}
      <Text x={W / 2} y={252} size={14.2} weight={500} fill={c.muted}>the header expands below · top blocks are schematic</Text>
    </>,
  },
  'propulsion-technology-comparison': {
    title: 'Civilian propulsion system comparisons',
    caption: 'These are qualitative system tendencies. Confirm usable thrust duration, installed mass, available bus power and the mission’s integration constraints for each candidate.',
    box: `0 0 ${W} 272`,
    draw: () => {
      const columns = [['Propellant', 'efficiency'], ['Thrust', 'level'], ['Bus', 'power']];
      const rows = [
        ['Cold gas', 'simple, modest impulse', [1, 2, 1], c.secondary],
        ['Monopropellant', 'shorter pushes, handling burden', [2, 3, 1], c.primary],
        ['Electric', 'low thrust, needs bus power', [3, 1, 3], c.violet],
      ];
      const colX = [286, 354, 414];
      return <>
        {columns.map(([a, b], index) => <g key={a}>
          <Text x={colX[index]} y={22} size={14.2} weight={650}>{a}</Text>
          <Text x={colX[index]} y={38} size={14.2} weight={500} fill={c.muted}>{b}</Text>
        </g>)}
        {rows.map(([name, note, levels, color], index) => {
          const y = 54 + index * 66;
          return <g key={name}>
            <rect x="8" y={y} width="434" height="58" rx="7" fill={color} fillOpacity="0.07" stroke={c.line} />
            <rect x="8" y={y} width="5" height="58" rx="2" fill={color} />
            <Text x={22} y={y + 24} anchor="start" size={14.5} weight={700}>{name}</Text>
            <Text x={22} y={y + 44} anchor="start" size={14.2} weight={500} fill={c.muted}>{note}</Text>
            {levels.map((level, column) => <g key={column}>
              {[0, 1, 2].map(pip => <rect key={pip} x={colX[column] - 22 + pip * 16} y={y + 22} width="12" height="14" rx="2"
                fill={pip < level ? color : 'none'} fillOpacity={pip < level ? 0.85 : 0} stroke={color} strokeWidth="1.2" />)}
            </g>)}
          </g>;
        })}
        <Text x={W / 2} y={262} size={14.2} weight={500} fill={c.muted}>pips show relative tendency, not measured values</Text>
      </>;
    },
  },
  'assembly-integration-and-verification': {
    title: 'Preserve the evidence across integration',
    caption: 'Check hardware and interfaces before first power. Record a functional baseline, perform appropriate exposure, then repeat operating and alignment checks. Compare each result with its requirement and configuration.',
    box: `0 0 ${W} 262`,
    draw: () => <>
      <Arrow x1={130} y1={52} x2={160} y2={52} />
      <Arrow x1={290} y1={52} x2={320} y2={52} />
      <Arrow x1={381} y1={80} x2={381} y2={130} color={c.primary} />
      <Arrow x1={320} y1={158} x2={290} y2={158} color={c.primary} />
      <Arrow x1={160} y1={158} x2={130} y2={158} color={c.secondary} />
      <Node x={10} y={24} w={120} h={56} step="1" lines={['Inspect', 'assemblies']} />
      <Node x={160} y={24} w={130} h={56} step="2" lines={['Integrate', 'interfaces']} />
      <Node x={320} y={24} w={122} h={56} step="3" lines={['Record', 'baseline']} stroke={c.primary} tint={c.primary} />
      <Node x={320} y={130} w={122} h={56} step="4" lines={['Expose', 'to test']} stroke={c.primary} tint={c.primary} />
      <Node x={160} y={130} w={130} h={56} step="5" lines={['Repeat', 'checks']} stroke={c.primary} tint={c.primary} />
      <Node x={10} y={130} w={120} h={56} step="6" lines={['Close', 'evidence']} stroke={c.secondary} tint={c.secondary} />
      <Text x={W / 2} y={224} size={14.2} weight={500} fill={c.muted}>track the test article, conditions and</Text>
      <Text x={W / 2} y={243} size={14.2} weight={500} fill={c.muted}>result for every step</Text>
    </>,
  },
  'reliability-and-redundancy': {
    title: 'Two radio paths and one shared power dependency',
    caption: 'Success requires the common power path and at least one radio. Under the illustrative independent assumptions, two 90% radios have 99% group reliability. A 95% shared supply lowers the complete path to 94.05%.',
    box: `0 0 ${W} 250`,
    draw: () => <>
      <path d="M14 112H36M160 112h40V52h40M200 112v60h40M368 52h40v60h28M368 172h40V112" stroke={c.secondary} strokeWidth="2.4" fill="none" />
      <circle cx="14" cy="112" r="5" fill={c.ink} />
      <circle cx="200" cy="112" r="5" fill={c.secondary} />
      <circle cx="408" cy="112" r="5" fill={c.secondary} />
      <circle cx="436" cy="112" r="5" fill={c.ink} />
      <Node x={36} y={84} w={124} h={56} lines={['Shared supply', '95%']} stroke={c.warning} tint={c.warning} />
      <Node x={240} y={26} w={128} h={52} lines={['Radio A', '90%']} stroke={c.primary} tint={c.primary} />
      <Node x={240} y={146} w={128} h={52} lines={['Radio B', '90%']} stroke={c.primary} tint={c.primary} />
      <Text x={304} y={118} size={14.2} weight={500} fill={c.muted}>1 of 2 · 99%</Text>
      <Text x={W / 2} y={236} size={14.2} mono fill={c.ink}>0.95 × 0.99 = 94.05% path survival</Text>
    </>,
  },
  'cubesat-standards-and-architecture': {
    title: 'CubeSat form factors at a common scale',
    caption: 'Isometric outlines share one scale, with faint lines marking 1U-sized divisions. Dimensions are the example form factors from the Cal Poly specification, listed below as width × depth × length. The approved dispenser and launch interface determine allowable size, mass and clearances.',
    box: `0 0 ${W} 340`,
    draw: () => {
      const s = 0.35;
      const base = 248;
      const forms = [
        { name: '1U', a: 100, b: 100, L: 113.5, units: [1, 1, 1], ox: 38.3, tone: c.primary },
        { name: '3U', a: 100, b: 100, L: 340.5, units: [1, 1, 3], ox: 124.4, tone: c.primary },
        { name: '6U', a: 100, b: 226.3, L: 366, units: [1, 2, 3], ox: 248.8, tone: c.secondary },
        { name: '12U', a: 226.3, b: 226.3, L: 366, units: [2, 2, 3], ox: 373.2, tone: c.violet },
      ];
      const edge = ({ a, b, ox }) => {
        const oy = base - (a + b) * 0.5 * s;
        return [ox + a * 0.866 * s, oy + a * 0.5 * s];
      };
      const vdim = (x, y1, y2, label) => <g key={label + x}>
        <Arrow x1={x} y1={y1} x2={x} y2={y2} color={c.muted} width={1.25} head={6} doubleEnded />
        <HaloLabel x={x + 15} y={(y1 + y2) / 2} size={14.2} weight={500} mono fill={c.muted}
          transform={`rotate(-90 ${x + 15} ${(y1 + y2) / 2})`}>{label}</HaloLabel>
      </g>;
      const [r12x, r12y] = edge(forms[3]);
      return <>
        <line x1="8" x2="442" y1={base + 2} y2={base + 2} stroke={c.axis} />
        {forms.map(({ name, a, b, L, units, ox, tone }) => <IsoBox key={name} ox={ox} oy={base - (a + b) * 0.5 * s}
          a={a} b={b} L={L} s={s} units={units} name={name} tone={tone} />)}
        {[[forms[0], 74], [forms[1], 160.5], [forms[2], 285]].map(([form, x]) => {
          const [, y] = edge(form);
          return vdim(x, y, y - form.L * s, String(form.L));
        })}
        <Dimension x1={r12x} y1={r12y} x2={373.2} y2={base} offset={-16} />
        <Text x={420} y={266} size={14.2} weight={500} mono fill={c.muted}>226.3</Text>
        {[['1U', '100 × 100 × 113.5'], ['3U', '100 × 100 × 340.5'], ['6U', '100 × 226.3 × 366'], ['12U', '226.3 × 226.3 × 366']].map(([name, dims], index) => {
          const x = 14 + (index % 2) * 218;
          const y = 288 + Math.floor(index / 2) * 22;
          return <g key={name}>
            <Text x={x} y={y} anchor="start" size={14.2} weight={750}>{name}</Text>
            <Text x={x + 36} y={y} anchor="start" size={14.2} weight={500} mono fill={c.muted}>{dims}</Text>
          </g>;
        })}
        <Text x={W - 8} y={334} anchor="end" size={14.2} weight={500} fill={c.muted}>dimensions in mm</Text>
      </>;
    },
  },
  'tracing-subsystem-coupling': {
    title: 'N² matrix for the imaging trade',
    caption: 'Read from the row source or requester to the receiving column. Imaging calls for power, sends heat into the instrument and produces data. Radiator changes can create heater demand, which sends the trade back to power.',
    box: `0 0 ${W} 300`,
    draw: () => {
      const names = ['Imaging', 'Power', 'Thermal', 'Data'];
      const cells = [
        [null, 'Load request', 'Waste heat', 'Science bits'],
        ['Mode limit', null, 'Loss heat', 'Radio supply'],
        ['Temperature', 'Heater load', null, ''],
        ['Storage limit', 'Radio duty', '', null],
      ];
      const highlight = new Set(['0-1', '0-2', '0-3', '2-1']);
      const size = 106;
      const ox = 10;
      const oy = 30;
      const ch = 56;
      return <>
        <Text x={ox} y={18} anchor="start" size={14.2} weight={500} fill={c.muted}>rows → outputs · columns ↓ inputs</Text>
        {cells.map((row, i) => row.map((cell, j) => {
          const x = ox + j * size;
          const y = oy + i * ch;
          const diagonal = i === j;
          const hot = highlight.has(i + '-' + j);
          return <g key={i + '-' + j}>
            <rect x={x + 2} y={y + 2} width={size - 4} height={ch - 4} rx="6"
              fill={diagonal ? c.primary : hot ? c.warning : c.plot} fillOpacity={diagonal ? 0.2 : hot ? 0.16 : 1}
              stroke={diagonal ? c.primary : hot ? c.warning : c.line} strokeWidth={diagonal || hot ? 1.8 : 1} />
            {diagonal
              ? <Text x={x + size / 2} y={y + ch / 2 + 5} size={14.5} weight={750} halo="transparent">{names[i]}</Text>
              : cell && <Text x={x + size / 2} y={y + ch / 2 + 5} size={14.2} weight={hot ? 650 : 500} fill={hot ? c.ink : c.muted} halo="transparent">{cell}</Text>}
          </g>;
        }))}
        <Text x={ox} y={oy + 4 * ch + 22} anchor="start" size={14.2} weight={500} fill={c.warning}>highlighted · couplings that drive the imaging trade</Text>
      </>;
    },
  },
};

function Figure({ entry, selection }) {
  return <div className="spacecraft-figure">
    <StaticFigure fitPhone title={entry.title} caption={entry.caption} viewBox={entry.box}>
      {entry.draw(selection)}
    </StaticFigure>
  </div>;
}

export default function Illustration({ lesson }) {
  const [path, setPath] = useState('all');
  const pathGroup = useId();
  const entry = figures[lesson.id];
  if (!entry) return null;
  return <>
    {lesson.id === 'payload-and-bus' && <fieldset className="spacecraft-figure-control">
      <legend>Emphasise a bus interface</legend>
      {paths.map(([key, label]) => <label key={key} data-checked={path === key || undefined}>
        <input type="radio" name={pathGroup} value={key} checked={path === key} onChange={() => setPath(key)} />
        {label}
      </label>)}
    </fieldset>}
    <Figure entry={entry} selection={path} />
  </>;
}
