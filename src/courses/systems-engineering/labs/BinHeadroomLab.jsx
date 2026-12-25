import React, { useState } from 'react';
import { Bin, c, ControlGroup, Drawing, FigurePlot, Guide, Mark, Person, PlotStage, ProjectLab, show, Slider, StagePair, tone } from './parts.jsx';
import { binCapacity, binResponse } from './models.js';

const before = -2;
const after = 6;
const hours = value => `${show(value, 1)} h`;

export default function BinHeadroomLab() {
  const [rate, setRate] = useState(15);
  const [alertAt, setAlertAt] = useState(120);
  const [response, setResponse] = useState(1.5);
  const { headroom, closed, turnedAway, atArrival } = binResponse({ rate, alertAt, response });
  const start = Math.max(before, -alertAt / rate);
  const late = closed > 0;
  const result = late ? `Staff arrive ${hours(closed)} after the bin is full. About ${Math.round(turnedAway)} returns are turned away.` : `Staff arrive with ${hours(headroom - response)} to spare.`;
  const line = [[start, alertAt + rate * start], ...(late ? [[headroom, binCapacity]] : []), [response, atArrival]];
  return <ProjectLab result={result} items={[['Time from alert to full', hours(headroom)], ['Books when staff arrive', String(Math.round(atArrival))], ['Slot closed for', hours(closed)]]}
    caption="Books arrive at one steady rate, and nobody empties the bin before staff arrive. A real evening has bursts, so compare these times with measured peaks.">
    <StagePair>
      <PlotStage formula="Bin when staff arrive" status={late ? 'slot shut' : undefined} tone="danger">
        <Drawing height={230} maxWidth={320} label={`The bin holds ${Math.round(atArrival)} of ${binCapacity} books when staff arrive. The alert is at ${alertAt}.`}>{width => { const x = width / 2 - 62; const y = books => 210 - 2 - books * 176 / binCapacity; return <>
          <Bin x={x} base={210} w={104} h={180} level={atArrival / binCapacity} color={late ? tone.fault : tone.work} /><Guide d={`M${x - 14} ${y(alertAt)}H${x + 118}`} color={tone.limit} width={2.4} /><Mark x={x - 18} y={y(alertAt) + 5} anchor="end" color={tone.limit}>alert</Mark><Mark x={x + 52} y={y(atArrival) + 22} halo="none">{Math.round(atArrival)}</Mark>
          {late && <path d={`M${x - 8} 26H${x + 112}`} stroke={tone.fault} strokeWidth="6" />}<Person x={x + 142} y={194} color={tone.proof} /></>; }}</Drawing>
      </PlotStage>
      <PlotStage formula="Books in the bin over time">
        <Drawing height={230} maxWidth={460} label={`Books against hours after the alert. The bin is full ${hours(headroom)} after the alert and staff arrive after ${hours(response)}.`}>{width =>
          <FigurePlot x={40} y={32} w={width - 60} h={146} xDomain={[before, after]} yDomain={[0, 165]} xTicks={[-2, 0, 2, 4, 6]} yTicks={[0, 50, 100, 150]} xLabel="hours after the alert" yLabel="books">{(px, py) => <>
            <Guide d={`M${px(before)} ${py(binCapacity)}H${px(after)}`} color={tone.fault} width={2.2} />
            <path d={'M' + line.map(([t, n]) => `${px(t).toFixed(1)} ${py(n).toFixed(1)}`).join('L')} fill="none" stroke={tone.work} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            {late && <path d={`M${px(headroom)} ${py(binCapacity)}H${px(response)}`} stroke={tone.fault} strokeWidth="6" />}
            <Guide d={`M${px(response)} ${py(0)}V${py(binCapacity)}`} color={tone.proof} width={2.2} /><circle cx={px(0)} cy={py(alertAt)} r="5.5" fill={c.plot} stroke={tone.limit} strokeWidth="2.6" />
            <Mark x={px(response) + (response > 3 ? -8 : 8)} y={py(14)} anchor={response > 3 ? 'end' : 'start'} color={tone.proof}>staff arrive</Mark>
          </>}</FigurePlot>}</Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Evening conditions">
      <Slider name="Returns per hour" value={rate} min={5} max={40} step={5} onChange={setRate} />
      <Slider name="Alert at" value={alertAt} min={60} max={150} step={10} format={value => `${value} books`} onChange={setAlertAt} />
      <Slider name="Staff response time" value={response} min={0} max={5} step={0.5} format={hours} onChange={setResponse} />
    </ControlGroup>
  </ProjectLab>;
}
