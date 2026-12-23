import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, decimal, PaddedDrawing, percent } from './LabControls.jsx';
import { averageLatencyNs, effectiveBandwidth, formatBytes, memoryParameters, missFractions, tlbReach } from './memory.js';

const { rowHitNs, rowMissNs, walkNs } = memoryParameters;
const mib = 1024 ** 2;
const channelBytes = 32e9;
// Twelve fixed places spread evenly over the memory, as squares of a 16 by 16 map.
const landings = [128, 64, 196, 34, 166, 98, 230, 20, 148, 84, 212, 52].map(index => Math.round(index * 1.05) % 256);

/** All memory the program uses as 256 squares, with the part the TLB covers filled in. */
function MemoryMap({ size, covered, squareBytes }) {
  const cell = size / 16;
  return <>
    {Array.from({ length: 256 }, (_, i) => {
      const part = Math.min(1, Math.max(0, covered - i));
      const x = (i % 16) * cell;
      const y = Math.floor(i / 16) * cell;
      return <g key={i}><rect x={x} y={y} width={cell - 1.5} height={cell - 1.5} fill={tone.idle} fillOpacity=".08" stroke={c.grid} />{part > 0 && <rect x={x} y={y} width={(cell - 1.5) * part} height={cell - 1.5} fill={tone.store} fillOpacity=".55" stroke={tone.store} />}</g>;
    })}
    {landings.map((square, i) => { const hit = square < covered; return <circle key={i} cx={(square % 16 + 0.5) * cell - 0.75} cy={(Math.floor(square / 16) + 0.5) * cell - 0.75} r={cell * 0.36} fill={hit ? tone.good : tone.bad} stroke={c.plot} strokeWidth="1.4" />; })}
    <Note x={size / 2} y={size + 16} tone={c.muted}>{`one square is ${formatBytes(squareBytes)}`}</Note>
  </>;
}

/** Two neighbouring pages read in order. Only the first line of each needs a walk. */
function PageRun({ size, pageBytes }) {
  const huge = pageBytes > 4096;
  const lines = huge ? 32768 : 64;
  const cell = size / 16;
  const page = (top, name) => <g transform={`translate(0 ${top})`}>
    <Note x={0} y={14} anchor="start">{`${name}: ${lines.toLocaleString('en')} lines`}</Note>
    {Array.from({ length: 64 }, (_, i) => <rect key={i} x={(i % 16) * cell} y={20 + Math.floor(i / 16) * cell} width={cell - 1.5} height={cell - 1.5} fill={i ? tone.good : tone.bad} fillOpacity={i ? 0.3 : 0.9} stroke={i ? tone.good : tone.bad} />)}
    {huge && <Note x={size / 2} y={38 + size / 4} tone={c.muted}>and 32,704 more hits</Note>}
  </g>;
  return <>{page(0, 'page 0')}{page(size / 2 + 12, 'page 1')}</>;
}

export default function TlbReachLab() {
  const [page, setPage] = useState('4k');
  const [pattern, setPattern] = useState('random');
  const [entryPower, setEntryPower] = useState(6);
  const [memoryPower, setMemoryPower] = useState(6);
  const pageBytes = page === '4k' ? 4096 : 2 * mib;
  const parameters = { ...memoryParameters, tlbEntries: 2 ** entryPower, workingSetBytes: 2 ** memoryPower * mib };
  const setup = { pageBytes, pattern };
  const reach = tlbReach(parameters.tlbEntries, pageBytes);
  const { tlbMiss, rowMiss } = missFractions(setup, parameters);
  const memoryNs = rowMiss * rowMissNs + (1 - rowMiss) * rowHitNs;
  const latency = averageLatencyNs(setup, parameters);
  const bandwidth = effectiveBandwidth(setup, channelBytes, parameters) / 1e9;
  const random = pattern === 'random';
  const covered = 256 * reach / parameters.workingSetBytes;
  const sentence = !random ? `Reading in order, only the first line of each page needs a walk. That is 1 access in ${(pageBytes / 64).toLocaleString('en')}.`
    : tlbMiss === 0 ? 'The TLB covers all the memory the program uses. After the first visit to a page, no access needs a walk.'
      : `The TLB covers ${percent(1 - tlbMiss)} of the memory, so ${percent(tlbMiss)} of the accesses need a walk.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${parameters.tlbEntries} entries × ${formatBytes(pageBytes)} = ${formatBytes(reach)}`} status={random ? (tlbMiss ? `${percent(tlbMiss)} miss` : 'All covered') : 'In order'} tone={tlbMiss > 0.1 ? 'signal' : 'success'}>
      <PaddedDrawing height={width => width < 480 ? Math.min(256, width - 16) + 148 : 290} maxWidth={620} label={sentence}>
        {width => {
          const narrow = width < 464;
          const size = Math.min(256, width);
          const barsLeft = narrow ? 0 : size + 34;
          const barsTop = narrow ? size + 40 : 40;
          const room = width - barsLeft;
          const bars = [['Time per access', [[memoryNs, tone.value], [tlbMiss * walkNs, tone.wait]], 90, `${decimal(latency, 1)} ns`], ['Bandwidth reached', [[bandwidth, tone.good]], 32, `${decimal(bandwidth, 1)} GB/s`]];
          return <>
            {random ? <MemoryMap {...{ size, covered }} squareBytes={parameters.workingSetBytes / 256} /> : <PageRun {...{ size, pageBytes }} />}
            {bars.map(([name, parts, max, value], row) => {
              const y = barsTop + row * (narrow ? 50 : 76);
              let x = barsLeft;
              return <g key={name}>
                <Note x={barsLeft} y={y + 10} anchor="start">{name}</Note><Note x={width} y={y + 10} anchor="end" mono>{value}</Note>
                <rect x={barsLeft} y={y + 17} width={room} height="20" fill="none" stroke={tone.idle} strokeDasharray="4 3" />
                {parts.map(([amount, fill]) => { const w = room * amount / max; x += w; return w > 0.5 && <rect key={fill} x={x - w} y={y + 17} width={w} height="20" fill={fill} fillOpacity=".4" stroke={fill} strokeWidth="1.5" />; })}
              </g>;
            })}
          </>;
        }}
      </PaddedDrawing>
    </PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={[...(random ? [['Covered by the TLB', tone.store]] : []), ['TLB hit', tone.good], ['TLB miss', tone.bad], ['Memory time', tone.value], ['Walk time', tone.wait]]} />
    <Segmented label="Page size" value={page} options={[['4k', '4 KiB'], ['2m', '2 MiB']]} onChange={setPage} />
    <Segmented label="Access" value={pattern} options={[['random', 'Random'], ['stream', 'Streaming']]} onChange={setPattern} />
    {random && <div className="arch-controls">
      <Slider name="TLB entries" value={entryPower} min={4} max={11} format={value => count('entries')(2 ** value)} onChange={setEntryPower} />
      <Slider name="Memory the program uses" value={memoryPower} min={4} max={10} format={value => formatBytes(2 ** value * mib)} onChange={setMemoryPower} />
    </div>}
    <Metrics items={[...(random ? [['TLB reach', formatBytes(reach)]] : []), ['TLB miss rate', tlbMiss > 0 && tlbMiss < 0.001 ? 'Below 0.1%' : percent(tlbMiss)], ['Average access time', `${decimal(latency, 1)} ns`], ['Effective bandwidth', `${decimal(bandwidth, 1)} GB/s`]]} />
  </LabInstrument>;
}
