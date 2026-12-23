import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { axisLine, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, PaddedDrawing, percent, Toggle } from './LabControls.jsx';
import { busyShare, divergence, warpSize, warpsNeeded, warpTimeline } from './warps.js';

const pathTone = { A: tone.value, B: tone.logic };
const until = 900;

/** Spreads the threads on path A evenly over the warp. */
const onPathA = (lane, a) => Math.floor((lane + 1) * a / warpSize) > Math.floor(lane * a / warpSize);

function BranchDrawing({ warps, longest, sentence }) {
  const step = 8;
  return <PaddedDrawing height={62 + longest * step + 14} maxWidth={560} label={sentence}>
    {width => {
      const left = 60;
      const lane = (width - left) / warpSize;
      let y = 24;
      return <>
        <Note x={left} y={14} anchor="start">32 lanes, time runs down</Note>
        {warps.map((warp, index) => {
          const top = y;
          y += warp.steps * step + 18;
          let at = top;
          return <g key={index}>
            <Note x={0} y={top + 12} anchor="start">{`warp ${index}`}</Note>
            {warp.spans.map(({ path, steps }) => {
              const start = at;
              at += steps * step;
              const lines = Array.from({ length: steps - 1 }, (_, i) => `M${left} ${start + (i + 1) * step}H${width}`).join('');
              return <g key={path}>
                {Array.from({ length: warpSize }, (_, i) => { const active = onPathA(i, warp.a) === (path === 'A'); return <rect key={i} x={left + i * lane + 0.5} y={start} width={lane - 1} height={steps * step - 1} fill={active ? pathTone[path] : tone.idle} fillOpacity={active ? 0.65 : 0.1} />; })}
                <path d={lines} stroke={c.plot} strokeWidth="1.2" />
                {steps >= 2 && <Note x={left - 8} y={start + steps * step / 2 + (start === top ? 12 : 5)} anchor="end" tone={pathTone[path]}>{path}</Note>}
              </g>;
            })}
          </g>;
        })}
      </>;
    }}
  </PaddedDrawing>;
}

function WaitDrawing({ warps, spans, latency, sentence }) {
  const rowHeight = warps > 16 ? 9 : warps > 8 ? 14 : 22;
  const bottom = 26 + warps * rowHeight;
  return <PaddedDrawing height={bottom + 88} maxWidth={620} label={sentence}>
    {width => {
      const left = 44;
      const x = time => left + time * (width - left - 14) / until;
      return <>
        <Note x={0} y={14} anchor="start">{warps === 1 ? '1 warp' : `${warps} warps, one per row`}</Note>
        {spans.map(({ warp, start, end }, i) => { const y = 24 + warp * rowHeight; return <g key={i}>
          {end < until && <rect x={x(end)} y={y + rowHeight * 0.3} width={x(Math.min(until, end + latency)) - x(end)} height={rowHeight * 0.3} fill={tone.wait} fillOpacity=".45" />}
          <rect x={x(start)} y={y} width={Math.max(1.5, x(Math.min(until, end)) - x(start))} height={rowHeight - 2} fill={tone.logic} />
        </g>; })}
        <Note x={left - 6} y={bottom + 23} anchor="end">core</Note>
        <rect x={x(0)} y={bottom + 8} width={x(until) - x(0)} height="22" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} strokeDasharray="4 3" />
        {spans.map(({ start, end }) => <rect key={start} x={x(start)} y={bottom + 8} width={Math.max(1.5, x(Math.min(until, end)) - x(start))} height="22" fill={tone.good} fillOpacity=".75" />)}
        {axisLine({ x, y: bottom + 38, from: 0, to: until, ticks: [0, 300, 600, 900], unit: 'cycles' })}
      </>;
    }}
  </PaddedDrawing>;
}

export default function WarpLab() {
  const [view, setView] = useState('branch');
  const [share, setShare] = useState(16);
  const [lengthA, setLengthA] = useState(12);
  const [lengthB, setLengthB] = useState(8);
  const [sorted, setSorted] = useState(false);
  const [warps, setWarps] = useState(8);
  const [work, setWork] = useState(20);
  const [latency, setLatency] = useState(400);
  const branch = view === 'branch';
  const mixed = divergence({ share, lengthA, lengthB, sorted: false });
  const result = divergence({ share, lengthA, lengthB, sorted });
  const timing = { warps, work, latency };
  const busy = busyShare(timing);
  const sentence = branch
    ? `The two warps need ${result.steps} steps, and ${percent(result.laneUse)} of the lane time does useful work.`
    : busy === 1 ? 'Another warp is ready whenever one starts to wait, so the core never stops.' : `${warps === 1 ? 'The only warp' : `At times all ${warps} warps`} ${warps === 1 ? 'often waits' : 'wait'} for memory. The core works ${percent(busy)} of the time.`;
  return <LabInstrument className="arch-lab">
    <Segmented label="Show" value={view} options={[['branch', 'A branch'], ['wait', 'A memory wait']]} onChange={setView} />
    <PlotStage formula={branch ? `${result.steps} steps for 64 threads` : `1 + ${latency} ÷ ${work} → ${warpsNeeded(latency, work)} warps`} status={branch ? `${percent(result.laneUse)} useful` : `${percent(busy)} busy`} tone={(branch ? result.laneUse : busy) === 1 ? 'success' : 'signal'}>
      {branch ? <BranchDrawing warps={result.warps} longest={mixed.steps} sentence={sentence} /> : <WaitDrawing {...{ warps, latency, sentence }} spans={warpTimeline({ ...timing, until })} />}
    </PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={branch ? [['Path A', tone.value], ['Path B', tone.logic], ['Lane idle', tone.idle]] : [['Warp runs', tone.logic], ['Warp waits for memory', tone.wait], ['Core busy', tone.good]]} />
    {branch ? <>
      <Toggle label="Group threads that take the same path" checked={sorted} onChange={setSorted} />
      <div className="arch-controls">
        <Slider name="Threads on path A" value={share} min={1} max={warpSize - 1} format={value => `${value} of 32`} onChange={setShare} />
        <Slider name="Length of path A" value={lengthA} min={1} max={12} format={value => value === 1 ? '1 step' : `${value} steps`} onChange={setLengthA} />
        <Slider name="Length of path B" value={lengthB} min={1} max={12} format={value => value === 1 ? '1 step' : `${value} steps`} onChange={setLengthB} />
      </div>
      <Metrics items={[['Steps for both warps', result.steps], ['Lane time used', percent(result.laneUse)]]} />
    </> : <>
      <div className="arch-controls">
        <Slider name="Warps" value={warps} min={1} max={32} format={value => value === 1 ? '1 warp' : `${value} warps`} onChange={setWarps} />
        <Slider name="Work between loads" value={work} min={10} max={100} step={10} format={count('cycles')} onChange={setWork} />
        <Slider name="Memory wait" value={latency} min={100} max={800} step={50} format={count('cycles')} onChange={setLatency} />
      </div>
      <Metrics items={[['Core busy', percent(busy)], ['Warps needed to stay busy', warpsNeeded(latency, work)]]} />
    </>}
  </LabInstrument>;
}
