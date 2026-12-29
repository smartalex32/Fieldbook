import React, { useState } from 'react';
import { Bench, Result } from '../../../components/lab/Bench.jsx';
import { ChipToggle, ControlGroup, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, tone } from '../parts.jsx';
import { pairWorks, rolloutStep, routeTraffic, writersOf } from './models.js';

const along = (points, share) => {
  const lengths = points.slice(1).map(([x, y], index) => Math.hypot(x - points[index][0], y - points[index][1]));
  let left = share * lengths.reduce((sum, length) => sum + length, 0);
  for (const [index, length] of lengths.entries()) {
    if (left <= length || index === lengths.length - 1) {
      const part = Math.min(1, left / length);
      return points[index].map((value, axis) => value + (points[index + 1][axis] - value) * part);
    }
    left -= length;
  }
};

function TrafficDrawing({ traffic, time }) {
  return <Drawing height={278} maxWidth={620} label={traffic.map(row => `${row.name} ${row.task}: ${row.next ? 'new version' : 'earlier application'}`).join('. ') + '.'}>
    {width => {
      const narrow = width < 340;
      const appWidth = Math.min(112, width * 0.33);
      const appX = width - 8 - appWidth;
      const routerX = 8 + (appX - 8) * (narrow ? 0.7 : 0.62);
      return <>
        <rect x={routerX - 13} y="24" width="26" height="146" rx="6" fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeWidth="2" /><Label x={routerX} y={16} size={13} tone={tone.limit}>router</Label>
        <Cell x={appX} y={30} w={appWidth} h={46} tone={tone.next} strong>new version</Cell><Cell x={appX} y={132} w={appWidth} h={74} tone={tone.old} strong>earlier app</Cell>
        {traffic.map((row, index) => {
          const y = [46, 94, 142, 234][index];
          const target = row.next ? 40 + index * 12 : [142, 158, 178, 194][index];
          const points = row.direct ? [[8, y], [appX - 26, y], [appX, target]] : [[8, y], [routerX, y], [appX, target]];
          const [x, dotY] = along(points, Math.min(1, Math.max(0, time - index * 0.25)));
          const colour = row.next ? tone.next : tone.old;
          return <g key={row.name}>
            <path d={'M' + points.map(point => point.join(' ')).join('L')} fill="none" stroke={colour} strokeWidth="2" strokeOpacity=".7" /><circle cx={x} cy={dotY} r="7" fill={row.writes ? c.plot : colour} stroke={colour} strokeWidth="3" />
            <Label x={8} y={y - 14} anchor="start" size={13} weight={600}>{narrow ? row.name.replace(/ desks?/, '') : row.name}, {row.task}</Label></g>;
        })}
        <Label x={width / 2} y={272} size={13} weight={500} tone={c.muted}>open dots store something</Label>
      </>;
    }}
  </Drawing>;
}

export function RouteShare() {
  const [quotes, setQuotes] = useState('none');
  const [saves, setSaves] = useState(false);
  const clock = usePlayhead({ duration: 1.75, rate: 0.6, step: 0.35, initial: 0.7 });
  const traffic = routeTraffic(quotes, saves);
  const routed = traffic.filter(row => !row.direct);
  const moved = routed.filter(row => row.next).length;
  const writers = writersOf(traffic);
  const old = traffic.filter(row => !row.next).length;
  return <Bench caption="One dot stands for one kind of request. The month-end job calls the earlier application directly.">
    <PlotStage formula={`${moved} of 3 routes moved`} status={writers > 1 ? 'Two programs write' : 'One program writes'} tone={writers > 1 ? 'danger' : 'success'}>
      <TrafficDrawing traffic={traffic} time={clock.time} />
    </PlotStage>
    <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Step" readout={`${Math.round(clock.time / 1.75 * 100)}%`} />
    <ControlGroup title="Rules in the router">
      <Segmented label="Quotes that go to the new version" value={quotes} onChange={setQuotes} options={[['none', 'None'], ['training', 'Training desk'], ['all', 'Both desks']]} />
      <ChipToggle label="Send saves there too" checked={saves} onChange={setSaves} />
    </ControlGroup>
    <Result items={[['Routes moved at the router', `${moved} of 3`], ['Callers that still need the earlier app', old], ['Programs that write to the ledger', writers]]}>
      {writers > 1 ? 'Saves now go to the new version, but the month-end job still writes through the earlier one. Move the job and the saves together, or stop the job before you move the saves.'
        : moved === 0 ? 'The router is in place and changes nothing. That is the safe first step.'
          : quotes === 'training' ? 'Only the training desk works with the new quotes. A fault there affects few people.' : 'All quotes have moved. Saves and the month-end job keep the earlier application busy.'}
    </Result>
  </Bench>;
}

const stepNames = ['before', 'first side half done', 'first side done', 'second side half done', 'finished'];

export function VersionPairs() {
  const [first, setFirst] = useState('service');
  const [step, setStep] = useState(0);
  const [adapter, setAdapter] = useState(false);
  const { client, service } = rolloutStep(first, step);
  const meeting = client.flatMap(from => service.map(to => ({ from, to, ok: pairWorks(from, to, adapter) })));
  const broken = meeting.filter(pair => !pair.ok).length;
  return <Bench caption="Bold boxes are pairs that can meet at this step. Faint boxes cannot meet now.">
    <PlotStage formula={stepNames[step]} status={broken ? 'A pair fails' : 'All pairs work'} tone={broken ? 'danger' : 'success'}>
      <Drawing height={206} maxWidth={620} label={'Pairs that can meet now: ' + meeting.map(({ from, to, ok }) => `${from} client with ${to} service ${ok ? 'works' : 'fails'}`).join(', ') + '.'}>
        {width => {
          const start = 92;
          const w = (width - start - 16) / 2;
          return <>
            {['old', 'new'].map((version, col) => <Label key={version} x={start + col * (w + 8) + w / 2} y={18} size={13} weight={700} tone={version === 'new' ? tone.next : tone.old}>{version} service</Label>)}
            {['old', 'new'].map((from, row) => <g key={from}><Label x={8} y={76 + row * 88} anchor="start" size={13} weight={700} tone={from === 'new' ? tone.next : tone.old}>{from} client</Label>
              {['old', 'new'].map((to, col) => { const now = client.includes(from) && service.includes(to); const ok = pairWorks(from, to, adapter); const x = start + col * (w + 8); const y = 30 + row * 88; const colour = now ? ok ? tone.good : tone.stop : tone.rest; return <g key={to}>
                <rect x={x} y={y} width={w} height="78" rx="7" fill={colour} fillOpacity={now ? 0.2 : 0.03} stroke={colour} strokeWidth={now ? 2.6 : 1.2} strokeDasharray={now ? undefined : '4 4'} />
                {now ? <>{ok ? <Tick x={x + w / 2} y={y + 26} /> : <Cross x={x + w / 2} y={y + 26} />}<Label x={x + w / 2} y={y + 60} size={13} halo="none">{!ok ? 'extra field' : from === 'old' && to === 'new' ? 'adapted' : 'works'}</Label></> : <Label x={x + w / 2} y={y + 44} size={13} weight={500} tone={c.muted} halo="none">not now</Label>}</g>; })}</g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Rollout">
      <Segmented label="Release first" value={first} onChange={setFirst} options={[['service', 'Service first'], ['client', 'Client first']]} />
      <Slider name="Step" value={step} min={0} max={4} step={1} format={value => `${value} of 4`} onChange={setStep} />
      <ChipToggle label="Adapter for old clients" checked={adapter} onChange={setAdapter} />
    </ControlGroup>
    <Result items={[['Pairs that can meet', meeting.length], ['Failing now', broken], ['Adapter', adapter ? 'in place' : 'none']]}>
      {broken ? 'An old client that refuses unknown fields has reached the new service.'
        : adapter && client.includes('old') && service.includes('new') ? 'The adapter leaves out the new field for old clients, so this order works too.'
          : step === 0 ? `Only the old versions are in use. The ${first} is released first.` : step === 4 ? 'Both sides are new.' + (first === 'client' ? ' No failing pair met on the way.' : '')
            : first === 'client' ? 'New clients accept both replies, so the service can follow later.' : 'Every old client has gone, so nobody refuses the new field.'}
    </Result>
  </Bench>;
}
