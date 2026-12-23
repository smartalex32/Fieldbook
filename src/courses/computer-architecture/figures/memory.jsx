import React from 'react';
import { Arrow, Box, c, Cross, Fields, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { axisLine, Cell, Gate, Note, Route } from './parts.jsx';
import { Kernel, Roof, RoofAxes } from './Roofline.jsx';

const range = n => Array.from({ length: n }, (_, i) => i);

function DeskAndLibrary() {
  const books = (x, y, columns, rows, w = 7, h = 24) => range(rows).map(r => <g key={r}>
    {range(columns).map(i => <rect key={i} x={x + i * w} y={y + r * (h + 5)} width={w - 1.5} height={h} fill={tone.store} fillOpacity={0.2 + (i * 7 + r * 3) % 4 * 0.12} stroke={tone.store} strokeWidth=".8" />)}
    <line x1={x - 4} x2={x + columns * w + 3} y1={y + r * (h + 5) + h + 1.5} y2={y + r * (h + 5) + h + 1.5} stroke={c.axis} strokeWidth="2" />
  </g>);
  return <>
    <path d="M14 116H100M22 116V146M92 116V146" fill="none" stroke={c.axis} strokeWidth="3" />
    {[24, 62].map(x => <path key={x} d={`M${x} 112q8 -6 16 0q8 -6 16 0v-12q-8 -6 -16 0q-8 -6 -16 0Z`} fill={x === 24 ? tone.value : tone.store} fillOpacity=".24" stroke={x === 24 ? tone.value : tone.store} strokeWidth="1.6" />)}
    {books(146, 92, 9, 2)}
    <path d="M250 42L320 14L390 42Z" fill={tone.store} fillOpacity=".12" stroke={tone.store} strokeWidth="1.8" />
    <rect x="256" y="42" width="128" height="106" fill="none" stroke={tone.store} strokeWidth="1.8" />
    {books(266, 50, 15, 3)}
    <Note x={57} y={170}>desk</Note><Note x={178} y={170}>shelf</Note><Note x={320} y={170}>library</Note>
    <Note x={57} y={188} tone={tone.wait}>1 second</Note><Note x={178} y={188} tone={tone.wait}>1 minute</Note><Note x={320} y={188} tone={tone.wait}>1 hour</Note>
    <Route points={[[248, 62], [57, 62], [57, 88]]} width={2.2} /><Note x={150} y={52} tone={tone.value}>today’s book stays close</Note>
  </>;
}

const levels = [['Registers', '128 B', 7, 0.3, '0.3 ns'], ['L1 cache', '32 KiB', 15, 1, '1 ns'], ['L2 cache', '512 KiB', 19, 4, '4 ns'], ['L3 cache', '16 MiB', 24, 15, '15 ns'], ['DRAM', '16 GiB', 34, 100, '100 ns'], ['Storage', '1 TiB', 40, 1e5, '100 µs']];

function Levels() {
  const x = ns => 218 + (Math.log10(ns) + 1) * 27;
  return <>
    <Note x={134} y={14} tone={tone.store}>how much fits</Note><Note x={300} y={14} tone={tone.wait}>time to answer</Note>
    {range(7).map(i => <line key={i} x1={x(10 ** (i - 1))} x2={x(10 ** (i - 1))} y1="24" y2="214" stroke={c.grid} />)}
    {levels.map(([name, size, power, ns, time], i) => {
      const y = 28 + i * 31;
      const w = 54 + (power - 7) * 2.4;
      return <g key={name}>
        <Note x={6} y={y + 17} anchor="start">{name}</Note>
        <Cell x={138 - w / 2} y={y} w={w} h={25} label={size} strong={i < 4} />
        <line x1={x(0.1)} x2={x(ns)} y1={y + 12.5} y2={y + 12.5} stroke={tone.wait} strokeWidth="5" strokeOpacity=".45" />
        <circle cx={x(ns)} cy={y + 12.5} r="5" fill={tone.wait} />
        <Note x={x(ns) + (i === 5 ? -10 : 10)} y={y + (i === 5 ? 4 : 17)} anchor={i === 5 ? 'end' : 'start'} mono>{time}</Note>
      </g>;
    })}
    <Note x={299} y={232} tone={c.muted}>each line is 10 times slower</Note>
  </>;
}

function Localities() {
  const names = ['count', 'a[0]', 'a[1]', 'a[2]', 'a[3]', 'a[4]'];
  return <>
    <Note x={36} y={14} tone={tone.store}>memory</Note><Note x={222} y={14} tone={c.muted}>accesses, one after another</Note>
    {names.map((name, i) => <g key={name}>
      <Cell x={6} y={22 + i * 27} w={60} h={24} label={name} />
      <line x1="72" x2="392" y1={34 + i * 27} y2={34 + i * 27} stroke={c.grid} />
    </g>)}
    <path d={`M92 34H${92 + 8 * 30}`} stroke={tone.value} strokeWidth="2" strokeDasharray="3 4" />
    <path d={`M122 61L${122 + 8 * 30} 169`} stroke={tone.logic} strokeWidth="2" strokeDasharray="3 4" />
    {range(5).map(i => <g key={i}><circle cx={92 + i * 60} cy="34" r="6.5" fill={tone.value} /><circle cx={122 + i * 60} cy={61 + i * 27} r="6.5" fill={tone.logic} /></g>)}
    <Note x={390} y={56} anchor="end" tone={tone.value}>same place again</Note>
    <Note x={196} y={150} tone={tone.logic}>next-door place</Note>
  </>;
}

function MemoryCells() {
  return <>
    <Note x={98} y={16} tone={tone.store}>SRAM: a loop that holds itself</Note><Note x={304} y={16} tone={tone.store}>DRAM: a charge that leaks</Note>
    <path d="M200 28V176" stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />
    <Gate kind="not" x={76} y={42} w={36} h={36} fill={tone.store} /><g transform="rotate(180 98 126)"><Gate kind="not" x={76} y={108} w={36} h={36} fill={tone.store} /></g>
    <path d="M120 60H156V126H124M76 126H40V60H76" fill="none" stroke={tone.store} strokeWidth="2.4" />
    <Note x={30} y={98} mono>1</Note><Note x={168} y={98} mono>0</Note>
    <Note x={98} y={168}>each side keeps the other</Note>
    <path d="M226 58H262M294 58H318V84" fill="none" stroke={tone.store} strokeWidth="2.4" /><path d="M262 58L290 44" stroke={tone.logic} strokeWidth="2.8" strokeLinecap="round" /><circle cx="262" cy="58" r="3.5" fill={tone.logic} /><circle cx="294" cy="58" r="3.5" fill={tone.logic} />
    <Note x={262} y={80} tone={tone.logic}>switch</Note>
    <path d="M296 84V134H340V84" fill={c.plot} stroke={tone.store} strokeWidth="2.4" /><rect x="298" y="98" width="40" height="35" fill={tone.value} fillOpacity=".35" /><path d="M298 98H338" stroke={tone.value} strokeWidth="2" strokeDasharray="4 3" />
    <Arrow x1={352} y1={90} x2={352} y2={124} color={tone.wait} width={2} /><path d="M318 138q-4 6 0 8q4 -2 0 -8" fill={tone.value} />
    <Note x={304} y={168}>top it up again and again</Note>
  </>;
}

function RowBuffer() {
  const at = ns => 218 + ns * 3.3;
  return <>
    <Note x={94} y={14} tone={tone.store}>DRAM array</Note>
    {range(5).map(r => <g key={r}><Note x={6} y={38 + r * 23} anchor="start" mono tone={r === 2 ? c.ink : c.muted}>{r}</Note>
      {range(8).map(i => <Cell key={i} x={20 + i * 19} y={23 + r * 23} w={17} h={20} strong={r === 2} label={undefined} />)}</g>)}
    <path d="M18 67H174V91H18Z" fill="none" stroke={tone.value} strokeWidth="2.2" />
    <Route points={[[174, 79], [188, 79], [188, 166], [177, 166]]} />
    {range(8).map(i => <Cell key={i} x={20 + i * 19} y={154} w={17} h={24} strong fill={i === 5 ? tone.value : tone.store} />)}
    <Note x={94} y={196}>row buffer holds row 2</Note>
    <Note x={218} y={38} anchor="start">Row 2 again: row hit</Note><Cell x={at(0)} y={46} w={66} h={26} fill={tone.good} label="read" mono={false} strong />
    <Note x={218} y={102} anchor="start">Row 4 next: row miss</Note>
    <Cell x={at(0)} y={110} w={49} h={26} fill={tone.wait} label="close" mono={false} /><Cell x={at(15)} y={110} w={49} h={26} fill={tone.wait} label="open" mono={false} /><Cell x={at(30)} y={110} w={66} h={26} fill={tone.good} label="read" mono={false} strong />
    {axisLine({ x: at, y: 146, from: 0, to: 50, ticks: [0, 20, 50], unit: 'nanoseconds' })}
  </>;
}

function BytesInFlight() {
  const pipe = (y, filled, title, result, fill) => <g>
    <Note x={8} y={y - 10} anchor="start">{title}</Note>
    <rect x="8" y={y} width="384" height="34" rx="17" fill="none" stroke={c.axis} strokeWidth="2" />
    {range(25).map(i => <Cell key={i} x={14.5 + i * 15} y={y + 7} w={11} h={20} fill={i < filled ? tone.value : tone.idle} strong={i < filled} empty={i >= filled} />)}
    <Note x={392} y={y - 10} anchor="end" tone={fill}>{result}</Note>
  </g>;
  return <>
    {pipe(30, 25, '25 lines on the way', '32 GB/s', tone.good)}
    {pipe(104, 10, '10 lines on the way', '12.8 GB/s', tone.wait)}
    <Arrow x1={12} y1={156} x2={388} y2={156} color={c.axis} width={1.6} doubleEnded /><Note x={200} y={174} tone={c.muted}>50 ns from request to data</Note>
  </>;
}

function VectorAddRoof() {
  const xDomain = [-5, 5];
  return <RoofAxes box={{ left: 44, right: 388, top: 30, bottom: 208 }} xDomain={xDomain} yDomain={[0, 7]} xTicks={[1 / 32, 1 / 8, 1 / 2, 2, 8, 32]} yTicks={[4, 16, 64]}>
    {(x, y) => <>
      <path d={`M${x(1 / 32)} ${y(1)}L${x(2)} ${y(64)}V${y(1)}Z`} fill={tone.store} fillOpacity=".1" />
      <path d={`M${x(2)} ${y(64)}H${x(32)}V${y(1)}H${x(2)}Z`} fill={tone.logic} fillOpacity=".1" />
      <line x1={x(2)} x2={x(2)} y1={y(64)} y2={y(1)} stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" />
      <Roof {...{ x, y, xDomain }} floor={1} peak={64} bandwidth={32} />
      <Note x={x(8)} y={y(64) - 9} tone={tone.logic}>compute limit 64</Note><Note x={x(0.5) - 34} y={y(16) - 14} anchor="end" tone={tone.store}>memory limit</Note>
      <Note x={x(1)} y={y(4)} anchor="end" tone={tone.store}>memory-bound</Note><Note x={x(8)} y={y(4)} tone={tone.logic}>compute-bound</Note>
      <Kernel x={x(1 / 24)} y={y(4 / 3)} /><Note x={x(1 / 24) + 12} y={y(4 / 3) + 2} anchor="start" tone={tone.value}>vector add: 1.33</Note>
    </>}
  </RoofAxes>;
}

function WholeBlock() {
  return <>
    <Note x={200} y={14} tone={tone.store}>one block: 64 bytes, addresses 64 to 127</Note>
    <rect x="13" y="22" width="374" height="38" rx="5" fill="none" stroke={tone.store} strokeWidth="2.2" />
    {range(16).map(i => <Cell key={i} x={16 + i * 23} y={27} w={22} h={28} strong={i === 9} fill={i === 9 ? tone.value : tone.store} label={i === 9 ? '42' : undefined} />)}
    {[0, 9, 15].map(i => <Note key={i} x={27 + i * 23} y={78} mono tone={i === 9 ? tone.value : c.muted}>{64 + i * 4}</Note>)}
    <Arrow x1={234} y1={104} x2={234} y2={86} color={tone.bad} />
    <Note x={8} y={126} anchor="start">then the program reads</Note>
    {range(7).map(i => <g key={i}><Cell x={176 + i * 31} y={110} w={29} h={24} label={String(100 + i * 4)} fill={i ? tone.good : tone.bad} strong={i === 0} />{i ? <Tick x={190.5 + i * 31} y={150} size={5} /> : <Cross x={190.5} y={150} size={5} />}</g>)}
    <Note x={190} y={174} tone={tone.bad}>miss</Note><Note x={299} y={174} tone={tone.good}>six hits, already here</Note>
  </>;
}

function TimeOfAccesses() {
  const scale = 372 / 600;
  return <>
    <Note x={14} y={16} anchor="start">100 accesses: 95 hits and 5 misses</Note>
    {range(100).map(i => { const miss = [17, 38, 52, 71, 89].includes(i); return <rect key={i} x={14 + (i % 50) * 7.5} y={26 + Math.floor(i / 50) * 13} width="5.5" height="10" fill={miss ? tone.bad : tone.good} fillOpacity={miss ? 1 : 0.45} />; })}
    <Note x={14} y={82} anchor="start">The time they take, in cycles</Note>
    <Cell x={14} y={92} w={100 * scale} h={36} fill={tone.good} label="100" strong />
    {range(5).map(i => <Cell key={i} x={14 + (100 + i * 100) * scale} y={92} w={100 * scale - 1} h={36} fill={tone.bad} label="100" />)}
    <Note x={45} y={146} tone={tone.good}>all look-ups</Note><Note x={231} y={146} tone={tone.bad}>5 trips to slow memory</Note>
    <Note x={200} y={172}>600 cycles ÷ 100 accesses = 6 cycles on average</Note>
  </>;
}

function BiggerCache() {
  const row = (y, name, hit, miss, total) => <g>
    <Note x={8} y={y + 19} anchor="start">{name}</Note>
    <Cell x={76} y={y} w={hit * 60} h={30} fill={tone.logic} label={`${hit}`} strong /><Cell x={76 + hit * 60} y={y} w={miss * 60} h={30} fill={tone.bad} label={String(miss)} />
    <Label x={76 + total * 60 + 8} y={y + 20} anchor="start" size={14} mono>{total}</Label>
  </g>;
  return <>
    {row(12, 'A, small', 1, 3.2, 4.2)}{row(54, 'B, large', 2, 2.4, 4.4)}
    <line x1={76 + 252} x2={76 + 252} y1="8" y2="96" stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.6" />
    <Note x={76} y={108} anchor="start" tone={tone.logic}>looking it up</Note><Note x={328} y={108} anchor="end" tone={tone.bad}>average share of the misses</Note>
    <Note x={200} y={132} tone={c.muted}>cycles per access</Note>
  </>;
}

function ThreeMisses() {
  const cache = (y, blocks, wanted, name, reason, note) => <g>
    <Label x={8} y={y - 8} anchor="start" size={14} weight={700}>{name}</Label>
    <Cell x={8} y={y} w={34} h={30} label={String(wanted)} fill={tone.value} strong /><Arrow x1={46} y1={y + 15} x2={72} y2={y + 15} color={tone.bad} />
    {blocks.map((block, i) => <Cell key={i} x={78 + i * 32} y={y} w={30} h={30} label={block === null ? '' : String(block)} empty={block === null} fill={block === null ? tone.idle : tone.store} strong={i === 0 && name === 'Conflict'} />)}
    <Note x={216} y={y + 12} anchor="start">{reason}</Note><Note x={216} y={y + 29} anchor="start" tone={c.muted}>{note}</Note>
  </g>;
  return <>
    <Note x={25} y={14} tone={tone.value}>wanted</Note><Note x={142} y={14} tone={tone.store}>a cache with 4 places</Note>
    {cache(48, [null, null, null, null], 0, 'Compulsory', 'never asked for before', 'nothing could have it')}
    {cache(114, [1, 2, 3, 4], 0, 'Capacity', '5 blocks take turns', 'there is room for only 4')}
    {cache(180, [4, null, null, null], 0, 'Conflict', '0 and 4 share one place', 'the free places are no use')}
  </>;
}

function CacheLookup() {
  const row = (y, line, tag, words, chosen) => <g>
    <Note x={28} y={y + 18} anchor="start" mono tone={chosen ? c.ink : c.muted}>{line}</Note>
    <Cell x={52} y={y} w={24} h={27} label="1" strong={chosen} /><Cell x={82} y={y} w={40} h={27} label={tag} strong={chosen} />
    {words.map((word, i) => <Cell key={i} x={132 + i * 32} y={y} w={30} h={27} label={word} fill={chosen && i === 1 ? tone.value : tone.store} strong={chosen && i === 1} />)}
  </g>;
  const others = ['', '', '', '', '', '', '', ''];
  return <>
    <Note x={8} y={16} anchor="start">address 100, in binary</Note>
    <Fields x={8} y={26} w={384} h={32} mono items={[{ size: 170, label: '0000 … 0000', tone: tone.store, note: 'tag: 0' }, { size: 107, label: '0011', tone: tone.logic, strong: true, note: 'line: 3' }, { size: 107, label: '00100', tone: tone.value, strong: true, note: 'byte: 4' }]} />
    <Route points={[[231, 80], [231, 94], [12, 94], [12, 150], [24, 150]]} color={tone.logic} />
    <Route points={[[338, 80], [338, 108], [179, 108], [179, 133]]} />
    <Note x={64} y={128}>valid</Note><Note x={102} y={128}>tag</Note><Note x={298} y={128} tone={tone.store}>32 bytes</Note>
    {row(136, '3', '0', ['', '42', '', '', '', '', '', ''], true)}{row(168, '4', '7', others)}{row(200, '5', '0', others)}
    <Route points={[[102, 164], [102, 246], [122, 246]]} color={tone.store} />
    <Note x={130} y={250} anchor="start">0 = 0, the tag matches: hit, read 42</Note><Tick x={384} y={245} />
  </>;
}

function Placement() {
  const cell = 23;
  const label = (y, name, compare) => <g><Label x={8} y={y} anchor="start" size={14} weight={700}>{name}</Label><Note x={392} y={y} anchor="end" tone={tone.logic}>{compare}</Note></g>;
  return <>
    {label(16, 'Direct-mapped', '1 tag to compare')}
    {range(16).map(i => <Cell key={i} x={16 + i * cell} y={26} w={21} h={28} fill={i === 3 ? tone.bad : tone.idle} strong={i === 3} label={i === 3 ? '?' : undefined} />)}
    <Note x={98} y={72} tone={tone.bad}>blocks 3 and 19 both need line 3</Note><Note x={384} y={72} anchor="end" tone={c.muted}>16 lines</Note>
    {label(104, '2-way', '2 tags to compare')}
    {range(16).map(i => { const set = i % 8; const way = Math.floor(i / 8); return <Cell key={i} x={16 + set * 46} y={114 + way * 27} w={44} h={24} fill={set === 3 ? tone.store : tone.idle} strong={set === 3} label={set === 3 ? ['3', '19'][way] : undefined} />; })}
    <Note x={176} y={184} tone={tone.store}>set 3 has room for both</Note><Note x={384} y={184} anchor="end" tone={c.muted}>8 sets</Note>
    {label(216, 'Fully associative', '16 tags to compare')}
    {range(16).map(i => <Cell key={i} x={16 + i * cell} y={226} w={21} h={28} fill={tone.store} strong={i === 6 || i === 11} label={i === 6 ? '3' : i === 11 ? '19' : undefined} />)}
    <Note x={200} y={274} tone={tone.store}>any line will do</Note>
  </>;
}

function WritePolicies() {
  const panel = (x, title, through) => <g transform={`translate(${x} 0)`}>
    <Label x={92} y={16} size={14} weight={700}>{title}</Label>
    <Note x={8} y={46} anchor="start" tone={tone.store}>one word, stored 3 times</Note>
    {['43', '44', '45'].map((value, i) => <g key={value}><Cell x={20 + i * 52} y={54} w={40} h={30} label={value} fill={tone.value} strong={i === 2} />{i < 2 && <Arrow x1={62 + i * 52} y1={69} x2={71 + i * 52} y2={69} color={c.axis} head={6} />}</g>)}
    {(through ? [0, 1, 2] : [2]).map(i => <Arrow key={i} x1={40 + i * 52} y1={88} x2={40 + i * 52} y2={136} color={tone.value} width={2.6} />)}
    {!through && <Note x={130} y={108} anchor="end" tone={tone.wait}>dirty until it</Note>}{!through && <Note x={130} y={124} anchor="end" tone={tone.wait}>is evicted</Note>}
    <rect x="12" y="140" width="160" height="32" rx="4" fill={tone.store} fillOpacity=".13" stroke={tone.store} strokeWidth="1.5" /><Note x={92} y={160} halo="none">next level</Note>
    <Note x={92} y={194} tone={through ? tone.wait : tone.good}>{through ? '3 writes travel down' : '1 write travels down'}</Note>
  </g>;
  return <>{panel(4, 'Write-through', true)}<path d="M200 10V196" stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />{panel(212, 'Write-back', false)}</>;
}

function LevelsFunnel() {
  const rows = [['L1', 100, 1, 95], ['L2', 5, 12, 4], ['memory', 1, 150, 1]];
  return <>
    <Note x={92} y={14}>who has to go there</Note><Note x={302} y={14} tone={tone.wait}>cycles spent there</Note>
    {rows.map(([name, count, cost, found], i) => {
      const y = 26 + i * 62;
      const w = [150, 74, 62][i];
      const time = count * cost;
      return <g key={name}>
        <Box x={92 - w / 2} y={y} w={w} h={34} lines={[name]} tone={tone.store} strong={i === 0} />
        {i < 2 && <g><Arrow x1={92} y1={y + 36} x2={92} y2={y + 60} color={tone.bad} width={[5, 2.4][i]} head={[13, 9][i]} /><Note x={106} y={y + 53} anchor="start" tone={tone.bad}>{`${count - found} miss${count - found === 1 ? '' : 'es'}`}</Note></g>}
        <Cell x={204} y={y + 3} w={time * 0.9} h={28} fill={tone.wait} strong={i === 2} label={String(time)} /><Note x={204 + time * 0.9 + 6} y={y + 22} anchor="start" mono tone={c.muted}>{`${count}×${cost}`}</Note>
      </g>;
    })}
    <Note x={200} y={210}>310 cycles for 100 accesses = 3.1 on average</Note>
  </>;
}

function OverlappedMisses() {
  const x = t => 20 + t * 1.1;
  const work = [[100, 110, 0, 'work'], [110, 120, 1, 'work'], [120, 130, 2, 'work']];
  const row = (y, name, bars, end) => <g>
    <Note x={20} y={y - 7} anchor="start">{name}</Note>
    {bars.map(([from, to, lane, kind], i) => <rect key={i} x={x(from)} y={y + lane * 13} width={x(to) - x(from) - 1} height="11" rx="2" fill={kind === 'work' ? tone.logic : tone.wait} fillOpacity={kind === 'work' ? 0.7 : 0.25} stroke={kind === 'work' ? tone.logic : tone.wait} strokeWidth="1.4" strokeDasharray={kind === 'early' ? '3 2' : undefined} />)}
    <line x1={x(end)} x2={x(end)} y1={y - 4} y2={y + 40} stroke={tone.good} strokeWidth="2.4" /><Note x={x(end) + (end > 300 ? -6 : 6)} y={y + 34} anchor={end > 300 ? 'end' : 'start'} tone={tone.good} mono>{end}</Note>
  </g>;
  return <>
    {row(26, 'One miss at a time', [[0, 100, 0], [100, 110, 0, 'work'], [110, 210, 0], [210, 220, 0, 'work'], [220, 320, 0], [320, 330, 0, 'work']], 330)}
    {row(94, 'The program sends three loads together', [[0, 100, 0], [2, 102, 1], [4, 104, 2], ...work], 130)}
    {row(162, 'It sends one, a prefetcher guesses two', [[0, 100, 0], [4, 104, 1, 'early'], [8, 108, 2, 'early'], ...work], 130)}
    {axisLine({ x, y: 216, from: 0, to: 330, ticks: [0, 100, 200, 300], unit: 'cycles' })}
  </>;
}

function LoopOrder() {
  const grid = (left, order) => <g>
    <Label x={left + 84} y={16} size={14} weight={700}>{order === 'row' ? 'Along the rows' : 'Down the columns'}</Label>
    {range(64).map(i => { const r = Math.floor(i / 8); const k = i % 8; const miss = order === 'column' || k === 0;
      return <rect key={i} x={left + k * 21} y={28 + r * 21} width="19" height="19" rx="2" fill={miss ? tone.bad : tone.good} fillOpacity={miss ? 0.32 : 0.2} stroke={miss ? tone.bad : tone.good} strokeWidth="1.2" />; })}
    {range(3).map(i => order === 'row' ? <Arrow key={i} x1={left + 8} y1={37.5 + i * 21} x2={left + 160} y2={37.5 + i * 21} color={c.ink} width={1.8} /> : <Arrow key={i} x1={left + 9.5 + i * 21} y1={36} x2={left + 9.5 + i * 21} y2={188} color={c.ink} width={1.8} />)}
    <Note x={left + 84} y={214} tone={order === 'row' ? tone.good : tone.bad}>{order === 'row' ? '8 misses, 56 hits' : '64 misses, 0 hits'}</Note>
  </g>;
  return <>{grid(16, 'row')}{grid(216, 'column')}<Note x={200} y={238} tone={c.muted}>every row here is one 32-byte block</Note></>;
}

function LoopTiling() {
  return <>
    {range(64).map(i => { const r = Math.floor(i / 8); const k = i % 8; const first = r < 4 && k < 4; return <rect key={i} x={20 + k * 21} y={14 + r * 21} width="19" height="19" rx="2" fill={first ? tone.store : tone.idle} fillOpacity={first ? 0.28 : 0.06} stroke={first ? tone.store : tone.idle} strokeWidth="1.2" />; })}
    <path d="M103.5 10V182M16 97.5H188" stroke={c.ink} strokeWidth="2.2" />
    <path d={range(4).map(r => `${r ? 'L' : 'M'}28 ${23.5 + r * 21}H94`).join('')} fill="none" stroke={tone.value} strokeWidth="2" strokeLinejoin="round" />
    {[[145, 60, '2'], [61, 145, '3'], [145, 145, '4']].map(([x, y, n]) => <Label key={n} x={x} y={y} size={18}>{n}</Label>)}
    <Label x={212} y={40} anchor="start" size={14} weight={700}>One small square at a time</Label>
    <Note x={212} y={66} anchor="start" tone={tone.store}>Tile 1 fits in the cache.</Note><Note x={212} y={86} anchor="start">Use it as often as needed</Note><Note x={212} y={104} anchor="start">while it is there.</Note>
    <Note x={212} y={132} anchor="start" tone={c.muted}>Then move to tile 2.</Note>
  </>;
}

function RecordLayout() {
  const strip = (y, letters, title, note) => <g>
    <Note x={14} y={y - 12} anchor="start">{title}</Note>
    {letters.map((letter, i) => <Cell key={i} x={14 + i * 23.3} y={y} w={21} h={28} label={letter} fill={letter === 'x' ? tone.value : tone.store} strong={letter === 'x'} />)}
    <path d={`M12 ${y + 34}v6H199v-6`} fill="none" stroke={tone.store} strokeWidth="2" /><Note x={106} y={y + 56} tone={tone.store}>{note}</Note>
  </g>;
  return <>
    {strip(34, [...'xyzwxyzwxyzwxyzw'], 'Array of structures: whole records in a row', 'one block brings 2 useful x')}
    {strip(132, [...'xxxxxxxxyyyyyyyy'], 'Structure of arrays: one field at a time', 'one block brings 8 useful x')}
  </>;
}

export default {
  'desk-and-library': [196, DeskAndLibrary],
  'why-memory-has-levels': [240, Levels],
  'two-localities': [190, Localities],
  'memory-cells': [180, MemoryCells],
  'row-buffer': [204, RowBuffer],
  'bytes-in-flight': [182, BytesInFlight],
  'dram-latency-and-bandwidth': [250, VectorAddRoof],
  'locality-and-amat': [182, WholeBlock],
  'amat-time': [180, TimeOfAccesses],
  'bigger-cache': [140, BiggerCache],
  'three-misses': [220, ThreeMisses],
  'cache-organisation': [262, CacheLookup],
  'cache-placement': [282, Placement],
  'write-policies': [204, WritePolicies],
  'multilevel-caches-and-software': [220, LevelsFunnel],
  'overlapped-misses': [256, OverlappedMisses],
  'loop-order': [246, LoopOrder],
  'loop-tiling': [192, LoopTiling],
  'record-layout': [196, RecordLayout],
};
