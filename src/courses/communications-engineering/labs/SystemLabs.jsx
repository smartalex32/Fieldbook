import React, { useState } from 'react';
import { capture, chanceOfNoFailures, station, stationPower, zeroFailureBound } from './system-models.js';
import { c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, Segmented, show, showIn, Slider, StagePair, tone } from './LabParts.jsx';

export function CaptureLab() {
  const [level, setLevel] = useState(1.4);
  const [toneKHz, setTone] = useState(1);
  const [rate, setRate] = useState(8);
  const { input, samples: taken, seenKHz, aliased, onLimit, clipped } = capture({ level, toneKHz, rateKHz: rate });
  const seen = t => Math.max(-1, Math.min(1, level * Math.cos(2 * Math.PI * seenKHz * t)));
  const status = [clipped > 0 && 'too loud', aliased && 'too fast', onLimit && 'at half the sample rate'].filter(Boolean).join(' and ') || 'capture is good';

  return <Lab caption="The converter keeps only the dots. A crest above its range is stored as the range limit, so the crest is lost. A tone faster than half the sample rate leaves the same dots as a slower tone. At exactly half the rate, the height of the dots depends on where in the cycle they fall. Software later in the chain sees only the dots and cannot tell.">
    <PlotStage formula="Input and stored samples" status={status} statusLive><Drawing height={270} maxWidth={640} label={`Input tone at ${show(toneKHz, 1)} kilohertz with peak ${show(level, 1)}. The converter spans −1 to 1. ${clipped} of ${taken.length} samples are cut off. The samples look like a tone at ${show(seenKHz, 1)} kilohertz.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={180} xDomain={[-0.04, 2.04]} yDomain={[-2.2, 2.2]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-2, -1, 0, 1, 2]} xLabel="Time (ms)" yLabel="Input ÷ converter limit">{(px, py) => <><Guide d={`M${px(-0.04)} ${py(1)}H${px(2.04)}M${px(-0.04)} ${py(-1)}H${px(2.04)}`} color={tone.limit} dash="7 4" width={2.2} /><Curve points={samples(input, 0, 2, 600)} px={px} py={py} tone={tone.sent} width={1.8} /><Curve points={samples(seen, 0, 2, 400)} px={px} py={py} tone={tone.back} width={2.6} dash="6 4" />{taken.map(({ t, value }) => <Dot key={t} x={px(t)} y={py(value)} r={4.5} color={tone.back} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['input', tone.sent], ['stored samples', tone.back, 'dot'], ['wave they suggest', tone.back, 'dashed'], ['converter limit', tone.limit, 'dashed']]} /></Key></PlotStage>
    <PlotStage formula="Tone in, tone seen" status={`${show(toneKHz, 1)} kHz in, ${show(seenKHz, 1)} kHz seen`}><Drawing height={220} maxWidth={640} label={`At ${rate} thousand samples per second, tones below ${show(rate / 2, 1)} kilohertz are seen correctly. Higher tones fold back.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={130} xDomain={[0, 12.3]} yDomain={[0, 6.5]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 2, 4, 6]} xLabel="Tone at the input (kHz)" yLabel="Tone seen (kHz)">{(px, py) => <><Curve points={samples(f => capture({ level: 1, toneKHz: f, rateKHz: rate, spanMs: 0 }).seenKHz, 0, 12, 480)} px={px} py={py} tone={tone.back} width={2.8} /><Guide d={`M${px(rate / 2)} ${py(0)}V${py(6.5)}`} color={tone.limit} dash="7 4" width={2.2} /><Dot x={px(toneKHz)} y={py(seenKHz)} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['tone seen', tone.back], ['half the sample rate', tone.limit, 'dashed'], ['this capture', tone.total, 'dot']]} /></Key></PlotStage>
    <ControlGroup title="Input"><Slider name="Peak level" min={0.2} max={2} step={0.2} value={level} onChange={setLevel} format={showIn('× limit', 1)} /><Slider name="Tone" min={0.5} max={12} step={0.5} value={toneKHz} onChange={setTone} format={showIn('kHz', 1)} /></ControlGroup>
    <ControlGroup title="Converter"><Slider name="Sample rate" min={4} max={12} value={rate} onChange={setRate} format={showIn('thousand per second')} /></ControlGroup>
    <Metrics items={[['Samples cut off', `${clipped} of ${taken.length}`], ['Real tone', show(toneKHz, 1, 'kHz')], ['Tone the software sees', show(seenKHz, 1, 'kHz')], ['Highest safe tone', `below ${show(rate / 2, 1, 'kHz')}`]]} />
  </Lab>;
}

const intervals = [30, 60, 120, 300, 900, 3600];
const spell = s => s < 60 ? `${s} s` : `${s / 60} min`;
const jobs = [['transmit', 'Sending', tone.sent], ['listen', 'Listening', tone.back], ['sensing', 'Sensing', tone.current], ['sleep', 'Sleeping', c.axis]];

export function EnergyLab() {
  const [step, setStep] = useState(1);
  const [listen, setListen] = useState(1);
  const [mode, setMode] = useState('confirmed');
  const confirmed = mode === 'confirmed';
  const interval = intervals[step];
  const { parts, total, lost } = stationPower({ intervalS: interval, listenS: listen, confirmed });
  const largest = jobs.reduce((best, job) => parts[job[0]] > parts[best[0]] ? job : best);

  return <Lab caption="The area of each block is its energy: power times time. A long, low block can cost more than a short, tall one. Spreading that energy over a longer interval lowers the average, but sleep goes on all the time and sets a floor.">
    <StagePair>
      <PlotStage formula="The radio in one attempt" status={`${show(1000 * station.transmitW * station.airtimeS + (confirmed ? 1000 * station.receiveW * listen : 0), 1, 'mJ')}`}><Drawing height={270} maxWidth={440} label={`Sending takes 120 milliwatts for 0.256 seconds. ${confirmed ? `Listening takes 40 milliwatts for ${show(listen, 1)} seconds.` : 'The radio does not listen.'}`}>{width => <FigurePlot x={50} y={34} w={width - 68} h={176} xDomain={[0, 3.4]} yDomain={[0, 140]} xTicks={[0, 1, 2, 3]} yTicks={[0, 40, 80, 120]} xLabel="Time (s)" yLabel="Supply power (mW)">{(px, py) => <><rect x={px(0)} y={py(120)} width={px(station.airtimeS) - px(0)} height={py(0) - py(120)} fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="2" /><Mark x={px(station.airtimeS) + 8} y={py(112)} anchor="start">{show(1000 * station.transmitW * station.airtimeS, 1, 'mJ')}</Mark>{confirmed && listen > 0 && <><rect x={px(station.airtimeS)} y={py(40)} width={px(listen) - px(0)} height={py(0) - py(40)} fill={tone.back} fillOpacity=".4" stroke={tone.back} strokeWidth="2" /><Mark x={px(station.airtimeS) + 8} y={py(48)} anchor="start">{show(1000 * station.receiveW * listen, 0, 'mJ')}</Mark></>}</>}</FigurePlot>}</Drawing><Key><Legend items={[['sending', tone.sent, 'band'], ['listening', tone.back, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Average power by job" status={`most goes on ${largest[1].toLowerCase()}`} statusLive><Drawing height={270} maxWidth={440} label={jobs.map(([key, name]) => `${name} ${show(parts[key], 3)} milliwatts, ${show(100 * parts[key] / total, 0)} percent.`).join(' ')}>{width => { const full = width - 24; return <>{jobs.map(([key, name, color], k) => { const y = 14 + 62 * k; return <g key={key}><Mark x={12} y={y + 14} anchor="start">{name}</Mark><Mark x={width - 12} y={y + 14} anchor="end" mono>{`${show(100 * parts[key] / total, 0)}%`}</Mark><rect x="12" y={y + 22} width={full} height="20" fill="none" stroke={c.axis} strokeWidth="1.2" /><rect x="12" y={y + 22} width={full * parts[key] / total} height="20" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.8" /></g>; })}<Mark x={12} y={264} anchor="start" color={c.muted}>full width = all the average power</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Reports"><Slider name="Time between reports" min={0} max={5} value={step} onChange={setStep} format={value => spell(intervals[value])} /><Segmented label="Reply" value={mode} options={[['confirmed', 'Wait for a reply'], ['open', 'Send only']]} onChange={setMode} /></ControlGroup>
    {confirmed && <ControlGroup title="Reply window"><Slider name="Listen for" min={0.5} max={3} step={0.5} value={listen} onChange={setListen} format={showIn('s', 1)} /></ControlGroup>}
    <Metrics items={[['Average power', show(total, 3, 'mW')], ['Sending, on average', show(parts.transmit, 3, 'mW')], ['Listening, on average', show(parts.listen, 3, 'mW')], ['Reports never delivered', show(100 * lost, 0, '%')]]} />
  </Lab>;
}

const runs = [10, 30, 100, 300, 1000, 3000];
const chances = [0.0003, 0.001, 0.002, 0.003, 0.005, 0.01, 0.02, 0.05, 0.1];
const log = Math.log10;
const percent = value => show(100 * value, value < 0.00995 ? 2 : value < 0.0995 ? 1 : 0, '%');
const powers = [[-4, '0.01%'], [-3, '0.1%'], [-2, '1%'], [-1, '10%']];

export function TrialsLab() {
  const [step, setStep] = useState(2);
  const [pick, setPick] = useState(5);
  const trials = runs[step];
  const failure = chances[pick];
  const quiet = chanceOfNoFailures(trials, failure);
  const bound = zeroFailureBound(trials);
  const ruledOut = failure > bound;

  return <Lab caption="Suppose a run has no failures. A bad link can still have a lucky run, and the first chart shows how likely that is. The bound is the failure chance at which such luck happens 5% of the time. Longer runs leave less room for luck.">
    <StagePair>
      <PlotStage formula={`Luck in ${trials} reports`} status={`${percent(quiet)} chance of a clean run`} statusLive><Drawing height={290} maxWidth={440} label={`With a true failure chance of ${percent(failure)}, a run of ${trials} reports has no failures ${percent(quiet)} of the time. The bound is ${percent(bound)}.`}>{width => <FigurePlot x={52} y={34} w={width - 74} h={194} xDomain={[-4, -0.4]} yDomain={[0, 1.05]} xTicks={powers} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="True chance that a report fails" yLabel="Chance of no failures">{(px, py) => <><Guide d={`M${px(-4)} ${py(0.05)}H${px(log(bound))}V${py(0)}`} color={tone.limit} dash="7 4" width={2.2} /><Curve points={samples(x => chanceOfNoFailures(trials, 10 ** x), -4, -0.4, 200)} px={px} py={py} tone={tone.back} width={3} /><Dot x={px(log(failure))} y={py(quiet)} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['chance of a clean run', tone.back], ['5% level and bound', tone.limit, 'dashed'], ['the link you chose', tone.total, 'dot']]} /></Key></PlotStage>
      <PlotStage formula="What a clean run rules out" status={`above ${percent(bound)}`}><Drawing height={290} maxWidth={440} label={`The bound for ${trials} clean reports is ${percent(bound)}. Your link at ${percent(failure)} is ${ruledOut ? 'above' : 'below'} it.`}>{width => <FigurePlot x={62} y={34} w={width - 84} h={194} xDomain={[0.9, 3.6]} yDomain={[-4, -0.4]} xTicks={[[1, '10'], [2, '100'], [3, '1,000']]} yTicks={powers} xLabel="Clean reports in a row" yLabel="Failure chance">{(px, py) => <><path d={'M' + samples(x => log(zeroFailureBound(10 ** x)), 0.98, 3.6, 90).map(([x, y]) => `${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('L') + `V${py(-0.4)}Z`} fill={tone.limit} fillOpacity=".18" /><Curve points={samples(x => log(zeroFailureBound(10 ** x)), 0.98, 3.6, 90)} px={px} py={py} tone={tone.limit} width={3} /><Guide d={`M${px(log(trials))} ${py(-4)}V${py(log(bound))}`} /><Dot x={px(log(trials))} y={py(log(bound))} r={5.5} color={tone.limit} /><Dot x={px(log(trials))} y={py(log(failure))} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['ruled out', tone.limit, 'band'], ['the link you chose', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Trial"><Slider name="Reports sent" min={0} max={5} value={step} onChange={setStep} format={value => runs[value].toLocaleString('en-GB')} /><Slider name="True chance that a report fails" min={0} max={8} value={pick} onChange={setPick} format={value => percent(chances[value])} /></ControlGroup>
    <Metrics items={[['Chance of a clean run', percent(quiet)], ['Bound after a clean run', percent(bound)], ['Is this link ruled out?', ruledOut ? 'yes, by a clean run' : 'no, luck could hide it'], ['Failures to expect', show(trials * failure, trials * failure < 10 ? 1 : 0)]]} />
  </Lab>;
}
