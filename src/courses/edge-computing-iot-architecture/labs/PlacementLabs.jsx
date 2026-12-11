import React from 'react';
import { Axes, Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { Breakdown, DataTable, Range, Scope, Select, Toggle, percent, polyline, quantity, useSettings } from './controls.jsx';
import { basin, defaultPlacement, latencyComparison, latencyCurve, offlineModes, placementPlan, tiers, workloads } from './models.js';

function deadlineStatus(row) {
  if (!row.feasible) return 'Infeasible';
  if (row.meets === null) return 'Fresh inputs unavailable';
  if (row.latency === null) return 'Delivery blocked';
  return row.meets ? 'Meets deadline' : 'Misses deadline';
}

export function PlacementLab(options) {
  const [settings, set] = useSettings({
    placement: defaultPlacement, linkKbps: basin.backhaulKbps, rttMs: basin.rttMs,
    outage: false, pricePerGb: basin.pricePerGb,
  }, options);
  const plan = placementPlan(settings);
  const trigger = plan.rows.find(row => row.id === 'trigger');
  return <>
    <Scope input="A synthetic 3 s field radio hop and fixed workload sizes and compute times."
      model="Connected latency sums hops and compute and omits queueing. Traffic uses normal daily arrivals. During an outage, the queued rate is the amount that would need storage before any eviction."
      choice="Compare the connected deadline with what the same placement can deliver while disconnected." />
    <div className="lab-controls">
      {Object.entries(workloads).map(([id, { title }]) => (
        <Select key={id} name={title} value={settings.placement[id]} options={tiers}
          onChange={tier => set('placement', { ...settings.placement, [id]: tier })} />
      ))}
      <Range name="Backhaul rate" value={settings.linkKbps} onChange={value => set('linkKbps', value)} min={32} max={5000} step={8} unit="kbit/s" />
      <Range name="Backhaul round-trip time" value={settings.rttMs} onChange={value => set('rttMs', value)} min={40} max={800} step={40} unit="ms" />
      <Range name="Backhaul price" value={settings.pricePerGb} onChange={value => set('pricePerGb', value)} min={0} max={40} unit="units/GB" />
      <Toggle name="Backhaul outage" checked={settings.outage} onChange={value => set('outage', value)} />
    </div>
    <Metrics items={[
      ['Model · trigger latency', trigger.latency === null ? 'Delivery blocked' : quantity(trigger.latency, 's', 3)],
      [plan.outage ? 'Model · backhaul payload sent' : 'Model · daily payload demand', quantity(plan.bytesPerDay / 1e6, 'MB/day', 3)],
      ...(plan.outage ? [['Model · payload awaiting backhaul', quantity(plan.queuedBytesPerDay / 1e6, 'MB/day', 3)]]
        : [['Model · link share', percent(plan.utilisation)], ['Model · 30-day transfer cost', quantity(plan.monthlyCost, 'units')]]),
    ]} />
    <p>{plan.outage ? 'Backhaul down. Compare actions that can continue with results that need the link.' : 'Backhaul up. Compare the five workloads with their deadlines.'}</p>
    <div className="edge-tiers">
      {Object.entries(tiers).map(([tier, label]) => {
        const assigned = plan.rows.filter(row => row.tier === tier);
        return <section key={tier} className="edge-tier">
          <h3>{label}</h3>
          {assigned.length ? <ul>{assigned.map(row => <li key={row.id}>
            <strong>{row.title}</strong>
            <span>{row.feasible ? deadlineStatus(row) : row.reason}</span>
            {row.feasible && plan.outage && <span>{offlineModes[row.offline]}</span>}
          </li>)}</ul> : <p>No workloads assigned.</p>}
        </section>;
      })}
    </div>
    <Breakdown title={plan.outage ? 'Payload awaiting backhaul by workload' : 'Daily backhaul payload by workload'}
      items={plan.rows.filter(row => row.feasible).map(row => {
        const megabytes = (plan.outage ? row.queuedBytesPerDay : row.bytesPerDay) / 1e6;
        return [row.title, megabytes, quantity(megabytes, 'MB/day', 3), row.id === 'smoke' ? color.blue : color.teal];
      })} />
    <DataTable title="Inspect workload budgets and outage behaviour"
      headers={['Workload', 'Placement', 'Deadline', 'Connected time', 'Current delivery time', 'Deadline check', 'Current link payload per day', 'Awaiting backhaul per day']}
      rows={plan.rows.map(row => [row.title, tiers[row.tier], quantity(workloads[row.id].deadline, 's', 0),
        quantity(row.onlineLatency, 's', 3), row.latency === null && row.feasible ? 'Blocked' : quantity(row.latency, 's', 3),
        deadlineStatus(row), quantity(row.bytesPerDay / 1e6, 'MB', 3), quantity(row.queuedBytesPerDay / 1e6, 'MB', 3)])} />
  </>;
}

export function LatencyLab(options) {
  const [settings, set] = useSettings({ payloadKb: 120, linkKbps: 1000, rttMs: 120, background: 0, localMs: 800, cloudMs: 50 }, options);
  const comparison = latencyComparison(settings);
  const points = latencyCurve(settings);
  const remotePoints = points.filter(point => point.remote !== null);
  const maximum = Math.ceil(Math.max(...remotePoints.map(point => point.remote), comparison.local));
  const chartMax = maximum <= 4 ? 4 : Math.ceil(maximum / 4) * 4;
  const cloudTime = value => value === null
    ? comparison.saturated ? 'No finite mean at saturation' : 'Link unavailable'
    : quantity(value, 's', 3);
  const parts = [
    ['Payload transmission', comparison.transmit, color.blue],
    ['Mean waiting', comparison.wait, color.amber],
    ['Network round trip', settings.rttMs / 1000, color.teal],
    ['Cloud compute', settings.cloudMs / 1000, color.lime],
  ];
  return <>
    <Scope input="Synthetic payload size, available link rate, round-trip time and inference times."
      model="The remote path adds a mean queue wait assuming a simple random-arrival model. Real cellular delays vary and can spike."
      choice="Choose a place for inference that meets the deadline with margin when the path is busy." />
    <div className="lab-controls">
      <Range name="Image payload" min={10} max={300} step={10} unit="kB" value={settings.payloadKb} onChange={value => set('payloadKb', value)} />
      <Range name="Backhaul rate" min={100} max={5000} step={100} unit="kbit/s" value={settings.linkKbps} onChange={value => set('linkKbps', value)} />
      <Range name="Round-trip time" min={0} max={800} step={10} unit="ms" value={settings.rttMs} onChange={value => set('rttMs', value)} />
      <Range name="Background utilisation" min={0} max={0.9} step={0.05} digits={2} unit="fraction" value={settings.background} onChange={value => set('background', value)} />
      <Range name="Gateway inference" min={50} max={2000} step={50} unit="ms" value={settings.localMs} onChange={value => set('localMs', value)} />
      <Range name="Cloud inference" min={10} max={500} step={10} unit="ms" value={settings.cloudMs} onChange={value => set('cloudMs', value)} />
    </div>
    <Axes label="Gateway and cloud latency across link rates" xLabel="Link rate (kbit/s)" yLabel="Latency (s)"
      xDomain={[100, 5000]} xTicks={[100, 1000, 2000, 3000, 4000, 5000]} compactXTicks={[100, 2500, 5000]}
      yDomain={[0, chartMax]} yTicks={[0, chartMax / 4, chartMax / 2, chartMax * 3 / 4, chartMax]} responsive>
      {(x, y) => <>
        {remotePoints.length > 0 && <polyline vectorEffect="non-scaling-stroke" points={polyline(remotePoints.map(point => [point.linkKbps, point.remote]), x, y)}
          stroke={color.blue} strokeDasharray="6 4" strokeWidth="2.5" fill="none" />}
        <line x1={x(100)} x2={x(5000)} y1={y(comparison.local)} y2={y(comparison.local)} stroke={color.teal} strokeWidth="2.5" />
        {comparison.remote !== null && <circle cx={x(settings.linkKbps)} cy={y(comparison.remote)} r={4} fill={color.blue} />}
      </>}
    </Axes>
    <p>Solid line · gateway. Dashed line · cloud. Dot · selected cloud link rate.</p>
    <Metrics items={[
      ['Model · gateway', quantity(comparison.local, 's')],
      ['Model · cloud', cloudTime(comparison.remote)],
      ['Model · crossover', comparison.crossoverKbps === null ? 'No finite crossover' : quantity(comparison.crossoverKbps, 'kbit/s', 0)],
    ]} />
    {comparison.remote !== null && <Breakdown title="Modelled cloud latency at the selected rate"
      items={parts.map(([name, value, tone]) => [name, value, quantity(value, 's', 3), tone])} />}
    <DataTable title="Inspect latency across link rates"
      headers={['Link rate', 'Gateway', 'Cloud']} rows={points
        .filter((_, index) => index === 0 || (index + 1) % 5 === 0)
        .map(point => [quantity(point.linkKbps, 'kbit/s', 0), quantity(point.local, 's', 3), cloudTime(point.remote)])} />
  </>;
}
