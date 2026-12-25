import React, { useState } from 'react';
import { Book, c, ControlGroup, Drawing, Guide, Mark, Note, PlotStage, ProjectLab, Slider, tone } from './parts.jsx';
import { classifyLatency, latencyLimitTenths } from './models.js';

const seconds = tenths => (tenths / 10).toFixed(1) + ' s';
const looks = {
  Pass: [tone.proof, 'Every time the run could have taken is within the limit.'],
  Fail: [tone.fault, 'Every time the run could have taken is past the limit.'],
  Inconclusive: [tone.limit, 'The run may have been in time or late. This reading cannot tell.'],
};

export default function LatencyEvidenceLab() {
  const [elapsed, setElapsed] = useState(27);
  const [bound, setBound] = useState(2);
  const { lower, upper, status } = classifyLatency(elapsed, bound);
  const [color, meaning] = looks[status];
  return <ProjectLab result={meaning}
    items={[['True time lies between', `${seconds(lower)} and ${seconds(upper)}`], ['Decision for this run', status]]}
    caption="The coloured bar covers every time the run could really have taken. A time of exactly 3.0 s is allowed. The bar never goes below zero, because a wait cannot be negative.">
    <PlotStage formula="From deposit to visible confirmation" status={status} statusLive>
      <Drawing height={176} label={`The reading is ${seconds(elapsed)}. The true time lies between ${seconds(lower)} and ${seconds(upper)}. The limit is 3.0 seconds. Decision: ${status}.`}>{width => {
        const x = tenths => 22 + tenths * (width - 44) / 56;
        return <>
          <rect x={x(0)} y="34" width={x(latencyLimitTenths) - x(0)} height="96" fill={tone.proof} fillOpacity=".09" /><Mark x={x(15)} y={24} color={tone.proof}>in time</Mark><Mark x={x(43)} y={24} color={tone.fault}>late</Mark>
          <Guide d={`M${x(latencyLimitTenths)} 14V130`} color={tone.change} width={2.6} />
          {upper > lower && <rect x={x(lower)} y="70" width={x(upper) - x(lower)} height="26" fill={color} fillOpacity=".3" stroke={color} strokeWidth="2" />}
          <path d={`M${x(elapsed)} 62V104`} stroke={color} strokeWidth="3.4" /><Mark x={Math.min(width - 48, Math.max(48, x(elapsed)))} y={54}>{'reading ' + seconds(elapsed)}</Mark>
          <path d={`M${x(0)} 130H${x(56)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 10, 20, 30, 40, 50].map(tick => <g key={tick}><path d={`M${x(tick)} 126V134`} stroke={c.axis} strokeWidth="1.8" /><Note x={x(tick)} y={150} mono>{tick / 10}</Note></g>)}<Note x={width / 2} y={169}>seconds since the deposit was detected</Note>
          <Book x={x(0) + 9} y={116} s={0.7} />
        </>;
      }}</Drawing>
    </PlotStage>
    <ControlGroup title="Timing run">
      <Slider name="Observed elapsed time" value={elapsed} min={0} max={45} format={seconds} onChange={setElapsed} />
      <Slider name="Absolute error bound" value={bound} min={0} max={10} format={seconds} onChange={setBound} />
    </ControlGroup>
  </ProjectLab>;
}
