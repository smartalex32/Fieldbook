import React, { useState } from 'react';
import { reservoirCapacityM3, reservoirStorm, stormInflowM3h } from './system-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

function Dam({ now, keptM3 }) {
  return <Drawing height={250} maxWidth={440} label={`The reservoir holds ${count(now.storageM3)} of ${count(reservoirCapacityM3)} cubic metres. ${count(now.release)} are released and ${count(now.spill)} spill in this hour.`}>
    {width => { const dam = width * 0.62; const y = v => 206 - v / reservoirCapacityM3 * 140; return <>
      <path d={`M8 60L40 206H${dam}V${y(now.storageM3)}H${8 + (y(now.storageM3) - 60) * 32 / 146}Z`} fill={tone.water} fillOpacity=".42" /><path d="M8 60L40 206" stroke={tone.land} strokeWidth="3" /><path d={`M4 210H${width - 4}`} stroke={tone.land} strokeWidth="4" /><path d={`M${dam} 66H${dam + 16}L${dam + 34} 208H${dam}Z`} fill={tone.world} fillOpacity=".6" stroke={tone.world} strokeWidth="1.8" />{keptM3 > 0 && <path d={`M${8 + (y(keptM3) - 60) * 32 / 146} ${y(keptM3)}H${dam}`} stroke={tone.life} strokeWidth="2.4" strokeDasharray="7 4" />}
      {keptM3 > 0 && <Mark x={dam * 0.52} y={keptM3 > 700 ? y(keptM3) + 18 : y(keptM3) - 7}>kept for supply</Mark>}{now.inflow > 0 && <Arrow x1={12} y1={44} x2={74} y2={44} color={tone.water} width={1.5 + now.inflow / 300} />}<Mark x={dam * 0.3} y={24}>{`in ${count(now.inflow)}`}</Mark>
      {now.spill > 0 && <path d={`M${dam + 6} 62Q${dam + 44} 62 ${dam + 50} 204`} fill="none" stroke={tone.load} strokeWidth={2 + now.spill / 200} />}<Mark x={dam + 62} y={50} color={now.spill > 0 ? tone.load : undefined}>{`spill ${count(now.spill)}`}</Mark>{now.release > 0 && <Arrow x1={dam + 34} y1={196} x2={width - 8} y2={196} color={tone.life} width={1.5 + now.release / 300} />}<Mark x={dam * 0.7 + 60} y={238}>{`release ${count(now.release)} m³ this hour`}</Mark>
    </>; }}
  </Drawing>;
}

export default function ReservoirLab() {
  const [keptM3, setKept] = useState(2500);
  const [releaseM3h, setRelease] = useState(600);
  const time = usePlayhead({ duration: 17, rate: 1.4, step: 1, initial: 4 });
  const run = reservoirStorm({ keptM3, releaseM3h });
  const index = Math.min(17, Math.floor(time.time + 1e-6)); const now = run.hours[index];
  return <Lab caption={`The reservoir holds ${count(reservoirCapacityM3)} m³. The operator keeps it at the dashed level and lets out extra water through the gate, up to the largest release. Water that does not fit goes over the top.`}>
    <StagePair>
      <PlotStage formula={now.spill > 0 ? 'spilling' : 'holding'}><Dam {...{ now, keptM3 }} /></PlotStage>
      <PlotStage formula="flow in and flow downstream"><Drawing height={250} maxWidth={440} label={`Inflow peaks at 2,300 cubic metres an hour. The flow downstream peaks at ${count(run.peakM3h)}.`}>{width => <FigurePlot x={52} y={34} w={width - 70} h={160} xDomain={[1, 18]} yDomain={[0, 2500]} xTicks={[1, 6, 12, 18]} yTicks={[0, 1000, 2000]} xLabel="Hour" yLabel="Flow (m³ per hour)">{(px, py) => <><Curve points={stormInflowM3h.map((q, k) => [k + 1, q])} px={px} py={py} tone={tone.water} width={2.4} dash="6 4" /><Curve points={run.hours.map(h => [h.hour, h.release + h.spill])} px={px} py={py} tone={run.spillM3 > 0 ? tone.load : tone.life} width={3} /><path d={`M${px(now.hour)} ${py(0)}V${py(2500)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(now.hour)} cy={py(now.release + now.spill)} r="6" fill={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 hour" readout={`hour ${now.hour}`} />
    <Legend items={[['Water in', tone.water], ['Released on purpose', tone.life], ['With spill', tone.load]]} />
    <ControlGroup title="Operating rule">
      <Slider name="Kept for supply" value={keptM3} min={0} max={4000} step={100} format={value => `${count(value)} m³`} onChange={setKept} />
      <Slider name="Largest release" value={releaseM3h} min={200} max={2300} step={100} format={value => `${count(value)} m³/h`} onChange={setRelease} />
    </ControlGroup>
    <Metrics items={[['Highest flow downstream', `${count(run.peakM3h)} m³/h`], ['Total spill', `${count(run.spillM3)} m³`], ['Room before the storm', `${count(reservoirCapacityM3 - keptM3)} m³`]]} />
  </Lab>;
}
