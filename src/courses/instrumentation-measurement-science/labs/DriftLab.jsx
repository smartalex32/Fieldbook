import React, { useState } from 'react';
import { directionalErrors } from './models.js';
import { Arrow, c, ControlGroup, Curve, Dots, Drawing, FigurePlot, inUnit, Lab, Ledger, Legend, Mark, Metrics, PlotStage, show, Slider, StagePair, tone } from './LabParts.jsx';

const days = [0, 1, 2, 3, 4, 5, 6];

/** One reference point on a stretched scale: arrive from below on the left and from above on the right. */
function BothWays({ day, now }) {
  return <Drawing height={250} maxWidth={420} label={`On day ${day} the rising reading is ${show(now.rising, 2)} and the falling reading ${show(now.falling, 2)} degrees from the reference.`}>{width => {
    const y = error => 128 - error * 92; const mid = width / 2; const up = mid - 52; const down = mid + 52;
    return <>
      <path d={`M16 ${y(0)}H${width - 16}`} stroke={tone.truth} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={16} y={y(0) - 7} anchor="start" color={tone.truth}>20 °C</Mark>
      <path d={`M${up - 18} ${y(now.rising)}H${up + 18}M${down - 18} ${y(now.falling)}H${down + 18}`} stroke={tone.reading} strokeWidth="3" />
      <Arrow x1={up} y1={224} x2={up} y2={y(now.rising) + 3} color={tone.reading} width={2.6} /><Arrow x1={down} y1={32} x2={down} y2={y(now.falling) - 3} color={tone.reading} width={2.6} dashed="6 4" />
      <Dots points={[[up, y(now.rising)]]} r={6} /><Dots points={[[down, y(now.falling)]]} r={6} open />
      <path d={`M${width - 36} ${y(0)}V${y(now.midpoint)}M${width - 44} ${y(now.midpoint)}h16`} stroke={tone.fault} strokeWidth="3" /><Mark x={up} y={243}>from below</Mark><Mark x={down} y={20}>from above</Mark><Mark x={width - 12} y={y(now.midpoint) + (now.midpoint >= 0 ? -9 : 20)} anchor="end" color={tone.fault}>middle</Mark></>;
  }}</Drawing>;
}

export default function DriftLab() {
  const [gap, setGap] = useState(0.4);
  const [rate, setRate] = useState(0.05);
  const [day, setDay] = useState(3);
  const errors = days.map(value => ({ day: value, ...directionalErrors(value, gap, rate) }));
  const now = errors[day];
  return <Lab caption="The same steady reference is checked once a day, from below and from above. There is no noise in this model, so every change comes from direction or from time.">
    <StagePair>
      <PlotStage formula={`day ${day}, enlarged`}><BothWays day={day} now={now} /></PlotStage>
      <PlotStage formula="one week of checks">
        <Drawing height={250} maxWidth={440} label="Error on each day. Filled circles rise to the reference, open circles fall to it, and a line joins their middles.">{width => <FigurePlot x={48} y={36} w={width - 66} h={160} xDomain={[-0.4, 6.4]} yDomain={[-1, 1]} xTicks={days} yTicks={[[-1, '−1.0'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1.0']]} xLabel="Day" yLabel="Error (°C)">{(px, py) => <>
          <path d={`M${px(-0.4)} ${py(0)}H${px(6.4)}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="7 4" /><rect x={px(day - 0.35)} y={py(1)} width={px(0.7) - px(0)} height={py(-1) - py(1)} fill={c.axis} fillOpacity=".18" /><Curve points={errors.map(e => [e.day, e.midpoint])} px={px} py={py} tone={tone.fault} />
          <Dots points={errors.map(e => [px(e.day), py(e.falling)])} open r={6} /><Dots points={errors.map(e => [px(e.day), py(e.rising)])} r={3.6} /></>}</FigurePlot>}</Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Arrive from below', tone.reading, 'dot'], ['Arrive from above, open circle', tone.reading, 'dotted'], ['Middle of the two', tone.fault], ['Reference', tone.truth, 'dashed']]} />
    <ControlGroup title="Causes and day">
      <Slider name="Directional gap" value={gap} min={0} max={0.6} step={0.1} format={inUnit('°C', 1)} onChange={setGap} />
      <Slider name="Drift rate" value={rate} min={-0.1} max={0.1} step={0.01} format={inUnit('°C/day', 2)} onChange={setRate} />
      <Slider name="Day to inspect" value={day} min={0} max={6} onChange={setDay} />
    </ControlGroup>
    <Metrics items={[['Error from below', show(now.rising, 2, '°C')], ['Error from above', show(now.falling, 2, '°C')], ['Middle, moved by drift', show(now.midpoint, 2, '°C')]]} />
    <Ledger label="Inspect daily reference errors" columns={['Day', 'From below (°C)', 'From above (°C)', 'Middle (°C)']} rows={errors.map(e => [e.day, show(e.rising), show(e.falling), show(e.midpoint)])} />
  </Lab>;
}
