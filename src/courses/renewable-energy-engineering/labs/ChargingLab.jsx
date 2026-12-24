import React, { useState } from 'react';
import { chargeHours, chargeProfile, taperSoc } from './models.js';
import { Battery, c, ControlGroup, count, Curve, Drawing, FigurePlot, FlowBand, Lab, Legend, Mark, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

function Pack({ now, rateC }) {
  const limit = taperSoc(rateC);
  const state = now.currentC === 0 ? 'charging has stopped' : now.soc < limit ? 'steady current' : 'current is falling';
  return <Drawing height={270} maxWidth={440} label={`The pack is ${count(now.soc * 100)} percent full and takes ${now.currentC.toFixed(2)}C.`}>
    {width => { const x = width * 0.66; const inner = 158; const level = share => 212 - 4 - (inner - 8) * share; return <>
      <Battery x={x} y={133} w={78} h={inner} level={now.soc} tone={tone.stored} />{[limit < 0.95 && [limit, `${count(limit * 100)}%: slow down`, 0.95 - limit > 0.12 ? -6 : 16], [0.95, '95%: stop', -6]].filter(Boolean).map(([share, text, shift]) => <g key={share}><path d={`M${x - 46} ${level(share)}H${x + 46}`} stroke={share > 0.9 ? tone.lost : tone.sun} strokeWidth="2.2" strokeDasharray="5 3" /><Mark x={x - 52} y={level(share) + shift} anchor="end">{text}</Mark></g>)}
      {now.currentC > 0.002 && <FlowBand x1={8} y1={166} x2={x - 46} y2={166} size={Math.max(2, now.currentC * 62)} tone={tone.electric} />}<Mark x={(x - 40) / 2} y={now.currentC > 0.002 ? 166 + Math.max(2, now.currentC * 62) / 2 + 20 : 170}>{now.currentC > 0.002 ? `${now.currentC.toFixed(2)}C` : 'no current'}</Mark><Mark x={x} y={170}>{`${count(now.soc * 100)}%`}</Mark><Mark x={width / 2} y={248}>{rateC === 0 ? 'the charger is off' : state}</Mark>
    </>; }}
  </Drawing>;
}

function Trace({ inputs, now, field, top, label, color }) {
  const at = hour => chargeProfile({ ...inputs, elapsedHours: hour })[field] * (field === 'soc' ? 100 : 1);
  return <Drawing height={132} maxWidth={440} label={label}>
    {width => <FigurePlot x={46} y={26} w={width - 64} h={76} xDomain={[0, 4]} yDomain={[0, top]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, top / 2, top]} yLabel={label}>{(px, py) => <><Curve points={samples(at, 0, 4, 320)} px={px} py={py} tone={color} width={3} /><path d={`M${px(inputs.elapsedHours)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="4 3" /><circle cx={px(inputs.elapsedHours)} cy={py(now[field] * (field === 'soc' ? 100 : 1))} r="5.5" fill={color} /></>}</FigurePlot>}
  </Drawing>;
}

export default function ChargingLab() {
  const [startPercent, setStart] = useState(20);
  const [rateC, setRate] = useState(0.5);
  const [elapsedHours, setElapsed] = useState(1.5);
  const inputs = { startSoc: startPercent / 100, rateC, elapsedHours };
  const now = chargeProfile(inputs);
  return <Lab caption="The thickness of the arrow is the current. At first the charger holds the current steady, so the level rises in a straight line. Once the cell reaches its voltage limit, the current falls until charging stops at 95%. A higher rate reaches that limit earlier. Both charts share the same hours.">
    <StagePair>
      <PlotStage formula="the pack"><Pack now={now} rateC={rateC} /></PlotStage>
      <PlotStage formula="through the charge (hours)"><Trace {...{ inputs, now }} field="soc" top={100} label="State of charge (%)" color={tone.stored} /><Trace {...{ inputs, now }} field="currentC" top={1} label="Current (C)" color={tone.electric} /></PlotStage>
    </StagePair>
    <Legend items={[['Charge held', tone.stored], ['Current', tone.electric]]} />
    <ControlGroup title="Charging">
      <Slider name="Elapsed charge time" value={elapsedHours} min={0} max={4} step={0.05} format={value => `${value.toFixed(2)} h`} onChange={setElapsed} />
      <Slider name="Maximum charge rate" value={rateC} min={0} max={1} step={0.05} format={value => `${value.toFixed(2)}C`} onChange={setRate} />
      <Slider name="Starting state of charge" value={startPercent} min={10} max={95} step={5} format={value => `${value}%`} onChange={setStart} />
    </ControlGroup>
    <Metrics items={[['State of charge', `${(100 * now.soc).toFixed(1)}%`], ['Charge current', `${now.currentC.toFixed(2)}C`], ['Whole charge takes', rateC === 0 && startPercent < 95 ? 'Never ends' : `${count(chargeHours(inputs), 2)} h`]]} />
  </Lab>;
}
