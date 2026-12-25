import React, { useState } from 'react';
import { fringePower, phaseSpread, polarizedLight } from './models.js';
import { Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, samples, show, showIn, Slider, StagePair, Strip, tone, Wave } from './LabParts.jsx';

const copies = [-1, -2 / 3, -1 / 3, 0, 1 / 3, 2 / 3, 1];

export function InterferenceLab() {
  const [path, setPath] = useState(0);
  const [coherence, setCoherence] = useState(1);
  const reading = fringePower(path, coherence);
  const spread = phaseSpread(coherence);
  const [low, high] = [(1 - coherence) / 2, (1 + coherence) / 2];
  const quarter = 2 * Math.PI * path;

  return <Lab caption="This is one output of an ideal combiner with equal input powers and matched polarization. Lower coherence means that the timing of the second wave wanders. The pale copies show how far it wanders, and the detector averages over all of them.">
    <StagePair>
      <PlotStage formula="Two waves at the combiner" status={`${show(path, 2)} waves of extra path`}><Drawing height={250} maxWidth={440} label={`The second wave is ${show(path, 2)} wavelengths behind the first. ${spread ? `Its timing wanders by up to ${show(spread, 2)} of a cycle either way.` : 'Its timing is steady.'}`}>{width => { const [a, b] = [16, width - 16]; return <>
        <Mark x={a} y={22} anchor="start" color={tone.light}>reference path</Mark><Guide d={`M${a} 70H${b}`} /><Wave x1={a} x2={b} y={70} a={30} cycles={2} phase={Math.PI / 2} width={3} />
        <Mark x={a} y={134} anchor="start" color={tone.second}>longer path, dashed</Mark><Guide d={`M${a} 184H${b}`} />{spread > 0 && copies.map(k => <g key={k} opacity=".35"><Wave x1={a} x2={b} y={184} a={30} cycles={2} phase={Math.PI / 2 - quarter + 2 * Math.PI * spread * k} color={tone.second} width={1.6} /></g>)}<Wave x1={a} x2={b} y={184} a={30} cycles={2} phase={Math.PI / 2 - quarter} color={tone.second} width={3} dash="7 4" />
        <Mark x={width / 2} y={240} color={c.muted}>two cycles of each wave</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Power at the detector" status={`${show(reading, 3)} of the power`} statusLive><Drawing height={250} maxWidth={440} label={`Power against extra path. It swings between ${show(low, 2)} and ${show(high, 2)}. The reading is ${show(reading, 3)}.`}>{width => { const w = width - 62; return <><Strip x={46} y={10} w={w} h={24} value={t => fringePower(2 * t, coherence)} cells={96} /><FigurePlot x={46} y={62} w={w} h={134} xDomain={[0, 2]} yDomain={[0, 1]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 0.5, 1]} xLabel="Extra path (waves)" yLabel="Share of the power">{(px, py) => <><Guide d={`M${px(0)} ${py(low)}H${px(2)}M${px(0)} ${py(high)}H${px(2)}`} color={tone.limit} /><Curve points={samples(x => fringePower(x, coherence), 0, 2, 120)} px={px} py={py} tone={tone.total} width={3} /><Dot x={px(path)} y={py(reading)} r={6} /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['power', tone.total], ['lowest and highest', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Light"><Slider name="Optical path difference" min={0} max={2} step={0.05} value={path} onChange={setPath} format={showIn('waves', 2)} /><Slider name="Coherence magnitude" min={0} max={1} step={0.05} value={coherence} onChange={setCoherence} format={value => show(value, 2)} /></ControlGroup>
    <Metrics items={[['Selected port power', show(reading, 3)], ['Phase shift', show(quarter, 3, 'rad')], ['Lowest and highest power', `${show(low, 2)} and ${show(high, 2)}`], ['Fringe visibility', show(coherence, 2)]]} />
  </Lab>;
}

const inputUw = 2;

export function PolariserLab() {
  const [input, setInput] = useState(0);
  const [delay, setDelay] = useState(0);
  const [analyser, setAnalyser] = useState(60);
  const { passed, field } = polarizedLight(input, delay, analyser);
  const oneAxis = input === 0 || input === 90;
  const phases = Array.from({ length: 73 }, (_, k) => k * Math.PI / 36);
  const extents = phases.map(phase => Math.hypot(...field(phase)));
  const [least, most] = [Math.min(...extents), Math.max(...extents)];
  const shape = least > 0.98 * most ? 'circular' : least < 0.02 * most ? 'linear' : 'elliptical';
  const axis = analyser * Math.PI / 180;
  const kept = Math.sqrt(passed);

  return <Lab caption="An ideal plate delays the upright part of the field. An ideal analyser then keeps only the part along its axis. The power that passes is the square of that part. Real filters also leak a little of the rejected light.">
    <StagePair>
      <PlotStage formula="Looking into the beam" status={`${shape} after the plate`}><Drawing height={270} maxWidth={440} label={`The field after the plate is ${shape}. The analyser axis is at ${analyser} degrees and keeps a field of ${show(kept, 2)}.`}>{width => { const [x, y, r] = [width / 2, 134, 100]; const at = ([u, v]) => `${(x + r * u).toFixed(1)} ${(y - r * v).toFixed(1)}`; const along = s => `${(x + s * Math.cos(axis)).toFixed(1)} ${(y - s * Math.sin(axis)).toFixed(1)}`; const tip = field(0); return <>
        <Line d={`M${x - 118} ${y}H${x + 118}M${x} ${y - 118}V${y + 118}`} color={c.grid} width={1.4} /><Guide d={`M${along(-122)}L${along(122)}`} color={tone.limit} dash="8 4" width={2.4} />
        {kept > 0.01 && <Line d={`M${along(-r * kept)}L${along(r * kept)}`} color={tone.total} width={8} />}<Line d={`M${phases.map(phase => at(field(phase))).join('L')}`} color={tone.light} width={3} />{Math.hypot(...tip) > 0.15 && <Arrow x1={x} y1={y} x2={x + r * tip[0]} y2={y - r * tip[1]} color={tone.light} width={3} head={10} />}</>; }}</Drawing><Key><Legend items={[['field', tone.light], ['analyser axis', tone.limit, 'dashed'], ['part kept', tone.total, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Turn the analyser all the way" status={`${show(100 * passed, 0, '%')} gets through`} statusLive><Drawing height={270} maxWidth={440} label={`Share of the power passed against analyser angle. At ${analyser} degrees it is ${show(passed, 2)}.`}>{width => <FigurePlot x={46} y={36} w={width - 64} h={176} xDomain={[0, 180]} yDomain={[0, 1]} xTicks={[0, 45, 90, 135, 180]} yTicks={[0, 0.25, 0.5, 0.75, 1]} xLabel="Analyser angle (degrees)" yLabel="Share of the power">{(px, py) => <><Curve points={samples(angle => polarizedLight(input, delay, angle).passed, 0, 180, 120)} px={px} py={py} tone={tone.total} width={3} /><Guide d={`M${px(analyser)} ${py(0)}V${py(1)}`} color={tone.limit} dash="8 4" /><Dot x={px(analyser)} y={py(passed)} r={6} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Light"><Slider name="Incoming field angle" min={0} max={90} step={5} value={input} onChange={setInput} format={showIn('°')} /><Slider name="Plate delay" min={0} max={0.5} step={0.05} value={delay} onChange={setDelay} format={showIn('cycles', 2)} /></ControlGroup>
    <ControlGroup title="Filter"><Slider name="Analyser angle" min={0} max={180} step={5} value={analyser} onChange={setAnalyser} format={showIn('°')} /></ControlGroup>
    <Metrics items={[['Power passed', `${show(inputUw * passed, 2)} of ${show(inputUw, 1, 'µW')}`], ['Part of the field kept', show(kept, 2)], ['Effect of the plate', oneAxis ? 'None: the field lies along one plate axis' : delay ? `Delays the upright part by ${show(delay, 2)} cycles` : 'None: no delay set']]} />
  </Lab>;
}
