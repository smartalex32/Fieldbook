import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { queueTrace, queueWindow } from './models.js';
import './network-labs.css';

const rate = value => value.toFixed(2) + ' Mb/s';
const whole = unit => value => value + ' ' + unit;
const amount = value => value.toFixed(2) + ' Mb';

const area = (samples, x, y, low, high) => 'M' + [
  ...samples.map(sample => `${x(sample.second)},${y(high(sample))}`),
  ...samples.toReversed().map(sample => `${x(sample.second)},${y(low(sample))}`),
].join('L') + 'Z';

/** Arrow width follows the rate, and the tank is drawn on a fixed 12 Mb scale. */
function QueueTank({ bulkRate, alertRate, capacity, buffer, sample }) {
  const thick = value => value <= 0 ? 0 : 1.6 + value * 0.9;
  const overflowing = sample.dropped > 1e-9;
  return <Drawing height={264} maxWidth={420} label={`At ${sample.second} seconds the queue holds ${amount(sample.queued)} of ${amount(buffer)}. ${amount(sample.dropped)} was dropped in the last second.`}>
    {width => {
      const tankX = width / 2 - 42;
      const base = 196;
      const px = value => value * 11;
      const limit = base - px(buffer);
      const bulkTop = base - px(sample.bulkQueued);
      const tankTop = Math.min(limit, base - 4);
      const spill = Math.min(tankTop - 4, base - 62);
      return <>
        <Label x={8} y={52} anchor="start" size={13} tone={c.accent}>alerts</Label>
        {alertRate > 0 && <Arrow x1={8} y1={66} x2={tankX - 8} y2={66} color={c.accent} width={thick(alertRate)} head={8 + alertRate} />}
        <Label x={8} y={98} anchor="start" size={13} tone={c.primary}>bulk</Label>
        {bulkRate > 0 && <Arrow x1={8} y1={118} x2={tankX - 8} y2={118} color={c.primary} width={thick(bulkRate)} head={8 + bulkRate} />}
        <path d={`M${tankX} 58V${base}H${tankX + 84}V58`} fill="none" stroke={c.axis} strokeOpacity=".35" strokeWidth="1.6" />
        <path d={`M${tankX} ${tankTop}V${base}H${tankX + 84}V${tankTop}`} fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="2.6" />
        <rect x={tankX + 3} y={bulkTop} width="78" height={px(sample.bulkQueued)} fill={c.primary} fillOpacity=".4" />
        <rect x={tankX + 3} y={bulkTop - px(sample.alertQueued)} width="78" height={px(sample.alertQueued)} fill={c.accent} fillOpacity=".55" />
        <line x1={tankX - 4} x2={tankX + 88} y1={tankTop} y2={tankTop} stroke={c.warning} strokeWidth="2.4" strokeDasharray="5 3" />
        <Label x={tankX + 42} y={tankTop - 7} size={13} tone={c.warning}>limit</Label>
        <Label x={tankX + 42} y={216} size={13}>{amount(sample.queued) + ' waiting'}</Label>
        {[[sample.alertServed, base - 40, c.accent], [sample.bulkServed, base - 13, c.primary]].map(([served, y, tone]) => served > 1e-9
          && <Arrow key={tone} x1={tankX + 90} y1={y} x2={width - 8} y2={y} color={tone} width={thick(served)} head={8 + served * 0.8} />)}
        <Label x={width - 8} y={216} anchor="end" size={13} tone={c.muted}>delivered</Label>
        {overflowing && <>
          <path d={`M${tankX + 66} ${spill}C${tankX + 74} ${spill - 24} ${tankX + 96} ${spill - 24} ${tankX + 104} ${spill - 12}`} fill="none" stroke={c.danger} strokeWidth="3" />
          <Cross x={tankX + 110} y={spill - 4} />
        </>}
        <Label x={width / 2} y={20} size={13} tone={overflowing ? c.danger : c.muted}>{overflowing ? amount(sample.dropped) + ' dropped in this second' : 'nothing dropped in this second'}</Label>
        <Label x={width / 2} y={248} size={13} tone={c.muted}>{`offered ${(bulkRate + alertRate).toFixed(0)} · can send ${capacity} Mb/s`}</Label>
      </>;
    }}
  </Drawing>;
}

export default function QueueLab({ initialBulk = 6, allowPriority = false }) {
  const [bulkRate, setBulkRate] = useState(initialBulk);
  const [alertRate, setAlertRate] = useState(1);
  const [capacity, setCapacity] = useState(8);
  const [buffer, setBuffer] = useState(4);
  const [priority, setPriority] = useState(false);
  const clock = usePlayhead({ duration: queueWindow, rate: 1, step: 1, initial: 2 });
  const second = Math.floor(clock.time + 1e-6);
  const samples = queueTrace({ bulkRate, alertRate, capacity, buffer, priority });
  const selected = samples[second];
  const overload = bulkRate + alertRate > capacity;

  return (
    <LabInstrument className="network-lab">
      <StagePair>
        <PlotStage formula="work in, work out" status={overload ? 'Overloaded' : 'Keeping up'} tone={overload ? 'danger' : 'success'}>
          <QueueTank bulkRate={bulkRate} alertRate={alertRate} capacity={capacity} buffer={buffer} sample={selected} />
        </PlotStage>
        <PlotStage formula="the same queue over time" status={'at ' + second + ' s'}>
          <Axes fitContainer height={264} label="Queued work at each second" xLabel="Elapsed time (s)" yUnit="Queued work (Mb)"
            xDomain={[0, queueWindow]} yDomain={[0, 12]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 4, 8, 12]}>
            {(x, y) => <g>
              <line x1={x(0)} x2={x(queueWindow)} y1={y(buffer)} y2={y(buffer)} stroke={c.warning} strokeWidth="2" strokeDasharray="5 3" />
              <path d={area(samples, x, y, () => 0, sample => sample.bulkQueued)} fill={c.primary} fillOpacity=".35" />
              <path d={area(samples, x, y, sample => sample.bulkQueued, sample => sample.queued)} fill={c.accent} fillOpacity=".5" />
              <polyline points={samples.map(sample => x(sample.second) + ',' + y(sample.queued)).join(' ')} fill="none" stroke={c.ink} strokeWidth="2" />
              {samples.map(sample => sample.dropped > 1e-9 && <path key={sample.second} d={`M${x(sample.second) - 4} ${y(sample.queued) - 14}l8 8m0-8l-8 8`} stroke={c.danger} strokeWidth="2.2" />)}
              <circle cx={x(second)} cy={y(selected.queued)} r="6" fill={c.accent} stroke={c.plot} strokeWidth="2" />
            </g>}
          </Axes>
        </PlotStage>
      </StagePair>
      <Legend items={[['Alerts', c.accent, 'band'], ['Bulk', c.primary, 'band'], ['Buffer limit', c.warning, 'dashed'], ['Work dropped (✕)', c.danger, 'band']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next second"
        readout={`Second ${second} of ${queueWindow}`} />
      <ControlGroup title="Load and link">
        <Slider name="Bulk offered rate" value={bulkRate} min={0} max={16} format={whole('Mb/s')} onChange={setBulkRate} />
        <Slider name="Alert offered rate" value={alertRate} min={0} max={10} format={whole('Mb/s')} onChange={setAlertRate} />
        <Slider name="Link capacity" value={capacity} min={1} max={16} format={whole('Mb/s')} onChange={setCapacity} />
        <Slider name="Buffer capacity" value={buffer} min={0} max={12} format={whole('Mb')} onChange={setBuffer} />
      </ControlGroup>
      {allowPriority && <Segmented label="Scheduler" value={priority ? 'priority' : 'shared'} onChange={value => setPriority(value === 'priority')}
        options={[['shared', 'Shared service'], ['priority', 'Alert priority']]} />}
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <Metrics items={[
          ['Backlog at ' + second + ' s', amount(selected.queued)],
          ['Dropped by ' + second + ' s', amount(selected.totalDropped)],
          ['Alert delivery in last second', rate(selected.alertServed)],
          ['Bulk delivery in last second', rate(selected.bulkServed)],
        ]} />
      </div>
      <p className="lab-caption">The initially empty queue handles constant rates in one-second intervals. Work is shared in proportion to demand or given to alerts first. Excess work after service waits in a shared buffer up to its limit. This smooth-rate model omits individual packet timing and transport feedback.</p>
    </LabInstrument>
  );
}
