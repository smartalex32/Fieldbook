import React, { useState } from 'react';
import { c, ControlGroup, Curve, Dots, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, samples, Select, show, signed, Slider, Span, StagePair, tone, Tripod } from './LabParts.jsx';
import { delayFromRange, fmcwBeat, fmcwResolution, foldedRange, phaseAmbiguity, phaseOf, phaseTrials, pulsedTrials, pulsesInAir, rangeFromPhase, unambiguousRange } from './ranging-models.js';

const methods = [['pulse', 'Timed flashes'], ['phase', 'Phase of a wave'], ['sweep', 'Frequency sweep']];

export function RangingLab({ initialMode = 'pulse', initialRange = 600 }) {
  const [method, setMethod] = useState(initialMode);
  const Method = { pulse: Flashes, phase: Phase, sweep: Sweep }[method];
  return <Method initialRange={initialRange} choice={<ControlGroup title="Method"><Select name="How the range is measured" value={method} onChange={setMethod} options={methods} /></ControlGroup>} />;
}

function Flashes({ initialRange, choice }) {
  const [range, setRange] = useState(initialRange);
  const [rate, setRate] = useState(200);
  const [progress, setProgress] = useState(75);
  const trip = delayFromRange(range) * 1e6;
  const gap = 1000 / rate;
  const now = trip * progress / 100;
  const reported = foldedRange(range, rate * 1000);
  const later = pulsesInAir(range, rate * 1000);
  const sent = Array.from({ length: later + 2 }, (_, k) => k * gap);
  const wrong = later > 0;
  const span = 10.6; // Fixed, in µs: just holds the round trip to the farthest wall.
  return <Lab caption="Each dot is one flash of light. The scanner times an echo from the flash it sent most recently. If a new flash leaves before the echo is back, the time is too short and the wall seems too close.">
    <StagePair>
      <PlotStage formula="In the air" status={`${show(now, 2, 'µs')} after flash 1`}><Drawing height={196} maxWidth={440} label={`Flash 1 is ${progress} percent of the way through its round trip to a wall ${range} metres away.`}>{width => { const [x0, x1] = [34, width - 36]; return <>
        <Tripod x={x0 - 8} y={130} /><rect x={x1} y="60" width="12" height="70" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="1.8" /><Line d={`M8 130H${width - 8}`} /><Mark x={width - 8} y={48} anchor="end">wall</Mark>
        <Guide d={`M${x0} 88H${x1}M${x0} 108H${x1}`} dash="2 5" width={1.2} />
        {sent.map((start, k) => { const share = 2 * (now - start) / trip; if (share < 0 || share > 2 + 1e-9) return null; const back = share > 1; return <g key={start}><circle cx={x0 + (x1 - x0) * (back ? 2 - share : share)} cy={back ? 108 : 88} r="8" fill={back ? tone.echo : tone.sent} stroke="var(--plot)" strokeWidth="1.5" />{k < 3 && <Mark x={x0 + (x1 - x0) * (back ? 2 - share : share)} y={back ? 127 : 76} color={back ? tone.echo : tone.sent}>{String(k + 1)}</Mark>}</g>; })}
        <Span x1={x0} y1={152} x2={x1} y2={152} /><Mark x={(x0 + x1) / 2} y={176}>{`${show(range, 0, 'm')} away`}</Mark></>; }}</Drawing><Key><Legend items={[['flash going out', tone.sent], ['echo coming back', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="On the clock" status={wrong ? 'timed from the wrong flash' : 'timed from the right flash'} tone={wrong ? 'warning' : 'primary'}><Drawing height={196} maxWidth={440} label={`The echo of flash 1 returns after ${show(trip, 2)} microseconds. The last flash before it left at ${show(later * gap, 2)} microseconds.`}>{width => { const x = t => 16 + t * (width - 32) / span; const last = later * gap; return <>
        <Line d={`M${x(0)} 82H${width - 10}`} width={1.8} />{sent.filter(t => t <= span).map(t => <path key={t} d={`M${x(t)} 46V82`} stroke={tone.sent} strokeWidth={later > 12 ? 2 : 5} />)}<Mark x={x(0)} y={18} anchor="start" color={tone.sent}>flash 1</Mark>
        <path d={`M${x(trip)} 54V82`} stroke={tone.echo} strokeWidth="5" /><Mark x={Math.max(80, Math.min(x(trip) + 4, width - 8))} y={38} anchor="end" color={tone.echo}>echo of 1</Mark>
        <Guide d={`M${x(0)} 82V104M${x(trip)} 82V148`} /><Span x1={x(0)} y1={104} x2={x(trip)} y2={104} color={tone.ground} /><Mark x={Math.max(62, (x(0) + x(trip)) / 2)} y={124} color={tone.ground}>{`true: ${show(trip, 2, 'µs')}`}</Mark>
        {wrong && <><Guide d={`M${x(last)} 82V148`} />{x(trip) - x(last) > 12 && <Span x1={x(last)} y1={148} x2={x(trip)} y2={148} color={tone.fault} />}<Mark x={width - 10} y={172} anchor="end" color={tone.fault}>{`used: ${show(trip - last, 2, 'µs')}`}</Mark></>}</>; }}</Drawing></PlotStage>
    </StagePair>
    {choice}
    <ControlGroup title="Scanner and wall"><Slider name="Distance to the wall" min={50} max={1500} step={10} value={range} onChange={setRange} format={inUnit('m')} /><Slider name="Flashes a second" min={50} max={1000} step={25} value={rate} onChange={setRate} format={inUnit('kHz')} /><Slider name="Round trip of flash 1" min={0} max={100} value={progress} onChange={setProgress} format={inUnit('%')} /></ControlGroup>
    <Metrics items={[['Reported distance', show(reported, 1, 'm')], ['Farthest safe distance', show(unambiguousRange(rate * 1000), 1, 'm')], ['Flashes sent before the echo is back', String(later)]]} />
  </Lab>;
}

const coarse = 1e6;
function Phase({ initialRange, choice }) {
  const [range, setRange] = useState(Math.max(10, Math.min(140, initialRange)));
  const [fine, setFine] = useState(30);
  const [noise, setNoise] = useState(0.5);
  const step = phaseAmbiguity(fine * 1e6);
  const phase = phaseOf(range, fine * 1e6);
  const reading = rangeFromPhase(phase, fine * 1e6);
  const trials = phaseTrials({ rangeM: range, modulationHz: fine * 1e6, coarseModulationHz: coarse, phaseNoiseDeg: noise });
  const doubt = 3 * phaseAmbiguity(coarse) * noise / 360;
  const view = 12; // Fixed, in metres each side, so that the rings really move closer together.
  const from = Math.max(0, range - view);
  const first = Math.ceil((from - reading) / step);
  const marks = Array.from({ length: Math.floor((from + 2 * view - reading) / step) - first + 1 }, (_, k) => reading + (first + k) * step);
  return <Lab caption="The fine wave fixes the position inside one step, but not which step. A slower wave that repeats only every 150 m gives a rough distance. The ring inside its doubt band is the answer. If two rings fit inside the band, the scanner can choose the wrong one.">
    <StagePair>
      <PlotStage formula="Brightness at the scanner" status={`${show(phase * 180 / Math.PI, 0, '°')} behind`}><Drawing height={214} maxWidth={440} label={`The returning wave is ${show(phase * 180 / Math.PI, 0)} degrees behind the outgoing wave.`}>{width => <FigurePlot x={16} y={34} w={width - 32} h={104} xDomain={[0, 2]} yDomain={[-1.1, 1.1]} xTicks={[0, 1, 2]} xLabel="Repeats of the fine wave">{(px, py) => { const lag = phase / (2 * Math.PI); return <>
        <Curve points={samples(t => Math.cos(2 * Math.PI * t), 0, 2)} px={px} py={py} tone={tone.sent} /><Curve points={samples(t => Math.cos(2 * Math.PI * (t - lag)), 0, 2)} px={px} py={py} tone={tone.echo} dash="7 4" />
        <Guide d={`M${px(0)} 20V${py(1)}M${px(lag)} 20V${py(1)}`} />{px(lag) - px(0) > 14 && <Span x1={px(0)} y1={20} x2={px(lag)} y2={20} />}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['going out', tone.sent], ['coming back, dashed', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="Which step is it?" status={trials.cycleSlips ? `${trials.cycleSlips} of 40 readings pick the wrong step` : 'all 40 readings pick the right step'} tone={trials.cycleSlips ? 'warning' : 'primary'}><Drawing height={214} maxWidth={440} label={`Possible distances every ${show(step, 2)} metres, with a rough reading that is good to ${show(doubt, 2)} metres.`}>{width => { const x = m => 20 + (m - from) * (width - 40) / (2 * view); return <>
        <Mark x={Math.max(94, x(range))} y={20} color={tone.limit}>slow wave: rough distance</Mark><rect x={x(range - doubt)} y="30" width={Math.max(2, x(range + doubt) - x(range - doubt))} height="96" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.6" />
        <Line d={`M12 100H${width - 12}`} width={1.8} />{marks.map(m => <circle key={m} cx={x(m)} cy="100" r="5" fill={c.plot} stroke={tone.echo} strokeWidth="2.2" />)}
        {trials.unwrapped.map((m, k) => m >= from && m <= from + 2 * view && <circle key={k} cx={x(m)} cy={62 - 5 * (k % 5) + 10} r="2.6" fill={Math.abs(m - range) > step / 2 ? tone.fault : tone.echo} />)}
        <Mark x={width / 2} y={150} color={tone.echo}>{`rings: every ${show(step, 2, 'm')}`}</Mark><Mark x={width / 2} y={174}>small dots: 40 readings</Mark><Mark x={14} y={200} anchor="start" color={c.muted}>{show(from, 1, 'm')}</Mark><Mark x={width - 14} y={200} anchor="end" color={c.muted}>{show(from + 2 * view, 1, 'm')}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    {choice}
    <ControlGroup title="Scanner and wall"><Slider name="Distance to the wall" min={10} max={140} step={0.5} value={range} onChange={setRange} format={inUnit('m', 1)} /><Slider name="Fine wave" min={5} max={100} step={5} value={fine} onChange={setFine} format={inUnit('MHz')} /><Slider name="Phase noise" min={0} max={3} step={0.1} value={noise} onChange={setNoise} format={inUnit('°', 1)} /></ControlGroup>
    <Metrics items={[['Fine reading alone', show(reading, 2, 'm')], ['Average of the 40 readings', show(trials.mean, 2, 'm')], ['Their scatter', trials.cycleSlips ? 'spoiled by wrong steps' : show(trials.std * 1000, 0, 'mm')]]} />
  </Lab>;
}

function Sweep({ initialRange, choice }) {
  const [range, setRange] = useState(Math.max(10, Math.min(150, initialRange)));
  const [band, setBand] = useState(0.2);
  const [gap, setGap] = useState(0.5);
  const beat = fmcwBeat(range, band * 1e9, 0.001);
  const detail = fmcwResolution(band * 1e9);
  const peak = d => (Math.abs(d) < 1e-9 ? 1 : (Math.sin(Math.PI * d / detail) / (Math.PI * d / detail)) ** 2);
  const sum = d => peak(d) + peak(d - gap);
  const top = Math.max(...samples(sum, -1.5, 3.5, 400).map(([, value]) => value));
  const split = gap > 0 && sum(gap / 2) < 0.95 * Math.min(sum(0), sum(gap));
  const late = 0.1 + 0.0012 * range;
  return <Lab caption="The laser’s frequency climbs steadily. The echo left a moment ago, so its frequency is a little lower. The difference between them, the beat, grows with distance. A wider sweep makes each surface a narrower peak.">
    <StagePair>
      <PlotStage formula="Frequency over one sweep" status={`beat ${show(beat / 1000, 0, 'kHz')}`}><Drawing height={236} maxWidth={440} label={`A sweep of ${show(band, 1)} gigahertz in one millisecond gives a beat of ${show(beat / 1000, 0)} kilohertz.`}>{width => <FigurePlot x={44} y={36} w={width - 66} h={130} xDomain={[0, 1.3]} yDomain={[0, 2.1]} xTicks={[0, 0.5, 1]} yTicks={[0, 1, 2]} xLabel="Time (ms)" yLabel="Frequency climbed (GHz)">{(px, py) => <><path d={`M${px(0)} ${py(0)}L${px(1)} ${py(band)}`} stroke={tone.sent} strokeWidth="2.6" /><path d={`M${px(late)} ${py(0)}L${px(1 + late)} ${py(band)}`} stroke={tone.echo} strokeWidth="2.6" strokeDasharray="7 4" /><path d={`M${px(0.8)} ${py(0.8 * band)}V${py((0.8 - late) * band)}`} stroke={tone.limit} strokeWidth="4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['laser now', tone.sent], ['echo, dashed', tone.echo], ['beat', tone.limit]]} /></Key></PlotStage>
      <PlotStage formula="What the beats show" status={gap === 0 ? 'one surface' : split ? 'two peaks' : 'one merged peak'}><Drawing height={236} maxWidth={440} label={`Two surfaces ${show(gap, 1)} metres apart with peaks about ${show(detail, 2)} metres wide.`}>{width => <FigurePlot x={24} y={36} w={width - 48} h={130} xDomain={[-1.5, 3.5]} yDomain={[0, 1.08]} xTicks={[-1, 0, 1, 2, 3]} xLabel="Distance beyond the first surface (m)" yLabel="Echo strength">{(px, py) => <><Guide d={`M${px(0)} ${py(0)}V${py(1.08)}M${px(gap)} ${py(0)}V${py(1.08)}`} color={tone.ground} /><Curve points={samples(d => sum(d) / top, -1.5, 3.5, 400)} px={px} py={py} tone={tone.echo} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['echo strength', tone.echo], ['true surfaces', tone.ground]]} /></Key></PlotStage>
    </StagePair>
    {choice}
    <ControlGroup title="Scanner and wall"><Slider name="Distance to the first surface" min={10} max={150} step={0.5} value={range} onChange={setRange} format={inUnit('m', 1)} /><Slider name="Width of the sweep" min={0.1} max={2} step={0.1} value={band} onChange={setBand} format={inUnit('GHz', 1)} /><Slider name="Gap to a second surface" min={0} max={3} step={0.1} value={gap} onChange={setGap} format={inUnit('m', 1)} /></ControlGroup>
    <Metrics items={[['Beat of the first surface', show(beat / 1000, 1, 'kHz')], ['Closest gap it can separate', show(detail, 2, 'm')]]} />
  </Lab>;
}

export function RepeatsLab() {
  const [offset, setOffset] = useState(200);
  const [jitter, setJitter] = useState(60);
  const [step, setStep] = useState(0);
  const range = 80;
  const run = pulsedTrials({ rangeM: range, jitterPs: jitter, biasPs: offset, binPs: step });
  const cm = value => 100 * value;
  const bias = cm(run.bias);
  const rmse = cm(run.rmse);
  const scatter = Math.sqrt(Math.max(0, rmse ** 2 - bias ** 2));
  const errors = run.readings.map(reading => cm(reading - range));
  const values = new Set(errors.map(value => value.toFixed(3))).size;
  const verdict = values > 1 ? `${values} different answers` : 'the same answer 40 times';
  return <Lab caption="Each dot is one timing of the same wall, 80 m away. The dashed line is their average. Its distance from zero is the bias. The triangle joins bias and scatter into one number, the root-mean-square error.">
    <StagePair>
      <PlotStage formula="Forty readings" status={verdict}><Drawing height={250} maxWidth={440} label={`Forty readings with an average error of ${show(bias, 1)} centimetres and a scatter of ${show(scatter, 1)} centimetres.`}>{width => <FigurePlot x={48} y={34} w={width - 64} h={162} xDomain={[0, 41]} yDomain={[-24, 24]} xTicks={[1, 20, 40]} yTicks={[-20, -10, 0, 10, 20]} xLabel="Reading" yLabel="Error (cm)">{(px, py) => <><path d={`M${px(0)} ${py(0)}H${px(41)}`} stroke={tone.ground} strokeWidth="2.4" /><rect x={px(0)} y={py(bias + scatter)} width={px(41) - px(0)} height={Math.max(1, py(bias - scatter) - py(bias + scatter))} fill={tone.echo} fillOpacity=".14" /><path d={`M${px(0)} ${py(bias)}H${px(41)}`} stroke={tone.fault} strokeWidth="2" strokeDasharray="6 4" /><Dots points={errors.map((value, k) => [px(k + 1), py(value)])} r={3.2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['reading', tone.echo], ['average', tone.fault], ['true distance', tone.ground]]} /></Key></PlotStage>
      <PlotStage formula="Two parts, one total" status={rmse < 0.05 ? 'no error' : Math.abs(bias) > scatter ? 'mostly bias' : 'mostly scatter'}><Drawing height={250} maxWidth={440} label={`A bias of ${show(Math.abs(bias), 1)} and a scatter of ${show(scatter, 1)} centimetres give ${show(rmse, 1)} centimetres in all.`}>{width => { const k = Math.min((width - 130) / 6.5, 25); const [x, y] = [66, 200]; const [w, h] = [k * Math.abs(bias), k * scatter]; return <>
        <path d={`M${x} ${y}H${x + w}V${y - h}Z`} fill={tone.limit} fillOpacity=".15" /><path d={`M${x} ${y}H${x + w}`} stroke={tone.fault} strokeWidth="4" /><path d={`M${x + w} ${y}V${y - h}`} stroke={tone.echo} strokeWidth="4" /><path d={`M${x} ${y}L${x + w} ${y - h}`} stroke={tone.limit} strokeWidth="4" />
        <Mark x={x} y={y + 26} anchor="start" color={tone.fault}>{`bias ${show(Math.abs(bias), 1, 'cm')}`}</Mark><Mark x={width - 10} y={24} anchor="end" color={tone.echo}>{`scatter ${show(scatter, 1, 'cm')}`}</Mark><Mark x={14} y={24} anchor="start" color={tone.limit}>{`total ${show(rmse, 1, 'cm')}`}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="The clock"><Slider name="Clock always late by" min={-400} max={400} step={20} value={offset} onChange={setOffset} format={inUnit('ps')} /><Slider name="Random timing error" min={0} max={300} step={10} value={jitter} onChange={setJitter} format={inUnit('ps')} /><Slider name="Size of one clock step" min={0} max={600} step={50} value={step} onChange={setStep} format={value => value ? show(value, 0, 'ps') : 'none'} /></ControlGroup>
    <Metrics items={[['Bias', signed(bias, 1, 'cm')], ['Scatter', show(scatter, 1, 'cm')], ['Root-mean-square error', show(rmse, 1, 'cm')]]} />
  </Lab>;
}
