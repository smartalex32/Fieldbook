import React from 'react';
import { Arrow, Box, c, Label, Region, Tick } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { axisLine, Cell, Note, Route } from './parts.jsx';

const range = n => Array.from({ length: n }, (_, i) => i);
const Split = ({ height }) => <path d={`M200 8V${height}`} stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />;

function Brighten() {
  const pixels = [42, 90, 130, 61, 200, 75, 18, 154];
  const row = (y, add) => pixels.map((value, i) => <g key={i}><rect x={16 + i * 46} y={y} width="42" height="36" rx="3" fill={c.ink} fillOpacity={0.5 - (value + add) / 256 * 0.48} stroke={tone.value} strokeWidth={add ? 2.2 : 1.2} /><rect x={20 + i * 46} y={y + 9} width="34" height="18" rx="3" fill={c.plot} /><Note x={37 + i * 46} y={y + 23} mono halo="none">{value + add}</Note></g>);
  return <>
    <Note x={16} y={16} anchor="start">eight pixels of a photograph</Note>{row(24, 0)}
    {pixels.map((_, i) => <g key={i}><Arrow x1={37 + i * 46} y1={62} x2={37 + i * 46} y2={104} color={tone.logic} head={7} /><Note x={41 + i * 46} y={86} anchor="start" tone={tone.logic}>+10</Note></g>)}
    {row(106, 10)}<Note x={200} y={164}>no pixel needs to know about another</Note>
  </>;
}

function SharedInstruction() {
  return <>
    <Label x={98} y={16} size={14} weight={700}>One at a time</Label><Label x={302} y={16} size={14} weight={700}>Eight lanes</Label><Split height={210} />
    {range(8).map(i => <g key={i}><Cell x={24} y={26 + i * 20} w={92} h={17} fill={tone.wait} label="fetch, decode" mono={false} size={13} /><Cell x={120} y={26 + i * 20} w={48} h={17} fill={tone.value} label="add" mono={false} size={13} strong /></g>)}
    <Cell x={256} y={30} w={92} h={24} fill={tone.wait} label="fetch, decode" mono={false} size={13} />
    <path d="M302 55V70M224 70H380" stroke={tone.wait} strokeWidth="2" />
    {range(8).map(i => <g key={i}><Arrow x1={224 + i * 22.3} y1={70} x2={224 + i * 22.3} y2={90} color={tone.wait} width={1.7} head={5} /><Cell x={214.5 + i * 22.3} y={92} w={19} h={54} fill={tone.value} strong label="+" /></g>)}
    <Note x={98} y={206} tone={tone.wait}>8 fetches, 8 additions</Note><Note x={302} y={206} tone={tone.good}>1 fetch, 8 additions</Note>
  </>;
}

function WorkThatFits() {
  const row = (y, title, note, fits, body) => <g><Note x={8} y={y + 14} anchor="start">{title}</Note><Note x={8} y={y + 31} anchor="start" tone={fits ? tone.good : tone.bad}>{note}</Note>{body}</g>;
  const cells = (y, pick) => range(12).map(i => <Cell key={i} x={148 + i * 20.3} y={y} w={18} h={30} fill={pick.includes(i) ? tone.value : tone.idle} strong={pick.includes(i)} />);
  return <>
    {row(14, 'Side by side', 'fits well', true, cells(14, [0, 1, 2, 3, 4, 5, 6, 7]))}
    {row(70, 'Scattered', 'slow to collect', false, cells(70, [0, 3, 5, 8, 11]))}
    {row(126, 'One needs another', 'has to wait', false, range(5).map(i => <g key={i}><Cell x={148 + i * 50} y={126} w={30} h={30} fill={tone.value} strong />{i < 4 && <Arrow x1={180 + i * 50} y1={141} x2={196 + i * 50} y2={141} color={tone.wait} head={7} />}</g>))}
    {row(182, 'Different steps', 'some lanes idle', false, range(8).map(i => <Cell key={i} x={148 + i * 30.5} y={182} w={28} h={30} label={'ABAABABB'[i]} fill={'ABAABABB'[i] === 'A' ? tone.value : tone.logic} strong />))}
  </>;
}

function FourLanes() {
  const a = [1, 2, 3, 4]; const b = [10, 20, 30, 40];
  const x = i => 92 + i * 76;
  return <>
    {[['v1', a, 26, tone.store], ['v2', b, 64, tone.store], ['v3', a.map((v, i) => v + b[i]), 168, tone.value]].map(([name, values, y, fill]) => <g key={name}><Note x={16} y={y + 21} anchor="start" mono>{name}</Note>{values.map((value, i) => <Cell key={i} x={x(i)} y={y} w={74} h={32} label={String(value)} fill={fill} strong={fill === tone.value} size={15} />)}</g>)}
    {a.map((_, i) => <g key={i}><Note x={x(i) + 37} y={16} tone={c.muted}>{`lane ${i}`}</Note><Arrow x1={x(i) + 37} y1={98} x2={x(i) + 37} y2={112} color={tone.store} head={6} /><circle cx={x(i) + 37} cy="127" r="14" fill={tone.logic} fillOpacity=".18" stroke={tone.logic} strokeWidth="2" /><Label x={x(i) + 37} y={133} size={18} halo="none">+</Label><Arrow x1={x(i) + 37} y1={142} x2={x(i) + 37} y2={165} color={tone.value} head={7} /></g>)}
    <Note x={16} y={132} anchor="start" tone={tone.logic}>one add</Note><Note x={244} y={222} tone={c.muted}>4 lanes × 32 bits = one 128-bit register</Note>
  </>;
}

function PeakFactors() {
  return <>
    {range(4).map(core => <g key={core}><Region x={10 + core * 97} y={16} w={90} h={98} label={`core ${core}`} tone={tone.logic} dash={null} />
      {range(8).map(i => <g key={i}><Cell x={17 + core * 97 + (i % 4) * 19.5} y={32 + Math.floor(i / 4) * 38} w={17.5} h={16} fill={tone.value} label="×" size={13} strong /><Cell x={17 + core * 97 + (i % 4) * 19.5} y={49 + Math.floor(i / 4) * 38} w={17.5} h={16} fill={tone.value} label="+" size={13} strong /></g>)}</g>)}
    <Note x={200} y={138}>4 cores × 8 lanes × 2 operations = 64 per cycle</Note>
    <Note x={200} y={160}>3 billion cycles per second: 192 GFLOP/s</Note>
  </>;
}

function TailAndMask() {
  const group = (y, count, name) => <g><Note x={8} y={y + 20} anchor="start">{name}</Note>{range(8).map(i => <Cell key={i} x={122 + i * 33} y={y} w={30} h={30} label={i < count ? '+' : 'off'} mono={false} fill={i < count ? tone.value : tone.idle} strong={i < count} empty={i >= count} />)}</g>;
  return <>
    {group(12, 8, 'vector add 1')}{group(48, 8, 'vector add 2')}<Note x={252} y={98} mono tone={c.muted}>⋮</Note>{group(110, 8, 'vector add 125')}{group(156, 3, 'the last 3')}
    <Note x={252} y={208}>125 × 8 + 3 = 1003 elements</Note><Note x={8} y={193} anchor="start" tone={c.muted}>with a mask</Note>
  </>;
}

function GatherScatter() {
  const strip = (y, picks, title, fill, note) => <g>
    <Note x={8} y={y - 8} anchor="start">{title}</Note>
    {range(16).map(i => <Cell key={i} x={8 + i * 24} y={y} w={22} h={24} fill={picks.includes(i) ? tone.value : tone.store} strong={picks.includes(i)} />)}
    {picks.map((i, lane) => <Arrow key={i} x1={19 + i * 24} y1={y + 27} x2={138 + lane * 42} y2={y + 60} color={tone.value} width={1.9} head={7} />)}
    {picks.map((_, lane) => <Cell key={lane} x={119 + lane * 42} y={y + 62} w={38} h={26} fill={tone.value} strong />)}<Note x={296} y={y + 80} anchor="start" tone={fill}>{note}</Note>
  </g>;
  return <>{strip(26, [4, 5, 6, 7], 'Neighbours: one block to read', tone.good, 'one trip')}{strip(148, [1, 6, 10, 15], 'A gather: each value from its own address', tone.wait, 'many trips')}</>;
}

function LengthAgnostic() {
  const trips = (x, lanes, counts, title) => <g>
    <Label x={x + 90} y={16} size={14} weight={700}>{title}</Label>
    {counts.map((count, trip) => <g key={trip}>{range(lanes).map(i => <Cell key={i} x={x + 42 + i * 17} y={28 + trip * 38} w={15} h={28} fill={i < count ? tone.value : tone.idle} strong={i < count} empty={i >= count} />)}<Note x={x + 34} y={47 + trip * 38} anchor="end" mono tone={tone.logic}>{count}</Note></g>)}
  </g>;
  return <>
    {trips(8, 4, [4, 4, 2], '4-lane chip')}{trips(208, 8, [8, 2], '8-lane chip')}<Split height={150} />
    <Note x={98} y={162}>3 trips for 10 elements</Note><Note x={302} y={162}>2 trips, same program</Note>
    <Note x={200} y={186} tone={tone.logic}>blue: how many the chip offers on this trip</Note>
  </>;
}

function OneWarp() {
  return <>
    <Box x={120} y={12} w={160} h={32} lines={['one instruction: add']} tone={tone.logic} size={13} />
    <path d="M200 45V58M20 58H380" stroke={tone.logic} strokeWidth="2.2" fill="none" />
    {range(32).map(i => <g key={i}><path d={`M${19.8 + i * 11.6} 58V68`} stroke={tone.logic} strokeWidth="1.4" /><rect x={15.2 + i * 11.6} y="70" width="9.4" height="42" rx="2" fill={tone.value} fillOpacity=".3" stroke={tone.value} strokeWidth="1.2" /></g>)}
    <Note x={200} y={132} tone={tone.value}>32 threads, each with its own numbers: one warp</Note>
    {range(6).map(i => <g key={i}><rect x={16 + i * 63} y="150" width="54" height="26" rx="4" fill={i === 0 ? tone.value : tone.store} fillOpacity={i === 0 ? 0.3 : 0.12} stroke={i === 0 ? tone.value : tone.store} strokeWidth="1.6" /><Note x={43 + i * 63} y={168} halo="none">{`warp ${i}`}</Note></g>)}
    <Note x={200} y={196} tone={tone.store}>the core keeps many warps ready</Note>
  </>;
}

function Divergence() {
  const x = i => 92 + i * 9.2;
  return <>
    <Note x={x(16)} y={16} tone={c.muted}>32 lanes</Note>
    {range(20).map(step => range(32).map(i => { const odd = i % 2 === 1; const pathA = step < 12; const active = odd === pathA; return <rect key={`${step}-${i}`} x={x(i)} y={24 + step * 9} width="7.6" height="7.4" fill={active ? (pathA ? tone.value : tone.logic) : tone.idle} fillOpacity={active ? 0.75 : 0.12} />; }))}
    <Note x={8} y={74} anchor="start" tone={tone.value}>path A</Note><Note x={8} y={91} anchor="start">12 steps</Note><Note x={8} y={164} anchor="start" tone={tone.logic}>path B</Note><Note x={8} y={181} anchor="start">8 steps</Note>
    <Note x={x(16)} y={224}>20 steps, half of the lanes idle in each</Note>
  </>;
}

function LatencyHiding() {
  const x = t => 62 + t * 0.76;
  return <>
    {range(6).map(w => { const start = w * 20; const y = 14 + w * 26; return <g key={w}>
      <Note x={6} y={y + 15} anchor="start">{`warp ${w}`}</Note>
      <rect x={x(start)} y={y} width={20 * 0.76} height="20" fill={tone.value} fillOpacity=".7" stroke={tone.value} />
      <rect x={x(start + 20)} y={y} width={Math.min(400, 420 - start) * 0.76 - 1} height="20" fill={tone.wait} fillOpacity=".12" stroke={tone.wait} strokeWidth="1.2" strokeDasharray="4 3" />
      {w === 0 && <rect x={x(420)} y={y} width={15.2} height="20" fill={tone.value} fillOpacity=".7" stroke={tone.value} />}
    </g>; })}
    <Note x={x(230)} y={28} halo="none" tone={tone.wait}>waits 400 cycles for memory</Note>
    <Note x={6} y={191} anchor="start">core</Note>
    {range(6).map(w => <rect key={w} x={x(w * 20)} y="178" width={15.2} height="20" fill={tone.value} fillOpacity=".7" stroke={tone.value} />)}
    <rect x={x(120)} y="178" width={300 * 0.76 - 1} height="20" fill={tone.idle} fillOpacity=".1" stroke={tone.idle} strokeDasharray="4 3" /><Note x={x(270)} y={193} halo="none">nothing left to run</Note>
    {axisLine({ x, y: 206, from: 0, to: 440, ticks: [0, 100, 200, 300, 400], unit: 'cycles' })}
  </>;
}

function ChipAreas() {
  const block = (x, y, w, h, lines, fill, strong) => <Box x={x} y={y} w={w} h={h} lines={lines} tone={fill} strong={strong} size={13} />;
  return <>
    <Label x={98} y={16} size={14} weight={700}>General core</Label><Label x={302} y={16} size={14} weight={700}>Matrix accelerator</Label>
    <rect x="14" y="26" width="170" height="160" rx="6" fill="none" stroke={c.axis} strokeWidth="2" /><rect x="216" y="26" width="170" height="160" rx="6" fill="none" stroke={c.axis} strokeWidth="2" />
    {block(20, 32, 158, 50, ['caches'], tone.store)}{block(20, 86, 158, 58, ['fetch, predict,', 'rename, reorder'], tone.logic)}{block(20, 148, 158, 32, ['arithmetic'], tone.value, true)}
    {block(222, 32, 40, 148, [], tone.store)}<g transform="rotate(-90 242 106)"><Note x={242} y={110} halo="none">local memory</Note></g>
    {range(72).map(i => <rect key={i} x={267 + (i % 8) * 14.2} y={33 + Math.floor(i / 8) * 13.4} width="12" height="11" rx="1.5" fill={tone.value} fillOpacity=".3" stroke={tone.value} />)}{block(266, 156, 114, 24, ['control'], tone.logic)}
    <Note x={302} y={206} tone={tone.value}>most of it does sums</Note><Note x={98} y={206} tone={tone.logic}>most of it finds work</Note>
  </>;
}

function OffloadRoute() {
  return <>
    <Note x={64} y={16}>host</Note><Note x={318} y={16}>accelerator</Note>
    <Box x={8} y={26} w={112} h={38} lines={['host memory']} tone={tone.store} size={13} /><Box x={248} y={26} w={144} h={38} lines={['device memory']} tone={tone.store} size={13} />
    <Arrow x1={122} y1={45} x2={246} y2={45} color={tone.wait} width={4} head={12} /><Note x={184} y={32} tone={tone.wait}>16 GB/s</Note><Note x={184} y={66}>2 GB copy</Note>
    <Arrow x1={320} y1={66} x2={320} y2={96} color={tone.good} width={7} head={14} /><Note x={334} y={86} anchor="start">500 GB/s</Note><Box x={248} y={98} w={144} h={34} lines={['compute units']} tone={tone.value} size={13} />
    <Cell x={12} y={154} w={355} h={28} fill={tone.wait} label="copy 125 ms" mono={false} strong /><Cell x={368} y={154} w={11.4} h={28} fill={tone.good} strong /><Note x={390} y={200} anchor="end" tone={tone.good}>work 4 ms</Note>
    <Cell x={12} y={206} w={227} h={28} fill={tone.logic} label="host alone: 80 ms" mono={false} />
  </>;
}

function PoolChoices() {
  const chip = (x, y, w, name, fill) => <Box x={x} y={y} w={w} h={34} lines={[name]} tone={fill} size={13} />;
  return <>
    <Label x={98} y={16} size={14} weight={700}>Separate memories</Label><Label x={302} y={16} size={14} weight={700}>One shared memory</Label><Split height={190} />
    {chip(10, 30, 82, 'CPU', tone.logic)}{chip(106, 30, 82, 'GPU', tone.logic)}{chip(10, 112, 82, 'data', tone.store)}{chip(106, 112, 82, 'copy', tone.value)}
    <Arrow x1={51} y1={66} x2={51} y2={110} color={tone.store} width={2.4} doubleEnded /><Arrow x1={147} y1={66} x2={147} y2={110} color={tone.store} width={5} head={11} doubleEnded /><Route points={[[51, 148], [51, 168], [147, 168], [147, 150]]} color={tone.wait} width={2.8} />
    <Note x={98} y={188} tone={tone.wait}>the copy takes time</Note>
    {chip(212, 30, 82, 'CPU', tone.logic)}{chip(308, 30, 82, 'GPU', tone.logic)}{chip(212, 126, 178, 'data, in one place', tone.store)}
    <path d="M253 65V88H349V65" fill="none" stroke={tone.store} strokeWidth="2.6" /><Arrow x1={301} y1={88} x2={301} y2={124} color={tone.store} width={4} head={11} /><Note x={314} y={110} anchor="start" tone={tone.wait}>shared</Note>
    <Tick x={228} y={182} size={5} /><Note x={240} y={188} anchor="start" tone={tone.good}>no copy to make</Note>
  </>;
}

export default {
  'one-operation-many-values': [174, Brighten],
  'shared-instruction': [214, SharedInstruction],
  'work-that-fits': [220, WorkThatFits],
  'simd-and-vectors': [230, FourLanes],
  'peak-factors': [170, PeakFactors],
  'tail-and-mask': [216, TailAndMask],
  'gather-scatter': [244, GatherScatter],
  'length-agnostic': [194, LengthAgnostic],
  'gpu-execution': [204, OneWarp],
  divergence: [232, Divergence],
  'latency-hiding': [248, LatencyHiding],
  'chip-areas': [214, ChipAreas],
  'offload-route': [242, OffloadRoute],
  'accelerators-and-unified-memory': [198, PoolChoices],
};
