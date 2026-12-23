import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Device, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Note, tone } from '../figures/parts.jsx';
import { Select, useSettings } from './controls.jsx';
import { basin, defaultPlacement, offlineModes, placementPlan, tiers, workloads } from './models.js';

const order = ['device', 'gateway', 'cloud'];
const megabytes = bytes => `${(bytes / 1e6).toFixed(1)} MB`;

function duration(value) {
  if (value < 1) return `${value.toFixed(2)} s`;
  if (value < 120) return `${Number(value.toFixed(1))} s`;
  return value < 7200 ? `${Math.round(value / 60)} min` : `${Math.round(value / 3600)} h`;
}

function verdict(row, outage) {
  if (!row.feasible) return ['cannot run here', tone.fault];
  if (outage && row.offline === 'deferred') return ['delivers later', tone.wait];
  if (outage && row.offline === 'waits') return ['stuck', tone.fault];
  if (outage && row.offline === 'stale') return ['uses old data', tone.wait];
  return row.meets ? [`${duration(row.latency)}, in time`, tone.decision] : [`${duration(row.latency)}, too late`, tone.fault];
}

function PathDrawing({ plan }) {
  const rowHeight = 56;
  const bottom = 86 + plan.rows.length * rowHeight;
  return <Drawing height={bottom + 78} maxWidth={620} label={plan.rows.map(row => `${row.title} on the ${tiers[row.tier]}: ${verdict(row, plan.outage)[0]}.`).join(' ')}>
    {width => {
      const x = { device: 38, gateway: width * 0.5, cloud: width - 38 };
      const cut = (x.gateway + x.cloud) / 2;
      const daily = plan.outage ? plan.queuedBytesPerDay : plan.bytesPerDay;
      const scale = width - 28;
      return <>
        <Device kind="sensor" x={x.device} y={28} tone={tone.observation} label="Node" size={13} />
        <Device kind="gateway" x={x.gateway} y={28} tone={tone.compute} label="Gateway" size={13} />
        <Device kind="cloud" x={x.cloud} y={28} tone={tone.compute} label="Cloud" size={13} />
        <path d={`M${cut} 12V${bottom - 10}`} stroke={plan.outage ? tone.fault : tone.link} strokeWidth={plan.outage ? 2.6 : 1.6} strokeDasharray="7 5" />
        {plan.rows.map((row, index) => {
          const { source, acts } = workloads[row.id];
          const y = 112 + index * rowHeight;
          const [text, color] = verdict(row, plan.outage);
          const leg = (from, to, legTone, dy, key) => {
            if (from === to) return null;
            const sign = Math.sign(x[to] - x[from]);
            const crosses = plan.outage && (from === 'cloud' || to === 'cloud');
            const end = crosses ? cut - sign * 4 : x[to] - sign * 13;
            return <g key={key}><Arrow x1={x[from] + sign * 13} y1={y + dy} x2={end} y2={y + dy} color={crosses ? tone.fault : legTone} width={2.2} />
              {crosses && <Cross x={cut} y={y + dy} size={5} />}</g>;
          };
          return <g key={row.id}>
            <path d={`M8 ${y - 34}H${width - 8}`} stroke={c.line} />
            <Note x={8} y={y - 18} anchor="start">{row.title}</Note><Note x={width - 8} y={y - 18} anchor="end" tone={color}>{text}</Note>
            {row.feasible && leg(source, row.tier, tone.observation, 0, 'in')}
            {row.feasible && !(plan.outage && row.offline === 'waits') && leg(row.tier, acts, tone.decision, source === acts ? 9 : 0, 'out')}
            {row.id !== 'forecast' && row.id !== 'retrain' && <circle cx={x[source]} cy={y} r="5" fill={tone.observation} />}
            <circle cx={x[row.tier]} cy={y} r="10" fill={c.plot} /><circle cx={x[row.tier]} cy={y} r="10" fill={row.feasible ? tone.compute : c.plot} fillOpacity=".45" stroke={row.feasible ? tone.compute : tone.fault} strokeWidth="2.2" strokeDasharray={row.feasible ? undefined : '4 3'} />
            {!row.feasible && <Cross x={x[row.tier]} y={y} size={4} />}
          </g>;
        })}
        <Note x={8} y={bottom + 10} anchor="start">{plan.outage ? `${megabytes(daily)} a day must be stored on site` : `${megabytes(daily)} a day cross the backhaul`}</Note>
        <rect x="14" y={bottom + 20} width={scale} height="18" fill={tone.idle} fillOpacity=".1" stroke={tone.idle} />
        {daily > 0 && <rect x="14" y={bottom + 20} width={Math.max(2, scale * Math.min(1, daily / 400e6))} height="18" fill={plan.outage ? tone.wait : tone.link} fillOpacity=".5" />}
        <Note x={14} y={bottom + 57} anchor="start" mono weight={500} tone={c.muted}>0</Note><Note x={width - 14} y={bottom + 57} anchor="end" mono weight={500} tone={c.muted}>400 MB a day</Note>
      </>;
    }}
  </Drawing>;
}

export default function PlacementLab(options) {
  const [settings, set] = useSettings({ placement: defaultPlacement, linkKbps: basin.backhaulKbps, rttMs: basin.rttMs, outage: false }, options);
  const plan = placementPlan(settings);
  const blocked = plan.rows.filter(row => !row.feasible);
  const failing = plan.rows.filter(row => row.feasible && row.meets === false && row.offline !== 'deferred');
  const stuck = failing.filter(row => plan.outage && row.offline === 'waits');
  const late = failing.filter(row => !stuck.includes(row));
  const problems = [[stuck, 'no result until the link returns.'], [late, 'the result comes too late.']]
    .flatMap(([rows, text]) => rows.length ? [`${rows.map(row => row.title).join(', ')}: ${text}`] : []);
  const count = plan.rows.length - blocked.length - failing.length;
  const share = plan.utilisation === null ? null : plan.utilisation * 100;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="five jobs, three places" status={plan.outage ? 'Backhaul is down' : 'Backhaul is up'} tone={plan.outage ? 'danger' : 'success'}>
        <PathDrawing plan={plan} />
      </PlotStage>
      <Legend items={[['Data for the job', tone.observation], ['Where it runs', tone.compute, 'dot'], ['Result', tone.decision], ['Backhaul', plan.outage ? tone.fault : tone.link, 'dashed']]} />
      <ControlGroup title="Where each job runs">
        {Object.entries(workloads).map(([id, { title }]) => <Select key={id} name={title} value={settings.placement[id]} options={tiers}
          onChange={tier => set('placement', { ...settings.placement, [id]: tier })} />)}
      </ControlGroup>
      <ControlGroup title="Backhaul">
        <ChipToggle label="Backhaul outage" checked={settings.outage} onChange={value => set('outage', value)} />
        {!settings.outage && <>
          <Slider name="Backhaul rate" value={settings.linkKbps} min={32} max={5000} step={8} format={value => value + ' kbit/s'} onChange={value => set('linkKbps', value)} />
          <Slider name="Backhaul round-trip time" value={settings.rttMs} min={40} max={800} step={40} format={value => value + ' ms'} onChange={value => set('rttMs', value)} />
        </>}
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{blocked.length ? `${blocked[0].title}: ${blocked[0].reason}` : problems.length ? problems.join(' ')
          : plan.outage ? 'Every job on site goes on. Only delivery to the cloud waits.' : 'Every job runs in a place that suits it.'}</p>
        <Metrics items={[
          [plan.outage ? 'Jobs still useful' : 'Jobs in time', `${count} of 5`],
          ...(plan.outage ? [] : [['Share of the link used', share > 100 ? `${Math.round(share)} %, too much` : `${share.toFixed(2)} %`]]),
        ]} />
      </div>
      <Ledger label="Read every job as a table" columns={['Job', 'Runs on', 'Limit', 'Time when connected', 'During an outage', 'Sent a day']}
        rows={plan.rows.map(row => [row.title, tiers[row.tier], duration(workloads[row.id].deadline), row.onlineLatency === null ? 'cannot run' : duration(row.onlineLatency), offlineModes[row.offline], megabytes(row.onlineBytesPerDay)])} />
      <p className="lab-caption">Each radio transfer takes 3 s. The daily amount includes all raw readings, which always go to the archive when summaries are made.</p>
    </LabInstrument>
  );
}
