import React, { useState } from 'react';
import { heatMachine } from './plant-models.js';
import { c, ControlGroup, count, Curve, Drawing, FigurePlot, FlowBand, House, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, samples, Segmented, Slider, StagePair, tone } from './LabParts.jsx';

const settings = { engine: { hotK: 600, coldK: 300, quality: 0.7 }, pump: { hotK: 318, coldK: 278, quality: 0.4 } };
const scale = 0.62;

function Engine({ inputs, result }) {
  return <Drawing height={256} maxWidth={440} label={`Of 100 kilowatts of heat, ${count(result.workKw, 1)} become work and ${count(result.rejectedKw, 1)} go to the cold side.`}>
    {width => { const x = width * 0.4; return <>
      <Mark x={x} y={20}>{`hot side, ${inputs.hotK} K`}</Mark><FlowBand x1={x} y1={30} x2={x} y2={92} size={100 * scale} tone={tone.heat} /><Mark x={x} y={62}>100 kW</Mark>
      <rect x={x - 46} y="96" width="92" height="42" rx="8" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><Mark x={x} y={122}>engine</Mark>
      {result.workKw > 0.05 && <FlowBand x1={x + 50} y1={117} x2={width - 12} y2={117} size={Math.max(2, result.workKw * scale)} tone={tone.electric} />}<Mark x={(x + 48 + width) / 2} y={117 - result.workKw * scale / 2 - 12}>{`work ${count(result.workKw, 1)} kW`}</Mark>
      <FlowBand x1={x} y1={142} x2={x} y2={210} size={result.rejectedKw * scale} tone={tone.lost} /><Mark x={x} y={174}>{count(result.rejectedKw, 1)}</Mark><Mark x={x} y={232}>{`cold side, ${inputs.coldK} K`}</Mark>
    </>; }}
  </Drawing>;
}

function Pump({ inputs, result }) {
  const size = value => value * 4.6;
  return <Drawing height={256} maxWidth={440} label={`One kilowatt of electricity moves ${count(result.outdoorKw, 1)} kilowatts from outdoors and delivers ${count(result.heatKw, 1)}.`}>
    {width => { const x = width * 0.46; return <>
      <House x={x} y={64} w={44} /><Mark x={x} y={14}>{`warm water, ${inputs.hotK} K`}</Mark><FlowBand x1={x} y1={120} x2={x} y2={70} size={size(result.heatKw)} tone={tone.heat} /><Mark x={x + size(result.heatKw) / 2 + 12} y={100} anchor="start">{`${count(result.heatKw, 1)} kW`}</Mark>
      <rect x={x - 46} y="124" width="92" height="38" rx="8" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><Mark x={x} y={148}>heat pump</Mark><FlowBand x1={8} y1={143} x2={x - 50} y2={143} size={size(1)} tone={tone.electric} /><Mark x={(x - 42) / 2} y={128}>1 kW</Mark>
      {result.outdoorKw > 0.05 && <FlowBand x1={x} y1={216} x2={x} y2={166} size={size(result.outdoorKw)} tone={tone.flow} />}<Mark x={x + size(result.outdoorKw) / 2 + 12} y={196} anchor="start">{`${count(result.outdoorKw, 1)} kW`}</Mark><Mark x={x} y={238}>{`outdoors, ${inputs.coldK} K`}</Mark>
    </>; }}
  </Drawing>;
}

function Ceiling({ mode, inputs, result }) {
  const engine = mode === 'engine';
  const [from, to] = engine ? [350, 1000] : [300, 340];
  const ideal = hot => { const machine = heatMachine({ mode, ...inputs, hotK: hot, inputKw: 1 }); return engine ? machine.ideal * 100 : machine.ideal; };
  const top = engine ? 100 : 40;
  const real = engine ? result.actual * 100 : result.actual;
  return <Drawing height={256} maxWidth={440} label="The reversible limit against the hot-side temperature, with this machine marked below it.">
    {width => <FigurePlot x={52} y={34} w={width - 72} h={166} xDomain={[from, to]} yDomain={[0, top]} xTicks={engine ? [400, 600, 800, 1000] : [300, 320, 340]} yTicks={engine ? [[0, '0%'], [50, '50%'], [100, '100%']] : [0, 20, 40]} xLabel="Hot side (K)" yLabel={engine ? 'Work share of the heat' : 'Heat per unit of work'}>{(px, py) => <>
      <Curve points={samples(hot => Math.min(top, ideal(hot)), from, to, 160)} px={px} py={py} tone={tone.world} width={3} dash="7 4" />
      <path d={`M${px(inputs.hotK)} ${py(Math.min(top, ideal(inputs.hotK)))}V${py(real)}`} stroke={tone.lost} strokeWidth="2.4" /><circle cx={px(inputs.hotK)} cy={py(Math.min(top, ideal(inputs.hotK)))} r="5" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><circle cx={px(inputs.hotK)} cy={py(real)} r="6.5" fill={engine ? tone.electric : tone.heat} />
      <Note x={px(to) - 4} y={engine ? py(92) : py(37)} anchor="end">dashed: best possible</Note>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function HeatMachineLab() {
  const [mode, setMode] = useState('engine');
  const [inputs, setInputs] = useState(settings.engine);
  const engine = mode === 'engine';
  const set = key => value => setInputs(old => ({ ...old, [key]: value }));
  const result = heatMachine({ mode, ...inputs, inputKw: engine ? 100 : 1 });
  return <Lab caption={engine ? 'An engine lets heat run from hot to cold and turns part of it into work. The thickness of each arrow is its power.' : 'A heat pump uses work to move heat from cold to warm. The arrows show what one kilowatt of electricity can do.'}>
    <StagePair>
      <PlotStage formula={engine ? 'heat engine' : 'heat pump'}>{engine ? <Engine {...{ inputs, result }} /> : <Pump {...{ inputs, result }} />}</PlotStage>
      <PlotStage formula="against the limit"><Ceiling {...{ mode, inputs, result }} /></PlotStage>
    </StagePair>
    <Legend items={engine ? [['Heat in', tone.heat], ['Work', tone.electric], ['Heat rejected', tone.lost]] : [['Heat delivered', tone.heat], ['Electricity', tone.electric], ['Heat from outdoors', tone.flow]]} />
    <ControlGroup title="Temperatures and quality">
      <Segmented label="Machine" value={mode} onChange={next => { setMode(next); setInputs(settings[next]); }} options={[['engine', 'Heat engine'], ['pump', 'Heat pump']]} />
      <Slider name="Hot side" value={inputs.hotK} min={engine ? 350 : 303} max={engine ? 1000 : 338} step={engine ? 10 : 1} format={value => `${value} K (${value - 273} °C)`} onChange={set('hotK')} />
      <Slider name="Cold side" value={inputs.coldK} min={engine ? 280 : 258} max={engine ? 340 : 293} step={engine ? 5 : 1} format={value => `${value} K (${count(value - 273)} °C)`} onChange={set('coldK')} />
      <Slider name="Quality" value={inputs.quality} min={engine ? 0.1 : 0.25} max={engine ? 1 : 0.6} step={0.05} format={value => `${percent(value)} of ideal`} onChange={set('quality')} />
    </ControlGroup>
    <Metrics items={engine ? [['Best possible share', percent(result.ideal, 1)], ['This engine', percent(result.actual, 1)], ['Work from 100 kW', `${count(result.workKw, 1)} kW`]] : [['Best possible COP', count(result.ideal, 1)], ['This heat pump', `COP ${count(result.actual, 1)}`], ['Moved from outdoors', `${count(result.outdoorKw, 1)} kW`]]} />
  </Lab>;
}
