import React, { useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Fields, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { accessMemory, effectiveAccessTime, initialMemory, parseAddress } from './memoryModel.js';
import './labs.css';

const hex = (value, width = 1) => value.toString(16).toUpperCase().padStart(width, '0');
const firstFrame = 2;

/** `last` is set only while the typed address is the one that was accessed. */
function TranslationDrawing({ memory, address, last }) {
  const { forked, pages, parent, tlb } = memory;
  const vpn = address === null ? null : address >> 12;
  const page = vpn === null ? undefined : pages[vpn];
  const slots = forked ? 13 : 9;
  const slotHeight = forked ? 21 : 27;
  const top = 154;
  const bottom = top + slots * slotHeight;
  const frameY = frame => top + (frame - firstFrame + 0.5) * slotHeight;
  const rowY = (index, count) => top + (bottom - top) * (index + 0.5) / count;
  const offset = address === null ? '???' : hex(address & 0xfff, 3);
  const label = address === null ? 'The address is not valid.'
    : `Virtual address ${hex(address, 4)} is page ${hex(vpn)}, offset ${offset}. `
      + pages.map((entry, index) => entry.frame === null ? `Page ${index} has no frame.` : `Page ${index} is in frame ${hex(entry.frame)}.`).join(' ');
  return <Drawing height={bottom + 74} maxWidth={560} label={label}>
    {width => {
      const table = Math.min(100, Math.round(width * 0.24));
      const ram = Math.min(120, Math.round(width * (forked ? 0.23 : 0.27)));
      const ramX = forked ? (width - ram) / 2 : width - ram - 4;
      const slot = (width - 8) / 4;
      return <>
        <Label x={4} y={16} anchor="start" size={13}>Virtual address</Label>
        <Fields x={4} y={24} w={width - 8} h={30} mono size={14} items={[
          { label: vpn === null ? 'page ?' : 'page ' + hex(vpn), size: 1, tone: page || vpn === null ? tone.program : tone.bad, strong: true },
          { label: 'offset ' + offset, size: 3, tone: tone.idle },
        ]} />
        <Label x={4} y={78} anchor="start" size={13}>Recent translations (TLB)</Label>
        {[0, 1, 2, 3].map(index => {
          const entry = tlb[index];
          const used = last?.hit && index === 0;
          return <g key={index}>
            <rect x={4 + index * slot} y="86" width={slot - 4} height="26" rx="4" fill={entry === undefined ? tone.idle : tone.good}
              fillOpacity={used ? 0.4 : entry === undefined ? 0.04 : 0.12} stroke={entry === undefined ? tone.idle : tone.good}
              strokeWidth={used ? 2.6 : 1.4} strokeDasharray={entry === undefined ? '3 3' : undefined} />
            <Label x={2 + (index + 0.5) * slot} y={104} size={13} mono halo="none" tone={entry === undefined ? c.muted : c.ink}>
              {entry === undefined ? 'empty' : `${entry} → ${hex(pages[entry].frame)}`}</Label>
          </g>;
        })}
        <Label x={4} y={140} anchor="start" size={13} tone={tone.kernel}>{forked ? 'Child' : 'Page table'}</Label>
        <Label x={ramX + ram / 2} y={140} size={13} tone={tone.hardware}>Memory</Label>
        {forked && <Label x={width - 4} y={140} anchor="end" size={13} tone={tone.kernel}>Parent</Label>}
        {Array.from({ length: slots }, (_, index) => firstFrame + index).map(frame => {
          const used = pages.some(entry => entry.frame === frame) || parent.includes(frame);
          const chosen = last && !last.error && last.physical >> 12 === frame;
          return <g key={frame}>
            <rect x={ramX} y={frameY(frame) - slotHeight / 2 + 1} width={ram} height={slotHeight - 2} rx="2" fill={tone.hardware}
              fillOpacity={chosen ? 0.42 : used ? 0.18 : 0.02} stroke={used ? tone.hardware : tone.idle} strokeWidth={chosen ? 2.6 : used ? 1.4 : 0.8} />
            <Label x={ramX + ram / 2} y={frameY(frame) + 5} size={13} halo="none" weight={used ? 650 : 500} tone={used ? c.ink : c.muted}>{'frame ' + hex(frame)}</Label>
          </g>;
        })}
        {pages.map((entry, index) => {
          const y = rowY(index, pages.length);
          const active = index === vpn;
          const absent = entry.frame === null;
          return <g key={index}>
            <rect x="4" y={y - 13} width={table} height="26" rx="4" fill={tone.kernel} fillOpacity={active ? 0.3 : 0.08} stroke={tone.kernel}
              strokeWidth={active ? 2.4 : 1.3} strokeDasharray={absent ? '4 3' : undefined} />
            <Label x={4 + table / 2} y={y + 5} size={13} halo="none">{'page ' + index}</Label>
            {absent ? <Label x={table + 9} y={y + 5} anchor="start" size={13} tone={c.muted}>{!forked ? 'no frame' : entry.kind === 'cold file' ? 'file' : 'new'}</Label>
              : <Arrow x1={table + 6} y1={y} x2={ramX - 3} y2={frameY(entry.frame)} color={entry.cow ? tone.wait : active ? tone.kernel : tone.idle}
                width={active ? 3 : 1.6} dashed={entry.cow ? '5 3' : undefined} />}
          </g>;
        })}
        {forked && parent.map((frame, index) => {
          const y = rowY(index, pages.length);
          return <g key={index}>
            <rect x={width - 4 - table} y={y - 13} width={table} height="26" rx="4" fill={tone.kernel} fillOpacity=".08" stroke={tone.kernel} strokeWidth="1.3" />
            <Label x={width - 4 - table / 2} y={y + 5} size={13} halo="none">{'page ' + index}</Label>
            <Arrow x1={width - table - 6} y1={y} x2={ramX + ram + 3} y2={frameY(frame)} color={pages[index].cow ? tone.wait : tone.idle} width={1.6} dashed={pages[index].cow ? '5 3' : undefined} />
          </g>;
        })}
        <Label x={4} y={bottom + 24} anchor="start" size={13}>Physical address</Label>
        {last && !last.error ? <Fields x={4} y={bottom + 32} w={width - 8} h={30} mono size={14} items={[
          { label: 'frame ' + hex(last.physical >> 12), size: 1, tone: tone.hardware, strong: true }, { label: 'offset ' + offset, size: 3, tone: tone.idle },
        ]} /> : <Fields x={4} y={bottom + 32} w={width - 8} h={30} items={[{ label: last?.error ? 'none, access refused' : 'read the address to find out', size: 1, tone: last?.error ? tone.bad : tone.idle, dash: '4 3' }]} />}
      </>;
    }}
  </Drawing>;
}

function WalkCost({ levels, access, hitPercent }) {
  const average = effectiveAccessTime(hitPercent / 100, levels, 1, access);
  const end = 1 + 6 * 120;
  return <Drawing height={182} maxWidth={560} label={`A hit takes ${1 + access} ns. A miss takes ${1 + (levels + 1) * access} ns. The average is ${average.toFixed(1)} ns.`}>
    {width => {
      const px = ns => 6 + ns * (width - 12) / end;
      const bar = (from, y, fill, name) => <g key={from}>
        <rect x={px(from)} y={y} width={px(from + access) - px(from)} height="26" fill={fill} fillOpacity=".25" stroke={fill} strokeWidth="1.4" />
        <Label x={px(from + access / 2)} y={y + 18} size={13} halo="none">{name}</Label>
      </g>;
      return <>
        <Label x={6} y={18} anchor="start" size={13}>{`TLB hit: ${1 + access} ns`}</Label>
        {bar(1, 26, tone.hardware, 'D')}
        <Label x={6} y={76} anchor="start" size={13}>{`TLB miss: ${1 + (levels + 1) * access} ns`}</Label>
        {Array.from({ length: levels }, (_, index) => bar(1 + index * access, 84, tone.kernel, index + 1))}
        {bar(1 + levels * access, 84, tone.hardware, 'D')}
        <path d={`M${px(average)} 22V56M${px(average)} 81V132`} stroke={tone.wait} strokeWidth="2.6" strokeDasharray="6 3" />
        <Label x={Math.max(66, Math.min(width - 66, px(average)))} y={150} size={13} tone={tone.wait}>{`average ${average.toFixed(1)} ns`}</Label>
        <Label x={width / 2} y={171} size={13} tone={c.muted}>numbers: walk levels · D: the data</Label>
      </>;
    }}
  </Drawing>;
}

function describe(last, forked) {
  if (!last) return forked ? 'Parent and child start by sharing every frame. Read or write an address in the child.' : 'The first hexadecimal digit picks the page. The other three stay the same.';
  if (last.error) return last.error;
  const route = `Page 0x${hex(last.vpn)}, offset 0x${hex(last.offset, 3)} → physical 0x${hex(last.physical, 4)}. TLB ${last.hit ? 'hit' : 'miss'}.`;
  if (forked) return `${route} Fault: ${last.fault}.`;
  return `${route} ${last.fault !== 'None' ? 'The page had no frame, so a page fault asked the kernel for one.' : last.hit ? 'The page table was not needed.' : 'The page table had the frame.'}`;
}

/** Lesson one of the unit reads addresses and prices the walk. The fork scenario adds writes and sharing. */
export default function MemoryLab({ forked = false }) {
  const [memory, setMemory] = useState(() => initialMemory(forked));
  const [text, setText] = useState('1024');
  const [tried, setTried] = useState(null);
  const [hitPercent, setHitPercent] = useState(98);
  const [levels, setLevels] = useState(4);
  const [access, setAccess] = useState(80);
  const address = parseAddress(text);
  const last = memory.last && tried === text ? memory.last : null;
  const run = write => {
    setMemory(previous => accessMemory(previous, address, write));
    setTried(text);
  };
  const fault = last?.fault && last.fault !== 'None';

  return (
    <LabInstrument className="os-lab">
      <PlotStage formula="page changes, offset stays" tone={!last ? 'primary' : last.error ? 'danger' : fault ? 'signal' : 'success'}
        status={!last ? 'Not read yet' : last.error ? 'Refused' : fault ? 'Page fault' : last.hit ? 'TLB hit' : 'TLB miss'}>
        <TranslationDrawing memory={memory} address={address} last={last} />
      </PlotStage>
      {memory.forked && <Legend items={[['Shared, copied on write', tone.wait, 'dashed'], ['Private', tone.idle]]} />}
      <p role="status" className="os-event">{describe(last, memory.forked)}</p>
      <ControlGroup title="Use an address">
        <label className="os-field">Virtual address (hex)
          <input value={text} onChange={event => setText(event.target.value)} placeholder="0000–FFFF" spellCheck={false} autoCapitalize="characters" />
        </label>
        <div className="os-buttons">
          <button className="button button-primary" type="button" onClick={() => run(false)}>Read</button>
          {forked && <button className="button" type="button" onClick={() => run(true)}>Write</button>}
          {forked && <ChipToggle label="Start just after a fork" checked={memory.forked} onChange={next => { setMemory(initialMemory(next)); setTried(null); }} />}
        </div>
      </ControlGroup>
      <Metrics items={[['TLB hits so far', `${memory.hits} of ${memory.accesses}`]]} />
      {!forked && <>
        <PlotStage formula="time for one access" status="no page faults">
          <WalkCost levels={levels} access={access} hitPercent={hitPercent} />
        </PlotStage>
        <ControlGroup title="Price the walk">
          <Slider name="Assumed TLB hit rate (%)" value={hitPercent} min={0} max={100} onChange={setHitPercent} />
          <Slider name="Walk depth (levels)" value={levels} min={1} max={5} onChange={setLevels} />
          <Slider name="One memory access (ns)" value={access} min={60} max={120} step={10} onChange={setAccess} />
        </ControlGroup>
      </>}
      <p className="lab-caption">{forked
        ? 'Page 4 is new memory with nothing in it yet. Page 5 belongs to a file that has not been read. Pages 6 to F are not mapped.'
        : 'The TLB here has four entries and drops the one used longest ago. Pages 6 to F are not mapped. The hit rate below is a separate assumption, not a count of your reads. The TLB lookup takes 1 ns.'}</p>
    </LabInstrument>
  );
}
