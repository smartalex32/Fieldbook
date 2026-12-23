import React from 'react';
import { Arrow, Box, c, Cross, Fields, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Cell, Note, Route } from './parts.jsx';

const range = n => Array.from({ length: n }, (_, i) => i);

function TwoPrograms() {
  const pages = (x, name, value) => <g>
    <Label x={x + 45} y={18} size={14} weight={700}>{name}</Label>
    {range(4).map(i => <Cell key={i} x={x} y={28 + i * 34} w={90} h={30} strong={i === 1} fill={i === 1 ? tone.value : tone.logic} label={i === 1 ? value : undefined} />)}
    <Note x={x + 45} y={184} mono tone={tone.value}>0x1000</Note>
  </g>;
  return <>
    {pages(8, 'Program A', '42')}{pages(302, 'Program B', '7')}
    <Label x={200} y={18} size={14} weight={700} tone={tone.store}>Main memory</Label>
    {range(7).map(i => <Cell key={i} x={155} y={28 + i * 24} w={90} h={21} strong={i === 2 || i === 5} fill={i === 2 || i === 5 ? tone.value : tone.store} label={{ 2: '7', 5: '42' }[i]} />)}
    <Route points={[[99, 77], [126, 77], [126, 158], [152, 158]]} /><Route points={[[301, 77], [274, 77], [274, 86], [248, 86]]} />
    <Note x={146} y={176} anchor="end" mono tone={c.muted}>0x5000</Note><Note x={254} y={106} anchor="start" mono tone={c.muted}>0x2000</Note>
    <Note x={200} y={218}>one address, two different places</Note>
  </>;
}

function PageMapping() {
  const entries = [['0', '3', 'read, write'], ['1', '6', 'read only'], ['2', '-', 'not mapped'], ['3', '1', 'read, write']];
  const frameY = frame => 32 + frame * 24;
  return <>
    <Note x={40} y={16} tone={tone.logic}>virtual pages</Note><Note x={184} y={16} tone={tone.store}>page table</Note><Note x={350} y={16} tone={tone.store}>physical pages</Note>
    {entries.map(([page, frame, rights], i) => { const y = 34 + i * 42; const missing = frame === '-'; return <g key={page}>
      <Cell x={12} y={y} w={56} h={32} fill={tone.logic} label={page} /><Arrow x1={70} y1={y + 16} x2={94} y2={y + 16} color={c.axis} head={6} />
      <rect x="98" y={y} width="170" height="32" rx="3" fill={missing ? tone.bad : tone.store} fillOpacity={missing ? 0.08 : 0.13} stroke={missing ? tone.bad : tone.store} strokeWidth="1.5" strokeDasharray={missing ? '4 3' : undefined} />
      <Note x={106} y={y + 21} anchor="start" halo="none">{missing ? rights : `page ${frame}, ${rights}`}</Note>
      {!missing && <Route points={[[269, y + 16], [282 + i * 7, y + 16], [282 + i * 7, frameY(Number(frame)) + 10], [320, frameY(Number(frame)) + 10]]} width={1.9} head={7} />}
    </g>; })}
    {range(8).map(i => <g key={i}><Cell x={324} y={frameY(i)} w={52} h={21} strong={[1, 3, 6].includes(i)} fill={[1, 3, 6].includes(i) ? tone.store : tone.idle} label={String(i)} /></g>)}
    <Cross x={252} y={134} size={5} /><Note x={12} y={222} anchor="start" tone={tone.bad}>using page 2 raises a page fault</Note>
  </>;
}

function TranslationCost() {
  const block = (x, y, w, label, fill, strong) => <Cell x={x} y={y} w={w} h={34} label={label} mono={false} fill={fill} strong={strong} />;
  return <>
    <Note x={12} y={16} anchor="start">Without a memory of past answers</Note>
    {block(12, 26, 122, 'read table', tone.store)}{block(136, 26, 122, 'read table', tone.store)}{block(260, 26, 122, 'load 42', tone.value, true)}
    <Note x={12} y={92} anchor="start">With the page in the TLB</Note>
    {block(12, 102, 14, undefined, tone.good, true)}{block(28, 102, 122, 'load 42', tone.value, true)}
    <Note x={19} y={154} tone={tone.good} anchor="start">TLB: about 1 cycle</Note>
    <Arrow x1={12} y1={72} x2={382} y2={72} color={c.axis} width={1.4} /><Note x={388} y={154} anchor="end" tone={c.muted}>time to the right</Note>
  </>;
}

function SplitVirtual() {
  return <>
    <Note x={8} y={18} anchor="start">virtual address 0x00002010</Note>
    <Fields x={8} y={46} w={384} h={32} mono items={[{ size: 120, label: '0', above: 'VPN[1]', tone: tone.logic }, { size: 120, label: '2', above: 'VPN[0]', tone: tone.logic, strong: true }, { size: 144, label: '0x010', above: 'offset', tone: tone.value, strong: true }]} />
    <Note x={68} y={94} tone={c.muted}>10 bits</Note><Note x={188} y={94} tone={c.muted}>10 bits</Note>
    <Route points={[[128, 80], [128, 106]]} color={tone.logic} /><Box x={48} y={108} w={160} h={34} lines={['page table']} tone={tone.store} /><Route points={[[128, 143], [128, 172]]} color={tone.store} />
    <Route points={[[320, 80], [320, 172]]} /><Note x={330} y={116} anchor="start" tone={tone.value}>12 bits,</Note><Note x={330} y={132} anchor="start" tone={tone.value}>copied</Note>
    <Fields x={8} y={176} w={384} h={32} mono items={[{ size: 240, label: '0x206', tone: tone.store, strong: true, note: 'physical page number' }, { size: 144, label: '0x010', tone: tone.value, strong: true, note: 'same offset' }]} />
    <Note x={200} y={250}>physical address 0x206010</Note>
  </>;
}

function TableWalk() {
  const column = (x, title, rows, chosen, fill = tone.store) => <g>
    <Note x={x + 52} y={96} tone={fill}>{title}</Note>
    {rows.map(([index, value], i) => <g key={index}><Note x={x + 26} y={124 + i * 28} anchor="end" mono tone={i === chosen ? c.ink : c.muted}>{index}</Note><Cell x={x + 32} y={106 + i * 28} w={70} h={26} label={value} strong={i === chosen} fill={i === chosen ? fill : tone.idle} /></g>)}
  </g>;
  return <>
    <Fields x={8} y={26} w={384} h={30} mono items={[{ size: 1, label: '0', above: 'VPN[1]', tone: tone.logic, strong: true }, { size: 1, label: '2', above: 'VPN[0]', tone: tone.logic, strong: true }, { size: 1, label: '0x010', above: 'offset', tone: tone.value, strong: true }]} />
    {[72, 200].map(x => <Arrow key={x} x1={x} y1={58} x2={x} y2={80} color={tone.logic} />)}<Arrow x1={328} y1={58} x2={328} y2={80} color={tone.value} />
    {column(4, 'root table', [['0', '0x81'], ['1', 'empty'], ['2', 'empty'], ['3', 'empty']], 0)}
    {column(134, 'table 0x81', [['0', '0x200'], ['1', '0x203'], ['2', '0x206'], ['3', '0x209']], 2)}
    {column(274, 'page 0x206', [['00C', '…'], ['010', '42'], ['014', '…']], 1, tone.value)}
    <Arrow x1={108} y1={119} x2={136} y2={119} color={tone.store} width={2.4} /><Route points={[[238, 175], [246, 175], [246, 147], [272, 147]]} color={tone.store} />
    <Note x={72} y={240} tone={tone.store}>first read</Note><Note x={200} y={240} tone={tone.store}>second read</Note><Note x={328} y={240} tone={tone.value}>then the data</Note>
  </>;
}

function TableSizes() {
  return <>
    <Label x={100} y={16} size={14} weight={700}>One big table</Label><Label x={300} y={16} size={14} weight={700}>Two levels</Label>
    {range(1024).map(i => <rect key={i} x={20 + (i % 32) * 5} y={28 + Math.floor(i / 32) * 5} width="4" height="4" fill={i ? tone.idle : tone.store} fillOpacity={i ? 0.35 : 1} />)}
    <path d="M200 8V212" stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />
    <rect x="272" y="60" width="4" height="4" fill={tone.store} /><rect x="324" y="60" width="4" height="4" fill={tone.store} />
    <Arrow x1={281} y1={62} x2={320} y2={62} color={tone.store} width={1.8} head={6} /><Note x={262} y={50}>root</Note><Note x={336} y={50}>one more</Note>
    <Note x={300} y={96}>everything else is</Note><Note x={300} y={113}>simply not there</Note>
    <Note x={100} y={208} tone={tone.wait}>1024 pages, 4 MiB</Note><Note x={300} y={208} tone={tone.good}>2 pages, 8 KiB</Note>
  </>;
}

function TlbOutcomes() {
  const row = (y, title, steps, end, fill) => <g>
    <Note x={8} y={y - 8} anchor="start">{title}</Note>
    {steps.map(([x, w, label, ok], i) => <g key={i}><Cell x={x} y={y} w={w} h={34} label={label} mono={false} fill={tone.store} strong={ok} />{i < steps.length - 1 && <Arrow x1={x + w + 2} y1={y + 17} x2={steps[i + 1][0] - 2} y2={y + 17} color={tone.wait} head={7} />}</g>)}
    <Arrow x1={steps.at(-1)[0] + steps.at(-1)[1] + 2} y1={y + 17} x2={294} y2={y + 17} color={fill} width={2.6} /><Cell x={298} y={y} w={94} h={34} label={end} mono={false} fill={fill} strong />
  </g>;
  return <>
    {row(26, 'The TLB remembers the page', [[8, 62, 'TLB', true]], 'memory', tone.good)}
    {row(98, 'It does not, so the table is read', [[8, 62, 'TLB', false], [98, 62, 'root', true], [188, 78, 'second', true]], 'memory', tone.good)}
    {row(194, 'The table has no valid entry', [[8, 62, 'TLB', false], [98, 62, 'root', true], [188, 78, 'second', false]], 'system', tone.bad)}
    <Tick x={84} y={30} size={5} /><Cross x={84} y={102} size={4.5} tone={tone.wait} /><Cross x={84} y={198} size={4.5} tone={tone.wait} /><Cross x={280} y={198} size={5} />
    <path d="M227 134V146H39V136" fill="none" stroke={tone.good} strokeWidth="1.8" strokeDasharray="4 3" /><path d="M35 141L39 134L43 141Z" fill={tone.good} /><Note x={133} y={161} tone={tone.good}>keep the answer for next time</Note>
  </>;
}

function TranslationTime() {
  const scale = 372 / 300;
  return <>
    <Note x={14} y={16} anchor="start">100 accesses, 2 of them miss the TLB</Note>
    <Cell x={14} y={28} w={100 * scale - 1} h={36} label="100 look-ups" mono={false} fill={tone.good} strong />{[1, 2].map(i => <Cell key={i} x={14 + i * 100 * scale} y={28} w={100 * scale - 1} h={36} label="walk 100" mono={false} fill={tone.wait} />)}
    <Note x={14} y={88} anchor="start" tone={tone.good}>1 cycle each</Note><Note x={262} y={88} tone={tone.wait}>two trips through the page table</Note>
    <Note x={200} y={118}>300 cycles ÷ 100 accesses = 3 cycles</Note>
  </>;
}

function ReachStrips() {
  const scale = 368 / 128;
  const bar = (y, name, mib, text, fill, strong) => <g><Note x={14} y={y - 7} anchor="start">{name}</Note><rect x="14" y={y} width={mib * scale} height="28" fill={fill} fillOpacity={strong ? 0.35 : 0.14} stroke={fill} strokeWidth="1.6" /><Note x={mib * scale > 60 ? 24 : 24 + mib * scale} y={y + 19} anchor="start" mono halo="none" tone={mib < 1 ? fill : c.ink}>{text}</Note></g>;
  return <>
    {bar(26, 'Memory the program uses', 64, '64 MiB', tone.value, true)}
    {bar(88, '64 entries of 4 KiB cover', 0.25, '256 KiB: a thin line', tone.bad, true)}
    {bar(150, '64 entries of 2 MiB cover', 128, '128 MiB', tone.good)}
    <path d={`M${14 + 64 * scale} 18V184`} stroke={tone.value} strokeWidth="1.8" strokeDasharray="5 4" />
  </>;
}

function ViptBits() {
  const x = bit => 14 + (19 - bit) * 18.6;
  const span = (y, high, low, fill, label, strong) => <Cell x={x(high) + 0.5} y={y} w={(high - low + 1) * 18.6 - 1} h={28} fill={fill} label={label} mono={false} strong={strong} />;
  return <>
    <Note x={x(16) + 9} y={16} tone={tone.wait}>translation may change</Note><Note x={x(5)} y={16} tone={tone.good}>translation leaves alone</Note>
    {span(26, 19, 12, tone.wait, 'page number')}{span(26, 11, 0, tone.good, 'page offset, 12 bits')}
    <Note x={14} y={82} anchor="start">32 KiB, 8-way</Note>{span(90, 11, 6, tone.logic, 'set, 6 bits', true)}{span(90, 5, 0, tone.value, 'byte, 6 bits')}<Tick x={140} y={77} size={5} />
    <Note x={14} y={146} anchor="start">64 KiB, 4-way</Note>{span(154, 13, 6, tone.logic, 'set, 8 bits', true)}{span(154, 5, 0, tone.value, 'byte, 6 bits')}<Cross x={140} y={141} size={5} />
    <rect x={x(13)} y="150" width={2 * 18.6} height="36" fill={tone.bad} fillOpacity=".2" stroke={tone.bad} strokeWidth="2.2" />
    <path d={`M${x(11)} 20V192`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="5 4" /><Note x={x(13)} y={206} anchor="middle" tone={tone.bad}>two bits that translation may change</Note>
  </>;
}

function ViptTiming() {
  return <>
    <Note x={12} y={16} anchor="start">Translate first, then look in the cache</Note>
    <Cell x={12} y={26} w={116} h={30} label="translate" mono={false} fill={tone.store} /><Cell x={130} y={26} w={136} h={30} label="read the set" mono={false} fill={tone.logic} /><Cell x={268} y={26} w={116} h={30} label="compare tag" mono={false} fill={tone.good} strong />
    <Note x={12} y={88} anchor="start">Do both at once</Note>
    <Cell x={12} y={98} w={116} h={30} label="translate" mono={false} fill={tone.store} /><Cell x={12} y={132} w={136} h={30} label="read the set" mono={false} fill={tone.logic} /><Cell x={150} y={114} w={116} h={30} label="compare tag" mono={false} fill={tone.good} strong />
    <Arrow x1={266} y1={180} x2={382} y2={180} color={tone.good} doubleEnded /><Note x={324} y={172} tone={tone.good}>time saved</Note>
    <path d="M266 146V188M384 58V188" stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.4" />
  </>;
}

export default {
  'why-addresses-are-translated': [228, TwoPrograms],
  'page-mapping': [232, PageMapping],
  'translation-cost': [164, TranslationCost],
  'split-virtual-address': [260, SplitVirtual],
  'page-tables-and-tlb': [250, TableWalk],
  'table-sizes': [218, TableSizes],
  'tlb-outcomes': [236, TlbOutcomes],
  'translation-time': [126, TranslationTime],
  'tlb-reach-and-cache-indexing': [190, ReachStrips],
  'vipt-timing': [194, ViptTiming],
  'vipt-bits': [214, ViptBits],
};
