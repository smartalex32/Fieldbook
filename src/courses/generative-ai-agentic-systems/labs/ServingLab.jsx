import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { serveRequests } from './models.js';

const end = 1000;

function RequestLanes({ served, finish }) {
  return <Drawing height={308} maxWidth={720} label={served.map(({ id, arrival, times }) => `${id} gets its first token after ${times[0] - arrival} ms and finishes at ${times.at(-1)} ms`).join('. ')}>
    {width => {
      const left = 30;
      const px = time => left + time * (width - left - 12) / end;
      return <>
        {[0, 200, 400, 600, 800].map(time => <g key={time}>
          <line x1={px(time)} x2={px(time)} y1="8" y2="264" stroke={c.grid} />
          <Label x={px(time)} y={282} size={13} mono tone={c.muted}>{time}</Label>
        </g>)}
        <Label x={(left + width) / 2} y={302} size={13} tone={c.muted}>time (ms)</Label>
        <line x1={px(finish)} x2={px(finish)} y1="8" y2="264" stroke={c.ink} strokeWidth="2" />
        {served.map(({ id, arrival, start, times }, row) => {
          const y = 30 + row * 42;
          return <g key={id}>
            <Label x={8} y={y + 5} anchor="start" weight={700}>{id}</Label>
            {start > arrival && <rect x={px(arrival)} y={y - 9} width={px(start) - px(arrival)} height="18" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeDasharray="4 3" />}
            <rect x={px(start)} y={y - 11} width={px(times[0]) - px(start)} height="22" fill={tone.model} fillOpacity=".5" stroke={tone.model} strokeWidth="1.6" />
            <line x1={px(times[0])} x2={px(times.at(-1))} y1={y} y2={y} stroke={tone.model} strokeWidth="2.4" />
            {times.map(time => <circle key={time} cx={px(time)} cy={y} r="4.5" fill={tone.evidence} stroke={c.plot} strokeWidth="1" />)}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function ServingLab() {
  const [mode, setMode] = useState('batch');
  const [places, setPlaces] = useState(2);
  const { served, finish, slowestFirst, longestGap, tokensPerSecond } = serveRequests(places, mode === 'continuous');
  const slowest = served.find(({ arrival, times }) => times[0] - arrival === slowestFirst);
  return <Bench>
    <PlotStage formula="six requests, one processor" status={'all done at ' + finish + ' ms'}>
      <RequestLanes served={served} finish={finish} />
    </PlotStage>
    <Legend items={[['Waiting', tone.limit, 'band'], ['First pass (prefill)', tone.model, 'band'], ['Token arrives', tone.evidence, 'marker'], ['Everything finished', c.ink]]} />
    <ControlGroup title="Scheduling">
      <Segmented label="New requests join" value={mode} onChange={setMode} options={[['batch', 'After the batch'], ['continuous', 'At any step']]} />
      <Slider name="Places in a batch" min={1} max={4} value={places} onChange={setPlaces} />
    </ControlGroup>
    <Result items={[
      ['Slowest first token', slowestFirst + ' ms'], ['Longest gap between tokens', longestGap + ' ms'],
      ['Throughput', tokensPerSecond.toFixed(1) + ' tokens/s'],
    ]}>
      Request {slowest.id} waits longest for its first token. {places === 1 ? 'With one place, both ways of joining give the same result.' : `A full pass with ${places} requests lasts ${40 + places * 10} ms.`}
    </Result>
    <p className="lab-caption">A pass takes 40 ms plus 10 ms for each request in it, and the first pass counts as prefill. These are teaching values. Real prefill time also grows with the length of the prompt.</p>
  </Bench>;
}
