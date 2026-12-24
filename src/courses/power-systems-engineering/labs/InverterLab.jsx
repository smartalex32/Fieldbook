import React, { useState } from 'react';
import { limitPower, reactiveRoom } from './studies.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, samples, Segmented, Slider, StagePair, tone } from './LabParts.jsx';

const rating = 60;

function Circle({ p, q, given }) {
  const cut = given.p < p - 0.05 || given.q < q - 0.05;
  return <Drawing height={262} maxWidth={440} label={`Asked for ${p} kilowatts and ${q} kilovars. The inverter gives ${given.p.toFixed(0)} and ${given.q.toFixed(0)}.`}>
    {width => {
      const size = Math.min(width - 76, 176);
      return <FigurePlot x={Math.max(48, (width - size) / 2)} y={36} w={size} h={size} xDomain={[0, 66]} yDomain={[0, 66]} xTicks={[0, 30, 60]} yTicks={[0, 30, 60]} xLabel="Active (kW)" yLabel="Reactive (kvar)">{(px, py) => <>
        <path d={`M${px(0)} ${py(0)}V${py(rating)}A${px(rating) - px(0)} ${py(0) - py(rating)} 0 0 1 ${px(rating)} ${py(0)}Z`} fill={tone.active} fillOpacity=".1" /><Curve points={samples(x => reactiveRoom(rating, x), 0, rating, 160)} px={px} py={py} tone={tone.limit} width={3.2} />
        {cut && <path d={`M${px(p)} ${py(q)}L${px(given.p)} ${py(given.q)}`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="5 4" />}<circle cx={px(p)} cy={py(q)} r="7" fill={c.plot} stroke={cut ? tone.fault : c.ink} strokeWidth="2.6" />
        <path d={`M${px(0)} ${py(given.q)}H${px(given.p)}V${py(0)}`} fill="none" stroke={c.axis} strokeWidth="1.5" strokeDasharray="4 4" /><circle cx={px(given.p)} cy={py(given.q)} r="6" fill={c.ink} />
      </>}</FigurePlot>;
    }}
  </Drawing>;
}

function Bars({ p, q, given }) {
  return <Drawing height={262} maxWidth={440} label="Power asked for and power given, for active and reactive power.">
    {width => {
      const scale = (width - 80) / 62;
      const row = (y, name, asked, got, color, unit) => <g><Mark x={16} y={y} anchor="start" color={color}>{name}</Mark>
        <rect x="16" y={y + 10} width={Math.max(1, asked * scale)} height="24" rx="3" fill="none" stroke={color} strokeWidth="1.8" strokeDasharray="4 4" /><rect x="16" y={y + 10} width={Math.max(1, got * scale)} height="24" rx="3" fill={color} fillOpacity=".45" />
        <Mark x={16} y={y + 54} anchor="start">{`asked ${asked}, gives ${got.toFixed(1)} ${unit}`}</Mark></g>;
      return <>{row(34, 'active power', p, given.p, tone.active, 'kW')}{row(126, 'reactive power', q, given.q, tone.reactive, 'kvar')}<Mark x={width / 2} y={224}>{`uses ${Math.hypot(given.p, given.q).toFixed(1)} of ${rating} kVA`}</Mark></>;
    }}
  </Drawing>;
}

export default function InverterLab() {
  const [p, setP] = useState(36);
  const [q, setQ] = useState(48);
  const [first, setFirst] = useState('active');
  const given = limitPower({ rating, p, q, first });
  return <Lab caption={`The inverter can give any mix inside the curve, which marks its limit of ${rating} kVA. The ring is what the operator asks for. The dot is what the inverter gives. When a request lies outside, the priority setting decides which part is cut.`}>
    <StagePair>
      <PlotStage formula="P² + Q² ≤ S²"><Circle {...{ p, q, given }} /></PlotStage>
      <PlotStage formula="asked and given"><Bars {...{ p, q, given }} /></PlotStage>
    </StagePair>
    <Legend items={[['Limit', tone.limit], ['Active power', tone.active], ['Reactive power', tone.reactive]]} />
    <Segmented label="Priority" value={first} onChange={setFirst} options={[['active', 'Active power first'], ['reactive', 'Reactive power first']]} />
    <ControlGroup title="Request">
      <Slider name="Active power" value={p} min={0} max={60} step={2} format={value => `${value} kW`} onChange={setP} />
      <Slider name="Reactive power" value={q} min={0} max={60} step={2} format={value => `${value} kvar`} onChange={setQ} />
    </ControlGroup>
    <Metrics items={[['Given active power', `${given.p.toFixed(1)} kW`], ['Given reactive power', `${given.q.toFixed(1)} kvar`], ['Room for reactive power', `${reactiveRoom(rating, given.p).toFixed(1)} kvar`]]} />
  </Lab>;
}
