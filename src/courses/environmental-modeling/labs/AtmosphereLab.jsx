import React, { useState } from 'react';
import { airBox } from './dynamics-models.js';
import { Arrow, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, samples, Slider, StagePair, tone, Workshop, within } from './LabParts.jsx';

function Valley({ windMs, depthM, enhancement }) {
  return <Drawing height={250} maxWidth={440} label={`Dust mixes through ${depthM} metres of air in a wind of ${windMs} metres per second and reaches ${count(enhancement)} micrograms per cubic metre.`}>
    {width => { const top = 206 - depthM * 0.33; const dots = Math.round(within(6, enhancement * depthM * 0.011, 220)); return <>
      <rect x="10" y={top} width={width - 20} height={206 - top} fill={tone.load} fillOpacity=".08" /><path d={`M10 ${top}H${width - 10}`} stroke={tone.store} strokeWidth="2.6" strokeDasharray="8 5" />
      {Array.from({ length: dots }, (_, k) => <circle key={k} cx={64 + (k + 0.5) / dots * (width - 82)} cy={top + 5 + (k * 0.57 % 1) * (196 - top)} r="2.8" fill={tone.load} fillOpacity=".7" />)}
      <Workshop x={36} y={206} w={34} tone={tone.world} /><path d={`M4 208H${width - 4}`} stroke={tone.land} strokeWidth="4" />{[0.25, 0.7].map(f => <Arrow key={f} x1={14} y1={24 + f * 24} x2={14 + 14 + windMs * 14} y2={24 + f * 24} color={tone.water} width={3} />)}<Mark x={width - 10} y={26} anchor="end">{`wind ${count(windMs, 1)} m/s`}</Mark><Mark x={width / 2} y={236}>{`mixed up to ${depthM} m`}</Mark>
    </>; }}
  </Drawing>;
}

export default function AtmosphereLab() {
  const [windMs, setWind] = useState(2);
  const [depthM, setDepth] = useState(100);
  const box = airBox({ windMs, depthM });
  return <Lab caption="The works release 2 g of dust each second into air 200 m wide. More dots in the same space mean dirtier air. The dashed line is the top of the mixed layer.">
    <StagePair>
      <PlotStage formula="the valley from the side"><Valley {...{ windMs, depthM }} enhancement={box.enhancementMicrogramsM3} /></PlotStage>
      <PlotStage formula={`at ${count(windMs, 1)} m/s`}><Drawing height={250} maxWidth={440} label="Added dust falls as the mixed layer gets deeper.">{width => <FigurePlot x={48} y={34} w={width - 66} h={160} xDomain={[50, 500]} yDomain={[0, 200]} xTicks={[50, 200, 350, 500]} yTicks={[0, 50, 100, 150, 200]} xLabel="Mixed depth (m)" yLabel="Added dust (µg/m³)">{(px, py) => <><Curve points={samples(d => Math.min(200, airBox({ windMs, depthM: d }).enhancementMicrogramsM3), Math.max(50, 10_000 / windMs / 200), 500)} px={px} py={py} tone={tone.load} width={3} /><circle cx={px(depthM)} cy={py(Math.min(200, box.enhancementMicrogramsM3))} r="6" fill={tone.load} />{box.enhancementMicrogramsM3 > 200 && <Mark x={px(depthM) + 12} y={py(188)} anchor="start">above the chart</Mark>}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Dust', tone.load], ['Wind', tone.water], ['Top of the mixed layer', tone.store]]} />
    <ControlGroup title="Weather">
      <Slider name="Wind speed" value={windMs} min={0.5} max={8} step={0.5} format={value => `${count(value, 1)} m/s`} onChange={setWind} />
      <Slider name="Mixed layer depth" value={depthM} min={50} max={500} step={25} format={value => `${value} m`} onChange={setDepth} />
    </ControlGroup>
    <Metrics items={[['Added dust', `${count(box.enhancementMicrogramsM3, 1)} µg/m³`], ['Air passing through', `${count(box.ventilationM3s)} m³/s`]]} />
  </Lab>;
}
