import React, { useState } from 'react';
import { bestGain, limitedCost, limitedRegulator, regulatorCost } from './plants.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const errorPrice = 4;
const seconds = 4;

function CostBowl({ price, gain, best, limit }) {
  const cost = k => limitedCost(k, errorPrice, price, limit);
  const top = Math.max(6, Math.ceil(cost(best).total * 2));
  const clip = fn => samples(k => fn(k), 0.25, 5, 100).filter(([, v]) => v <= top);
  return <Drawing height={270} maxWidth={440} label={`Total cost against gain. The lowest point is at gain ${best.toFixed(2)}.`}>
    {width => <FigurePlot x={44} y={32} w={width - 60} h={186} xDomain={[0, 5]} yDomain={[0, top]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, top / 2, top]} yLabel="Cost" xLabel="Gain">{(px, py) => <>
      <Curve points={clip(k => cost(k).error)} px={px} py={py} dash="8 4" />
      <Curve points={clip(k => cost(k).effort)} px={px} py={py} tone={tone.limit} dash="2 5" width={3} />
      <Curve points={clip(k => cost(k).total)} px={px} py={py} tone={c.ink} width={3} />
      <circle cx={px(best)} cy={py(cost(best).total)} r="6" fill={tone.sensed} />
      <circle cx={px(gain)} cy={py(Math.min(top, cost(gain).total))} r="7" fill="none" stroke={tone.wanted} strokeWidth="3" />
      {cost(gain).total > top && <Label x={px(5)} y={22} anchor="end" size={13} tone={tone.wanted}>off the chart ↑</Label>}
    </>}</FigurePlot>}
  </Drawing>;
}

function Response({ gain, limit }) {
  const run = t => limitedRegulator(gain, limit, 1, t);
  return <Drawing height={270} maxWidth={440} label="Speed error and command over four seconds from an error of one">
    {width => <>
      <FigurePlot x={48} y={32} w={width - 64} h={76} xDomain={[0, seconds]} yDomain={[0, 1.05]} yTicks={[0, 1]} yLabel="Error left">{(px, py) => <Curve points={samples(t => run(t).error, 0, seconds, 120)} px={px} py={py} width={3} />}</FigurePlot>
      <FigurePlot x={48} y={146} w={width - 64} h={74} xDomain={[0, seconds]} yDomain={[-5, 0.5]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-4, -2, 0]} yLabel="Command" xLabel="Time (s)">{(px, py) => <>
        <line x1={px(0)} x2={px(seconds)} y1={py(-limit)} y2={py(-limit)} stroke={tone.limit} strokeWidth="2" />
        <Curve points={samples(t => limitedRegulator(gain, 99, 1, t).command, 0, seconds, 120)} px={px} py={py} tone={tone.wanted} dash="6 4" width={1.8} />
        <Curve points={samples(t => run(t).command, 0, seconds, 160)} px={px} py={py} tone={tone.wanted} width={3} /></>}</FigurePlot>
    </>}
  </Drawing>;
}

export default function EffortLab() {
  const [price, setPrice] = useState(1);
  const [gain, setGain] = useState(1);
  const [limit, setLimit] = useState(5);
  const best = bestGain(errorPrice, price);
  const cost = limitedCost(gain, errorPrice, price, limit);
  const clipped = gain > limit + 1e-9;
  return <Lab caption="Move the gain until the ring surrounds the filled dot. That is what LQR works out for you. Then make effort dearer and find the new lowest point. The costs are for the run you see, with its limit. In this one-speed example the cheapest gain is still the best when its command is cut off, but its cost rises. In larger systems that is not guaranteed.">
    <StagePair>
      <PlotStage formula={`price of error 4, price of effort ${price}`} status={Math.abs(gain - best) < 0.051 ? 'cheapest gain' : undefined} tone="success"><CostBowl {...{ price, gain, best, limit }} /></PlotStage>
      <PlotStage formula="what the conveyor does" status={clipped ? 'command cut off' : undefined} tone="signal"><Response {...{ gain, limit }} /></PlotStage>
    </StagePair>
    <Legend items={[['Cheapest gain', tone.sensed], ['Cost of error', tone.body, 'dashed'], ['Cost of effort and limit', tone.limit, 'dashed'], ['Total cost', c.ink], ['Your gain and command', tone.wanted]]} />
    <ControlGroup title="Design">
      <Slider name="Price of effort" value={price} min={0.25} max={9} step={0.25} onChange={setPrice} format={value => value.toFixed(2)} />
      <Slider name="Gain" value={gain} min={0.5} max={4.5} step={0.1} onChange={setGain} format={value => value.toFixed(1)} />
      <Slider name="Command limit" value={limit} min={0.5} max={5} step={0.5} onChange={setLimit} format={value => value.toFixed(1)} />
    </ControlGroup>
    <Metrics items={[['Cheapest gain', best.toFixed(2)], ['Cost of your gain', cost.total.toFixed(2)], ['Its cost with no limit', regulatorCost(gain, errorPrice, price).total.toFixed(2)], ['Lowest cost with this limit', limitedCost(best, errorPrice, price, limit).total.toFixed(2)], ['Pole without the limit', inUnit('s⁻¹', 1)(-gain)]]} />
  </Lab>;
}
