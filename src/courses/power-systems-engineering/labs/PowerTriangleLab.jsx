import React, { useState } from 'react';
import { compensatedPower } from './steady-state.js';
import { Arrow, Busbar, c, Capacitor, ControlGroup, Drawing, Earth, FigurePlot, headFor, Lab, Legend, Machine, Mark, Metrics, PlotStage, signed, Slider, StagePair, tone, TransformerSymbol, Wire } from './LabParts.jsx';

function Feeder({ active, inductive, compensation, power }) {
  return <Drawing height={256} maxWidth={440} label={`The feeder carries ${active} kilowatts and ${power.netKvar} kilovars. The capacitor beside the motor supplies ${compensation} kilovars.`}>
    {width => {
      const [bus, motor] = [width * 0.55, width - 28];
      const flow = (x1, x2, y, size, color) => size !== 0 && <Arrow x1={size > 0 ? x1 : x2} x2={size > 0 ? x2 : x1} y1={y} y2={y} color={color} width={1.6 + Math.abs(size) / 20} head={headFor(1.6 + Math.abs(size) / 20)} />;
      const [left, right] = [(48 + bus) / 2, (bus + motor - 20) / 2];
      return <>
        <Wire d={`M40 90H${motor}`} tone={c.ink} width={2.6} /><TransformerSymbol x={26} y={90} r={12} /><Busbar x={bus} y1={56} y2={124} /><Machine x={motor} y={90} r={20} letter="M" />
        <Mark x={left} y={24}>feeder</Mark><Mark x={motor - 4} y={56}>motor</Mark>
        {flow(58, bus - 14, 72, active, tone.active)}{flow(bus + 12, motor - 26, 72, active, tone.active)}<Mark x={left} y={60} color={tone.active}>{`${active} kW`}</Mark>
        {flow(58, bus - 14, 108, power.netKvar, tone.reactive)}{flow(bus + 12, motor - 26, 108, inductive, tone.reactive)}
        <Mark x={left} y={130} color={tone.reactive}>{`${Math.abs(power.netKvar)} kvar`}</Mark>{power.netKvar < 0 && <Mark x={left} y={147} color={tone.reactive}>sent back</Mark>}<Mark x={right + 14} y={132} color={tone.reactive}>{`${inductive} kvar`}</Mark>
        <Wire d={`M${bus} 124V150`} tone={c.ink} width={2.4} /><Capacitor x={bus} y1={150} y2={196} w={34} /><Earth x={bus} y={196} />
        {compensation > 0 && <Arrow x1={bus + 28} x2={bus + 28} y1={206} y2={158} color={tone.reactive} width={1.6 + compensation / 20} head={headFor(1.6 + compensation / 20)} />}
        <Mark x={bus - 26} y={178} anchor="end">capacitor</Mark><Mark x={bus + 40} y={186} anchor="start" color={tone.reactive}>{`${compensation} kvar`}</Mark>
        <Mark x={width / 2} y={242}>{`the feeder must carry ${power.apparentKva.toFixed(1)} kVA`}</Mark>
      </>;
    }}
  </Drawing>;
}

function Triangle({ active, inductive, power }) {
  return <Drawing height={320} maxWidth={440} label={`Power triangle with ${active} kilowatts across and ${power.netKvar} kilovars up.`}>
    {width => {
      // One scale for both directions keeps the hypotenuse length true.
      const scale = Math.min((width - 64) / 130, 1.18);
      const [w, h] = [scale * 130, scale * 200];
      return <FigurePlot x={Math.max(48, (width - w) / 2)} y={34} w={w} h={h} xDomain={[0, 130]} yDomain={[-100, 100]} xTicks={[0, 60, 120]} yTicks={[-100, -50, 0, 50, 100]} xLabel="Active (kW)" yLabel="Reactive (kvar)">{(px, py) => <>
        <path d={`M${px(0)} ${py(0)}H${px(130)}`} stroke={c.axis} strokeWidth="1.4" />
        <path d={`M${px(0)} ${py(0)}L${px(active)} ${py(inductive)}V${py(0)}`} fill="none" stroke={c.axis} strokeWidth="2" strokeDasharray="4 4" />
        <path d={`M${px(0)} ${py(0)}H${px(active)}V${py(power.netKvar)}Z`} fill={c.accent} fillOpacity=".12" />
        <path d={`M${px(0)} ${py(0)}H${px(active)}`} stroke={tone.active} strokeWidth="4" /><path d={`M${px(active)} ${py(0)}V${py(power.netKvar)}`} stroke={tone.reactive} strokeWidth="4" />
        <path d={`M${px(0)} ${py(0)}L${px(active)} ${py(power.netKvar)}`} stroke={c.accent} strokeWidth="4" /><circle cx={px(active)} cy={py(power.netKvar)} r="5" fill={c.accent} />
      </>}</FigurePlot>;
    }}
  </Drawing>;
}

export default function PowerTriangleLab() {
  const [active, setActive] = useState(80);
  const [inductive, setInductive] = useState(60);
  const [compensation, setCompensation] = useState(30);
  const power = compensatedPower(active, inductive, compensation);
  return <Lab caption="The motor keeps asking for the same power. The capacitor supplies part of its reactive power next door, so the feeder no longer has to carry it. The thin dashed outline is the triangle without the capacitor.">
    <StagePair>
      <PlotStage formula="who carries what"><Feeder {...{ active, inductive, compensation, power }} /></PlotStage>
      <PlotStage formula="S² = P² + Q²"><Triangle {...{ active, inductive, power }} /></PlotStage>
    </StagePair>
    <Legend items={[['Active power, P', tone.active], ['Reactive power on the feeder, Q', tone.reactive], ['Apparent power, S', c.accent]]} />
    <ControlGroup title="Motor and capacitor">
      <Slider name="Active demand" value={active} min={0} max={120} step={5} format={value => `${value} kW`} onChange={setActive} />
      <Slider name="Inductive demand" value={inductive} min={0} max={100} step={5} format={value => `${value} kvar`} onChange={setInductive} />
      <Slider name="Compensation" value={compensation} min={0} max={100} step={5} format={value => `${value} kvar`} onChange={setCompensation} />
    </ControlGroup>
    <Metrics items={[['Net reactive demand', `${signed(power.netKvar)} kvar`], ['Apparent demand', `${power.apparentKva.toFixed(2)} kVA`], ['Power factor', power.powerFactor === null ? 'Undefined at zero power' : `${power.powerFactor.toFixed(3)} ${power.character}`]]} />
  </Lab>;
}
