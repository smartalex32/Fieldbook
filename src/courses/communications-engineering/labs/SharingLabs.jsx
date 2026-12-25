import React, { useState } from 'react';
import { multipathTrial, toneCount } from './multipath-model.js';
import { chipPatterns, despread, toneOverlap, twoStreams } from './sharing-models.js';
import { Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, show, showIn, Slider, StagePair, tone, Parts, Segmented, Stem } from './LabParts.jsx';

const tones = Array.from({ length: toneCount }, (_, k) => k);
const signed = (value, digits = 1) => `${value > 0 ? '+' : ''}${show(value, digits)}`;

export function SpreadingLab() {
  const [strength, setStrength] = useState(3);
  const [early, setEarly] = useState(1);
  const { wanted, other, received, products, score } = despread({ strength, early });
  const scores = [0, 1, 2, 3, 4].map(shift => despread({ strength, early: shift }).score);
  const verdict = Math.abs(score) < 1e-9 ? 'cannot decide' : score > 0 ? 'reads +1, right' : 'reads −1, wrong';
  const rows = [['A arrives', wanted, tone.sent, 1], ['B arrives on top', other, tone.limit, 5], ['received', received, tone.back, 5], ['received × pattern of A', products, tone.total, 5]];

  return <Lab caption="Station A sent +1. The receiver multiplies each received chip by A’s pattern and averages the four results. With B in step, B’s share adds to zero at any strength. When B runs early, other chips line up and B’s share no longer cancels.">
    <StagePair>
      <PlotStage formula="Four chips" status={`average ${signed(score, 2)}`} statusLive><Drawing height={330} maxWidth={440} label={rows.map(([name, values]) => `${name}: ${values.map(v => signed(v)).join(', ')}.`).join(' ')}>{width => { const w = (width - 20) / 4; return <>{rows.map(([name, values, color], r) => { const zero = 58 + 80 * r; return <g key={name}><Mark x={10} y={zero - 34} anchor="start">{name}</Mark>{values.map((value, k) => <g key={k}><path d={`M${10 + w * k} ${zero}h${w - 38}`} stroke={c.axis} strokeWidth="1.5" /><rect x={10 + w * k + 5} y={zero - 4.4 * Math.max(0, value)} width={w - 48} height={4.4 * Math.abs(value)} fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.8" /><Mark x={10 + w * (k + 1) - 4} y={zero + 5} anchor="end" mono>{signed(value)}</Mark></g>)}</g>; })}</>; }}</Drawing></PlotStage>
      <PlotStage formula="Average for every arrival of B" status={verdict}><Drawing height={330} maxWidth={440} label={`The average when B is 0 to 4 chips early: ${scores.map(v => signed(v, 2)).join(', ')}. Without B it is +1.`}>{width => <FigurePlot x={44} y={30} w={width - 60} h={236} xDomain={[-0.5, 4.5]} yDomain={[-1.5, 3.5]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-1, 0, 1, 2, 3]} xLabel="B is early by (chips)" yLabel="Average">{(px, py) => <><path d={`M${px(-0.5)} ${py(0)}H${px(4.5)}`} stroke={c.ink} strokeWidth="1.8" /><Guide d={`M${px(-0.5)} ${py(1)}H${px(4.5)}`} color={tone.sent} />{scores.map((value, k) => <g key={k}><path d={`M${px(k)} ${py(0)}V${py(value)}`} stroke={k === early ? tone.total : c.axis} strokeWidth="4" /><Dot x={px(k)} y={py(value)} r={k === early ? 7 : 5} color={k === early ? tone.total : c.axis} /></g>)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['chosen arrival', tone.total, 'dot'], ['A alone', tone.sent, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Station B"><Slider name="Strength compared with A" min={0} max={4} step={0.5} value={strength} onChange={setStrength} format={showIn('×', 1)} /><Slider name="Early by" min={0} max={4} value={early} onChange={setEarly} format={value => `${value} chip${value === 1 ? '' : 's'}`} /></ControlGroup>
    <Metrics items={[['Average', signed(score, 2)], ['Share from B', signed(score - 1, 2)], ['Decision', verdict], ['Pattern of A', chipPatterns.a.map(v => v > 0 ? '+' : '−').join(' ')]]} />
  </Lab>;
}

export function TonesLab({ chooser }) {
  const [difference, setDifference] = useState(0.5);
  const { path, size } = toneOverlap(difference);
  const clear = size < 1e-9;
  const wave = turns => t => Math.cos(2 * Math.PI * turns * t);

  return <Lab caption="To compare two tones, the receiver multiplies them and adds up the result over the window. Each piece of the sum points in a direction, and the direction turns as the tones drift apart. After a whole number of turns the pieces close into a loop and the sum is zero.">
    {chooser}
    <StagePair>
      <PlotStage formula="Two tones in one window" status={`${show(difference, 2)} turns apart`}><Drawing height={270} maxWidth={440} label={`One tone makes 2 turns in the window and the other makes ${show(2 + difference, 2)}.`}>{width => { const [x1, x2] = [14, width - 14]; return <>{[[2, 72, tone.sent, '2 turns'], [2 + difference, 192, tone.back, `${show(2 + difference, 2)} turns`]].map(([turns, y, color, text]) => <g key={y}><Mark x={x1 + 8} y={y - 42} anchor="start">{text}</Mark><path d={`M${x1} ${y}H${x2}`} stroke={c.axis} strokeWidth="1.4" /><Curve points={samples(wave(turns), 0, 1, 240)} px={t => x1 + (x2 - x1) * t} py={v => y - 32 * v} tone={color} width={2.8} /></g>)}<path d={`M${x1} 30V248M${x2} 30V248`} stroke={c.ink} strokeWidth="2" /></>; }}</Drawing></PlotStage>
      <PlotStage formula="The sum, piece by piece" status={clear ? 'closes to zero' : `ends ${show(size, 2)} away`} statusLive><Drawing height={270} maxWidth={440} label={`The running sum starts at zero and ends at a distance of ${show(size, 2)}. Two equal tones would end at 1.`}>{(width, height) => { const u = Math.min(230, width - 90); const [x, y] = [width / 2 - u * 0.4, height / 2 + u * 0.28]; const at = ([a, b]) => `${(x + u * a).toFixed(1)} ${(y - u * b).toFixed(1)}`; const [a, b] = path.at(-1); return <><Guide d={`M${x} ${y}H${x + u}`} /><Mark x={x + u} y={y + 24}>1</Mark><Mark x={x} y={y + 24}>0</Mark><path d={'M' + path.map(at).join('L')} fill="none" stroke={tone.back} strokeWidth="3" />{size > 0.05 && <Arrow x1={x} y1={y} x2={x + u * a} y2={y - u * b} color={tone.total} width={3.2} />}<Dot x={x} y={y} color={c.ink} r={4.5} />{!(size > 0.05) && <Dot x={x + u * a} y={y - u * b} color={tone.total} r={7} open />}</>; }}</Drawing><Key><Legend items={[['pieces of the sum', tone.back], ['total', tone.total]]} /></Key></PlotStage>
    </StagePair>
    <PlotStage formula="Leak from one tone into the other" status={`${show(100 * size, 0, '%')}`}><Drawing height={200} maxWidth={640} label={`The leak falls from 1 at no difference to zero at each whole turn. Here it is ${show(size, 2)}.`}>{width => <FigurePlot x={50} y={34} w={width - 68} h={110} xDomain={[0, 4]} yDomain={[0, 1.1]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 0.5, 1]} xLabel="Difference (turns in the window)" yLabel="Size of sum">{(px, py) => <><Curve points={samples(d => toneOverlap(d, 1).size, 0, 4, 240)} px={px} py={py} tone={c.ink} width={2.2} /><Dot x={px(difference)} y={py(size)} r={6.5} /></>}</FigurePlot>}</Drawing></PlotStage>
    <ControlGroup title="Second tone"><Slider name="Extra turns in the window" min={0} max={4} step={0.25} value={difference} onChange={setDifference} format={showIn('', 2)} /></ControlGroup>
    <Metrics items={[['Turns of the second tone', show(2 + difference, 2)], ['Size of the sum', show(size, 2)], ['Do they separate?', clear ? 'yes' : 'no']]} />
  </Lab>;
}

export function MimoLab() {
  const [angle, setAngle] = useState(60);
  const [noise, setNoise] = useState(0.3);
  const { rows, solvable, error } = twoStreams({ angle, noise });
  const [[a, b], [p, q]] = rows;
  const det = a * q - b * p;
  // A noise circle of one typical error, carried through the inverse of the two weighted sums.
  const cloud = Array.from({ length: 73 }, (_, k) => { const [m, n] = [noise * Math.cos(k * Math.PI / 36), noise * Math.sin(k * Math.PI / 36)]; return [1 + (q * m - b * n) / det, -1 + (a * n - p * m) / det]; });
  const worst = Math.max(...error);

  return <Lab caption="Each antenna hears a mixture of the two symbols, shown as an arrow of its two weights. Solving the pair of mixtures gives the symbols back. When the arrows point almost the same way, the second antenna adds little that is new and the same noise becomes a much larger error.">
    <StagePair>
      <PlotStage formula="What each antenna hears" status={`${angle}° apart`}><Drawing height={300} maxWidth={440} label={`Antenna 1 weighs the symbols ${show(a, 2)} and ${show(b, 2)}. Antenna 2 weighs them ${show(p, 2)} and ${show(q, 2)}.`}>{width => { const side = Math.min(212, width - 66); return <FigurePlot x={(width - side) / 2 + 16} y={30} w={side} h={side} xDomain={[-1.2, 1.2]} yDomain={[-1.2, 1.2]} xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="Weight of symbol 1" yLabel="Weight of symbol 2">{(px, py) => <><path d={`M${px(-1.2)} ${py(0)}H${px(1.2)}M${px(0)} ${py(-1.2)}V${py(1.2)}`} stroke={c.axis} strokeWidth="1.5" /><Arrow x1={px(0)} y1={py(0)} x2={px(a)} y2={py(b)} color={tone.sent} width={5} head={12} /><Arrow x1={px(0)} y1={py(0)} x2={px(p)} y2={py(q)} color={tone.back} width={2.6} /></>}</FigurePlot>; }}</Drawing><Key><Legend items={[['antenna 1', tone.sent], ['antenna 2', tone.back]]} /></Key></PlotStage>
      <PlotStage formula="The two symbols, solved" status={!solvable ? 'no single answer' : worst < 0.5 ? 'streams separate' : 'streams are at risk'} statusLive><Drawing height={300} maxWidth={440} label={solvable ? `The true pair is 1 and −1. A typical error is ${show(error[0], 2)} in symbol 1 and ${show(error[1], 2)} in symbol 2.` : 'Every pair on the line gives the same two readings.'}>{width => { const side = Math.min(212, width - 66); return <FigurePlot x={(width - side) / 2 + 16} y={30} w={side} h={side} xDomain={[-3, 3]} yDomain={[-3, 3]} xTicks={[-3, -1, 1, 3]} yTicks={[-3, -1, 1, 3]} xLabel="Symbol 1" yLabel="Symbol 2">{(px, py) => <><Guide d={`M${px(-3)} ${py(0)}H${px(3)}M${px(0)} ${py(-3)}V${py(3)}`} />{solvable ? noise > 0 && <path d={'M' + cloud.map(([x, y]) => `${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('L') + 'Z'} fill={tone.total} fillOpacity=".25" stroke={tone.total} strokeWidth="2.4" /> : <Curve points={[[-3, 3], [3, -3]]} px={px} py={py} tone={tone.total} width={3} />}{[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => <Dot key={`${x}${y}`} x={px(x)} y={py(y)} r={x > 0 && y < 0 ? 3.5 : 5} color={x > 0 && y < 0 ? c.ink : c.axis} open={!(x > 0 && y < 0)} />)}</>}</FigurePlot>; }}</Drawing><Key><Legend items={[['pair that was sent', c.ink, 'dot'], ['other pairs', c.axis, 'open'], solvable ? ['typical error', tone.total, 'band'] : ['pairs that fit', tone.total]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Antennas and noise"><Slider name="Angle between the arrows" min={0} max={90} step={10} value={angle} onChange={setAngle} format={showIn('°')} /><Slider name="Noise at each antenna" min={0} max={0.3} step={0.05} value={noise} onChange={setNoise} format={showIn('', 2)} /></ControlGroup>
    <Metrics items={[['Typical error, symbol 1', solvable ? show(error[0], 2) : 'no answer'], ['Typical error, symbol 2', solvable ? show(error[1], 2) : 'no answer'], ['Noise made larger by', solvable ? show(1 / Math.sin(angle * Math.PI / 180), 1, '×') : 'no answer'], ['Streams that fit', solvable ? '2' : '1']]} />
  </Lab>;
}

export function GuardLab({ chooser }) {
  const [delay, setDelay] = useState(2);
  const [gain, setGain] = useState(0.5);
  const [prefix, setPrefix] = useState(1);
  const [guard, setGuard] = useState('cyclic');
  const { received, circular, actualTones, referenceTones, maxResidual, usefulFraction } = multipathTrial({ delaySamples: delay, echoGain: gain, prefixSamples: prefix, guard });
  const clean = maxResidual < 1e-9;
  const sizes = list => list.map(([a, b], k) => [k, Math.hypot(a, b)]);

  return <Lab caption="The outline marks the eight samples the receiver reads. In the echo row, the guard and part of the earlier block slide toward that window. If the guard is a copy of the block’s own tail and is long enough, everything in the window belongs to this block. A silent guard keeps the earlier block out, but the tail is missing.">
    {chooser}
    <StagePair>
      <PlotStage formula="Direct signal and echo" status={clean ? 'window is clean' : 'window is damaged'} statusLive><Drawing height={270} maxWidth={440} label={`A guard of ${prefix} samples and an echo ${delay} samples late. ${clean ? 'The window holds only this block.' : `The largest error in the window is ${show(maxResidual, 2)}.`}`}>{width => { const u = (width - 20) / 21; const open = 10 + 8 * u; const row = (y, shift, dash) => { const block = open + u * shift; const start = block - u * prefix; return <g>
          <rect x="10" y={y} width={start - 10} height="30" fill={c.axis} fillOpacity=".25" stroke={c.axis} strokeWidth="1.6" strokeDasharray={dash} />{prefix > 0 && <rect x={start} y={y} width={u * prefix} height="30" fill={tone.limit} fillOpacity={guard === 'cyclic' ? 0.4 : 0} stroke={tone.limit} strokeWidth="1.8" strokeDasharray={dash} />}<rect x={block} y={y} width={8 * u} height="30" fill={tone.sent} fillOpacity=".25" stroke={tone.sent} strokeWidth="1.8" strokeDasharray={dash} /></g>; }; return <>
        <Mark x={10} y={22} anchor="start">direct</Mark>{row(32, 0)}<Mark x={10} y={98} anchor="start">{gain ? 'echo' : 'echo, zero strength'}</Mark>{gain > 0 && row(108, delay, '5 3')}<rect x={open} y={24} width={u * 8} height="122" fill="none" stroke={tone.total} strokeWidth="2.6" />
        <Mark x={10} y={178} anchor="start">error in each sample of the window</Mark><path d={`M${open} 222H${open + u * 8}`} stroke={c.axis} strokeWidth="1.6" />{received.map((value, k) => { const e = value - circular[k]; return Math.abs(e) > 1e-9 && <rect key={k} x={open + u * k + 1.5} y={222 - 32 * Math.max(0, e)} width={Math.max(1, u - 3)} height={32 * Math.abs(e)} fill={tone.fault} fillOpacity=".6" stroke={tone.fault} strokeWidth="1.4" />; })}</>; }}</Drawing><Key><Legend items={[['earlier block', c.axis, 'band'], ['guard', tone.limit, 'band'], ['this block', tone.sent, 'band'], ['error', tone.fault, 'band']]} /></Key></PlotStage>
      <PlotStage formula="What each tone reads" status={clean ? 'every tone keeps its gain' : 'tones are mixed'}><Drawing height={270} maxWidth={440} label={`Received divided by sent at tones 0 to 7: ${sizes(actualTones).map(([, v]) => show(v, 2)).join(', ')}. Without errors it would be ${sizes(referenceTones).map(([, v]) => show(v, 2)).join(', ')}.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={176} xDomain={[-0.5, 7.5]} yDomain={[0, 5]} xTicks={tones} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="Tone number" yLabel="Received ÷ sent">{(px, py) => <>{sizes(actualTones).map(([k, v]) => <Stem key={k} x={px(k)} zero={py(0)} y={py(Math.min(5, v))} color={tone.back} />)}{sizes(referenceTones).map(([k, v]) => <circle key={k} cx={px(k)} cy={py(v)} r="8" fill="none" stroke={tone.limit} strokeWidth="2.2" />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['read', tone.back, 'dot'], ['gain of the path alone', tone.limit, 'open']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Guard"><Slider name="Guard length" min={0} max={5} value={prefix} onChange={setPrefix} format={showIn('samples')} /><Segmented label="Guard contents" value={guard} options={[['cyclic', 'Copy of the tail'], ['zeros', 'Silence']]} onChange={setGuard} /></ControlGroup>
    <ControlGroup title="Second path"><Slider name="Echo delay" min={0} max={5} value={delay} onChange={setDelay} format={showIn('samples')} /><Slider name="Echo gain" min={0} max={1} step={0.05} value={gain} onChange={setGain} format={showIn('', 2)} /></ControlGroup>
    <Metrics items={[['Largest sample error', show(maxResidual, 2)], ['Time left for data', show(100 * usefulFraction, 1, '%')], ['Tone 2, read', show(sizes(actualTones)[2][1], 2)], ['Tone 2, path alone', show(sizes(referenceTones)[2][1], 2)]]} />
  </Lab>;
}

const blockParts = [['tones', 'Two tones in a window', TonesLab], ['guard', 'Guard against an echo', GuardLab]];
export const BlockLab = () => <Parts parts={blockParts} />;
