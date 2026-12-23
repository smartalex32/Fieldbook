import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Fields, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { DataDisclosure, DataTable, PaddedDrawing, percent, Select, Stepper } from './LabControls.jsx';
import { patterns, runPattern, tlbSlots } from './translate.js';

const outcomes = { hit: 'TLB hit', walk: 'Page-table walk', 'page fault': 'Page fault: no valid entry', 'protection fault': 'Page fault: writing is not allowed' };
const look = { hit: tone.good, walk: tone.wait, 'page fault': tone.bad, 'protection fault': tone.bad };
const shortHex = (value, digits = 1) => '0x' + value.toString(16).toUpperCase().padStart(digits, '0');
const secondLevel = page => page < 8 ? shortHex(0x200 + page * 3) : page === 9 ? '0x300' : 'empty';

function TranslationDrawing({ result, step, event, slot, mapping, sentence }) {
  const { vpn1, vpn0, offset, outcome, tlbHit, physical } = event;
  const mega = mapping === 'mega';
  const fault = physical === undefined;
  const walked = !tlbHit;
  const tlbRows = Math.ceil(slot.slots.length / 4);
  const tlbTop = 158;
  const tableTop = tlbTop + tlbRows * 32 + 36;
  const endTop = tableTop + 194;
  const firstRow = Math.max(0, Math.min(5, vpn0 - 2));
  return <PaddedDrawing height={endTop + 82} maxWidth={500} label={`Access ${step}. ${sentence}`}>
    {width => {
      const third = width / 3;
      const bar = width / result.total;
      const tableWidth = Math.min(150, (width - 34) / 2);
      const right = width - tableWidth;
      const table = (x, title, rows, active, chosen) => <g>
        <Note x={x + tableWidth / 2 + 10} y={tableTop - 8} tone={active ? tone.store : c.muted}>{title}</Note>
        {rows.map(([index, value], i) => <g key={index}><Note x={x + 16} y={tableTop + i * 28 + 18} anchor="end" mono tone={active && i === chosen ? c.ink : c.muted}>{index}</Note>
          <Cell x={x + 22} y={tableTop + i * 28} w={tableWidth - 22} h={25} label={value} fill={active && i === chosen ? (fault && title !== 'root table' ? tone.bad : tone.store) : tone.idle} strong={active && i === chosen} /></g>)}
      </g>;
      return <>
        <Note x={0} y={14} anchor="start">Table reads for each access</Note>
        {result.accesses.map((item, i) => <g key={i}>
          <rect x={i * bar + 1} y={20} width={bar - 2} height="34" fill={i === step - 1 ? tone.value : 'none'} fillOpacity=".12" stroke={i === step - 1 ? tone.value : c.grid} strokeWidth={i === step - 1 ? 2 : 1} />
          {i < step && Array.from({ length: Math.max(1, item.walkReads) }, (_, read) => <rect key={read} x={i * bar + 3} y={item.walkReads ? 38 - read * 15 : 48} width={bar - 6} height={item.walkReads ? 13 : 3} fill={look[item.outcome]} fillOpacity=".7" />)}
        </g>)}
        <Note x={0} y={78} anchor="start">{`Virtual address ${shortHex(event.address, 8)}`}</Note>
        <Fields x={0} y={100} w={width} h={28} mono items={[{ size: 1, label: String(vpn1), above: 'VPN[1]', tone: tone.logic, strong: true }, { size: 1, label: String(vpn0), above: 'VPN[0]', tone: mega ? tone.value : tone.logic, strong: true }, { size: 1, label: shortHex(offset, 3), above: 'offset', tone: tone.value, strong: true }]} />
        <Note x={0} y={tlbTop - 8} anchor="start" tone={tone.store}>{mega ? 'TLB: big page → place' : 'TLB: page → place'}</Note>
        {tlbHit ? <Tick x={width - 8} y={tlbTop - 12} /> : <Cross x={width - 8} y={tlbTop - 12} tone={fault ? tone.bad : tone.wait} />}
        {slot.slots.map((key, i) => { const now = i === slot.slot; return <Cell key={i} x={(i % 4) * width / 4 + 1} y={tlbTop + Math.floor(i / 4) * 32} w={width / 4 - 3} h={28} empty={key === null} strong={now} fill={key === null ? tone.idle : now ? (tlbHit ? tone.good : tone.wait) : tone.store}
          label={key === null ? 'free' : mega ? `${key}→5` : `${key}→${secondLevel(key).slice(2)}`} />; })}
        {table(0, 'root table', [['0', mega ? 'page 5' : '0x81'], ['1', 'empty'], ['2', 'empty'], ['3', 'empty']], walked, 0)}
        {mega ? <g><Note x={right + tableWidth / 2 + 8} y={tableTop + 44} tone={c.muted}>no second table:</Note><Note x={right + tableWidth / 2 + 8} y={tableTop + 61} tone={c.muted}>one big page</Note></g>
          : table(right, 'table 0x81', Array.from({ length: 5 }, (_, i) => [String(firstRow + i), secondLevel(firstRow + i)]), walked, vpn0 - firstRow)}
        {walked && !mega && <Arrow x1={tableWidth + 1} y1={tableTop + 12.5} x2={right + 3} y2={tableTop + 12.5} color={tone.store} width={2.2} head={7} />}
        {tlbHit && <Note x={width / 2} y={tableTop + 158} tone={c.muted}>the table is not read</Note>}
        {!tlbHit && <Note x={width / 2} y={tableTop + 158} tone={fault ? tone.bad : tone.wait}>{fault ? 'the operating system takes over' : `${event.walkReads} table read${event.walkReads > 1 ? 's' : ''}, answer kept in the TLB`}</Note>}
        <Note x={0} y={endTop} anchor="start">{fault ? 'No physical address' : `Physical address ${shortHex(physical)}`}</Note>
        {fault ? <><Cell x={0} y={endTop + 10} w={width} h={28} fill={tone.bad} empty /><Cross x={width / 2} y={endTop + 24} /></>
          : <Fields x={0} y={endTop + 10} w={width} h={28} mono items={mega ? [{ size: 1, label: '5', tone: tone.store, strong: true, note: 'big page' }, { size: 2, label: shortHex(physical % 0x400000, 6), tone: tone.value, strong: true, note: 'copied, 22 bits' }] : [{ size: 2, label: shortHex(Math.floor(physical / 4096), 3), tone: tone.store, strong: true, note: 'physical page' }, { size: 1, label: shortHex(offset, 3), tone: tone.value, strong: true, note: 'copied' }]} />}
      </>;
    }}
  </PaddedDrawing>;
}

export default function TranslationLab({ initialPattern = 'thrash', initialEntries = 4, initialStep = 7 }) {
  const [pattern, setPattern] = useState(initialPattern);
  const [entries, setEntries] = useState(initialEntries);
  const [mapping, setMapping] = useState('pages');
  const [step, setStep] = useState(initialStep);
  const result = runPattern(pattern, entries, mapping);
  const event = result.accesses[step - 1];
  const slot = tlbSlots(result, entries)[step - 1];
  const page = mapping === 'mega' ? 'the big page' : `page ${event.vpn0}`;
  const sentence = event.outcome === 'hit' ? `The TLB remembers ${page}, so no table is read.`
    : event.outcome === 'walk' ? `The TLB does not have ${page}. The walk reads ${event.walkReads === 1 ? 'one entry' : 'two entries'}${slot.evicted === null ? '' : `, and the answer replaces page ${slot.evicted}`}.`
      : event.outcome === 'page fault' ? `The table has no valid entry for ${page}. This is a page fault.` : `The program tried to write to ${page}, which is read-only. This is a page fault.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`Access ${step} of ${result.total}`} status={outcomes[event.outcome].split(':')[0]} tone={event.outcome === 'hit' ? 'success' : 'signal'}>
      <TranslationDrawing {...{ result, step, event, slot, mapping, sentence }} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Stepper name="Inspect translation" unit="Access" value={step} max={result.total} onChange={setStep} />
    <div className="arch-controls">
      <Select label="Access pattern" value={pattern} options={patterns} onChange={value => { setPattern(value); setStep(value === 'faults' ? 3 : value === 'thrash' ? 7 : 1); }} />
      <Select label="Page mapping" value={mapping} options={{ pages: '4 KiB pages', mega: 'One 4 MiB megapage' }} onChange={setMapping} />
      <Slider name="TLB capacity" value={entries} min={1} max={8} format={value => value === 1 ? '1 entry' : `${value} entries`} onChange={setEntries} />
    </div>
    <Metrics items={[['Trace TLB hit rate', percent(result.hitRate)], ['Table reads in the trace', result.walkReads]]} />
    <DataDisclosure summary="See every translation">
      <DataTable label="Translation trace" headers={['Access', 'Virtual address', 'VPN[1]', 'VPN[0]', 'Offset', 'Result', 'Physical address', 'Table reads']}
        rows={result.accesses.map((item, i) => [i + 1, shortHex(item.address, 8), item.vpn1, item.vpn0, shortHex(item.offset, 3), outcomes[item.outcome], item.physical === undefined ? 'none' : shortHex(item.physical), item.walkReads])} />
    </DataDisclosure>
  </LabInstrument>;
}
