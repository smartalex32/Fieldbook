import React, { useState } from 'react';
import { feeder, feederLoading } from './steady-state.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, PlotStage, Pole, samples, Slider, StagePair, tone, TransformerTank, Wire, within, Workshop } from './LabParts.jsx';

function Line({ voltage, active, result }) {
  const drop = result.dropVolts / (10 * voltage);
  return <Drawing height={256} maxWidth={440} label={`A feeder at ${voltage} kilovolts carries ${result.lineCurrentA.toFixed(1)} amperes in each wire and loses ${result.lossKw.toFixed(2)} kilowatts as heat.`}>
    {width => {
      const [x1, x2, y] = [48, width - 52, 150];
      const poles = [0.27, 0.73].map(at => x1 + (x2 - x1) * at);
      const heat = within(0, Math.sqrt(result.lossKw) * 13, 38);
      return <>
        <Wire d={`M8 ${y}H${width - 8}`} width={1.6} /><TransformerTank x={32} y={y} w={38} /><Workshop x={width - 34} y={y} w={52} />{poles.map(x => <Pole key={x} x={x} y={y} h={58} />)}
        <Wire d={`M43 110L${poles[0]} 96L${poles[1]} 96L${x2 + 2} 116`} tone={tone.current} width={within(1.2, result.lineCurrentA / 16, 12)} />
        {heat > 2 && [0.4, 0.5, 0.6].map(at => { const x = x1 + (x2 - x1) * at; return <path key={at} d={`M${x} ${86}q-7 ${-heat / 4} 0 ${-heat / 2}t0 ${-heat / 2}`} fill="none" stroke={tone.fault} strokeWidth="2.4" />; })}
        <Mark x={width / 2} y={34} color={tone.fault}>{`heat ${result.lossKw.toFixed(2)} kW`}</Mark><Mark x={width / 2} y={123} color={tone.current}>{`${result.lineCurrentA.toFixed(1)} A`}</Mark><Mark x={width / 2} y={140} color={tone.current}>per wire</Mark>
        <Mark x={32} y={171}>{`${voltage} kV`}</Mark><Mark x={width - 34} y={171}>{`${active.toFixed(2)} MW`}</Mark><Note x={width / 2} y={171}>{`drop ${drop.toFixed(2)}%`}</Note>
        <rect x="16" y="196" width={width - 32} height="18" rx="4" fill={c.axis} fillOpacity=".14" stroke={c.axis} /><rect x="16" y="196" width={(width - 32) * Math.min(1, result.ratingPercent / 140)} height="18" rx="4" fill={result.ratingPercent > 100.0001 ? tone.fault : tone.active} fillOpacity=".5" />
        <path d={`M${16 + (width - 32) / 1.4} 190V220`} stroke={tone.limit} strokeWidth="4" /><Mark x={16} y={238} anchor="start">transformer load</Mark><Mark x={width - 14} y={238} anchor="end" color={tone.limit}>{`rating ${feeder.ratingMva} MVA`}</Mark>
      </>;
    }}
  </Drawing>;
}

function LossCurve({ voltage, active, result }) {
  const top = Math.max(4, Math.ceil(feederLoading(5, active).lossKw / 4) * 4);
  return <Drawing height={256} maxWidth={440} label="Heat lost in the feeder against line voltage, for the chosen delivered power.">
    {width => <FigurePlot x={44} y={34} w={width - 60} h={164} xDomain={[5, 25]} yDomain={[0, top]} xTicks={[5, 10, 15, 20, 25]} yTicks={[0, top / 2, top]} xLabel="Line voltage (kV)" yLabel="Heat (kW)">{(px, py) => <>
      <Curve points={samples(kv => feederLoading(kv, active).lossKw, 5, 25)} px={px} py={py} tone={tone.fault} width={3} />
      <path d={`M${px(voltage)} ${py(0)}V${py(result.lossKw)}H${px(5)}`} fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(voltage)} cy={py(result.lossKw)} r="6" fill={tone.fault} />
      {active > 0 && <><Arrow x1={px(19)} x2={px(24)} y1={py(top * 0.78)} y2={py(top * 0.78)} color={c.ink} width={2} /><Mark x={px(24.6)} y={py(top * 0.78) - 10} anchor="end">higher voltage, less heat</Mark></>}
    </>}</FigurePlot>}
  </Drawing>;
}

const mostMw = 1.5;

function Growth({ active }) {
  const share = [active / mostMw, (active / mostMw) ** 2].map(value => 100 * value);
  return <Drawing height={256} maxWidth={440} label={`Current and heat against delivered power, each as a share of its value at ${mostMw} megawatts. Now the current is at ${share[0].toFixed(0)} percent and the heat at ${share[1].toFixed(0)} percent.`}>
    {width => <FigurePlot x={52} y={34} w={width - 70} h={164} xDomain={[0, mostMw]} yDomain={[0, 100]} xTicks={[0, 0.5, 1, 1.5].map(v => [v, v.toFixed(1)])} yTicks={[0, 50, 100].map(v => [v, `${v}%`])} xLabel="Delivered power (MW)" yLabel="Share of the value at 1.5 MW">{(px, py) => <>
      <Curve points={[[0, 0], [mostMw, 100]]} px={px} py={py} tone={tone.current} width={3} dash="7 4" /><Curve points={samples(mw => 100 * (mw / mostMw) ** 2, 0, mostMw)} px={px} py={py} tone={tone.fault} width={3.2} />
      <path d={`M${px(active)} ${py(0)}V${py(100)}`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(active)} cy={py(share[0])} r="5" fill={tone.current} /><circle cx={px(active)} cy={py(share[1])} r="6" fill={tone.fault} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function LoadingLab({ against = 'voltage' }) {
  const [voltage, setVoltage] = useState(10);
  const [active, setActive] = useState(0.9);
  const result = feederLoading(voltage, active);
  return <Lab caption={`The line thickness shows the current. Each wire has a resistance of ${feeder.resistanceOhms} Ω and a reactance of ${feeder.reactanceOhms} Ω, and the workshop has a power factor of ${feeder.powerFactor}. The bar compares apparent power with the transformer rating.`}>
    <StagePair>
      <PlotStage formula="station, line, workshop"><Line {...{ voltage, active, result }} /></PlotStage>
      {against === 'power' ? <PlotStage formula="growth with the load"><Growth active={active} /></PlotStage> : <PlotStage formula="loss = 3 I²R"><LossCurve {...{ voltage, active, result }} /></PlotStage>}
    </StagePair>
    {against === 'power' && <Legend items={[['Current (dashed)', tone.current], ['Heat', tone.fault]]} />}
    <ControlGroup title="Feeder">
      <Slider name="Line voltage" value={voltage} min={5} max={25} format={value => `${value} kV`} onChange={setVoltage} />
      <Slider name="Delivered power" value={active} min={0} max={1.5} step={0.05} format={value => `${value.toFixed(2)} MW`} onChange={setActive} />
    </ControlGroup>
    <Metrics items={[['Line current', `${result.lineCurrentA.toFixed(1)} A`], ['Heat lost', `${result.lossKw.toFixed(2)} kW`], ['Voltage drop', `${result.dropVolts.toFixed(1)} V`], ['Apparent power', `${result.apparentMva.toFixed(2)} MVA`], ['Rating used', `${result.ratingPercent.toFixed(0)}%`]]} />
  </Lab>;
}
