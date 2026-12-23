import React from 'react';
import { Arrow, Box, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { operatingPoints, taskEnergy } from '../labs/performance.js';
import { tone } from '../tones.js';
import { axisLine, Cell, Gate, Note } from './parts.jsx';
import { Kernel, Roof, RoofAxes } from './Roofline.jsx';

const range = n => Array.from({ length: n }, (_, i) => i);

const clocks = [[1978, 5], [1985, 16], [1993, 60], [2000, 1500], [2004, 3800], [2011, 3400], [2018, 3600]];

function ClockPlateau() {
  const x = year => 64 + (year - 1976) * 7.2;
  const y = mhz => 186 - Math.log10(mhz) * 40;
  return <>
    <Note x={8} y={14} anchor="start">clock rate, base</Note>
    {[[1, '1 MHz'], [10, '10 MHz'], [100, '100 MHz'], [1000, '1 GHz'], [10000, '10 GHz']].map(([mhz, label]) => <g key={mhz}><line x1={x(1976)} x2={x(2021)} y1={y(mhz)} y2={y(mhz)} stroke={c.grid} /><Note x={x(1976) - 5} y={y(mhz) + 4} anchor="end" mono size={13} tone={c.muted}>{label}</Note></g>)}
    <polyline points={clocks.slice(0, 5).map(([year, mhz]) => `${x(year)},${y(mhz)}`).join(' ')} fill="none" stroke={tone.logic} strokeWidth="2.6" /><polyline points={clocks.slice(4).map(([year, mhz]) => `${x(year)},${y(mhz)}`).join(' ')} fill="none" stroke={tone.wait} strokeWidth="2.6" />
    {clocks.map(([year, mhz], i) => <circle key={year} cx={x(year)} cy={y(mhz)} r="5" fill={i < 5 ? tone.logic : tone.wait} />)}
    {[1980, 1990, 2000, 2010, 2020].map(year => <Note key={year} x={x(year)} y={206} mono tone={c.muted}>{year}</Note>)}
    <Note x={x(1990)} y={y(500)} anchor="middle" tone={tone.logic}>rising fast</Note><Note x={x(2012)} y={y(700)} tone={tone.wait}>hardly moving</Note>
  </>;
}

function Shrinking() {
  const chip = (x, n, heat, title, volts, note, fill) => <g>
    <Label x={x + 54} y={16} size={14} weight={700}>{title}</Label>
    {range(n * n).map(i => <rect key={i} x={x + (i % n) * (108 / n)} y={52 + Math.floor(i / n) * (108 / n)} width={108 / n - 2} height={108 / n - 2} rx="1.5" fill={fill} fillOpacity={heat} stroke={fill} />)}
    <Note x={x + 54} y={34} tone={c.muted}>{volts}</Note><Note x={x + 54} y={182} tone={fill}>{note}</Note>
  </g>;
  return <>
    {chip(12, 4, 0.22, 'Before', 'full voltage', 'warm', tone.logic)}{chip(146, 6, 0.22, 'Smaller, until 2005', 'lower voltage', 'just as warm', tone.good)}{chip(280, 6, 0.75, 'Smaller, today', 'same voltage', 'too hot', tone.bad)}
  </>;
}

function SpendingTransistors() {
  const design = (x, title, watts, work, label, fill, cores) => <g>
    <Label x={x + 84} y={16} size={14} weight={700}>{title}</Label>{cores}
    <Note x={x} y={122} anchor="start">Power</Note><rect x={x} y="128" width={watts * 10.4} height="26" rx="3" fill={tone.wait} fillOpacity=".28" stroke={tone.wait} strokeWidth="1.8" /><Note x={x + 8} y={146} anchor="start" halo="none">{`${watts} W`}</Note>
    <Note x={x} y={178} anchor="start">Work in the same time</Note><rect x={x} y="184" width={work * 84} height="26" rx="3" fill={fill} fillOpacity=".28" stroke={fill} strokeWidth="1.8" /><Note x={x + 8} y={202} anchor="start" halo="none">{label}</Note>
  </g>;
  return <>
    {design(12, 'One core at 4 GHz', 16.2, 1, '1×', tone.logic, <Box x={60} y={28} w={72} h={72} lines={['core']} tone={tone.wait} size={13} strong />)}
    <path d="M200 8V212" stroke={c.line} strokeWidth="1.6" />
    {design(220, 'Four cores at 2 GHz', 13.9, 2, 'up to 2×', tone.good, range(4).map(i => <Box key={i} x={226 + i * 40} y={46} w={36} h={36} lines={['core']} tone={tone.logic} size={13} />))}
  </>;
}

function SwitchingCharge() {
  return <>
    <Note x={92} y={16} tone={tone.value}>switching fills a capacitor</Note><Note x={306} y={16} tone={tone.wait}>leakage never stops</Note><path d="M200 8V166" stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />
    <Gate kind="not" x={42} y={48} w={44} h={40} /><path d="M18 68H42M94 68H140V96" fill="none" stroke={tone.value} strokeWidth="2.6" /><path d="M122 98H158M122 108H158M140 108V134M128 134H152" fill="none" stroke={tone.value} strokeWidth="3" /><path d="M112 58h16l-5 -5m5 5l-5 5" fill="none" stroke={tone.value} strokeWidth="2.2" />
    <Note x={24} y={56} mono>0→1</Note><Note x={64} y={112} tone={tone.logic}>a gate</Note><Note x={92} y={158}>charge moves on each switch</Note>
    <Gate kind="not" x={256} y={48} w={44} h={40} fill={tone.idle} /><path d="M232 68H256M308 68H344" fill="none" stroke={tone.idle} strokeWidth="2.6" /><path d="M278 40V26M278 96V120M266 120H290" stroke={tone.idle} strokeWidth="2.6" fill="none" />
    {range(3).map(i => <circle key={i} cx={278} cy={100 + i * 7} r="2.6" fill={tone.wait} />)}<Note x={306} y={110} anchor="start" tone={tone.wait}>a trickle</Note><Note x={306} y={158}>even when nothing changes</Note>
  </>;
}

function VoltageSquares() {
  const x = ghz => 34 + (ghz - 1) * 92;
  return <>
    <Note x={8} y={14} anchor="start">Dynamic power, drawn as area</Note>
    {operatingPoints.map(({ ghz, volts }) => { const h = volts * volts * 82; const { dynamic } = taskEnergy(4e9, { ghz, volts }); return <g key={ghz}>
      {range(ghz).map(i => <rect key={i} x={x(ghz) + i * 18} y={174 - h} width="17" height={h} fill={tone.value} fillOpacity=".25" stroke={tone.value} strokeWidth="1.3" />)}
      <Label x={x(ghz) + ghz * 9} y={174 - h - 8} size={13} mono>{`${dynamic.toFixed(1)} W`}</Label><Note x={x(ghz) + ghz * 9} y={192}>{`${ghz} GHz`}</Note><Note x={x(ghz) + ghz * 9} y={209} tone={tone.wait}>{`${volts.toFixed(2)} V`}</Note>
    </g>; })}
    <line x1="24" x2="392" y1="174" y2="174" stroke={c.axis} strokeWidth="1.6" /><Note x={8} y={42} anchor="start" tone={c.muted}>height: voltage squared</Note><Note x={8} y={60} anchor="start" tone={c.muted}>width: frequency</Note>
  </>;
}

function RaceToIdle() {
  const x = s => 52 + s * 78;
  const panel = (y, ghz, volts, name) => { const { seconds, dynamic, power, energy } = taskEnergy(4e9, { ghz, volts }); const h = w => w * 4.4; return <g>
    <rect x={x(0)} y={y - h(2)} width={x(seconds) - x(0)} height={h(2)} fill={tone.wait} fillOpacity=".35" stroke={tone.wait} /><rect x={x(0)} y={y - h(power)} width={x(seconds) - x(0)} height={h(dynamic)} fill={tone.value} fillOpacity=".25" stroke={tone.value} />
    <line x1={x(0)} x2={x(4.2)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.6" />
    <Note x={44} y={y - 4} anchor="end">{name}</Note><Label x={ghz === 4 ? x(1) + 10 : x(2)} y={ghz === 4 ? y - 40 : y - h(power) - 8} anchor={ghz === 4 ? 'start' : 'middle'} size={14}>{`${energy.toFixed(1)} J`}</Label>
    {ghz === 4 && <Note x={x(2.6)} y={y - 8} tone={tone.good}>switched off</Note>}
  </g>; };
  return <>{panel(96, 4, 1.3, '4 GHz')}{panel(148, 1, 0.7, '1 GHz')}{axisLine({ x, y: 156, from: 0, to: 4, ticks: [0, 1, 2, 3, 4], unit: 'seconds' })}<Note x={390} y={20} anchor="end" tone={tone.value}>switching power</Note><Note x={390} y={38} anchor="end" tone={tone.wait}>static power, 2 W</Note></>;
}

function HeatPath() {
  const y = t => 176 - (t - 20) * 1.55;
  return <>
    <path d={`M52 ${y(85)}H388`} stroke={tone.bad} strokeWidth="2" strokeDasharray="6 4" /><Note x={388} y={y(85) - 8} anchor="end" tone={tone.bad}>limit 85 °C</Note>
    {[25, 50, 75].map(t => <g key={t}><Note x={44} y={y(t) + 4} anchor="end" mono tone={c.muted}>{t}</Note><line x1="52" x2="388" y1={y(t)} y2={y(t)} stroke={c.grid} /></g>)}
    <path d={`M70 ${y(74.7)}H150L290 ${y(25)}H380`} fill="none" stroke={tone.wait} strokeWidth="3.4" strokeLinejoin="round" />
    <Note x={84} y={y(74.7) + 20} anchor="start" tone={tone.wait}>74.7 °C</Note><Note x={212} y={y(38)} anchor="end">+ 9.94 W × 5 K/W</Note><Note x={336} y={y(25) - 9} tone={tone.wait}>25 °C</Note>
    <Box x={62} y={190} w={86} h={34} lines={['transistors']} tone={tone.bad} size={13} /><Box x={170} y={190} w={100} h={34} lines={['heat sink']} tone={tone.logic} size={13} /><Box x={292} y={190} w={86} h={34} lines={['air']} tone={tone.good} size={13} /><Arrow x1={150} y1={207} x2={168} y2={207} color={tone.wait} /><Arrow x1={272} y1={207} x2={290} y2={207} color={tone.wait} /><Note x={8} y={14} anchor="start">°C</Note>
  </>;
}

function BoostThrottle() {
  return <>
    <Note x={8} y={16} anchor="start">clock rate</Note><path d="M58 30H176V62H388" fill="none" stroke={tone.logic} strokeWidth="3" /><path d="M58 78H388" stroke={c.axis} /><Note x={116} y={50} tone={tone.logic}>boost</Note><Note x={284} y={52} tone={tone.logic}>what the cooling can hold</Note>
    <Note x={8} y={104} anchor="start">temperature</Note><path d="M58 116H388" stroke={tone.bad} strokeWidth="2" strokeDasharray="6 4" /><Note x={388} y={108} anchor="end" tone={tone.bad}>limit</Note><path d="M58 172C90 140 130 124 176 118C230 120 300 120 388 120" fill="none" stroke={tone.wait} strokeWidth="3" /><path d="M58 184H388" stroke={c.axis} />
    <path d="M176 24V184" stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.5" /><Note x={182} y={160} anchor="start">firmware slows the chip here</Note><Note x={222} y={204} tone={c.muted}>time under load</Note>
  </>;
}

function BigAndLittle() {
  return <>
    <Note x={104} y={16}>big cores</Note><Note x={304} y={16}>little cores</Note>
    {range(2).map(i => <Box key={i} x={14 + i * 92} y={26} w={86} h={86} lines={['wide, out', 'of order']} tone={tone.value} size={13} strong />)}
    {range(4).map(i => <Box key={i} x={222 + (i % 2) * 84} y={26 + Math.floor(i / 2) * 45} w={78} h={41} lines={['simple']} tone={tone.good} size={13} />)}
    <Arrow x1={104} y1={146} x2={104} y2={116} color={tone.value} /><Arrow x1={304} y1={146} x2={304} y2={116} color={tone.good} /><Note x={104} y={162}>a page being opened</Note><Note x={304} y={162}>mail in the background</Note><Note x={200} y={188} tone={c.muted}>both kinds run the same instructions</Note>
  </>;
}

function DarkSilicon() {
  const block = (x, y, w, h, label, lit) => <g key={label}><rect x={x} y={y} width={w} height={h} rx="4" fill={lit ? tone.value : c.ink} fillOpacity={lit ? 0.3 : 0.1} stroke={lit ? tone.value : tone.idle} strokeWidth={lit ? 2.2 : 1.4} strokeDasharray={lit ? undefined : '4 3'} /><Note x={x + w / 2} y={y + h / 2 + 5} halo="none">{label}</Note></g>;
  const plan = (x, lit) => <g><rect x={x} y="26" width="174" height="126" rx="6" fill="none" stroke={c.axis} strokeWidth="2" />{[[6, 32, 78, 54, 'big'], [90, 32, 78, 54, 'GPU'], [6, 92, 50, 54, 'video'], [62, 92, 50, 54, 'AI'], [118, 92, 50, 54, 'little']].map(([dx, y, w, h, label]) => block(x + dx, y, w, h, label, lit.includes(label)))}</g>;
  return <>
    <Label x={99} y={16} size={14} weight={700}>Playing a film</Label><Label x={301} y={16} size={14} weight={700}>Playing a game</Label>{plan(12, ['video', 'little'])}{plan(214, ['big', 'GPU'])}
    <Note x={200} y={174}>lit blocks fit the power budget, all five would not</Note>
  </>;
}

function AmdahlBars() {
  const bar = (y, name, part, speed) => <g><Note x={8} y={y + 20} anchor="start">{name}</Note><Cell x={86} y={y} w={part * 2.6 || 2} h={30} fill={part ? tone.good : tone.good} label={part >= 20 ? String(part) : undefined} strong /><Cell x={86 + part * 2.6} y={y} w={26} h={30} fill={tone.wait} label="10" /><Note x={86 + part * 2.6 + 36} y={y + 20} anchor="start">{speed}</Note></g>;
  return <>
    <Note x={86} y={14} anchor="start" tone={tone.good}>the part that can be sped up</Note><Note x={390} y={14} anchor="end" tone={tone.wait}>the rest</Note>
    {bar(24, 'before', 90, '')}{bar(66, '10 times', 9, '19 left: 5.3 times faster')}{bar(108, '1000 times', 0.09, '10.1 left: 9.9 times faster')}
    <path d="M112 20V146" stroke={tone.wait} strokeWidth="1.8" strokeDasharray="5 4" /><Note x={120} y={160} anchor="start" tone={tone.wait}>it can never get shorter than this 10</Note>
  </>;
}

function TwoWaysUp() {
  const xDomain = [-3, 5];
  return <RoofAxes box={{ left: 44, right: 388, top: 30, bottom: 194 }} xDomain={xDomain} yDomain={[1, 7]} xTicks={[1 / 8, 1 / 2, 2, 8, 32]} yTicks={[4, 16, 64]}>
    {(x, y) => <>
      <Roof {...{ x, y, xDomain }} floor={2} peak={64} bandwidth={32} />
      <Arrow x1={x(0.5)} y1={y(4)} x2={x(0.5)} y2={y(15)} color={tone.good} width={3} /><Arrow x1={x(0.5) + 4} y1={y(4)} x2={x(6)} y2={y(4)} color={tone.logic} width={3} />
      <Kernel x={x(0.5)} y={y(4)} /><Note x={x(0.5) + 10} y={y(9)} anchor="start" tone={tone.good}>use the bandwidth better</Note><Note x={x(1.7)} y={y(4) + 19} tone={tone.logic}>do more work per byte</Note><Note x={x(8)} y={y(64) - 9}>roof</Note>
    </>}
  </RoofAxes>;
}

function GeometricMean() {
  const x = ratio => 200 + Math.log2(ratio) * 120;
  const row = (y, title, ratios, mean, fill) => <g><Note x={8} y={y - 30} anchor="start">{title}</Note><line x1={x(0.4)} x2={x(2.5)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.5" />{ratios.map(([ratio, label], i) => <g key={ratio}><circle cx={x(ratio)} cy={y} r="5.5" fill={fill} /><Note x={x(ratio)} y={y - 10} mono>{label}</Note></g>)}<path d={`M${x(mean)} ${y + 4}l6 11h-12Z`} fill={tone.value} /><Note x={x(mean)} y={y + 30} tone={tone.value} mono>{mean.toFixed(2)}</Note></g>;
  return <>
    <path d="M200 32V196" stroke={tone.idle} strokeDasharray="4 4" strokeWidth="1.6" /><Note x={200} y={216} tone={c.muted}>equal speed</Note>
    {row(56, 'B compared with A', [[1.5, '1.5'], [0.8, '0.8'], [2, '2.0']], 2.4 ** (1 / 3), tone.good)}{row(154, 'A compared with B', [[1 / 1.5, '0.67'], [1.25, '1.25'], [0.5, '0.50']], 2.4 ** (-1 / 3), tone.logic)}
  </>;
}

function WorkloadFrame() {
  return <>
    {[2, 1, 0].map(i => <rect key={i} x={20 + i * 7} y={30 - i * 7 + 7} width="100" height="66" rx="4" fill={c.plot} stroke={tone.value} strokeWidth="1.8" />)}<path d="M26 98L56 66L76 84L92 70L114 98Z" fill={tone.value} fillOpacity=".3" /><circle cx="98" cy="54" r="7" fill={tone.value} fillOpacity=".5" /><Note x={76} y={124}>30 frames per second</Note>
    <Arrow x1={142} y1={52} x2={176} y2={40} color={tone.logic} width={2.4} /><Arrow x1={142} y1={78} x2={176} y2={96} color={tone.store} width={2.4} />
    <Cell x={180} y={20} w={100} h={36} label="3 GFLOP" fill={tone.logic} strong /><Cell x={180} y={80} w={100} h={36} label="0.25 GB" fill={tone.store} strong />
    <Note x={230} y={72} tone={c.muted}>in each frame</Note><Note x={290} y={43} anchor="start">90 GFLOP/s</Note><Note x={290} y={103} anchor="start">7.5 GB/s</Note>
    <Note x={200} y={154}>3 GFLOP ÷ 0.25 GB = 12 operations per byte</Note><Note x={200} y={174} tone={tone.good}>with 1.5 times headroom: 135 GFLOP/s</Note>
  </>;
}

function ScreenPlatforms() {
  const y = value => 172 - value * 0.7;
  const bars = [['A', 300, 120, 'compute'], ['B', 144, 200, 'memory'], ['C', null, 60, 'compute']];
  return <>
    {[0, 50, 100, 150, 200].map(v => <g key={v}><line x1="44" x2="392" y1={y(v)} y2={y(v)} stroke={c.grid} /><Note x={38} y={y(v) + 4} anchor="end" mono tone={c.muted}>{v}</Note></g>)}<Note x={8} y={16} anchor="start">GFLOP/s this kernel could reach</Note>
    {bars.map(([name, memory, compute], i) => { const left = 74 + i * 110; const reach = Math.min(memory ?? Infinity, compute); return <g key={name}>
      <rect x={left} y={y(reach)} width="60" height={y(0) - y(reach)} fill={reach >= 135 ? tone.good : tone.bad} fillOpacity=".28" stroke={reach >= 135 ? tone.good : tone.bad} strokeWidth="2" /><Label x={left + 30} y={y(reach) + 21} size={14} mono halo="none">{reach}</Label><Label x={left + 30} y={194} size={14} weight={700}>{name}</Label><Note x={left + 30} y={212} tone={c.muted}>{bars[i][3]} limit</Note>
      {reach >= 135 ? <Tick x={left + 76} y={y(0) - 14} /> : <Cross x={left + 76} y={y(0) - 14} />}</g>; })}
    <line x1="44" x2="392" y1={y(135)} y2={y(135)} stroke={tone.value} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={392} y={y(135) - 7} anchor="end" tone={tone.value}>needed: 135</Note>
  </>;
}

function DecisionFlip() {
  const x = i => 40 + i * 20.5;
  const y = p => 178 - p * 0.72;
  return <>
    <Note x={8} y={16} anchor="start">GFLOP/s</Note><rect x={x(10)} y={y(200)} width={x(17) - x(10)} height={y(0) - y(200)} fill={tone.value} fillOpacity=".08" /><path d={`M${x(0)} ${y(210)}V${y(0)}H${x(17)}`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    <polyline points={`${x(0)},${y(0)} ${x(4.8)},${y(120)} ${x(17)},${y(120)}`} fill="none" stroke={tone.logic} strokeWidth="3" /><polyline points={`${x(0)},${y(0)} ${x(200 / 12)},${y(200)} ${x(17)},${y(200)}`} fill="none" stroke={tone.value} strokeWidth="3" strokeDasharray="8 4" />
    <Note x={x(6)} y={y(120) - 9} tone={tone.logic}>A is better</Note><Note x={x(12)} y={y(172)} anchor="end" tone={tone.value}>B is better</Note><circle cx={x(10)} cy={y(120)} r="6" fill={c.plot} stroke={c.ink} strokeWidth="2.4" />
    <line x1={x(12)} x2={x(12)} y1={y(144)} y2={y(0)} stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.6" /><Kernel x={x(12)} y={y(144)} /><Note x={x(12) + 8} y={y(60)} anchor="start">today: 12</Note>
    {[4, 10, 12, 16].map(i => <Note key={i} x={x(i)} y={196} mono tone={c.muted}>{i}</Note>)}<Note x={214} y={216}>operations per byte</Note>
  </>;
}

export default {
  'clock-plateau': [212, ClockPlateau],
  'limits-of-faster-chips': [190, Shrinking],
  'spending-transistors': [220, SpendingTransistors],
  'switching-charge': [166, SwitchingCharge],
  'power-and-dvfs': [216, VoltageSquares],
  'race-to-idle': [198, RaceToIdle],
  'thermals-and-heterogeneity': [232, HeatPath],
  'boost-and-throttle': [212, BoostThrottle],
  'big-and-little': [194, BigAndLittle],
  'dark-silicon': [182, DarkSilicon],
  'amdahl-roofline-benchmarks': [168, AmdahlBars],
  'two-ways-up': [236, TwoWaysUp],
  'geometric-mean': [222, GeometricMean],
  'workload-frame': [182, WorkloadFrame],
  'choosing-a-platform': [218, ScreenPlatforms],
  'what-would-change': [222, DecisionFlip],
};
