import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { uplinkBacklog } from './models.js';

const horizon = 120;

function BacklogDrawing({ feed, at, outage, drainSeconds }) {
  const megabits = feed * 8;
  return <Drawing height={300} maxWidth={620} label={`The feed needs ${megabits.toFixed(1)} of 10 megabits per second. The backlog peaks at ${Math.round(at(outage))} MB after the outage.`}>
    {width => {
      const full = width - 60;
      const link = value => 4 + value * (full - 4) / 11;
      const px = minute => 48 + minute * (width - 60) / horizon;
      const py = megabytes => 252 - megabytes * 0.075;
      const curve = Array.from({ length: horizon * 2 + 1 }, (_, index) => `${px(index / 2)},${py(at(index / 2))}`).join(' ');
      const empty = outage + drainSeconds / 60;
      return <>
        <Label x={4} y={16} anchor="start" size={13} weight={700}>The link, 10 Mbit/s</Label>
        <rect x="4" y="26" width={link(10) - 4} height="24" fill={c.axis} fillOpacity=".06" stroke={c.axis} />
        <rect x="4" y="26" width={link(megabits) - 4} height="24" fill={megabits >= 10 ? tone.stop : tone.source} fillOpacity=".4" stroke={megabits >= 10 ? tone.stop : tone.source} strokeWidth="1.8" />
        <line x1={link(10)} x2={link(10)} y1="21" y2="55" stroke={tone.limit} strokeWidth="3" />
        <Label x={width - 4} y={43} anchor="end" size={13} mono>{megabits.toFixed(1)}</Label>
        <Label x={4} y={84} anchor="start" size={13} weight={700}>Readings waiting at the site (MB)</Label>
        {[0, 500, 1000, 1500, 2000].map(value => <g key={value}><line x1="48" x2={px(horizon)} y1={py(value)} y2={py(value)} stroke={value ? c.grid : c.axis} /><Label x={42} y={py(value) + 5} anchor="end" size={13} mono tone={c.muted}>{value}</Label></g>)}
        {outage > 0 && <rect x={px(0)} y={py(2000)} width={px(outage) - px(0)} height={py(0) - py(2000)} fill={tone.stop} fillOpacity=".12" />}
        <polyline points={curve} fill="none" stroke={tone.source} strokeWidth="3" />
        {empty > 0 && empty <= horizon && <><circle cx={px(empty)} cy={py(0)} r="6" fill={tone.good} stroke={c.plot} strokeWidth="2" /><Label x={Math.min(px(empty) + 8, width - 58)} y={py(0) - 12} anchor="start" size={13} tone={tone.good}>clear</Label></>}
        {[0, 30, 60, 90, 120].map(minute => <Label key={minute} x={px(minute) - (minute === 120 ? 8 : 0)} y={272} size={13} mono tone={c.muted}>{minute}</Label>)}
        <Label x={px(60)} y={293} size={13} tone={c.muted}>minutes since the outage began</Label>
      </>;
    }}
  </Drawing>;
}

export default function UplinkLab() {
  const [stations, setStations] = useState(5000);
  const [compression, setCompression] = useState('1');
  const [outage, setOutage] = useState(10);
  const { feed, spare, peak, drainSeconds, at } = uplinkBacklog(stations, Number(compression), outage);
  const never = drainSeconds === Infinity;
  const minutes = Math.round(drainSeconds / 60);
  const wait = never ? 'Never' : drainSeconds < 60 ? Math.round(drainSeconds) + ' s' : minutes >= 120 ? (minutes / 60).toFixed(1) + ' h' : minutes + ' min';
  return <Bench>
    <PlotStage formula={`feed ${(feed * 8).toFixed(1)} Mbit/s`} status={never ? 'Never catches up' : peak ? 'Drains in ' + wait : 'Nothing waiting'} tone={never ? 'danger' : minutes > 60 ? 'signal' : 'success'}>
      <BacklogDrawing feed={feed} at={at} outage={outage} drainSeconds={drainSeconds} />
    </PlotStage>
    <ControlGroup title="Stations and link">
      <Slider name="Stations" min={1000} max={6500} step={500} value={stations} format={value => value.toLocaleString('en-GB')} onChange={setStations} />
      <Slider name="Outage" min={0} max={20} value={outage} format={value => value + ' min'} onChange={setOutage} />
      <Segmented label="Compression" value={compression} onChange={setCompression} options={[['1', 'None'], ['2', '2 : 1'], ['4', '4 : 1']]} />
    </ControlGroup>
    <Result items={[['Waiting after the outage', Math.round(peak) + ' MB'], ['Spare after repair', spare >= 0 ? (spare * 8).toFixed(1) + ' Mbit/s' : 'none'], ['Time to catch up', peak || never ? wait : 'none needed']]}>
      {spare < 0 ? 'The stations send more than the link can carry. The backlog grows even without an outage.'
          : outage === 0 ? 'Without an outage nothing has to wait.'
            : 'New readings keep arriving during the repair. Only the spare part of the link can work off the backlog.'}
    </Result>
    <p className="lab-caption">The time to catch up starts when the link is back, at the right edge of the red area. The chart counts from the start of the outage.</p>
  </Bench>;
}
