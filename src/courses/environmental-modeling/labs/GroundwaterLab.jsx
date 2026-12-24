import React, { useState } from 'react';
import { darcyTransect } from './water-models.js';
import { Arrow, c, ControlGroup, count, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, signed, Slider, StagePair, tone } from './LabParts.jsx';

function Section({ bankHeadM, streamHeadM, flow }) {
  const way = Math.sign(flow.fluxMd);
  return <Drawing height={260} maxWidth={440} label={`Water stands at ${bankHeadM} metres in the well and ${streamHeadM} metres in the stream. ${way > 0 ? 'Groundwater flows to the stream.' : way < 0 ? 'The stream feeds the ground.' : 'Nothing flows.'}`}>
    {width => { const y = head => 60 + (106 - head) * 10; const a = 56; const b = width - 60; const size = 2 + Math.abs(flow.dischargeM3d) * 0.5; return <>
      <path d={`M6 46H${b - 34}L${b - 14} 186H${b + 28}L${b + 48} 46H${width - 6}V232H6Z`} fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="1.8" /><path d={`M6 ${y(bankHeadM)}H${a}L${b - 34 + (y(streamHeadM) - 46) / 7} ${y(streamHeadM)}L${b - 14} 186H${b + 28}V232H6Z`} fill={tone.water} fillOpacity=".22" /><path d={`M${b - 34 + (y(streamHeadM) - 46) / 7} ${y(streamHeadM)}H${b + 48 - (y(streamHeadM) - 46) / 7}L${b + 28} 186H${b - 14}Z`} fill={tone.water} fillOpacity=".55" />
      <rect x={a - 6} y="34" width="12" height="176" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><rect x={a - 4} y={y(bankHeadM)} width="8" height={209 - y(bankHeadM)} fill={tone.water} fillOpacity=".75" /><path d={`M${a} ${y(bankHeadM)}L${b - 34 + (y(streamHeadM) - 46) / 7} ${y(streamHeadM)}`} stroke={tone.water} strokeWidth="2.4" strokeDasharray="7 4" />
      <Mark x={a} y={24}>{`well ${bankHeadM} m`}</Mark><Mark x={b - 6} y={24}>{`stream ${streamHeadM} m`}</Mark>{way !== 0 ? <Arrow x1={width / 2 - way * 40} y1={204} x2={width / 2 + way * 40} y2={204} color={tone.load} width={size} /> : <Mark x={width / 2 - 6} y={208}>no flow</Mark>}<Mark x={width / 2} y={250}>200 m between well and stream</Mark>
    </>; }}
  </Drawing>;
}

export default function GroundwaterLab() {
  const [bankHeadM, setBank] = useState(104);
  const [streamHeadM, setStream] = useState(100);
  const [conductivityMd, setConductivity] = useState(4);
  const flow = darcyTransect({ bankHeadM, streamHeadM, conductivityMd });
  const drop = bankHeadM - streamHeadM;
  return <Lab caption="Both heads are measured from the same reference level. The dashed line joins them and its slope drives the flow. A thicker arrow means more water. The gaps fill a quarter of the soil, so the water in them moves four times as fast as the flux.">
    <StagePair>
      <PlotStage formula={flow.fluxMd > 0 ? 'the ground feeds the stream' : flow.fluxMd < 0 ? 'the stream feeds the ground' : drop ? 'nothing can pass through' : 'level water'}><Section {...{ bankHeadM, streamHeadM, flow }} /></PlotStage>
      <PlotStage formula="flow against head difference"><Drawing height={260} maxWidth={440} label={`A head difference of ${drop} metres gives ${count(flow.dischargeM3d, 1)} cubic metres a day.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={170} xDomain={[-12, 12]} yDomain={[-50, 50]} xTicks={[[-12, '−12'], [-6, '−6'], 0, 6, 12]} yTicks={[[-40, '−40'], 0, 40]} xLabel="Well minus stream (m)" yLabel="Flow to stream (m³/day)">{(px, py) => <><path d={`M${px(-12)} ${py(0)}H${px(12)}M${px(0)} ${py(-50)}V${py(50)}`} stroke={c.axis} strokeWidth="1.6" /><path d={`M${px(-12)} ${py(-6 * conductivityMd)}L${px(12)} ${py(6 * conductivityMd)}`} stroke={tone.water} strokeWidth="3" /><path d={`M${px(drop)} ${py(0)}V${py(flow.dischargeM3d)}`} stroke={tone.load} strokeWidth="2.4" strokeDasharray="5 4" /><circle cx={px(drop)} cy={py(flow.dischargeM3d)} r="6" fill={tone.load} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Water level', tone.water], ['Flow through the ground', tone.load]]} />
    <ControlGroup title="Water levels and soil">
      <Slider name="Bank well head" value={bankHeadM} min={94} max={106} format={value => `${value} m`} onChange={setBank} />
      <Slider name="Stream head" value={streamHeadM} min={94} max={106} format={value => `${value} m`} onChange={setStream} />
      <Slider name="Hydraulic conductivity" value={conductivityMd} min={0} max={8} step={0.5} format={value => `${count(value, 1)} m/day`} onChange={setConductivity} />
    </ControlGroup>
    <Metrics items={[['Flow to the stream', `${signed(flow.dischargeM3d, 1)} m³/day`], ['Darcy flux', `${signed(flow.fluxMd, 3)} m/day`], ['Speed in the gaps', `${signed(flow.poreVelocityMd, 2)} m/day`], ['Time to cross 200 m', flow.poreVelocityMd ? `${count(Math.abs(200 / flow.poreVelocityMd))} days` : 'never']]} />
  </Lab>;
}
