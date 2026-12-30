import React, { useState } from 'react';
import { Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { estimateStorage, storageFixtures, storageTicks } from './models.js';
import {
  chartFrame, danger, SystemLab, ink, muted, plotFill, SectionPlot, secondary, Select, signal, T, Takeaway, violet, wave,
} from '../../../components/lab/SystemPlot.jsx';

const quantity = (value, unit) => fixed(value, Number.isInteger(value) ? 0 : 2) + ' ' + unit;
const sizes = Array.from({ length: 41 }, (_, index) => 2 ** (index * 8 / 40));
const compact = value => value === 1000000 ? '1M' : value >= 1000 ? +(value / 1000).toFixed(1) + 'k' : value >= 1 ? fixed(value, 0) : fixed(value, value >= 0.1 ? 1 : 2);
const sizeTicks = [1, 4, 16, 64, 256].map(value => [value, value + ' kB']);
const narrowSizeTicks = [1, 4, 16, 64, 256].map(value => [value, String(value)]);

const limitNames = {
  ops: 'Device operation rate',
  inFlight: 'In-flight operations / service time',
  bytes: 'Byte path',
};

/** The three ceilings as operations per second at a given request size. */
function ceilings(fixture, inFlight, sizeKB) {
  const { serviceMs, maxOpsPerSecond, maxMBPerSecond } = storageFixtures[fixture];
  return { ops: maxOpsPerSecond, inFlight: inFlight * 1000 / serviceMs, bytes: maxMBPerSecond * 1000 / sizeKB };
}

const tones = { ops: signal, inFlight: violet, bytes: secondary };
const dashes = { ops: '7 4', inFlight: '3 3', bytes: '9 3 2 3' };

function CeilingPlot({ fixture, inFlight, requestKB, result, bytes }) {
  const unit = bytes ? 'MB/s' : 'ops/s';
  const convert = (opsPerSecond, sizeKB) => bytes ? opsPerSecond * sizeKB / 1000 : opsPerSecond;
  const ticks = bytes ? storageTicks.bytes : storageTicks.ops;
  const yDomain = [ticks[0], ticks.at(-1)];
  const yTicks = ticks.map(value => [value, compact(value)]);
  const current = convert(result.opsPerSecond, requestKB);
  return <SectionPlot height={238}
    label={`${bytes ? 'Byte rate' : 'Operation rate'} against request size on logarithmic axes. The achievable envelope is the lowest of the operation, in-flight and byte-path ceilings. At ${requestKB} kB it is ${quantity(current, unit)}.`}>
    {width => {
      const { frame, sx, sy, box } = chartFrame({
        width, height: 238, left: 46,
        x: { domain: [1, 256], log: true, ticks: width < 420 ? narrowSizeTicks : sizeTicks, title: width < 420 ? 'Size in kB (log scale)' : 'Request size (log scale)' },
        y: { domain: yDomain, log: true, ticks: yTicks, title: unit + ' (log scale)' },
      });
      const clamp = value => Math.min(box.bottom, Math.max(box.top, value));
      const line = key => sizes.map((size, index) => (index ? 'L' : 'M') + sx(size).toFixed(1) + ' ' + clamp(sy(convert(ceilings(fixture, inFlight, size)[key], size))).toFixed(1)).join('');
      const envelope = sizes.map((size, index) => {
        const limits = ceilings(fixture, inFlight, size);
        return (index ? 'L' : 'M') + sx(size).toFixed(1) + ' ' + clamp(sy(convert(Math.min(...Object.values(limits)), size))).toFixed(1);
      }).join('');
      const px = sx(requestKB);
      const py = sy(current);
      const anchor = px > box.right - 110 ? 'end' : 'start';
      return <>
        {frame}
        <path d={envelope + `L${box.right} ${box.bottom}L${box.left} ${box.bottom}Z`} fill={wave} fillOpacity=".1" />
        {Object.keys(tones).map(key => <path key={key} d={line(key)} fill="none" stroke={tones[key]} strokeWidth="1.8" strokeDasharray={dashes[key]} />)}
        <path d={envelope} fill="none" stroke={wave} strokeWidth="3" strokeLinejoin="round" />
        <line x1={px} x2={px} y1={box.top} y2={box.bottom} stroke={ink} strokeOpacity=".35" strokeDasharray="2 3" />
        <circle cx={px} cy={py} r="5.5" fill={wave} stroke={plotFill} strokeWidth="2.5" />
        <T x={px + (anchor === 'end' ? -9 : 9)} y={Math.max(box.top + 12, py - 9)} anchor={anchor} tone={ink} weight={650}>{quantity(+fixed(current, current < 10 ? 2 : 0), unit)}</T>
      </>;
    }}
  </SectionPlot>;
}

function BottleneckGauge({ fixture, inFlight, requestKB, result }) {
  const limits = ceilings(fixture, inFlight, requestKB);
  const rows = Object.entries(limits);
  return <SectionPlot height={rows.length * 34 + 16}
    label={'Share of each ceiling used: ' + rows.map(([key, value]) => `${limitNames[key]} ${fixed(100 * result.opsPerSecond / value, 0)}%`).join(', ')}>
    {width => {
      const left = width < 420 ? 118 : Math.min(190, width * 0.42);
      const right = width - 52;
      return rows.map(([key, value], index) => {
        const share = result.opsPerSecond / value;
        const y = 10 + index * 34;
        const binding = share > 0.9999;
        return <g key={key}>
          <T x={4} y={y + 15} tone={binding ? ink : muted} weight={binding ? 700 : 500} size={width < 420 ? 11 : 11.5}>
            {(width < 420 ? { ops: 'Op-rate ceiling', inFlight: 'In flight ÷ time', bytes: 'Byte path' }
              : { ops: 'Operation-rate ceiling', inFlight: 'In flight ÷ service time', bytes: 'Byte-path ceiling' })[key]}
          </T>
          <rect x={left} y={y + 4} width={right - left} height="14" rx="3" fill={muted} fillOpacity=".12" />
          <rect x={left} y={y + 4} width={(right - left) * Math.min(1, share)} height="14" rx="3" fill={tones[key]} fillOpacity={binding ? 0.9 : 0.45} />
          <T x={width - 4} y={y + 15} anchor="end" tone={binding ? danger : muted} weight={650} size={11.5}>{fixed(100 * share, 0)}%</T>
        </g>;
      });
    }}
  </SectionPlot>;
}

export function StorageLab() {
  const [fixture, setFixture] = useState('block');
  const [requestKB, setRequestKB] = useState(4);
  const [inFlight, setInFlight] = useState(1);
  const { serviceMs, maxOpsPerSecond, maxMBPerSecond } = storageFixtures[fixture];
  const result = estimateStorage(fixture, requestKB, inFlight);
  const props = { fixture, inFlight, requestKB, result };
  return <SystemLab>
    <PlotStage formula="rate = min(ops ceiling, in flight ÷ service time, bytes ÷ size)"
      status={'Limit · ' + result.limits.join(' + ').replace('In-flight operations / service time', 'concurrency')}
      tone={result.limits.includes('Byte path') ? 'signal' : 'primary'}
      captionLeft={`${storageFixtures[fixture].label}: ${serviceMs} ms · ${maxOpsPerSecond} ops/s · ${maxMBPerSecond} MB/s`}
      captionRight="Log–log axes">
      <div className="lab-dual-stage">
        <CeilingPlot {...props} />
        <CeilingPlot {...props} bytes />
      </div>
    </PlotStage>
    <Legend items={[['Achievable rate (lowest ceiling)', wave], ['Operation-rate ceiling', signal, 'dashed'],
      ['In flight ÷ service time', violet, 'dotted'], ['Byte-path ceiling', secondary, 'dashdot']]} />
    <BottleneckGauge {...props} />
    <ControlGroup title="Storage workload">
      <Select name="Storage type" value={fixture} onChange={setFixture}
        options={Object.entries(storageFixtures).map(([id, item]) => [id, item.label])} />
      <Slider name="Request size (kB)" value={requestKB} min={1} max={256} onChange={setRequestKB} format={v => quantity(v, 'kB')} />
      <Slider name="Operations in flight" value={inFlight} min={1} max={32} onChange={setInFlight} />
    </ControlGroup>
    <p>Device limits · {serviceMs} ms service time, {maxOpsPerSecond} ops/s, {maxMBPerSecond} MB/s.</p>
    <div aria-live="polite"><Metrics items={[
      ['Estimated operation rate', quantity(result.opsPerSecond, 'ops/s'), 'primary'],
      ['Estimated byte rate', quantity(result.mbPerSecond, 'MB/s')],
      ['Limiting resources', result.limits.join(' and '), result.limits.includes('Byte path') ? 'signal' : undefined],
    ]} /></div>
    <Takeaway>{result.limits.length > 1 ? 'Several limits coincide. Lifting only one leaves the others in place.' : result.limits.includes('Byte path') ? 'The link is full. More operations in flight cannot move extra bytes.' : result.limits.includes('Device operation rate') ? 'The device is at its operation limit. Adding more work in flight cannot increase that rate.' : 'The number in flight limits this run. Overlap more operations to raise the rate until another limit takes over.'}</Takeaway>
    <p className="lab-caption">These synthetic ceilings use equal-size requests and fixed mean service time. Queueing and overhead can reduce observed rates.</p>
  </SystemLab>;
}
