import React, { useState } from 'react';
import { outletLimitM3s, projectStorm } from './system-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, Playback, PlotStage, Slider, StagePair, tone, Tree, usePlayhead } from './LabParts.jsx';

const today = projectStorm({ extraSoilMm: 0, basinM3: 0, fullAtStart: 0 });

function Slope({ now, basinM3, extraSoilMm }) {
  return <Drawing height={250} maxWidth={440} label={`The basin holds ${count(now.heldM3)} of ${count(basinM3)} cubic metres and ${count(now.flowM3s, 1)} cubic metres per second pass the outlet.`}>
    {width => { const depth = basinM3 / 30_000 * 74; const x = width * 0.5; const w = 92; const level = basinM3 ? now.heldM3 / basinM3 * depth : 0; const flow = now.flowM3s; return <>
      <path d={`M6 70L${x - 14} 118V${120 + depth}H${x + w}V118L${width - 6} 132V226H6Z`} fill={tone.land} fillOpacity=".24" stroke={tone.land} strokeWidth="1.8" />{Array.from({ length: Math.round(extraSoilMm / 4) }, (_, k) => <Tree key={k} x={22 + k * 24} y={74 + k * 5.4} h={38} />)}{extraSoilMm > 0 && <path d={`M6 72L${x - 40} 112V${112 + extraSoilMm}L6 ${72 + extraSoilMm}Z`} fill={tone.life} fillOpacity=".45" />}
      {basinM3 > 0 && <rect x={x - 13} y={119 + depth - level} width={w + 12} height={level} fill={tone.water} fillOpacity=".5" />}<Mark x={x + 38} y={216}>{basinM3 ? 'storm basin' : 'no basin'}</Mark><Mark x={8} y={28} anchor="start">{extraSoilMm ? `soil keeps ${extraSoilMm} mm more` : 'soil as today'}</Mark>
      {flow > 0.02 && <Arrow x1={x + w + 4} y1={112} x2={width - 8} y2={122} color={flow > outletLimitM3s + 1e-6 ? tone.load : tone.water} width={2 + flow * 1.6} />}<Mark x={width - 8} y={92} anchor="end">{`${count(flow, 1)} m³/s`}</Mark><Mark x={width / 2} y={244}>{`${count(now.heldM3)} m³ held back`}</Mark>
    </>; }}
  </Drawing>;
}

export default function ProjectLab() {
  const [extraSoilMm, setSoil] = useState(0);
  const [basinM3, setBasin] = useState(12_000);
  const [startPercent, setStart] = useState(0);
  const time = usePlayhead({ duration: 24, rate: 2, step: 1, initial: 4 });
  const run = projectStorm({ extraSoilMm, basinM3, fullAtStart: startPercent / 100 });
  const now = run.points[Math.min(run.points.length - 1, Math.round(time.time * 4))]; const passes = run.peakM3s <= outletLimitM3s + 1e-6;
  return <Lab caption={`The same 40 mm storm falls each time, and the outlet limit is ${outletLimitM3s} m³/s. Better soil reduces the amount of water. A basin only delays it, and a basin that is already full has little room to help.`}>
    <StagePair>
      <PlotStage formula="the slope and the basin"><Slope {...{ now, basinM3, extraSoilMm }} /></PlotStage>
      <PlotStage formula="flow at the outlet"><Drawing height={250} maxWidth={440} label={`The peak is ${count(today.peakM3s, 1)} today and ${count(run.peakM3s, 1)} with the project.`}>{width => <FigurePlot x={36} y={34} w={width - 54} h={160} xDomain={[0, 24]} yDomain={[0, 4.5]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 2, 4]} xLabel="Hours since rain began" yLabel="Flow (m³/s)">{(px, py) => <><path d={`M${px(0)} ${py(outletLimitM3s)}H${px(24)}`} stroke={tone.load} strokeWidth="2.2" strokeDasharray="6 4" /><Curve points={today.points.map(p => [p.hour, p.flowM3s])} px={px} py={py} tone={tone.world} width={2.4} /><Curve points={run.points.map(p => [p.hour, p.flowM3s])} px={px} py={py} tone={tone.water} width={3} /><circle cx={px(now.hour)} cy={py(now.flowM3s)} r="6" fill={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 hour" readout={`hour ${count(time.time, 1)}`} />
    <Legend items={[['Today', tone.world], ['With the project', tone.water], ['Outlet limit', tone.load]]} />
    <ControlGroup title="Two kinds of project">
      <Slider name="Soil keeps extra" value={extraSoilMm} min={0} max={20} step={2} format={value => `${value} mm`} onChange={setSoil} />
      <Slider name="Basin size" value={basinM3} min={0} max={30_000} step={2_000} format={value => `${count(value)} m³`} onChange={setBasin} />
      <Slider name="Basin full at start" value={startPercent} min={0} max={100} step={10} format={value => `${value}%`} onChange={setStart} />
    </ControlGroup>
    <Metrics items={[['Peak flow', `${count(run.peakM3s, 2)} m³/s`], ['Within the limit?', passes ? 'yes' : 'no'], ['Runoff from the storm', `${count(run.runoffM3)} m³`], ['Runoff against today', percent(run.runoffM3 / today.runoffM3)]]} />
  </Lab>;
}
