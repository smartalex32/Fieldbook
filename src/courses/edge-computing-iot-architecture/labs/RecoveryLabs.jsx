import React from 'react';
import { Axes, Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { Breakdown, DataTable, Range, Scope, Select, Toggle, polyline, quantity, useSettings } from './controls.jsx';
import { baseRecord, drainOrders, mergeStrategies, outagePlan, overflowPolicies, partitionScript, reconcile, spoolClasses } from './models.js';
import { releaseCases, rolloutStrategies, simulateRollout } from './ota-model.js';

const mb = value => quantity(value / 1e6, 'MB', 3);
const duration = value => value === null ? 'Cannot clear at this rate' : quantity(value, 's', 1);
const retainedInterval = window => window ? `${window[0].toFixed(2)} to ${quantity(window[1], 'h')}` : 'No retained records';

export function OutageLab(options) {
  const [settings, set] = useSettings({ outageHours: 12, spoolMb: 64, linkKbps: 256, overflow: 'newest', order: 'priority' }, options);
  const result = outagePlan(settings);
  const ceiling = Math.max(4, Math.ceil(result.capacity / 4e6) * 4);
  const end = Math.max(4, Math.ceil(result.end / 4) * 4);
  return <>
    <Scope input="Synthetic camera, alerts and normal-rate readings for one gateway. Initial queue is empty."
      model="Constant byte rates, with live traffic continuing after reconnect. When images are evicted first, the model keeps the newest part of each affected class. Reserve additional space for whole records, metadata and bursts."
      choice="Select a retention and recovery order that keeps observations and alerts useful through a long gap." />
    <div className="lab-controls">
      <Range name="Outage duration" min={0} max={36} unit="h" value={settings.outageHours} onChange={value => set('outageHours', value)} />
      <Range name="Spool capacity" min={0} max={256} step={4} unit="MB" value={settings.spoolMb} onChange={value => set('spoolMb', value)} />
      <Range name="Restored link rate" min={0} max={1024} step={16} unit="kbit/s" value={settings.linkKbps} onChange={value => set('linkKbps', value)} />
      <Select name="Overflow policy" options={overflowPolicies} value={settings.overflow} onChange={value => set('overflow', value)} />
      <Select name="Drain order" options={drainOrders} value={settings.order} onChange={value => set('order', value)} />
    </div>
    <Axes label="Gateway spool occupancy through outage and reconnect" xLabel="Elapsed time (h)" yLabel="Spool used (MB)"
      xDomain={[0, end]} xTicks={[0, end / 4, end / 2, 3 * end / 4, end]} compactXTicks={[0, end / 2, end]}
      yDomain={[0, ceiling]} yTicks={[0, ceiling / 4, ceiling / 2, 3 * ceiling / 4, ceiling]} responsive>
      {(x, y, top, bottom) => <>
        <rect x={x(0)} y={top} width={x(settings.outageHours) - x(0)} height={bottom - top}
          fill={color.blue} fillOpacity=".12" />
        <line x1={x(0)} x2={x(end)} y1={y(result.capacity / 1e6)} y2={y(result.capacity / 1e6)} stroke={color.amber} strokeDasharray="5 4" strokeWidth="2" />
        <polyline vectorEffect="non-scaling-stroke" points={polyline(result.samples.map(sample => [sample.hour, sample.backlog / 1e6]), x, y)}
          fill="none" stroke={color.blue} strokeWidth="2.5" />
        <line x1={x(settings.outageHours)} x2={x(settings.outageHours)} y1={top} y2={bottom} stroke={color.teal} strokeWidth="2" strokeDasharray="2 3" />
      </>}
    </Axes>
    <p>Solid · stored data. Horizontal dashes · capacity limit. Vertical dots · reconnect. The interval to the left of reconnect is the outage.</p>
    <Metrics items={[
      ['Model · lossless retention from empty', quantity(result.capacity / result.totalRate / 3600, 'h')],
      ['Model · stored at reconnect', mb(result.storedBytes)],
      ['Model · lost during outage', mb(result.lostBytes)],
      ['Model · drain time', duration(result.drainSeconds)],
      ['Model · delivery of retained alerts and readings', result.stored.alert + result.stored.reading === 0 ? 'None retained' : duration(result.urgentSeconds)],
    ]} />
    <figure className="edge-retention">
      <figcaption>Outage intervals retained at reconnect</figcaption>
      <p>Each track spans the outage from 0 to {quantity(settings.outageHours, 'h', 0)}. The filled segment shows what was kept.</p>
      <ul>
        {Object.entries(spoolClasses).map(([id, entry]) => {
          const window = result.retainedWindows[id];
          return <li key={id}>
            <strong>{entry.title}</strong><span>{retainedInterval(window)}</span>
            {settings.outageHours > 0 && <div className="edge-retention-track" aria-hidden="true">
              {window && <span style={{
                insetInlineStart: `${window[0] / settings.outageHours * 100}%`,
                inlineSize: `${(window[1] - window[0]) / settings.outageHours * 100}%`,
              }} />}
            </div>}
          </li>;
        })}
      </ul>
    </figure>
    <DataTable title="Inspect retained and lost payload by class"
      headers={['Class', 'Incoming rate', 'Arrived in outage', 'Retained', 'Lost', 'Retained interval during outage']}
      rows={Object.entries(spoolClasses).map(([id, entry]) => [
        entry.title, quantity(entry.rate, 'B/s', 3), mb(result.arrived[id]), mb(result.stored[id]), mb(result.lost[id]),
        retainedInterval(result.retainedWindows[id]),
      ])} />
  </>;
}

const flags = values => values === null ? 'Held for review' : [...values].sort().join(', ') || 'No flags';
const offset = value => value === null ? 'Held for review' : quantity(value, 'mm', 0);
const count = value => value === null ? 'Held for review' : value.toLocaleString('en-GB');

export function ReconciliationLab(options) {
  const [settings, set] = useSettings({ strategy: 'crdt', skewMinutes: 0 }, options);
  const { gateway, cloud, merged, converged, conflicts, countError, lostFlags } = reconcile(settings);
  return <>
    <Scope input="N07’s seven synthetic edits, including a field observation of +12 mm and a cloud estimate of +9 mm."
      model="Both replicas receive the event history at reconnect. The clock offset is fixed for the gateway across this fixture."
      choice="Choose what to merge, what to keep for review and which offset to use for active calibration." />
    <div className="lab-controls">
      <Select name="Merge strategy" options={mergeStrategies} value={settings.strategy} onChange={value => set('strategy', value)} />
      <Range name="Gateway clock offset" min={-60} max={60} step={5} unit="min" value={settings.skewMinutes} onChange={value => set('skewMinutes', value)} />
    </div>
    <ul className="edge-workloads">
      <li><strong>Observation · gateway</strong><span>Staff gauge comparison · +12 mm</span></li>
      <li><strong>Model estimate · cloud</strong><span>Nearby node comparison · +9 mm</span></li>
      <li><strong>Decision · after delivery</strong><span>{converged ? offset(merged.offset) : 'Hold for review'}</span></li>
    </ul>
    <Metrics items={[
      ['Model · merged count', count(merged.count)],
      ['Model · count lost', count(countError === null ? null : Math.abs(countError))],
      ['Model · surviving flags', flags(merged.flags)],
      ['Model · detected conflicts', conflicts.join(', ') || 'None reported'],
    ]} />
    {countError !== null && <Breakdown title="Outage observation increments after merge"
      items={[
        ['Retained', merged.count - baseRecord.count, count(merged.count - baseRecord.count), color.teal],
        ['Lost', -countError, count(-countError), color.amber],
      ]} />}
    {settings.strategy === 'crdt' && <p>Both offset claims remain available. The exercise’s policy selects the validated gauge observation. The re-added icing flag survives in the add-wins set for review alongside the technician’s evidence.</p>}
    {lostFlags.length > 0 && <p>Flags lost relative to the add-wins result · {lostFlags.join(', ')}.</p>}
    <DataTable title="Inspect replica states and merge results"
      headers={['Field', 'Gateway', 'Cloud', 'Merged']}
      rows={[
        ['Calibration offset', offset(gateway.offset), offset(cloud.offset), offset(merged.offset)],
        ['Observation count', count(baseRecord.count + gateway.count), count(baseRecord.count + cloud.count), count(merged.count)],
        ['Flags', flags(gateway.flags), flags(cloud.flags), flags(merged.flags)],
      ]} />
    <DataTable title="Inspect the edit history and clock readings"
      headers={['Elapsed time', 'Source', 'Source clock minute', 'Recorded edit']}
      rows={partitionScript.map(op => [
        quantity(op.minute, 'min', 0), op.replica, quantity(op.minute + (op.replica === 'gateway' ? settings.skewMinutes : 0), 'min', 0), op.label,
      ])} />
  </>;
}

const rolloutCounts = [
  ['Updated', 'updated', color.teal], ['Recovered to approved slot', 'recovered', color.amber],
  ['Package rejected', 'rejected', color.blue], ['Requires intervention', 'degraded', 'var(--chart-rose)'],
  ['Held on approved slot', 'held', color.muted],
];

export function OtaLab(options) {
  const [settings, set] = useSettings({ stage: 0, strategy: 'staged', release: 'healthy', rollback: true, approvedWaves: 0 }, options);
  const result = simulateRollout(settings);
  return <>
    <Scope input="A synthetic 200-device bench fleet. The cold-boot fixture fails one trial in ten."
      model="Signature failure blocks activation. A failed trial returns to the approved slot when automatic recovery is available. Staged and manual rollouts halt on a rejection or more than 2% failed trials in a wave."
      choice="Compare the number of devices exposed under all-at-once, staged and manually approved policies." />
    <div className="lab-controls">
      <Select name="Rollout policy" options={rolloutStrategies} value={settings.strategy} onChange={value => set('strategy', value)} />
      <Select name="Firmware release" options={releaseCases} value={settings.release} onChange={value => set('release', value)} />
      <Range name="Requested rollout waves" min={0} max={3} value={settings.stage} onChange={value => set('stage', value)} />
      {settings.strategy === 'manual' && <Range name="Later waves approved" min={0} max={2} value={settings.approvedWaves} onChange={value => set('approvedWaves', value)} />}
      <Toggle name="Enable automatic A/B recovery" checked={settings.rollback} onChange={value => set('rollback', value)} />
    </div>
    <div className="edge-wave-navigation">
      <button type="button" className="button" disabled={settings.stage === 0} onClick={() => set('stage', settings.stage - 1)}>Previous wave</button>
      <button type="button" className="button" disabled={settings.stage === 3} onClick={() => set('stage', settings.stage + 1)}>Next wave</button>
    </div>
    <Metrics items={rolloutCounts.map(([label, key]) => [label, result[key]])} />
    <p>{result.halted
      ? settings.strategy === 'all' ? 'The checks failed after all devices were offered the release.' : 'Gate failed. Later cohorts are held.'
      : 'No failure gate has been triggered.'}</p>
    <Breakdown title="Modelled fleet outcomes"
      items={rolloutCounts.map(([label, key, tone]) => [label, result[key], result[key], tone])} />
    <DataTable title="Inspect the rollout audit by cohort"
      headers={['Cohort', 'Fleet size', 'Attempted', 'Failed health trial', ...rolloutCounts.map(([label]) => label)]}
      rows={result.rows.map(row => [row.title, row.devices, row.attempted, row.failedTrial, ...rolloutCounts.map(([, key]) => row[key])])} />
  </>;
}
