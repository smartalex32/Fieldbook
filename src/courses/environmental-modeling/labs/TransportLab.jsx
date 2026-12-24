import React, { useState } from 'react';
import { transportPulse } from './transport-model.js';
import { c, Column, ControlGroup, count, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, Playback, PlotStage, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

function River({ result }) {
  return <Drawing height={230} maxWidth={440} label={`Of one kilogram, ${count(result.remainingKg, 2)} is in the river, ${count(result.exportedKg, 2)} has left and ${count(result.transformedKg, 2)} has broken down.`}>
    {width => { const w = (width - 50) / 12; const total = width - 24; const parts = [['in the river', result.remainingKg, tone.load], ['left', result.exportedKg, tone.water], ['broken down', result.transformedKg, tone.store]]; let from = 12; return <>
      {result.massKg.map((mass, k) => <rect key={k} x={12 + k * w} y={54} width={w} height="46" fill={tone.load} fillOpacity={Math.min(0.95, mass ** 0.6)} stroke={tone.water} strokeWidth="1.6" />)}<path d="M12 50V104" stroke={tone.water} strokeWidth="3" /><path d={`M${16 + 12 * w} 77h16m-5 -5l5 5l-5 5`} fill="none" stroke={tone.water} strokeWidth="2.6" /><Mark x={12} y={38} anchor="start">upstream</Mark><Mark x={width - 12} y={38} anchor="end">outlet</Mark><Mark x={width / 2 - 14} y={122}>12 cells of 100 m</Mark>
      {parts.map(([name, mass, color]) => { const x = from; from += mass * total; return mass > 0.0005 && <rect key={name} x={x} y="150" width={mass * total} height="30" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.6" />; })}<Mark x={width / 2} y={204}>the whole kilogram</Mark>
    </>; }}
  </Drawing>;
}

export default function TransportLab() {
  const [speedMs, setSpeed] = useState(0.3);
  const [diffusivityM2s, setDiffusion] = useState(10);
  const [decayPerHour, setDecay] = useState(0.3);
  const time = usePlayhead({ duration: 60, rate: 5, step: 1, initial: 20 });
  const steps = Math.round(time.time);
  const result = transportPulse({ speedMs, diffusivityM2s, decayPerHour, steps });
  return <Lab caption="One kilogram is put into the second cell at minute 0. A more strongly coloured cell holds more of it. The bar below the river always adds up to the full kilogram.">
    <StagePair>
      <PlotStage formula={`minute ${steps}`}><River result={result} /></PlotStage>
      <PlotStage formula="mass in each cell"><Drawing height={230} maxWidth={440} label={`The fullest cell holds ${count(Math.max(...result.massKg), 2)} kilograms.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={140} xDomain={[0, 1200]} yDomain={[0, 1]} xTicks={[0, 400, 800, 1200]} yTicks={[0, 0.5, 1]} xLabel="Distance downstream (m)" yLabel="Mass (kg)">{(px, py) => <><path d={`M${px(100)} ${py(0)}V${py(1)}H${px(200)}V${py(0)}`} fill="none" stroke={c.axis} strokeWidth="1.8" strokeDasharray="5 4" />{result.massKg.map((mass, k) => mass > 0.002 && <Column key={k} x={px(k * 100 + 50)} base={py(0)} w={px(100) - px(0) - 2} h={py(0) - py(mass)} color={tone.load} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 minute" readout={`minute ${steps}`} />
    <Legend items={[['In the river', tone.load], ['Left at the outlet', tone.water], ['Broken down', tone.store], ['Start', c.axis]]} />
    <ControlGroup title="Three separate effects">
      <Slider name="Flow speed" value={speedMs} min={0} max={0.6} step={0.05} format={value => `${count(value, 2)} m/s`} onChange={setSpeed} />
      <Slider name="Mixing along the river" value={diffusivityM2s} min={0} max={25} format={value => `${value} m²/s`} onChange={setDiffusion} />
      <Slider name="Decay rate" value={decayPerHour} min={0} max={1} step={0.1} format={value => `${count(value, 1)} per hour`} onChange={setDecay} />
    </ControlGroup>
    <Metrics items={[['In the river', percent(result.remainingKg, 1)], ['Left at the outlet', percent(result.exportedKg, 1)], ['Broken down', percent(result.transformedKg, 1)]]} />
  </Lab>;
}
