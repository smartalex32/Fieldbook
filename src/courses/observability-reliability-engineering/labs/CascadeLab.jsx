import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { danger, ink, Ledger, secondary, signal, SystemLab, Takeaway, wave } from '../../../components/lab/SystemPlot.jsx';
import { cascade } from './models.js';

const columns = [['attempts', wave], ['served', secondary], ['dropped', danger]];
const intervals = Array.from({ length: 8 }, (_, index) => index + 1);

export default function CascadeLab() {
  const [demand, setDemand] = useState(12);
  const [capacity, setCapacity] = useState(8);
  const [waitingSlots, setWaitingSlots] = useState(4);
  const [retry, setRetry] = useState(false);
  const rows = cascade({ demand, capacity, waitingSlots, retry, intervals: intervals.length });
  const sum = key => rows.reduce((total, row) => total + row[key], 0);
  const drops = sum('dropped');
  const last = rows.at(-1);
  const peak = 40; // At most twenty fresh attempts and twenty retries.
  const step = Math.ceil(peak / 20) * 5;

  return <SystemLab>
    <PlotStage formula="attempts = new + retries" status={drops ? drops + ' dropped' : 'No drops'}
      tone={drops ? 'danger' : 'success'} captionLeft="Bars show activity during each interval." captionRight="Dots show work still waiting.">
      <Axes label="Attempts, service completions and admission drops by interval, with the remaining queue and waiting room limit" fitContainer
        xLabel="Interval" yUnit="Operation count" xDomain={[0.5, 8.5]} yDomain={[0, 4 * step]}
        xTicks={intervals} compactXTicks={intervals} yTicks={[0, step, 2 * step, 3 * step, 4 * step]}>
        {(x, y) => <>
          {rows.flatMap((row, index) => columns.map(([key, tone], column) => {
            const start = index + 1 + (column - 1) * 0.23;
            return <rect key={index + key} x={x(start - 0.10)} width={x(start + 0.10) - x(start - 0.10)}
              y={y(row[key])} height={y(0) - y(row[key])} fill={tone} fillOpacity=".82">
              <title>{`Interval ${index + 1}, ${key}: ${row[key]}`}</title>
            </rect>;
          }))}
          <line x1={x(0.5)} x2={x(8.5)} y1={y(waitingSlots)} y2={y(waitingSlots)} stroke={signal} strokeWidth="2" strokeDasharray="7 4" />
          <polyline points={rows.map((row, index) => x(index + 1) + ',' + y(row.queued)).join(' ')} fill="none" stroke={ink} strokeWidth="2" />
          {rows.map((row, index) => <circle key={index} cx={x(index + 1)} cy={y(row.queued)} r="4" stroke={ink} strokeWidth="2" fill="var(--plot)" />)}
        </>}
      </Axes>
      <Legend items={[['Attempts (left)', wave], ['Served (centre)', secondary], ['Drops (right)', danger],
        ['Waiting', ink, 'marker'], ['Waiting room', signal, 'dashed']]} />
    </PlotStage>
    <ControlGroup title="Arrival and admission">
      <Slider name="New requests per interval" value={demand} min={0} max={20} onChange={setDemand} />
      <Slider name="Service slots per interval" value={capacity} min={0} max={20} onChange={setCapacity} />
      <Slider name="Waiting room" value={waitingSlots} min={0} max={12} format={value => `${value} ${value === 1 ? 'slot' : 'slots'}`} onChange={setWaitingSlots} />
      <ChipToggle label="Retry fresh drops once" checked={retry} onChange={setRetry} />
    </ControlGroup>
    <Metrics items={[
      ['Total attempts', sum('attempts')], ['Total served', sum('served')],
      ['Total admission drops', drops], ['Waiting after last interval', last.queued],
    ]} />
    <Takeaway>{`${demand * rows.length} new requests and ${sum('retries')} ${sum('retries') === 1 ? 'retry' : 'retries'} produced ${sum('attempts')} attempts. `}
      {drops ? 'The waiting room cannot absorb all the excess work.' : 'Every attempt found a service slot or room to wait.'}</Takeaway>
    <Ledger label="Inspect interval counts" columns={['Interval', 'New', 'Retries', 'Served', 'Drops', 'Waiting']}
      rows={rows.map((row, index) => [index + 1, demand, row.retries, row.served, row.dropped, row.queued])} />
    <p className="lab-caption">Previously admitted work is served first. Fresh work has priority over retries. Only fresh drops can retry once in the next interval. The replay stops after eight intervals. A single request can count as two drops if its retry also fails.</p>
  </SystemLab>;
}
