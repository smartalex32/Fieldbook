import React, { useState } from 'react';
import { c, Cell, ControlGroup, Drawing, Gate, Mark, Note, PlotStage, ProjectLab, show, Slider, tone } from './parts.jsx';
import { circulationPaths } from './mitigation-model.js';

const share = (value, digits = 2) => show(value * 100, digits) + '%';
const count = value => (Math.round(value * 100000) / 10).toLocaleString('en-GB');

export default function FaultTreeLab() {
  const [shared, setShared] = useState(2);
  const [localA, setLocalA] = useState(10);
  const [localB, setLocalB] = useState(10);
  const { pair, top, unrelated } = circulationPaths(shared / 100, localA / 100, localB / 100);
  const main = Math.abs(shared / 100 - pair) < 1e-9 ? 'Both paths stop the loop equally often.' : shared / 100 > pair ? 'The shared feed stops the loop more often than the pumps do.' : 'Losing both pumps stops the loop more often than the feed does.';
  const heading = top === 0 ? 'Nothing in this tree can stop the loop.' : `${main} Together they reach ${share(top)} of shifts.`;
  return <ProjectLab result={heading}
    items={[['Loss of circulation', `${share(top)} of shifts`], ['Path through the feed', share(shared / 100)], ['Path through both pumps', share(pair)], ['If the pumps were treated as unrelated', share(unrelated)]]}
    caption="With the feed intact, the two pump failures are assumed to be independent and to last for the rest of the shift. The last figure counts each feed loss as if it struck each pump separately, which gives too low an answer whenever the feed can fail.">
    <PlotStage formula="Which failures stop the loop?" status={share(top)}>
      <Drawing height={296} maxWidth={620} label={`Fault tree. Loss of circulation ${share(top)}. Shared feed lost ${share(shared / 100)}. Both pumps fail with the feed intact ${share(pair)}, from A at ${localA}% and B at ${localB}%.`}>{width => {
        const [left, right, middle] = [width * 0.24, width * 0.7, width * 0.47];
        const [a, b] = [right - width * 0.15, right + width * 0.15];
        const thick = value => value === 0 ? 1.4 : 2 + Math.min(7, value * 100);
        const color = value => value === 0 ? c.axis : tone.fault;
        const cell = width * 0.26;
        return <>
          <Cell x={middle - 74} y={6} w={148} h={34} color={color(top)} strong>loop stops</Cell><Mark x={middle + 82} y={28} anchor="start" mono>{share(top)}</Mark>
          <path d={`M${middle} 40V60`} stroke={color(top)} strokeWidth={thick(top)} /><path d={`M${middle - 8} 88V104H${left}V122`} fill="none" stroke={color(shared)} strokeWidth={thick(shared / 100)} /><path d={`M${middle + 8} 88V104H${right}V122`} fill="none" stroke={color(pair)} strokeWidth={thick(pair)} /><Gate x={middle} y={76} kind="or" color={tone.limit} />
          <Cell x={left - width * 0.21} y={122} w={width * 0.42} h={34} color={color(shared)}>feed is lost</Cell><Mark x={left} y={176} mono>{share(shared / 100)}</Mark>
          <Cell x={right - width * 0.21} y={122} w={width * 0.42} h={34} color={color(pair)}>both fail</Cell><Mark x={right + 24} y={176} anchor="start" mono>{share(pair)}</Mark>
          <path d={`M${right} 156V176M${right - 7} 208V218H${a}V232M${right + 7} 208V218H${b}V232`} fill="none" stroke={c.ink} strokeWidth="2" /><Gate x={right} y={192} color={tone.work} />
          <Cell x={a - cell / 2} y={232} w={cell} h={32} color={localA ? tone.limit : c.axis}>A fails</Cell><Cell x={b - cell / 2} y={232} w={cell} h={32} color={localB ? tone.limit : c.axis}>B fails</Cell><Mark x={a} y={284} mono>{localA + '%'}</Mark><Mark x={b} y={284} mono>{localB + '%'}</Mark>
          <Note x={8} y={248} anchor="start">pumps count</Note><Note x={8} y={266} anchor="start">while fed</Note></>;
      }}</Drawing>
    </PlotStage>
    <PlotStage formula="Out of 10,000 shifts" status={`${count(top)} stopped`}>
      <Drawing height={104} maxWidth={620} label={`Out of 10,000 shifts the feed stops ${count(shared / 100)} and both pumps stop ${count(pair)}.`}>{width => {
        const scale = (width - 28) / 0.35;
        const [w1, w2] = [shared / 100 * scale, pair * scale];
        return <><rect x="14" y="14" width={width - 28} height="34" fill="none" stroke={c.line} /><rect x="14" y="14" width={w1} height="34" fill={tone.fault} fillOpacity=".5" stroke={tone.fault} strokeWidth="1.8" /><rect x={14 + w1} y="14" width={w2} height="34" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} strokeWidth="1.8" />
          <rect x="14" y="66" width="12" height="12" fill={tone.fault} fillOpacity=".5" stroke={tone.fault} /><Mark x={32} y={77} anchor="start">{`feed lost: ${count(shared / 100)}`}</Mark><rect x="14" y="86" width="12" height="12" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} /><Mark x={32} y={97} anchor="start">{`both pumps: ${count(pair)}`}</Mark><Note x={width - 14} y={66} anchor="end">full bar: 3,500</Note></>;
      }}</Drawing>
    </PlotStage>
    <ControlGroup title="Chances in one shift">
      <Slider name="Shared feed lost" value={shared} min={0} max={10} step={0.5} onChange={setShared} format={value => value + '%'} />
      <Slider name="Pump A fails" value={localA} min={0} max={50} onChange={setLocalA} format={value => value + '%'} />
      <Slider name="Pump B fails" value={localB} min={0} max={50} onChange={setLocalB} format={value => value + '%'} />
    </ControlGroup>
  </ProjectLab>;
}
