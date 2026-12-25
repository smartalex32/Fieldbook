import React, { useState } from 'react';
import { ControlGroup, Drawing, FigurePlot, Guide, Mark, PlotStage, ProjectLab, show, Slider, StagePair, tone } from './parts.jsx';
import { mixedMean, requestGroups } from './models.js';

function Build({ name, title, slow }) {
  const { fast, slow: slowTime } = requestGroups[name];
  const mean = mixedMean(requestGroups[name], slow / 100);
  return <PlotStage formula={title} status={`mean ${show(mean)} ms`}>
    <Drawing height={232} label={`${title}. ${100 - slow}% of requests take ${fast} ms and ${slow}% take ${slowTime} ms. The mean is ${show(mean)} ms.`}>{width => <FigurePlot x={42} y={30} w={width - 58} h={150} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[[0, '0'], [50, '50%'], [100, '100%']]} yTicks={[0, 50, 100]} xLabel="share of requests" yLabel="milliseconds">{(px, py) => <>
      {[[0, 100 - slow, fast, 'fast', tone.proof], [100 - slow, 100, slowTime, 'slow', tone.limit]].map(([from, to, time, text, color]) => to > from && <g key={text}><rect x={px(from)} y={py(time)} width={px(to) - px(from)} height={py(0) - py(time)} fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" />{to - from >= 20 && <><Mark x={px((from + to) / 2)} y={py(0) - 26}>{text}</Mark><Mark x={px((from + to) / 2)} y={py(0) - 8} mono>{time}</Mark></>}</g>)}
      <Guide d={`M${px(0)} ${py(mean)}H${px(100)}`} color={tone.fault} width={2.8} /></>}</FigurePlot>}</Drawing>
  </PlotStage>;
}

export default function MixLab() {
  const [oldSlow, setOldSlow] = useState(80);
  const [newSlow, setNewSlow] = useState(20);
  const [before, after] = [mixedMean(requestGroups.old, oldSlow / 100), mixedMean(requestGroups.new, newSlow / 100)];
  const change = Math.round((after - before) * 10) / 10;
  const same = oldSlow === newSlow;
  const signed = (change > 0 ? '+' : '') + show(change) + ' ms';
  const result = same ? 'Both builds now do the same mix of work, so the 4 ms slowdown shows in the mean.'
    : change < 0 ? `The mean fell by ${show(-change)} ms, although each kind of request got 4 ms slower.`
      : change > 0 ? `The mean rose by ${show(change)} ms. Only 4 ms of that is the build. The rest is the mix.` : 'The mean did not move, although each kind of request got 4 ms slower.';
  return <ProjectLab result={result}
    items={[['Old mean', show(before) + ' ms'], ['New mean', show(after) + ' ms'], ['Change in the mean', signed], ['Change within each group', '+4.0 ms']]}
    caption="The width of a block is the share of requests and its height is the time each one takes. The rose line levels both blocks out into the mean. The times are invented.">
    <StagePair><Build name="old" title="Old build" slow={oldSlow} /><Build name="new" title="New build" slow={newSlow} /></StagePair>
    <ControlGroup title="Share of slow requests">
      <Slider name="Old build" value={oldSlow} min={0} max={100} step={10} onChange={setOldSlow} format={value => value + '%'} />
      <Slider name="New build" value={newSlow} min={0} max={100} step={10} onChange={setNewSlow} format={value => value + '%'} />
    </ControlGroup>
  </ProjectLab>;
}
