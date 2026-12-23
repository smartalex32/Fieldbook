import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Device, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Note, tone } from '../figures/parts.jsx';
import { useSettings } from './controls.jsx';
import { healthFaults, healthView } from './fleet-model.js';

const signals = { reading: 'Last reading of N12', heartbeat: 'Last gateway heartbeat', upload: 'Last upload to the archive' };
const age = minutes => minutes < 120 ? `${minutes} min` : `${(minutes / 60).toFixed(1)} h`;
const longest = 180;

function SignalDrawing({ settings, view }) {
  const { fault, limit, reveal } = settings;
  return <Drawing height={316} maxWidth={620} label={Object.entries(signals).map(([id, name]) => `${name}: ${age(view.ages[id])} ago, ${view.stale.includes(id) ? 'stale' : 'fresh'}`).join('. ')}>
    {width => {
      const at = { node: 36, gateway: width / 2, cloud: width - 36 };
      const x = minute => 14 + Math.min(minute, longest) * (width - 38) / longest;
      const broken = reveal && fault !== 'none';
      const spot = { node: at.node, gateway: at.gateway, backhaul: (at.gateway + at.cloud) / 2 }[fault];
      return <>
        <path d={`M${at.node + 22} 34H${at.gateway - 24}M${at.gateway + 24} 34H${at.cloud - 22}`} stroke={tone.link} strokeWidth="2.4" />
        <Device kind="sensor" x={at.node} y={34} tone={tone.observation} label="N12" size={13} /><Device kind="gateway" x={at.gateway} y={34} tone={tone.compute} label="Gateway" size={13} /><Device kind="cloud" x={at.cloud} y={34} tone={tone.compute} label="Region" size={13} />
        {broken ? <Cross x={spot} y={34} size={13} /> : !reveal && <><Note x={(at.node + at.gateway) / 2} y={24} tone={c.muted}>?</Note><Note x={(at.gateway + at.cloud) / 2} y={24} tone={c.muted}>?</Note></>}
        <Note x={14} y={104} anchor="start">What the region sees</Note>
        {Object.entries(signals).map(([id, name], index) => {
          const y = 114 + index * 48;
          const stale = view.stale.includes(id);
          const color = stale ? tone.fault : tone.decision;
          return <g key={id}><Note x={14} y={y + 14} anchor="start" weight={500}>{name}</Note><Note x={width - 14} y={y + 14} anchor="end" tone={color}>{`${age(view.ages[id])} ${stale ? 'stale' : 'fresh'}`}</Note>
            <rect x={x(0)} y={y + 20} width={x(longest) - x(0)} height="15" fill={tone.idle} fillOpacity=".08" /><rect x={x(0)} y={y + 20} width={Math.max(3, x(view.ages[id]) - x(0))} height="15" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.4" /></g>;
        })}
        {[0, 1, 2].map(index => <path key={index} d={`M${x(limit)} ${131 + index * 48}v22`} stroke={tone.wait} strokeWidth="3" />)}
        <Axis x={x} y={264} ticks={[0, 60, 120, 180]} unit="age (min)" />
      </>;
    }}
  </Drawing>;
}

export default function HealthLab(options) {
  const [settings, set] = useSettings({ fault: 'node', minutes: 90, limit: 30, reveal: false }, options);
  const view = healthView(settings);
  const causes = view.looksLike.map(id => id === 'none' ? 'no fault' : healthFaults[id].toLowerCase().replace('node n12', 'node N12'));
  const old = view.stale.length;
  const hint = old ? `${old} of the 3 signals ${old === 1 ? 'is' : 'are'} older than the limit. Decide where you would look first, then show where the fault is.` : 'Nothing is older than the limit.';
  const message = !settings.reveal ? hint : !view.stale.length ? settings.fault === 'none' ? 'Every signal is fresh.' : 'The fault is there, but nothing is older than the limit yet. The region cannot know.'
    : view.stale.length === 1 ? 'The gateway answers and uploads. Only the reading is old, so look at the node or the way from it to the gateway.'
      : view.looksLike.length === 2 ? 'Everything is old. The region cannot tell a dead gateway from a broken backhaul. It needs another path or a visit.' : 'Some signals have passed the limit, the others have not yet.';
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="three separate ages" status={view.stale.length ? `${view.stale.length} of 3 stale` : 'All fresh'} tone={view.stale.length ? 'danger' : 'success'}>
        <SignalDrawing settings={settings} view={view} />
      </PlotStage>
      <Legend items={[['Fresh', tone.decision, 'band'], ['Stale', tone.fault, 'band'], ['Age limit', tone.wait]]} />
      <ControlGroup title="What fails">
        <Segmented label="Fault" value={settings.fault} onChange={value => set('fault', value)} options={Object.entries(healthFaults)} />
        <ChipToggle label="Show where the fault is" checked={settings.reveal} onChange={value => set('reveal', value)} />
      </ControlGroup>
      <ControlGroup title="Time and rule">
        {settings.fault !== 'none' && <Slider name="Time since the fault" value={settings.minutes} min={0} max={170} step={5} format={value => value + ' min'} onChange={value => set('minutes', value)} />}
        <Slider name="Age limit" value={settings.limit} min={10} max={120} step={5} format={value => value + ' min'} onChange={value => set('limit', value)} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{message}</p>
        <Metrics items={[['Stale signals', old], ['This picture fits', settings.reveal ? causes.join(' or ') || 'not clear yet' : 'your guess first']]} />
      </div>
      <p className="lab-caption">Other nodes keep sending, so uploads go on when only N12 is silent. N12 should report every 5 minutes. A short limit finds faults early but also reacts to harmless delays.</p>
    </LabInstrument>
  );
}
