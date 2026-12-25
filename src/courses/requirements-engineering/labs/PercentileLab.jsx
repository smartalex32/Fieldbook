import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Drawing, Guide, Mark, Note, PlotStage, ProjectLab, Slider, tone } from './parts.jsx';
import { summariseTimes } from './models.js';

const seconds = value => Number.isFinite(value) ? `${value.toFixed(1)} s` : 'never finished';

export default function PercentileLab() {
  const [limit, setLimit] = useState(2);
  const [percentile, setPercentile] = useState(75);
  const [unfinished, setUnfinished] = useState(false);
  const { times, passed, rank, value } = summariseTimes(limit, percentile, unfinished);
  return <ProjectLab
    result={`${passed} of ${times.length} updates meet the ${limit.toFixed(1)} s limit. ${Number.isFinite(value) ? `The ${percentile}th percentile is update ${rank}, at ${value.toFixed(1)} s.` : `The ${percentile}th percentile lands on the update that never finished, so it has no time to report.`}`}
    items={[['Pass fraction', `${passed} ÷ ${times.length} = ${(passed / times.length * 100).toFixed(1)}%`], ['Rank to read', `${percentile}% of ${times.length}, rounded up: ${rank}`], [`${percentile}th percentile`, seconds(value)]]}
    caption="Eight invented times from the workspace accepting an update to the update appearing on screen, sorted from the fastest. A percentile here is one of the eight measured times. An update that never finishes stays in the count as a miss.">
    <PlotStage formula="Each row is one update" status={`${passed} of ${times.length} pass`}>
      <Drawing height={284} maxWidth={620} label={`Sorted times: ${times.map(seconds).join(', ')}. The limit is ${limit.toFixed(1)} seconds. Rank ${rank} is marked for the ${percentile}th percentile.`}>{width => {
        const x = value => 40 + value * (width - 62) / 4;
        const y = index => 226 - index * 26;
        return <><Note x={12} y={20} anchor="start">rank</Note>
          <rect x="6" y={y(rank - 1) - 13} width={width - 12} height="26" rx="5" fill={tone.change} fillOpacity=".14" stroke={tone.change} strokeWidth="1.8" />
          {times.map((time, index) => { const done = Number.isFinite(time); const pass = time <= limit; return <g key={index}><Mark x={20} y={y(index) + 5} mono halo="none">{index + 1}</Mark><path d={`M40 ${y(index)}H${done ? x(time) : width - 16}`} stroke={pass ? tone.proof : tone.fault} strokeWidth={done ? 3 : 2} strokeOpacity=".55" strokeDasharray={done ? undefined : '6 5'} />{done && <circle cx={x(time)} cy={y(index)} r="6" fill={pass ? tone.proof : c.plot} stroke={pass ? tone.proof : tone.fault} strokeWidth="2.6" />}</g>; })}
          <Guide d={`M${x(limit)} 30V242`} color={tone.limit} width={2.6} /><Mark x={x(limit)} y={20} anchor={limit > 3.3 ? 'end' : limit < 0.8 ? 'start' : 'middle'} color={tone.limit}>{`limit ${limit.toFixed(1)} s`}</Mark>
          <path d={`M40 242H${width - 16}`} stroke={c.axis} strokeWidth="1.8" />{[0, 1, 2, 3, 4].map(at => <Note key={at} x={x(at)} y={262} mono>{at}</Note>)}<Note x={x(2)} y={279}>seconds</Note></>;
      }}</Drawing>
    </PlotStage>
    <ControlGroup title="Ask two questions of the same times">
      <Slider name="Time limit" value={limit} min={0.5} max={4} step={0.1} format={value => value.toFixed(1) + ' s'} onChange={value => setLimit(Number(value.toFixed(1)))} />
      <Slider name="Percentile" value={percentile} min={50} max={95} step={5} format={value => value + 'th'} onChange={setPercentile} />
      <ChipToggle label="The slowest update never finishes" checked={unfinished} onChange={setUnfinished} />
    </ControlGroup>
  </ProjectLab>;
}
