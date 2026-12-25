import React, { useState } from 'react';
import { ControlGroup, Drawing, FigurePlot, Mark, plural, PlotStage, ProjectLab, Segmented, Slider, tone } from './parts.jsx';
import { queueRun } from './models.js';

const start = 5;

export default function QueueLab() {
  const [workers, setWorkers] = useState(0);
  const [arrivals, setArrivals] = useState(4);
  const { lengths, arrived, completed, ending } = queueRun({ start, arrivals, workers });
  const trend = ending > start ? 'More jobs arrive than finish, so the queue grows.' : ending < start ? 'More jobs finish than arrive, so the queue shrinks.' : arrivals === 0 && workers === 0 ? 'Nothing arrives and nothing finishes, so the queue stands still.' : 'As many jobs finish as arrive, so the queue stays the same length.';
  return <ProjectLab result={workers === 0 && arrivals > 0 ? `No job finishes, but the health check still says OK. The queue grows to ${ending}.` : trend}
    items={[['Health check', 'OK'], ['Jobs arrived', arrived], ['Jobs finished', completed], ['Waiting at the end', ending]]}
    caption="Each allowed worker finishes two jobs a minute, if there are that many. Five jobs are waiting at the start. Nothing expires and nothing is counted twice. The numbers are invented.">
    <PlotStage formula="Jobs waiting, minute by minute" status={plural(ending, 'job') + ' at the end'} tone={ending > start ? 'warning' : 'primary'}>
      <Drawing height={246} label={`Jobs waiting at each minute: ${lengths.join(', ')}.`}>{width => <FigurePlot x={42} y={30} w={width - 58} h={164} xDomain={[-0.5, 10.5]} yDomain={[0, 90]} xTicks={[[0, '0'], [5, '5'], [10, '10']]} yTicks={[0, 30, 60, 90]} xLabel="minutes" yLabel="jobs waiting">{(px, py) => lengths.map((length, minute) => { const w = (px(1) - px(0)) * 0.7; return <g key={minute}><rect x={px(minute) - w / 2} y={py(length)} width={w} height={py(0) - py(length)} fill={tone.limit} fillOpacity=".34" stroke={tone.limit} strokeWidth="1.6" />{(minute === 0 || minute === 10) && <Mark x={px(minute)} y={py(length) - 7} mono>{length}</Mark>}</g>; })}</FigurePlot>}</Drawing>
    </PlotStage>
    <PlotStage formula="Does the count balance?" status={`${start} + ${arrived} = ${completed} + ${ending}`}>
      <Drawing height={150} label={`In: ${start} at the start and ${arrived} arrived. Out: ${completed} finished and ${ending} still waiting.`}>{width => { const scale = (width - 28) / 85; const row = (y, title, parts) => { let at = 0; return <g><Mark x={12} y={y - 8} anchor="start">{title}</Mark>{parts.map(([value, color], index) => { const from = at; at += value; return value > 0 && <rect key={index} x={12 + from * scale} y={y} width={value * scale} height="26" fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" />; })}</g>; }; return <>{row(28, `started with ${start}, then ${arrived} arrived`, [[start, tone.limit], [arrived, tone.work]])}{row(98, `${completed} finished, ${ending} still waiting`, [[completed, tone.proof], [ending, tone.limit]])}</>; }}</Drawing>
      <div className="project-key"><p className="project-note">Amber is waiting, blue is arriving, teal is finished. The two bars are always the same length.</p></div>
    </PlotStage>
    <ControlGroup title="Settings">
      <Segmented label="Workers allowed" value={workers} onChange={setWorkers} options={[[0, 'None'], [1, 'One'], [2, 'Two']]} />
      <Slider name="Arrivals per minute" value={arrivals} min={0} max={8} onChange={setArrivals} format={String} />
    </ControlGroup>
  </ProjectLab>;
}
