import React, { useState } from 'react';
import { testRule } from './models.js';
import { ControlGroup, counted, Drawing, FigurePlot, Lab, Legend, Metrics, num, PlotStage, Segmented, Slider, StagePair, Stems, tone, c } from './LabParts.jsx';

const input = [2, -1, 3, 1, 0, 0];
const names = [['average', 'average'], ['magnitude', 'size'], ['index', '× index'], ['sum', 'running sum']];

function Order({ steps, values, compare, top }) {
  return <Drawing height={250} maxWidth={440} label={`${steps}: ${values.map(value => num(value)).join(', ')}.`}>
    {width => <FigurePlot x={36} y={30} w={width - 50} h={168} xDomain={[-0.5, 5.5]} yDomain={[-top, top]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[-top, 0, top]} xLabel="Index n">{(px, py) => <>
      <line x1={px(-0.5)} x2={px(5.5)} y1={py(0)} y2={py(0)} stroke={c.axis} strokeWidth="1.4" />
      {values.map((value, n) => Math.abs(value - compare[n]) > 1e-9 && <rect key={n} x={px(n) - 13} y={py(top)} width="26" height={py(-top) - py(top)} rx="4" fill={tone.unwanted} fillOpacity=".16" />)}
      <Stems points={values.map((value, n) => [n, value])} px={px} py={py} tone={tone.result} r={5.4} width={3} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function SystemTestLab() {
  const [rule, setRule] = useState('average');
  const [scale, setScale] = useState(-1);
  const [delay, setDelay] = useState(0);
  const { before, after, difference } = testRule(rule, input, { scale, delay });
  const passes = difference < 1e-9;
  const largest = Math.max(...before.concat(after).map(Math.abs));
  const top = [4, 8, 16, 32].find(limit => limit >= largest * 1.05);
  return <Lab caption="The input is 2, −1, 3, 1, 0, 0. In “change first, then rule” it is scaled and delayed before the rule sees it. In “rule first, then change” the rule works first, and its output is scaled and delayed. Shaded columns show where the two orders disagree.">
    <StagePair>
      <PlotStage formula="change first, then rule"><Order steps="Change, then rule" values={before} compare={after} top={top} /></PlotStage>
      <PlotStage formula="rule first, then change" status={passes ? 'same output' : 'different output'} tone={passes ? 'success' : 'danger'}><Order steps="Rule, then change" values={after} compare={before} top={top} /></PlotStage>
    </StagePair>
    <Legend items={[['Output', tone.result, 'marker'], ['The orders disagree', tone.unwanted, 'band']]} />
    <ControlGroup title="Rule and change">
      <Segmented label="Rule" value={rule} options={names} onChange={setRule} />
      <Slider name="Scale" value={scale} min={-2} max={2} format={value => `× ${num(value)}`} onChange={setScale} />
      <Slider name="Delay" value={delay} min={0} max={3} format={value => counted(value, 'tick')} onChange={setDelay} />
    </ControlGroup>
    <Metrics items={[['Change before the rule', before.map(value => num(value)).join(', ')], ['Change after the rule', after.map(value => num(value)).join(', ')], ['Largest difference', num(difference)]]} />
  </Lab>;
}
