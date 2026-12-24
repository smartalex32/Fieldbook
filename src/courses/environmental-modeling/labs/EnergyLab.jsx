import React, { useState } from 'react';
import { energyResponse } from './dynamics-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, samples, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

function Planet({ forcingWm2, now }) {
  const extra = forcingWm2 - now.imbalanceWm2;
  return <Drawing height={250} maxWidth={440} label={`${forcingWm2} watts per square metre are added. ${count(extra, 1)} leave again because Earth is ${count(now.warmingK, 1)} kelvin warmer. ${count(now.imbalanceWm2, 1)} are stored.`}>
    {width => { const x = width / 2; const h = value => value * 17; return <>
      <path d={`M${x - 72.8} 250A78 78 0 1 1 ${x + 72.8} 250`} fill={tone.water} fillOpacity=".3" stroke={tone.water} strokeWidth="2" /><path d={`M${x - 118} 158Q${x} 90 ${x + 118} 158`} fill="none" stroke={c.muted} strokeWidth="1.8" strokeDasharray="6 5" />
      {forcingWm2 > 0 && <Arrow x1={x - 66} y1={120 - h(forcingWm2) / 1.2 - 10} x2={x - 38} y2={142} color={c.warning} width={2 + forcingWm2 * 1.6} />}{extra > 0.05 && <Arrow x1={x + 38} y1={142} x2={x + 38 + 6 + extra * 4} y2={136 - h(extra) / 1.2 - 8} color={tone.heat} width={2 + extra * 1.6} />}
      <Mark x={8} y={86} anchor="start">{`added ${count(forcingWm2, 1)}`}</Mark><Mark x={width - 8} y={86} anchor="end">{`extra out ${count(extra, 1)}`}</Mark><Mark x={x} y={200}>{`${signed(now.warmingK, 2)} K`}</Mark><Mark x={x} y={220}>{`stores ${count(now.imbalanceWm2, 1)}`}</Mark><Mark x={x} y={240}>W/m²</Mark>
    </>; }}
  </Drawing>;
}

export default function EnergyLab() {
  const [forcingWm2, setForcing] = useState(4);
  const [feedbackWm2K, setFeedback] = useState(2);
  const time = usePlayhead({ duration: 40, rate: 3, step: 2, initial: 5 });
  const at = years => energyResponse({ forcingWm2, feedbackWm2K, years });
  const now = at(time.time); const top = Math.max(1, Math.ceil(now.equilibriumK * 1.15)); const later = at(20);
  return <Lab caption="As Earth warms it sends out more heat. The gap between the energy added and the extra heat sent out goes into the ocean and land. Warming stops when that gap closes.">
    <StagePair>
      <PlotStage formula={`after ${count(time.time)} years`}><Planet {...{ forcingWm2, now }} /></PlotStage>
      <PlotStage formula="warming over 40 years"><Drawing height={250} maxWidth={440} label={`Warming reaches ${count(later.warmingK, 2)} kelvin after 20 years and tends to ${count(now.equilibriumK, 2)} kelvin.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={160} xDomain={[0, 40]} yDomain={[0, top]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, top / 2, top]} xLabel="Years" yLabel="Warming (K)">{(px, py) => <><path d={`M${px(0)} ${py(now.equilibriumK)}H${px(40)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="6 4" /><Curve points={samples(y => at(y).warmingK, 0, 40)} px={px} py={py} tone={tone.heat} width={3} /><circle cx={px(time.time)} cy={py(now.warmingK)} r="6" fill={tone.heat} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 2 years" readout={`year ${count(time.time)}`} />
    <Legend items={[['Energy added', c.warning], ['Extra heat out, and warming', tone.heat], ['Final warming', c.ink]]} />
    <ControlGroup title="Push and response">
      <Slider name="Added forcing" value={forcingWm2} min={0} max={6} step={0.5} format={value => `${count(value, 1)} W/m²`} onChange={setForcing} />
      <Slider name="Restoring feedback" value={feedbackWm2K} min={0.5} max={3} step={0.25} format={value => `${count(value, 2)} W/(m² K)`} onChange={setFeedback} />
    </ControlGroup>
    <Metrics items={[['Warming after 20 years', `${count(later.warmingK, 2)} K`], ['Final warming', `${count(now.equilibriumK, 2)} K`], ['Energy still stored', `${count(now.imbalanceWm2, 2)} W/m²`]]} />
  </Lab>;
}
