import React, { useState } from 'react';
import { toneCount, toneGain } from './multipath-model.js';
import { matchScores, pilotRotation, preamble, preambleStart, receivedTrace } from './receiver-models.js';
import { Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, Segmented, show, showIn, Slider, StagePair, tone, Parts, Stem } from './LabParts.jsx';

const rad = Math.PI / 180;
const tones = Array.from({ length: toneCount }, (_, k) => k);

export function CorrelationLab({ chooser }) {
  const [start, setStart] = useState(0);
  const [noise, setNoise] = useState(0.5);
  const [echo, setEcho] = useState(0);
  const trace = receivedTrace({ noise, echo });
  const { scores, best } = matchScores(trace);
  const products = preamble.map((value, k) => value * trace[start + k]);

  return <Lab caption="Slide the known pattern along the received samples. At each place, every sample is multiplied by the pattern value on top of it and the products are added. When the pattern sits on its own copy, nearly all the products are positive and the score is high.">
    {chooser}
    <StagePair>
      <PlotStage formula="Pattern on the samples" status={`score ${show(scores[start], 1)}`} statusLive><Drawing height={310} maxWidth={440} label={`The known pattern starts at sample ${start}. ${products.filter(p => p > 0).length} of 7 products are positive and the score is ${show(scores[start], 1)}.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={214} xDomain={[-0.7, 17.7]} yDomain={[-5.7, 5.7]} xTicks={[0, 4, 8, 12, 16]} yTicks={[-4, -2, 0, 2, 4]} xLabel="Sample number" yLabel="Level">{(px, py) => <><rect x={px(start - 0.5)} y={py(5.7)} width={px(7) - px(0)} height={py(-5.7) - py(5.7)} fill={tone.total} fillOpacity=".1" stroke={tone.total} strokeWidth="1.6" /><path d={`M${px(-0.7)} ${py(0)}H${px(17.7)}`} stroke={c.axis} strokeWidth="1.6" />{trace.map((value, k) => <Stem key={k} x={px(k)} zero={py(0)} y={py(value)} color={tone.back} r={4} />)}<path d={preamble.map((value, k) => `M${px(start + k - 0.4)} ${py(value)}H${px(start + k + 0.4)}`).join('')} stroke={tone.sent} strokeWidth="4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['received', tone.back, 'dot'], ['known pattern', tone.sent]]} /></Key></PlotStage>
      <PlotStage formula="Score at every place" status={best === preambleStart ? `highest at ${best}, the true start` : `highest at ${best}, a false start`}><Drawing height={310} maxWidth={440} label={`Match score at each start. The highest is ${show(scores[best], 1)} at ${best}. The true start is ${preambleStart}.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={214} xDomain={[-0.7, 11.7]} yDomain={[-9, 9]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-7, 0, 7]} xLabel="Start of the pattern" yLabel="Score">{(px, py) => <><path d={`M${px(-0.7)} ${py(0)}H${px(11.7)}`} stroke={c.axis} strokeWidth="1.6" />{scores.map((score, k) => <rect key={k} x={px(k) - 7} y={py(Math.max(0, score))} width="14" height={Math.abs(py(score) - py(0))} fill={k === start ? tone.total : c.axis} fillOpacity={k === start ? 0.55 : 0.25} stroke={k === start ? tone.total : c.axis} strokeWidth="1.6" />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['the place you chose', tone.total, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Search"><Slider name="Start of the pattern" min={0} max={11} value={start} onChange={setStart} format={showIn('')} /></ControlGroup>
    <ControlGroup title="Path"><Slider name="Noise" min={0} max={3} step={0.1} value={noise} onChange={setNoise} format={showIn('', 1)} /><Slider name="Echo, two samples late" min={0} max={0.9} step={0.1} value={echo} onChange={setEcho} format={showIn('', 1)} /></ControlGroup>
    <Metrics items={[['Score here', show(scores[start], 1)], ['Highest score', `${show(scores[best], 1)} at ${best}`], ['Perfect match, no noise', '7.0'], ['Positive products', `${products.filter(p => p > 0).length} of 7`]]} />
  </Lab>;
}

export function CarrierLab({ chooser }) {
  const [offset, setOffset] = useState(125);
  const [spacing, setSpacing] = useState(2);
  const { turns, half, turnsMissed, seenDegrees, estimateHz, repeatHz } = pilotRotation({ offsetHz: offset, spacingMs: spacing });
  const answers = half ? [180, -180] : [seenDegrees];

  return <Lab caption="Each pilot was sent with the same angle, so any turn between two of them comes from a frequency error. The receiver sees only the final angle and not how many whole turns were made. It assumes the smallest turn that fits. At exactly half a turn, two answers fit equally well. Closer pilots leave less time for a hidden turn.">
    {chooser}
    <StagePair>
      <PlotStage formula="Two pilots" status={half ? 'half a turn, either way' : `seen: ${show(seenDegrees, 0, '°')}`} statusLive><Drawing height={270} maxWidth={440} label={`The second pilot is ${half ? 'half a turn' : `${show(seenDegrees, 0)} degrees`} from the first. The carrier really turned ${show(360 * turns, 0)} degrees.`}>{(width, height) => { const [x, y, r] = [width / 2, height / 2, 96]; const end = seenDegrees * rad; const spin = samples(k => k, 0, 1, 160).map(([k]) => { const a = 2 * Math.PI * turns * k; const rr = 34 + 34 * k; return `${(x + rr * Math.cos(a)).toFixed(1)} ${(y - rr * Math.sin(a)).toFixed(1)}`; }); return <>
        <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.8" /><path d={'M' + spin.join('L')} fill="none" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="5 3" /><Arrow x1={x} y1={y} x2={x + r} y2={y} color={tone.sent} width={3} /><Arrow x1={x} y1={y} x2={x + r * Math.cos(end)} y2={y - r * Math.sin(end)} color={tone.back} width={3.6} head={10} /></>; }}</Drawing><Key><Legend items={[['first pilot', tone.sent], ['second pilot', tone.back], ['the real turning', tone.fault, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Phase against time" status={half ? Math.abs(turns) > 1 ? 'two answers fit, both wrong' : 'two answers fit' : turnsMissed === 0 ? 'estimate is right' : turnsMissed === 1 ? '1 whole turn was missed' : `${turnsMissed} whole turns were missed`}><Drawing height={270} maxWidth={440} label={`The real phase reaches ${show(360 * turns, 0)} degrees after ${show(spacing, 1)} milliseconds. ${half ? 'The estimate could be a line to 180 or to −180 degrees.' : `The estimate draws a line to ${show(seenDegrees, 0)} degrees.`}`}>{width => <FigurePlot x={56} y={34} w={width - 74} h={176} xDomain={[0, 4]} yDomain={[-870, 870]} xTicks={[0, 1, 2, 3, 4]} yTicks={[[-720, '−720°'], [-360, '−360°'], [0, '0°'], [360, '360°'], [720, '720°']]} xLabel="Time (ms)" yLabel="Phase">{(px, py) => <><Curve points={[[0, 0], [spacing, 360 * turns]]} px={px} py={py} tone={tone.fault} width={2.6} dash="5 3" />{answers.map(end => <Curve key={end} points={[[0, 0], [spacing, end]]} px={px} py={py} tone={tone.back} width={3} />)}<Guide d={`M${px(spacing)} ${py(-870)}V${py(870)}`} color={c.muted} /><Dot x={px(spacing)} y={py(360 * turns)} color={tone.fault} open r={6} />{answers.map(end => <Dot key={end} x={px(spacing)} y={py(end)} color={tone.back} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['real', tone.fault, 'dashed'], ['estimate', tone.back]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Carrier and pilots"><Slider name="Real frequency offset" min={-600} max={600} step={25} value={offset} onChange={setOffset} format={showIn('Hz')} /><Slider name="Time between pilots" min={0.5} max={4} step={0.5} value={spacing} onChange={setSpacing} format={showIn('ms', 1)} /></ControlGroup>
    <Metrics items={[['Angle seen', half ? '±180°' : show(seenDegrees, 0, '°')], ['Estimated offset', half ? `±${show(repeatHz / 2, 0, 'Hz')}` : show(estimateHz, 0, 'Hz')], ['Other offsets that fit', `every ${show(repeatHz, 0, 'Hz')}`], ['Safe range', `inside ±${show(repeatHz / 2, 0, 'Hz')}`]]} />
  </Lab>;
}

export function ResponseLab() {
  const [delay, setDelay] = useState(2);
  const [gain, setGain] = useState(0.5);
  const [pick, setPick] = useState(2);
  const size = k => toneGain({ tone: k, delaySamples: delay, echoGain: gain }).size;
  const { degrees, size: here, phase } = toneGain({ tone: pick, delaySamples: delay, echoGain: gain });
  const late = -degrees % 360;
  const back = phase === null ? 0 : Math.round(-phase);

  return <Lab caption="The direct wave and its echo carry the same tone. The echo is late by a fixed number of samples, and that is a different part of a cycle for each tone. Where the echo arrives in step the arrows add. Where it is half a cycle behind they work against each other.">
    <StagePair>
      <PlotStage formula={`Arrows for tone ${pick}`} status={`echo ${show(late, 0, '°')} behind`}><Drawing height={270} maxWidth={440} label={`At tone ${pick} the echo is ${show(late, 0)} degrees behind the direct wave. The total has size ${show(here, 2)}${phase === null ? '' : ` and points ${show(phase, 0)} degrees from the direct wave`}.`}>{(width, height) => { const unit = Math.min(100, (width - 40) / 3); const [x, y] = [width / 2 - unit * 0.5, height / 2]; const tip = [x + unit * (1 + gain * Math.cos(degrees * rad)), y - unit * gain * Math.sin(degrees * rad)]; return <>
        <circle cx={x + unit} cy={y} r={unit * gain} fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><Arrow x1={x} y1={y} x2={x + unit} y2={y} color={tone.sent} width={3.4} />{gain > 0.06 && <Arrow x1={x + unit} y1={y} x2={tip[0]} y2={tip[1]} color={tone.back} width={3.4} />}{here > 0.06 && <Arrow x1={x} y1={y + (Math.abs(Math.sin(degrees * rad)) < 0.05 ? 14 : 0)} x2={tip[0]} y2={tip[1] + (Math.abs(Math.sin(degrees * rad)) < 0.05 ? 14 : 0)} color={tone.total} width={4} head={10} />}</>; }}</Drawing><Key><Legend items={[['direct', tone.sent], ['echo', tone.back], ['total', tone.total]]} /></Key></PlotStage>
      <PlotStage formula="Gain at every tone" status={`tone ${pick}: gain ${show(here, 2)}`} statusLive><Drawing height={270} maxWidth={440} label={`Gain at tones 0 to 7: ${tones.map(k => show(size(k), 2)).join(', ')}.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={176} xDomain={[-0.5, 7.5]} yDomain={[0, 2.1]} xTicks={tones} yTicks={[0, 0.5, 1, 1.5, 2]} xLabel="Tone number" yLabel="Gain">{(px, py) => <><Curve points={samples(size, 0, 7, 210)} px={px} py={py} tone={c.muted} width={1.6} dash="4 4" />{tones.map(k => <Stem key={k} x={px(k)} zero={py(0)} y={py(size(k))} color={k === pick ? tone.total : tone.back} r={k === pick ? 6 : 4.5} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['chosen tone', tone.total, 'dot'], ['other tones', tone.back, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Second path"><Slider name="Echo delay" min={0} max={5} value={delay} onChange={setDelay} format={showIn('samples')} /><Slider name="Echo gain" min={0} max={1} step={0.05} value={gain} onChange={setGain} format={showIn('', 2)} /></ControlGroup>
    <ControlGroup title="Reading"><Slider name="Tone" min={0} max={7} value={pick} onChange={setPick} format={showIn('')} /></ControlGroup>
    <Metrics items={[['Gain at this tone', show(here, 2)], ['Weakest of the eight tones', show(Math.min(...tones.map(size)), 2)], ['Strongest of the eight tones', show(Math.max(...tones.map(size)), 2)], ['To undo the path', phase === null ? 'not possible' : `× ${show(1 / here, 2)}, turn ${back > 0 ? '+' : ''}${show(back, 0, '°')}`]]} />
  </Lab>;
}

const searchParts = [['start', 'Find the start', CorrelationLab], ['phase', 'Follow the phase', CarrierLab]];
export const TimingLab = () => <Parts parts={searchParts} />;
