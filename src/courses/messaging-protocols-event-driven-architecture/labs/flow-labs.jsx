import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { integer, Ledger, Limits, Select } from './LabControls.jsx';
import { backpressureHistory, coastal, flowPolicies, recoveryPlan } from './models.js';

const rose = 'var(--chart-rose)';
const seconds = value => typeof value === 'number' ? `${integer(value)} s` : value;
const rate = value => `${integer(value)} messages/s`;

function TimePlot({ label, samples, xTicks, xLabel, end, paths, band, limit, scale = 1, yLabel = 'Messages' }) {
  const height = Math.max(1, limit ?? 0, ...samples.flatMap(row => paths.map(path => row[path.field]))) / scale;
  const ceiling = Math.ceil(height / 4) * 4;
  return <Axes responsive label={label} xLabel={xLabel} yLabel={yLabel} xTicks={xTicks}
    yTicks={[0, ceiling / 2, ceiling]} xDomain={[0, end]} yDomain={[0, ceiling]}>
    {(x, y, top, bottom) => <>
      {band && <rect x={x(band[0])} width={x(band[1]) - x(band[0])} y={top} height={bottom - top} fill="var(--accent-soft)" />}
      {limit != null && <line x1={x(0)} x2={x(end)} y1={y(limit / scale)} y2={y(limit / scale)}
        stroke={color.amber} strokeDasharray="2 5" strokeWidth="2" />}
      {paths.map(({ field, tone, dash }) => <polyline key={field} fill="none" stroke={tone} strokeWidth="2.4"
        strokeDasharray={dash} points={samples.map(row => `${x(row.time)},${y(row[field] / scale)}`).join(' ')} />)}
    </>}
  </Axes>;
}

function ReplayReadout({ rows }) {
  const [tick, setTick] = useState(10);
  const { positions } = rows[tick];
  const markers = [
    ['Retention floor', positions.floor], ['Committed next offset', positions.committed],
    ['Replay start', positions.cursor], ['Log end', positions.logEnd],
  ];
  const end = Math.max(1, positions.logEnd);
  return <>
    <Slider name="Replay ledger time" value={tick} min={0} max={rows.length - 1} onChange={setTick} format={seconds} />
    <ul className="messaging-bars" aria-label="Log positions before service in the selected tick">
      {markers.map(([label, value]) => <li key={label}>
        <strong>{label} · {integer(value)}</strong>
        <meter min={0} max={end} value={value} aria-label={label} />
      </li>)}
    </ul>
    <p className="messaging-ledger">{positions.expired > 0
      ? `${integer(positions.expired)} uncommitted positions are below the retention floor. Resume at the floor and report the gap.`
      : 'The committed position is still readable. Replay can start there.'}</p>
  </>;
}

export function Backpressure() {
  const [scenario, setScenario] = useState('mismatch');
  const [policy, setPolicy] = useState('drop');
  const [producerRate, setProducerRate] = useState(120);
  const [consumerRate, setConsumerRate] = useState(80);
  const [cap, setCap] = useState(200);
  const [offSeconds, setOffSeconds] = useState(6);
  const [retained, setRetained] = useState(2000);
  const { rows, metrics } = backpressureHistory({ scenario, policy, producerRate, consumerRate, cap, offSeconds, retained });
  const disconnect = scenario === 'disconnect';
  const log = policy === 'log';
  return <>
    <div className="messaging-controls">
      <Select label="Scenario" value={scenario} options={{ mismatch: 'Constant rates', disconnect: 'Disconnect and catch up' }} onChange={setScenario} />
      <Select label="Storage or admission policy" value={policy} options={flowPolicies} onChange={setPolicy} />
      <Slider name="Offered producer rate" value={producerRate} min={20} max={200} step={10} onChange={setProducerRate} format={rate} />
      <Slider name="Consumer service rate" value={consumerRate} min={20} max={200} step={10} onChange={setConsumerRate} format={rate} />
      {log
        ? <Slider name="Retained log records" value={retained} min={200} max={2000} step={200} onChange={setRetained} format={v => `${integer(v)} records`} />
        : <Slider name="Queue capacity" value={cap} min={20} max={400} step={20} onChange={setCap} format={v => `${integer(v)} messages`} />}
      {disconnect && <Slider name="Disconnect duration" value={offSeconds} min={0} max={15} onChange={setOffSeconds} format={seconds} />}
    </div>
    <TimePlot label="Backlog is a solid line. Cumulative lost messages use dashes. The optional dotted line is the queue limit."
      samples={rows.map(row => ({ time: row.t, depth: row.depth, lost: row.cumulativeDropped ?? 0 }))} xTicks={[0, 5, 10, 15, 20, 25, 30]}
      xLabel="Elapsed time (s)" end={30} band={disconnect && offSeconds > 0 ? [5, 5 + offSeconds] : null} limit={log ? null : cap}
      paths={[{ field: 'depth', tone: color.lime }, { field: 'lost', tone: rose, dash: '6 4' }]} />
    <Legend items={[
      ['Solid · backlog', color.lime], ['Dashed · cumulative loss', rose],
      ...(!log ? [['Dotted · queue capacity', color.amber]] : []),
      ...(disconnect && offSeconds > 0 ? [['Shaded · offline', 'var(--accent-soft)']] : []),
    ]} />
    <Metrics items={[
      ['Time to queue capacity', seconds(metrics.saturation)], ['Peak backlog', integer(metrics.peak)],
      ['Dropped or expired', integer(metrics.dropped)], ['Throttled offers', integer(metrics.throttled)],
      ['Mean delivered rate', rate(metrics.throughput)],
      ...(disconnect ? [['Reconnect backlog', integer(metrics.reconnectBacklog)], ['Catch-up without further loss', seconds(metrics.catchUp)],
        ['Backlog cleared in run', metrics.elapsedToClear == null ? 'Still pending' : seconds(metrics.elapsedToClear)]] : []),
    ]} />
    {log && <ReplayReadout rows={rows} />}
    <Ledger title="Inspect the one-second ledger" headings={['Time (s)', 'Link', 'Offered', 'Delivered', 'Throttled', 'Lost this tick', 'Backlog']}
      rows={rows.map(row => [row.t, row.offline ? 'OFFLINE' : 'ONLINE', row.produced,
        row.delivered, row.throttled, row.dropped, row.depth])} />
    {log && <Ledger title="Inspect all replay positions" headings={['Time (s)', 'Floor', 'Committed', 'Replay start', 'Log end']}
      rows={rows.map(({ t, positions }) => [t, positions.floor, positions.committed, positions.cursor, positions.logEnd])} />}
    <Limits>Thirty one-second steps. Arrivals come before service inside a log tick. Bounded queues admit and serve work within the same interval. Throttled offers stay upstream and are counted separately. Catch-up estimates reserve service for continuing live arrivals, exclude the upstream backlog and assume no further expiry. The observed backlog can clear sooner if records expire. In the retained log, return starts from the first readable position and reports expired records.</Limits>
  </>;
}

export function Recovery() {
  const [outageHours, setOutage] = useState(6);
  const [bufferHours, setBuffer] = useState(12);
  const [linkKbps, setLink] = useState(1000);
  const result = recoveryPlan({ outageHours, bufferHours, linkKbps });
  const end = Math.max(1, Math.ceil(result.series.at(-1).hour));
  return <>
    <div className="messaging-controls">
      <Slider name="Outage duration" value={outageHours} min={0} max={24} onChange={setOutage} format={v => `${v} h`} />
      <Slider name="Gateway buffer at normal rate" value={bufferHours} min={0} max={24} onChange={setBuffer} format={v => `${v} h`} />
      <Slider name="Restored link capacity" value={linkKbps} min={0} max={2000} step={25} onChange={setLink} format={v => `${integer(v)} kbit/s`} />
    </div>
    <TimePlot label="Gateway backlog during outage and after service returns"
      samples={result.series.map(row => ({ time: row.hour, backlog: row.backlog }))} limit={result.capacity} xTicks={[0, ...[6, 12, 24, 36].filter(hour => hour < end), end]}
      xLabel="Elapsed time (h)" yLabel="Messages (millions)" end={end} scale={1_000_000} band={outageHours > 0 ? [0, outageHours] : null}
      paths={[{ field: 'backlog', tone: color.lime }]} />
    <Legend items={[[ 'Solid · stored backlog', color.lime ], [ 'Dotted · spool capacity', color.amber ], [ 'Shaded · outage', 'var(--accent-soft)' ]]} />
    <Metrics items={[
      ['Stored at reconnect', `${integer(result.storedBytes)} B`], ['Lost during outage', `${integer(result.lost)} messages`],
      ['Usable link rate', rate(result.linkRate)], ['Spare rate', rate(result.spare)],
      ['Drain time', result.drainSeconds === null ? 'Does not catch up' : seconds(result.drainSeconds)],
      ['Lost after reconnect in plot', `${integer(result.lostAfterReconnect)} messages`],
    ]} />
    <Ledger title="Inspect the recovery timeline" headings={['Time (h)', 'Stored backlog (messages)', 'Lost since reconnect (messages)']}
      rows={result.series.map(row => [row.hour, integer(row.backlog), integer(row.reconnectLoss)])} />
    <Limits>{coastal.rate} messages/s of {coastal.messageBytes} B each. The same spool limit applies throughout the run. Once full, the gateway drops new arrivals that service cannot carry and counts them separately. The plot covers at most 48 hours. Service counts payload only and readings continue during drain.</Limits>
  </>;
}
