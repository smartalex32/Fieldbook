import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, tone } from '../figures/parts.jsx';
import { halfBuffers, sampleMs } from './dma-model.js';
import './emb-labs.css';

const horizon = 12;
const cells = 16;
const ms = value => value.toFixed(2) + ' ms';

function BufferDrawing({ run, samples, time }) {
  const pass = Math.floor(time / run.fill + 1e-9);
  const written = (time - pass * run.fill) / run.fill * cells;
  const read = run.reads.find(({ from, to }) => from <= time && time < to);
  // The DMA may already have left this half again, so count what it has replaced since it came back.
  const spoiled = read && time > read.reuse ? Math.min(cells, (time - read.reuse) / run.fill * cells) : 0;
  const label = `The DMA is filling half ${'AB'[pass % 2]}. ${read ? `The CPU is using half ${read.half}.` : 'The CPU is not using either half.'}${spoiled ? ' Part of what it is using has been overwritten.' : ''}`;
  return <Drawing height={308} label={label}>
    {width => {
      const x = value => 46 + value * (width - 62) / horizon;
      const side = Math.min(300, (width - 28) / 2);
      const left = [width / 2 - side - 6, width / 2 + 6];
      const cell = side / cells;
      return <>
        {['A', 'B'].map((half, index) => {
          const filling = pass % 2 === index;
          const using = read?.half === half;
          const mixed = using && spoiled > 0;
          return <g key={half}>
            <Label x={left[index] + side / 2} y={16} size={13}>{`half ${half}`}</Label>
            {Array.from({ length: cells }, (_, position) => {
              const fresh = filling ? position < written : pass > index;
              const replaced = mixed && position < spoiled;
              const color = replaced ? tone.fault : fresh || filling && pass > 1 ? tone.store : c.axis;
              return <rect key={position} x={left[index] + position * cell} y="44" width={cell} height="32" fill={color}
                fillOpacity={replaced ? 0.55 : fresh ? 0.34 : 0.06} stroke={color} />;
            })}
            {filling && <>
              <path d={`M${left[index] + Math.min(cells, written) * cell} 40v40`} stroke={tone.hardware} strokeWidth="3.4" />
              <Label x={left[index] + side / 2} y={37} size={13} tone={tone.hardware}>DMA writes</Label>
            </>}
            {using && <>
              <rect x={left[index] - 2} y="42" width={side + 4} height="36" fill="none" stroke={tone.cpu} strokeWidth="3" rx="3" />
              <Label x={left[index] + side / 2} y={96} size={13} tone={mixed ? tone.fault : tone.cpu}>{!mixed ? 'CPU uses it' : spoiled < cells ? 'old and new mixed' : 'all overwritten'}</Label>
            </>}
          </g>;
        })}
        <Label x={width / 2} y={116} size={13} tone={c.muted}>{`each cell is ${samples / cells} samples`}</Label>
        <Label x={38} y={158} anchor="end" size={13}>DMA</Label>
        {run.fills.map(({ half, from, to }) => <Bar key={from} x={x(from)} y={140} w={x(Math.min(horizon, to)) - x(from)} h={28} color={tone.hardware} label={x(to) - x(from) > 20 && to <= horizon ? half : undefined} />)}
        <Label x={38} y={206} anchor="end" size={13}>CPU</Label>
        {run.reads.filter(({ from }) => from < horizon).map(({ half, from, to, reuse }) => <g key={from}>
          <Bar x={x(from)} y={188} w={x(Math.min(horizon, to)) - x(from)} h={28} color={tone.cpu} label={x(to) - x(from) > 16 && to <= horizon ? half : undefined} />
          {to > reuse + 1e-9 && Math.max(from, reuse) < horizon && <>
            <rect x={x(Math.max(from, reuse))} y="188" width={Math.max(3, x(Math.min(horizon, to)) - x(Math.max(from, reuse)))} height="28" fill={tone.fault} />
            <Cross x={x(Math.max(from, reuse)) + 4} y={228} size={5} />
          </>}
        </g>)}
        {run.fills.slice(1).map(({ from }) => <line key={from} x1={x(from)} x2={x(from)} y1="134" y2="222" stroke={tone.wait} strokeWidth="1.6" strokeDasharray="4 3" />)}
        <line x1={x(time)} x2={x(time)} y1="130" y2="240" stroke={c.ink} strokeWidth="2.4" />
        <path d={`M${x(time) - 6} 126h12l-6 9Z`} fill={c.ink} />
        <Axis x={x} y={244} ticks={[0, 4, 8, 12]} unit="time (ms)" />
      </>;
    }}
  </Drawing>;
}

export default function DmaLab() {
  const [samples, setSamples] = useState(256);
  const [delay, setDelay] = useState(0);
  const clock = usePlayhead({ duration: horizon, rate: 0.8, step: 0.4, initial: 5.2 });
  const run = halfBuffers({ samples, delay, horizon });
  const safe = run.spare >= -1e-9;
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula="two halves of one buffer" status={safe ? 'In time' : 'Too late'} tone={safe ? 'success' : 'danger'}>
        <BufferDrawing run={run} samples={samples} time={clock.time} />
      </PlotStage>
      <Legend items={[['DMA', tone.hardware, 'band'], ['CPU', tone.cpu, 'band'], ['Stored samples', tone.store, 'band'], ['Halves swap', tone.wait, 'dashed'], ['Overwritten while in use (✕)', tone.fault, 'band']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next 0.4 ms" readout={ms(clock.time)} />
      <ControlGroup title="Buffer and delay">
        <Slider name="CPU start delay" value={delay} min={0} max={2} step={0.1} format={value => value.toFixed(1) + ' ms'} onChange={setDelay} />
        <Segmented label="Samples in each half" value={samples} onChange={setSamples} options={[[128, '128'], [256, '256'], [512, '512']]} />
      </ControlGroup>
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="emb-event">{safe ? `The CPU finishes ${ms(Math.abs(run.spare))} before the DMA comes back to the same half.`
          : `The CPU finishes ${ms(-run.spare)} too late. By then ${run.overwritten} samples it is still using have been replaced.`}</p>
        <Metrics items={[['Time to fill a half', ms(run.fill)], ['CPU work on a half', ms(run.work)], ['Spare time', ms(run.spare)], ['Samples overwritten in use', run.overwritten]]} />
      </div>
      <p className="lab-caption">One sample of 2 bytes arrives every {sampleMs} ms. Both halves together take {samples * 4} bytes. Larger halves leave more spare time, but each result comes later.</p>
    </LabInstrument>
  );
}
