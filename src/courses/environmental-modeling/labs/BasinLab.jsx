import React, { useState } from 'react';
import { routeStorm } from './water-models.js';
import { Area, Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, Playback, PlotStage, Rain, Slider, StagePair, tone, usePlayhead, within } from './LabParts.jsx';

function Ground({ rainMm, cover, lossMm, raining, now }) {
  const soilRunoff = Math.max(0, rainMm - lossMm);
  return <Drawing height={260} maxWidth={440} label={`${cover}% of the basin is sealed and sheds all ${rainMm} millimetres. The open soil keeps ${Math.min(rainMm, lossMm)} and sheds ${soilRunoff}.`}>
    {width => { const left = 12; const w = width - 24; const split = left + w * cover / 100; const scale = 0.85; return <>
      {raining && rainMm > 0 && <Rain x={left} y={8} w={w} h={44} count={Math.ceil(rainMm / 3)} />}
      {cover > 0 && <><rect x={left} y={132} width={split - left} height="34" fill={tone.world} fillOpacity=".4" stroke={tone.world} strokeWidth="1.8" /><rect x={left} y={132 - rainMm * scale} width={split - left} height={rainMm * scale} fill={tone.water} fillOpacity=".5" /></>}
      {cover < 100 && <><rect x={split} y={132} width={left + w - split} height="34" fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="1.8" /><rect x={split} y="132" width={left + w - split} height={34 * Math.min(rainMm, lossMm) / 40} fill={tone.land} fillOpacity=".5" /><rect x={split} y={132 - soilRunoff * scale} width={left + w - split} height={soilRunoff * scale} fill={tone.water} fillOpacity=".5" /></>}
      {cover >= 22 && <Mark x={(left + split) / 2} y={154}>sealed</Mark>}{cover <= 78 && <Mark x={(split + left + w) / 2} y={154}>open soil</Mark>}
      <Arrow x1={width / 2} y1={170} x2={width / 2} y2={186} color={tone.water} width={3} /><rect x={left + 30} y="190" width={w - 130} height="36" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="2" /><rect x={left + 32} y="192" width={(w - 134) * within(0, now.storageM3 / 140_000, 1)} height="32" fill={tone.store} fillOpacity=".5" /><Mark x={left + 30 + (w - 130) / 2} y={213}>on its way</Mark>
      {now.dischargeM3s > 0.02 && <Arrow x1={width - 108} y1={208} x2={width - 74} y2={208} color={tone.water} width={1.5 + now.dischargeM3s} />}<Mark x={width - 38} y={204}>{count(now.dischargeM3s, 1)}</Mark><Mark x={width - 38} y={221}>m³/s</Mark><Mark x={width / 2} y={250}>{`${count(now.storageM3)} m³ still in the channels`}</Mark>
    </>; }}
  </Drawing>;
}

export default function BasinLab({ initialRoutingHours = 2 }) {
  const [rainMm, setRain] = useState(40);
  const [cover, setCover] = useState(30);
  const [lossMm, setLoss] = useState(12);
  const [routingHours, setRouting] = useState(initialRoutingHours);
  const time = usePlayhead({ duration: 24, rate: 2, step: 1, initial: 3 });
  const result = routeStorm({ rainMm, imperviousFraction: cover / 100, perviousLossMm: lossMm, routingHours });
  const now = result.points[Math.min(result.points.length - 1, Math.round(time.time * 4))];
  const top = Math.max(5, Math.ceil(result.peakM3s / 2) * 2);
  return <Lab caption="The width of each block shows its share of the 2 km² basin, and the blue depth on top is the rain that runs off. That water passes through one store on its way to the outlet.">
    <StagePair>
      <PlotStage formula={now.hour <= 4 ? 'it is raining' : 'after the rain'}><Ground {...{ rainMm, cover, lossMm, now }} raining={now.hour <= 4} /></PlotStage>
      <PlotStage formula="flow at the outlet"><Drawing height={260} maxWidth={440} label={`The outlet flow peaks at ${count(result.peakM3s, 1)} cubic metres per second at hour 4.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={170} xDomain={[0, 24]} yDomain={[0, top]} xTicks={[0, 4, 12, 18, 24]} yTicks={[0, top / 2, top]} xLabel="Hours since rain began" yLabel="Flow (m³/s)">{(px, py) => <><rect x={px(0)} y={py(top)} width={px(4) - px(0)} height={py(0) - py(top)} fill={tone.water} fillOpacity=".1" /><Area points={result.points.map(p => [p.hour, p.dischargeM3s])} px={px} py={py} tone={tone.water} /><Curve points={result.points.map(p => [p.hour, p.dischargeM3s])} px={px} py={py} tone={tone.water} width={3} /><path d={`M${px(now.hour)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(now.hour)} cy={py(now.dischargeM3s)} r="6" fill={tone.water} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 hour" readout={`hour ${count(time.time, 1)}`} />
    <Legend items={[['Runoff and outlet flow', tone.water], ['Kept by the soil', tone.land], ['Water on its way', tone.store]]} />
    <ControlGroup title="Storm and basin">
      <Slider name="Storm rainfall" value={rainMm} min={0} max={80} format={value => `${value} mm`} onChange={setRain} />
      <Slider name="Sealed ground" value={cover} min={0} max={100} step={5} format={value => `${value}%`} onChange={setCover} />
      <Slider name="Soil keeps up to" value={lossMm} min={0} max={40} format={value => `${value} mm`} onChange={setLoss} />
      <Slider name="Routing time" value={routingHours} min={1} max={12} format={value => `${value} h`} onChange={setRouting} />
    </ControlGroup>
    <Metrics items={[['Total runoff', `${count(result.runoffM3)} m³`], ['Share of the rain', result.rainM3 ? percent(result.runoffM3 / result.rainM3) : 'no rain'], ['Peak flow', `${count(result.peakM3s, 2)} m³/s`], ['Not yet out at 24 h', `${count(result.storageM3)} m³`]]} />
  </Lab>;
}
