import React from 'react';
import { Arrow, Box, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { randomSource } from '../labs/advanced/numerics.js';
import { Case, Cells, Chart, Curve, groupTones, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);
const bell = (x, middle = 0, spread = 1) => Math.exp(-0.5 * ((x - middle) / spread) ** 2) / spread;
const money = value => value.toLocaleString('en-GB');

function Roofline() {
  const log = Math.log10;
  const roof = work => Math.min(989, 3.35 * work);
  return <Chart box={[50, 34, 384, 190]} xDomain={[-0.3, 3.7]} yDomain={[0, 3.35]} xTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1,000']]} yTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1,000']]} xLabel="calculations per byte read" yLabel="trillion calculations a second"
    over={(x, y) => <>
      <Label x={x(0) + 12} y={y(log(3.35)) + 14} anchor="start" size={13} tone={tone.model}>one request</Label>
      <Label x={x(1.15)} y={y(2.4)} anchor="end" size={13} tone={tone.data}>waiting for data</Label>
      <Label x={x(3.05)} y={y(log(989)) + 26} size={13} tone={tone.limit}>calculating</Label>
      <Label x={x(log(295)) - 4} y={y(1.1)} anchor="end" size={13}>corner: 295</Label>
    </>}>
    {(x, y) => <>
      <Curve points={sample(at => log(roof(10 ** at)), -0.3, log(295), 20)} x={x} y={y} stroke={tone.data} width={3} />
      <Curve points={[[log(295), log(989)], [3.7, log(989)]]} x={x} y={y} stroke={tone.limit} width={3} />
      <Curve points={[[log(295), 0], [log(295), log(989)]]} x={x} y={y} stroke={c.axis} dash="3 4" width={1.6} />
      <Case x={x(0)} y={y(log(3.35))} r={7} fill={tone.model} />
    </>}
  </Chart>;
}

function WaitingForData() {
  return <>
    <Label x={8} y={20} anchor="start" size={13}>time to write one token, one request at a time</Label>
    {[['read all weights', 4.179, tone.data, '4.18 ms'], ['calculate', 0.0142, tone.limit, '0.014 ms']].map(([name, value, colour, text], index) => <g key={name}>
      <Label x={118} y={57 + index * 44} anchor="end" size={13}>{name}</Label>
      <rect x="128" y={38 + index * 44} width={Math.max(1.4, value * 46)} height="28" rx="2" fill={colour} fillOpacity=".45" stroke={colour} strokeWidth="1.4" />
      <Label x={136 + value * 46} y={57 + index * 44} anchor="start" size={13} mono>{text}</Label>
    </g>)}
    <Label x={8} y={136} anchor="start" size={13} tone={c.muted}>7 billion weights of 2 bytes each</Label>
  </>;
}

function SnapToGrid() {
  const px = value => 26 + (value - 1.1) / 0.03 * 116;
  return <>
    <Label x={8} y={20} anchor="start" size={13}>part of the number line, one step = 0.03</Label>
    <Wire d={`M${px(1.095)} 84H${px(1.1975)}`} width={2.4} />
    {[37, 38, 39].map(level => <g key={level}><Wire d={`M${px(level * 0.03)} 74V94`} width={2.4} /><Label x={px(level * 0.03)} y={114} size={13} mono>{(level * 0.03).toFixed(2)}</Label><Label x={px(level * 0.03)} y={134} size={13} mono tone={tone.model}>{level}</Label></g>)}
    <Case x={px(1.15)} y={84} r={7} /><Label x={px(1.15)} y={58} size={13} tone={tone.data}>real value 1.15</Label>
    <Arrow x1={px(1.15) - 8} y1={72} x2={px(1.14) + 4} y2={72} color={tone.error} />
    <Label x={200} y={162} size={13}>store <tspan fill={tone.model}>38</tspan>, read back 38 × 0.03 = 1.14</Label>
  </>;
}

function OneLargeValue() {
  const values = [-0.9, -0.55, -0.3, -0.1, 0.15, 0.4, 0.7, 1];
  return <>{[['without the large value', 1, 7], ['with it', 7, 1]].map(([name, biggest, used], row) => {
    const y = 58 + row * 88;
    const px = value => 200 + value / biggest * 176;
    return <g key={name}>
      <Label x={8} y={y - 30} anchor="start" size={13}>{name}</Label>
      <Wire d={`M22 ${y}H378`} />{range(15).map(level => <Wire key={level} d={`M${200 + (level - 7) * 176 / 7} ${y - 7}V${y + 7}`} tone={tone.model} />)}
      {values.map(value => <Case key={value} x={px(value)} y={y} r={5} />)}
      {row === 1 && <Case x={px(7)} y={y} r={7} fill={tone.error} />}
      <Label x={200} y={y + 28} size={13} tone={c.muted}>{used === 7 ? 'the values use 8 of the 15 levels' : 'the same values share only 3 levels'}</Label>
    </g>;
  })}</>;
}

function SoftTargets() {
  const rows = [['label only', [1, 0, 0]], ['large model', [0.867, 0.117, 0.016]], ['softened', [0.506, 0.307, 0.186]]];
  return <>{rows.map(([name, shares], panel) => {
    const left = 12 + panel * 130;
    return <g key={name}><Label x={left + 57} y={18} size={13}>{name}</Label><Wire d={`M${left} 142H${left + 116}`} />
      {shares.map((share, index) => <g key={index}>
        <rect x={left + 6 + index * 37} y={142 - share * 92} width="30" height={share * 92} fill={groupTones[index]} fillOpacity=".4" stroke={share ? groupTones[index] : 'none'} strokeWidth="1.4" />
        <Label x={left + 21 + index * 37} y={135 - share * 92} size={13} mono>{share === 0 || share === 1 ? share * 100 : (share * 100).toFixed(1)}</Label>
      </g>)}
    </g>;
  })}
  {['bearing', 'seal', 'fan'].map((name, index) => <g key={name}><rect x={70 + index * 98} y="162" width="13" height="13" rx="2" fill={groupTones[index]} fillOpacity=".4" stroke={groupTones[index]} /><Label x={89 + index * 98} y={173} anchor="start" size={13}>{name}</Label></g>)}</>;
}

function JoinAnyTime() {
  const unit = 24;
  const block = (x, y, start, length, name, group) => <g>
    <rect x={x + start * unit} y={y} width={length * unit - 3} height="22" rx="3" fill={groupTones[group]} fillOpacity=".32" stroke={groupTones[group]} strokeWidth="1.4" /><Label x={x + (start + length / 2) * unit - 1.5} y={y + 16} size={13} halo="none">{name}</Label>
  </g>;
  const gap = (x, y, start, length) => <rect x={x + start * unit} y={y} width={length * unit - 3} height="22" rx="3" fill="none" stroke={c.axis} strokeDasharray="3 3" />;
  return <>
    <Label x={8} y={18} anchor="start" size={13}>wait for the whole group</Label>
    {block(10, 28, 0, 8, 'A', 0)}{block(10, 54, 0, 2, 'B', 1)}{gap(10, 54, 2, 6)}{block(10, 80, 0, 3, 'C', 2)}{gap(10, 80, 3, 5)}
    {block(10, 28, 8, 5, 'D', 3)}{block(10, 54, 8, 4, 'E', 4)}{gap(10, 54, 12, 1)}{block(10, 80, 8, 3, 'F', 5)}{gap(10, 80, 11, 2)}
    <Label x={330} y={70} anchor="start" size={13}>13 steps</Label>
    <Label x={8} y={130} anchor="start" size={13}>join as soon as a place is free</Label>
    {block(10, 140, 0, 8, 'A', 0)}{gap(10, 140, 8, 2)}{block(10, 166, 0, 2, 'B', 1)}{block(10, 166, 2, 5, 'D', 3)}{block(10, 166, 7, 3, 'F', 5)}{block(10, 192, 0, 3, 'C', 2)}{block(10, 192, 3, 4, 'E', 4)}{gap(10, 192, 7, 3)}
    <Label x={330} y={182} anchor="start" size={13}>10 steps</Label>
  </>;
}

function SmallPages() {
  const line = (y, spec) => { let at = 10; return spec.map(([count, colour, filled], index) => { const x = at; at += count * 15; return <Cells key={index} x={x} y={y} count={count} size={13} gap={2} toneAt={() => [colour, filled, filled ? undefined : '3 2']} />; }); };
  const [a, b, free] = [groupTones[0], groupTones[1], c.axis];
  return <>
    <Label x={8} y={20} anchor="start" size={13}>one long space reserved for each text</Label>
    {line(32, [[5, a, true], [7, a, false], [3, b, true], [9, b, false]])}
    <Label x={200} y={66} size={13} tone={c.muted}>8 places used, 16 reserved but empty</Label>
    <Label x={8} y={106} anchor="start" size={13}>pages of 4 places, given out when needed</Label>
    {line(118, [[4, a, true], [3, b, true], [1, b, false], [1, a, true], [3, a, false], [12, free, false]])}
    {[0, 1, 2, 3, 4, 5].map(page => <rect key={page} x={8 + page * 60} y="115" width="58" height="19" rx="3" fill="none" stroke={c.ink} strokeWidth="1.3" />)}
    <Label x={98} y={154} size={13} tone={c.muted}>8 used, 4 empty</Label><Label x={278} y={154} size={13} tone={tone.check}>free for other texts</Label>
  </>;
}

function WhereFourBitsHelp() {
  const rows = [['16-bit', 100, 0.34], ['4-bit', 25, 0.34], ['16-bit', 28, 100], ['4-bit', 7, 100]];
  return <>{rows.map(([format, read, work], index) => {
    const y = 34 + index * 46 + (index > 1 ? 24 : 0);
    return <g key={index}>
      <Label x={60} y={y + 16} anchor="end" size={13} mono>{format}</Label>
      <rect x="70" y={y} width={read * 2.6} height="10" fill={tone.data} fillOpacity=".45" stroke={tone.data} /><rect x="70" y={y + 13} width={Math.max(1.4, work * 2.6)} height="10" fill={tone.limit} fillOpacity=".45" stroke={tone.limit} />
      <Label x={80 + Math.max(read, work) * 2.6} y={y + 17} anchor="start" size={13}>{index === 1 ? 'faster' : index === 3 ? 'no gain' : ''}</Label>
    </g>;
  })}
  <Label x={8} y={20} anchor="start" size={13}>one request at a time</Label><Label x={8} y={138} anchor="start" size={13}>a very large batch</Label>
  <rect x="110" y="250" width="13" height="10" fill={tone.data} fillOpacity=".45" stroke={tone.data} /><Label x={130} y={260} anchor="start" size={13}>read data</Label><rect x="220" y="250" width="13" height="10" fill={tone.limit} fillOpacity=".45" stroke={tone.limit} /><Label x={240} y={260} anchor="start" size={13}>calculate</Label></>;
}

function WhatChanged() {
  const base = [-3.3, -2.6, -2.1, -1.5, -1, -0.5, 0.6, 1.1];
  const panels = [
    ['training', base, 0, []], ['the readings moved', base.map(value => value + 1.7), 0, []],
    ['more faults', [-3, -2, -1, 0.5, 0.9, 1.4, 1.9, 2.5], 0, []], ['the rule moved', base, -1.7, []],
  ];
  return <>{panels.map(([name, points, cut], index) => {
    const left = 10 + (index % 2) * 198;
    const top = 8 + Math.floor(index / 2) * 104;
    const px = value => left + 91 + value * 24;
    return <g key={name}>
      <rect x={left} y={top} width="182" height="94" rx="6" fill="none" stroke={index ? c.grid : c.axis} strokeWidth="1.4" />
      <Label x={left + 91} y={top + 20} size={13}>{name}</Label>
      <Wire d={`M${left + 8} ${top + 58}H${left + 174}`} />
      <Wire d={`M${px(cut)} ${top + 34}V${top + 76}`} tone={tone.check} width={2.6} />
      {index === 3 && <Wire d={`M${px(0)} ${top + 34}V${top + 76}`} tone={tone.model} width={2.4} dash="4 3" />}
      {points.map(value => <Case key={value} x={px(value)} y={top + 58} positive={value > cut} r={5.4} />)}
    </g>;
  })}
  <Case x={20} y={228} /><Label x={32} y={233} anchor="start" size={13}>healthy</Label><Case x={104} y={228} positive /><Label x={118} y={233} anchor="start" size={13}>faulty</Label>
  <Wire d="M184 218V238" tone={tone.check} width={2.6} /><Label x={192} y={233} anchor="start" size={13}>true cut</Label><Wire d="M270 218V238" tone={tone.model} width={2.4} dash="4 3" /><Label x={278} y={233} anchor="start" size={13}>learned cut</Label></>;
}

function CountSomeMore() {
  const rows = [['cold days', 50, 20, '× 0.4'], ['hot days', 50, 80, '× 1.6']];
  return <>
    <Label x={146} y={18} size={13} tone={tone.data}>training</Label><Label x={262} y={18} size={13} tone={tone.positive}>live</Label><Label x={356} y={18} size={13} tone={tone.model}>weight</Label>
    {rows.map(([name, before, after, weight], index) => <g key={name}>
      <Label x={8} y={54 + index * 48} anchor="start" size={13}>{name}</Label>
      <rect x="96" y={36 + index * 48} width={before} height="28" fill={tone.data} fillOpacity=".4" stroke={tone.data} /><Label x={104 + before} y={55 + index * 48} anchor="start" size={13} mono>{before}%</Label>
      <rect x="206" y={36 + index * 48} width={after} height="28" fill={tone.positive} fillOpacity=".4" stroke={tone.positive} /><Label x={214 + after} y={55 + index * 48} anchor="start" size={13} mono>{after}%</Label>
      <Label x={364} y={55 + index * 48} size={14} mono tone={tone.model}>{weight}</Label>
    </g>)}
    <Label x={200} y={148} size={13} tone={c.muted}>weight = live share ÷ training share</Label>
  </>;
}

const cumulative = (x, middle = 0) => 1 / (1 + Math.exp(-1.7 * (x - middle)));
function WidestGap() {
  const at = 0.45;
  return <Chart box={[48, 32, 384, 176]} xDomain={[-3.4, 4.4]} yDomain={[0, 1.02]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="sensor reading →" yLabel="share of readings at or below this value"
    over={(x, y) => <><Label x={x(-0.6)} y={y(0.72)} anchor="end" size={13} tone={tone.data}>training</Label><Label x={x(1.9)} y={y(0.52)} anchor="start" size={13} tone={tone.positive}>live</Label><Label x={x(at) + 10} y={y(0.14)} anchor="start" size={13} tone={tone.error}>widest gap: 0.36</Label></>}>
    {(x, y) => <><Curve points={sample(value => cumulative(value), -3.4, 4.4)} x={x} y={y} stroke={tone.data} width={2.8} /><Curve points={sample(value => cumulative(value, 0.9), -3.4, 4.4)} x={x} y={y} stroke={tone.positive} width={2.8} dash="7 3" />
      <Curve points={[[at, cumulative(at, 0.9)], [at, cumulative(at)]]} x={x} y={y} stroke={tone.error} width={4} /></>}
  </Chart>;
}

function PsiByBin() {
  const live = [10, 20, 30, 40];
  const parts = live.map(share => (share - 25) / 100 * Math.log(share / 25));
  return <>
    <Label x={8} y={18} anchor="start" size={13}>share of readings in each bin</Label><Wire d="M60 118H392" />
    {live.map((share, index) => <g key={index}>
      <rect x={66 + index * 82} y={118 - 25 * 2} width="32" height={50} fill={tone.data} fillOpacity=".35" stroke={tone.data} /><rect x={102 + index * 82} y={118 - share * 2} width="32" height={share * 2} fill={tone.positive} fillOpacity=".35" stroke={tone.positive} />
      <Label x={82 + index * 82} y={61} size={13} mono>25</Label><Label x={118 + index * 82} y={111 - share * 2} size={13} mono>{share}</Label>
      <Label x={100 + index * 82} y={146} size={13} mono tone={tone.error}>{parts[index].toFixed(3)}</Label>
    </g>)}
    <Label x={8} y={146} anchor="start" size={13} tone={tone.error}>adds</Label>
    <Label x={200} y={178} size={14} mono>PSI = {parts.reduce((sum, part) => sum + part, 0).toFixed(3)}</Label>
    <rect x="96" y="194" width="13" height="13" fill={tone.data} fillOpacity=".35" stroke={tone.data} /><Label x={116} y={205} anchor="start" size={13}>training</Label><rect x="216" y="194" width="13" height="13" fill={tone.positive} fillOpacity=".35" stroke={tone.positive} /><Label x={236} y={205} anchor="start" size={13}>live</Label>
  </>;
}

function FourFunctions() {
  const psi = value => 146 + value / 0.3 * 108;
  return <>
    <rect x="4" y="8" width="392" height="42" rx="8" fill={tone.check} fillOpacity=".1" stroke={tone.check} strokeWidth="2" />
    <Label x={16} y={34} anchor="start" size={13} tone={tone.check}>Govern: the owner signs each change</Label>
    {[288, 326, 364].map(x => <Tick key={x} x={x} y={29} />)}
    {[['1. Measure', 138, tone.limit], ['2. Manage', 272, tone.model], ['3. Map', 4, tone.data]].map(([name, x, colour]) => <g key={name}>
      <rect x={x} y="68" width="124" height="126" rx="8" fill={colour} fillOpacity=".06" stroke={colour} strokeWidth="1.8" /><Label x={x + 62} y={88} size={13} tone={colour}>{name}</Label>
    </g>)}
    <Label x={200} y={112} size={13}>drift score</Label>
    <rect x={psi(0)} y="122" width="108" height="18" rx="3" fill={c.axis} fillOpacity=".1" stroke={c.axis} />
    <rect x={psi(0)} y="122" width={psi(0.23) - psi(0)} height="18" rx="3" fill={tone.error} fillOpacity=".45" stroke={tone.error} />
    <Wire d={`M${psi(0.1)} 117V145M${psi(0.25)} 117V145`} tone={tone.limit} width={2.6} />
    <Label x={psi(0.1)} y={162} size={13} mono tone={tone.limit}>.10</Label><Label x={psi(0.25)} y={162} size={13} mono tone={tone.limit}>.25</Label>
    <Label x={200} y={184} size={13} tone={tone.error}>now 0.23</Label>
    <Label x={334} y={112} size={13} tone={c.muted}>new model</Label><Wire d="M296 108H372" tone={tone.error} width={2.2} />
    <Arrow x1={334} y1={120} x2={334} y2={142} color={tone.model} width={2.6} />
    <Label x={334} y={160} size={13}>old rule decides</Label><Label x={334} y={180} size={13}>while we check</Label>
    <Label x={66} y={112} size={13} tone={c.muted}>unit: always bar</Label><Wire d="M14 108H118" tone={tone.error} width={2.2} />
    <Arrow x1={66} y1={120} x2={66} y2={142} color={tone.data} width={2.6} />
    <Label x={66} y={160} size={13}>unit: bar or kPa,</Label><Label x={66} y={180} size={13}>check at the door</Label>
    <Arrow x1={263} y1={131} x2={271} y2={131} color={c.ink} head={7} />
    <Wire d="M334 196V218H66" tone={c.ink} /><Arrow x1={66} y1={218} x2={66} y2={197} color={c.ink} /><Label x={200} y={236} size={13}>the cause goes back into the map</Label>
    <Arrow x1={129} y1={131} x2={137} y2={131} color={c.ink} head={7} />
  </>;
}

function TinyShift() {
  const limit = power => 1.63 * Math.sqrt(2 / 10 ** power);
  return <Chart box={[56, 32, 384, 176]} xDomain={[3, 6.3]} yDomain={[0, 0.08]} xTicks={[[3, '1,000'], [4, '10,000'], [5, '100,000'], [6, '1 million']]} yTicks={[0, 0.04, 0.08]} xLabel="readings in each group" yLabel="gap between the two groups"
    over={(x, y) => <><Label x={x(3.75)} y={y(0.045)} anchor="start" size={13} tone={tone.limit}>gap that counts as “significant”</Label><Label x={x(3.1)} y={y(0.003) - 9} anchor="start" size={13} tone={tone.error}>our gap: 0.003</Label></>}>
    {(x, y) => <><Curve points={sample(limit, 3, 6.3)} x={x} y={y} stroke={tone.limit} width={2.8} /><Curve points={[[3, 0.003], [6.3, 0.003]]} x={x} y={y} stroke={tone.error} dash="7 4" width={2.6} /></>}
  </Chart>;
}

const failing = new Set([3, 9, 12, 17, 22, 28, 31, 35, 41, 46, 52, 58, 63, 70, 75, 78]);
const overlooked = new Set([9, 28, 46, 63, 75]);
/** Draws 15 of the 80 pumps for testing. Another seed gives another group. */
function testPumps(seed) {
  const random = randomSource(seed);
  return Array.from({ length: 80 }, (_, pump) => [random(), pump]).sort((a, b) => a[0] - b[0]).slice(0, 15).map(([, pump]) => pump);
}
function RunRecipe() {
  const runs = [4, 13].map(testPumps);
  return <>
    {['data', 'code', 'libraries', 'settings', 'split list'].map((name, row) => {
      const kept = row < 4;
      return <g key={name}>
        <Label x={8} y={44 + row * 20} anchor="start" size={13} tone={kept ? c.ink : tone.error}>{name}</Label>
        {[0, 1].map(run => <Label key={run} x={148 + run * 104} y={44 + row * 20} size={13} mono tone={kept ? c.ink : tone.error}>{[['v3', 'v3'], ['a41f', 'a41f'], ['locked', 'locked'], ['seed 7', 'seed 7'], ['list A', 'list B']][row][run]}</Label>)}
        {kept ? <Tick x={326} y={39 + row * 20} /> : <><Cross x={326} y={39 + row * 20} size={5} /><Label x={340} y={44 + row * 20} anchor="start" size={13} tone={tone.error}>not saved</Label></>}
      </g>;
    })}
    <Label x={148} y={20} size={13} tone={c.muted}>first run</Label><Label x={252} y={20} size={13} tone={c.muted}>second run</Label>
    {runs.map((tested, run) => {
      const left = 14 + run * 200;
      const faults = tested.filter(pump => failing.has(pump));
      const caught = faults.filter(pump => !overlooked.has(pump));
      return <g key={run}>
        <Cells x={left} y={146} count={80} columns={16} size={8.6} gap={2} toneAt={pump => !tested.includes(pump) ? [c.axis, false] : faults.includes(pump) ? [caught.includes(pump) ? tone.check : tone.error] : [tone.data]} />
        <Label x={left + 84} y={224} size={13} tone={caught.length === faults.length ? tone.check : tone.error}>{caught.length} of {faults.length} faults caught</Label>
      </g>;
    })}
    {[['tested, healthy', tone.data, 14], ['fault caught', tone.check, 150], ['fault missed', tone.error, 278]].map(([name, colour, x]) => <g key={name}><rect x={x} y="241" width="12" height="12" rx="2" fill={colour} fillOpacity=".45" stroke={colour} /><Label x={x + 18} y={252} anchor="start" size={13}>{name}</Label></g>)}
  </>;
}

function OneChange() {
  const rows = [['logistic model', 93200, 'baseline'], ['boosted trees', 54400, 'new model type'], ['trees, calibrated', 46800, 'only the calibration']];
  return <>
    <Label x={8} y={18} anchor="start" size={13}>cost per 1,000 checks, in US dollars</Label>
    {rows.map(([name, cost, change], index) => <g key={name}>
      <Label x={122} y={48 + index * 52} anchor="end" size={13}>{name}</Label>
      <rect x="130" y={30 + index * 52} width={cost / 480} height="28" rx="2" fill={tone.error} fillOpacity=".35" stroke={tone.error} /><Label x={138 + cost / 480} y={49 + index * 52} anchor="start" size={13} mono>{money(cost)}</Label>
      <Label x={130} y={74 + index * 52} anchor="start" size={13} tone={c.muted}>{index ? 'changed: ' : ''}{change}</Label>
    </g>)}
  </>;
}

function WholePumps() {
  return <>
    <Cells x={16} y={14} count={80} columns={16} size={20} gap={3} toneAt={index => index < 50 ? [tone.data] : index < 65 ? [tone.limit] : [tone.check]} />
    {[['50 to train', tone.data, 16], ['15 to set the cut', tone.limit, 124], ['15 to test', tone.check, 268]].map(([name, colour, x]) => <g key={name}><rect x={x} y="144" width="13" height="13" rx="2" fill={colour} fillOpacity=".45" stroke={colour} /><Label x={x + 19} y={155} anchor="start" size={13}>{name}</Label></g>)}
  </>;
}

// Records near the cut as [first score, really failed]. Softening keeps their order.
const nearCut = [[0.008, false], [0.012, true], [0.016, false], [0.02, false], [0.023, false], [0.026, false], [0.029, true], [0.032, false], [0.036, false], [0.045, false], [0.053, true], [0.063, false], [0.073, false]];
const soften = (chance, temperature) => 1 / (1 + Math.exp(-Math.log(chance / (1 - chance)) / temperature));
function CostOfWaiting() {
  const px = chance => 14 + chance / 0.12 * 372;
  const cut = 0.04;
  // Counts per 1,000 records, chosen to match the costs in the lesson's table.
  const rows = [['before', 1, 4, 40, 74], ['after, T = 1.25', 1.25, 3, 45, 174]];
  const [first, second] = [rows[0][4], rows[1][4]];
  return <>
    <rect x={px(cut)} y="30" width={392 - px(cut)} height="188" fill={tone.limit} fillOpacity=".1" />
    <Label x={px(cut) + 8} y={20} anchor="start" size={13} tone={tone.limit}>4% or more: inspect</Label>
    {nearCut.map(([chance]) => { const crosses = chance < cut && soften(chance, 1.25) >= cut; return <Wire key={chance} d={`M${px(chance)} ${first}L${px(soften(chance, 1.25))} ${second}`} tone={crosses ? tone.model : c.axis} width={crosses ? 2.2 : 1} />; })}
    <Wire d={`M${px(cut)} 28V218`} tone={tone.limit} width={2.8} />
    {rows.map(([name, temperature, missed, alarms, y]) => <g key={name}>
      <Wire d={`M14 ${y}H386`} />
      {nearCut.map(([chance, failed]) => <Case key={chance} x={px(soften(chance, temperature))} y={y} r={5} positive={failed} />)}
      <Label x={14} y={y + (temperature === 1 ? -20 : 28)} anchor="start" size={13}>{name}</Label>
      <Label x={386} y={y + (temperature === 1 ? -20 : 28)} anchor="end" size={13}>{missed} missed, {alarms} false alarms</Label>
    </g>)}
    {[0, 0.04, 0.08, 0.12].map(chance => <Label key={chance} x={px(chance)} y={234} size={13} mono tone={c.muted} anchor={chance === 0 ? 'start' : chance === 0.12 ? 'end' : 'middle'}>{Math.round(chance * 100)}%</Label>)}
    <Label x={200} y={254} size={13} tone={c.muted}>predicted chance of a failure</Label>
    <Label x={200} y={275} size={13} tone={tone.error}>{rows.map(([, , missed, alarms]) => '$' + money(missed * 9600 + alarms * 400)).join(' before, ')} after</Label>
  </>;
}

function SmallStepsOut() {
  return <>{[['shadow', 0], ['1%', 1], ['5%', 5], ['25%', 25], ['100%', 100]].map(([name, share], index) => {
    const x = 10 + index * 78;
    return <g key={name}>
      <Label x={x + 32} y={20} size={13}>{name}</Label>
      <rect x={x} y="32" width="64" height="100" rx="3" fill={tone.data} fillOpacity=".14" stroke={tone.data} />
      {share > 0 && <rect x={x} y={132 - share} width="64" height={share} rx="2" fill={tone.model} fillOpacity=".55" stroke={tone.model} />}
      {index === 0 && <rect x={x + 5} y="37" width="54" height="90" rx="2" fill="none" stroke={tone.model} strokeWidth="1.6" strokeDasharray="4 3" />}
      {index < 4 && <Arrow x1={x + 65} y1={82} x2={x + 77} y2={82} color={c.axis} head={6} />}
    </g>;
  })}
  <Wire d="M354 136V158H42" tone={tone.error} dash="5 4" />{[120, 198, 276].map(x => <Wire key={x} d={`M${x} 136V158`} tone={tone.error} dash="5 4" />)}<Arrow x1={42} y1={158} x2={42} y2={137} color={tone.error} />
  <Label x={200} y={180} size={13} tone={tone.error}>a check fails: everyone goes back to the old model</Label></>;
}

function SmallerEffectMorePeople() {
  return <>
    <Label x={8} y={18} anchor="start" size={13}>people needed in each group</Label>
    {[4, 2, 1].map((lift, index) => { const people = 16 * 0.1 * 0.9 / (lift / 100) ** 2; return <g key={lift}>
      <Label x={112} y={52 + index * 42} anchor="end" size={13}>10% → {10 + lift}%</Label>
      <rect x="122" y={34 + index * 42} width={people / 72} height="28" rx="2" fill={tone.model} fillOpacity=".4" stroke={tone.model} /><Label x={130 + people / 72} y={53 + index * 42} anchor="start" size={13} mono>{money(Math.round(people))}</Label>
    </g>; })}
  </>;
}

function LookingTooOften() {
  const chances = [[1, 5], [2, 8.3], [5, 14.2], [10, 19.3], [20, 24.8]];
  return <>
    <Label x={8} y={18} anchor="start" size={13}>chance of a false alarm, in %</Label><Wire d="M20 150H384" />
    {chances.map(([looks, chance], index) => <g key={looks}><rect x={34 + index * 71} y={150 - chance * 4} width="46" height={chance * 4} rx="2" fill={tone.error} fillOpacity=".38" stroke={tone.error} /><Label x={57 + index * 71} y={143 - chance * 4} size={13} mono>{Math.round(chance)}</Label><Label x={57 + index * 71} y={170} size={13} mono tone={c.muted}>{looks}</Label></g>)}
    <Wire d="M20 130H384" tone={tone.limit} dash="6 4" /><Label x={200} y={192} size={13} tone={c.muted}>number of evenly spaced looks at the result</Label>
  </>;
}

export default {
  'rlprod-ops-deploy': [234, Roofline],
  'waiting-for-data': [146, WaitingForData],
  'snap-to-grid': [174, SnapToGrid],
  'one-large-value': [184, OneLargeValue],
  'soft-targets': [184, SoftTargets],
  'join-any-time': [222, JoinAnyTime],
  'small-pages': [166, SmallPages],
  'where-four-bits-help': [270, WhereFourBitsHelp],
  'rlprod-ops-risk': [246, WhatChanged],
  'count-some-more': [160, CountSomeMore],
  'widest-gap': [204, WidestGap],
  'psi-by-bin': [216, PsiByBin],
  'four-functions': [242, FourFunctions],
  'tiny-shift': [220, TinyShift],
  'run-recipe': [262, RunRecipe],
  'one-change': [188, OneChange],
  'whole-pumps': [168, WholePumps],
  'cost-of-waiting': [282, CostOfWaiting],
  'rlprod-ops-capstone': [190, SmallStepsOut],
  'smaller-effect-more-people': [156, SmallerEffectMorePeople],
  'looking-too-often': [202, LookingTooOften],
};
