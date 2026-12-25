import React, { useState } from 'react';
import { cavityProfile, cavityTransmission, modeSumPower, roundTrips } from './models.js';
import { Bar, c, ChipToggle, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Line, Mark, Metrics, Mirror, PlotStage, samples, show, showIn, Slider, Span, spread, StagePair, tone, Wave } from './LabParts.jsx';

const lastTrip = 60;
// A change below 0.3% a trip counts as steady. It is wide enough for a power that has almost settled,
// and narrow enough that the weakest gain above threshold still reads as growth from the first trip.
const steadyWithin = 0.003;

export function TripsLab() {
  const [gain, setGain] = useState(1.25);
  const [kept, setKept] = useState(75);
  const [trip, setTrip] = useState(0);
  const share = kept / 100;
  const { powers, product, thresholdGain } = roundTrips(gain, share, lastTrip);
  const now = powers[trip];
  const gainNow = 1 + (gain - 1) / (1 + now);
  const step = gainNow * share;
  const name = Math.abs(step - 1) < steadyWithin ? 'holds steady' : step > 1 ? 'grows' : 'dies away';
  const floor = 1e-4;
  const shown = powers.map((power, k) => [k, power]).filter(([, power]) => power >= floor);

  return <Lab caption="The light starts at one hundredth of the saturation power, which is the power that halves the extra gain. This simple saturation rule shows the trend. It does not predict the output of a real laser.">
    <StagePair>
      <PlotStage formula={`Round trip ${trip}`} status={`light ${name}`} statusLive><Drawing height={270} maxWidth={440} label={`On round trip ${trip}, a power of 1 is multiplied by ${show(gainNow, 2)} and then ${show(share, 2)} of it is kept, which leaves ${show(step, 3)}.`}>{width => { const [base, unit] = [214, 100]; const x = k => width * (0.18 + 0.32 * k); return <>
        <Line d={`M10 ${base}H${width - 10}`} width={1.8} /><Bar x={x(0)} base={base} w={54} h={unit} color={tone.light} /><Bar x={x(1)} base={base} w={54} h={unit * gainNow} color={tone.glass} /><Bar x={x(2)} base={base} w={54} h={unit * step} color={tone.total} />{[1, gainNow, step].map((value, k) => <Mark key={k} x={x(k)} y={base - 12} mono>{show(value, 2)}</Mark>)}<Guide d={`M10 ${base - unit}H${width - 10}`} color={tone.limit} dash="8 4" width={2.2} />
        <Mark x={x(0)} y={236}>start</Mark><Mark x={x(1)} y={236}>after gain</Mark><Mark x={x(2)} y={236}>after loss</Mark><Mark x={width / 2} y={260} color={c.muted}>{`gain ${show(gainNow, 2)} × kept ${show(share, 2)}`}</Mark></>; }}</Drawing><Key><Legend items={[['same as the start', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Trip after trip" status={product > 1.0005 ? 'above threshold' : product < 0.9995 ? 'below threshold' : 'at threshold'}><Drawing height={270} maxWidth={440} label={`Light power over ${lastTrip} round trips on a scale where each step is ten times. The weak-light product is ${show(product, 3)}, so the light ${product > 1.0005 ? 'grows and then levels off' : product < 0.9995 ? 'dies away' : 'keeps almost all its power'}.`}>{width => <FigurePlot x={54} y={36} w={width - 72} h={182} xDomain={[0, lastTrip]} yDomain={[-4, 1]} xTicks={[0, 20, 40, 60]} yTicks={[[-4, '0.0001'], [-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']]} xLabel="Round trips" yLabel="Power ÷ saturation power">{(px, py) => <><Curve points={shown.map(([k, power]) => [k, Math.log10(power)])} px={px} py={py} tone={tone.light} width={3} /><Guide d={`M${px(trip)} ${py(-4)}V${py(1)}`} color={tone.total} />{now >= floor && <Dot x={px(trip)} y={py(Math.log10(now))} r={6} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['light in the cavity', tone.light], ['your trip', tone.total, 'dot'], ['each step is ×10', c.axis]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Cavity"><Slider name="Gain for weak light" min={1} max={1.6} step={0.05} value={gain} onChange={setGain} format={value => show(value, 2)} /><Slider name="Power kept each trip" min={50} max={90} step={5} value={kept} onChange={setKept} format={showIn('%')} /></ControlGroup>
    <ControlGroup title="When you look"><Slider name="Round trip" min={0} max={lastTrip} step={1} value={trip} onChange={setTrip} format={value => String(value)} /></ControlGroup>
    <Metrics items={[['Product for weak light', show(product, 3)], ['Threshold gain', show(thresholdGain, 2)], ['Gain on this trip', show(gainNow, 2)], ['Power in the cavity', now < floor ? 'below 0.0001' : show(now, now < 0.1 ? 4 : 2)]]} />
  </Lab>;
}

const scan = 2000;

export function ResonatorLab() {
  const [length, setLength] = useState(0.15);
  const [reflectance, setReflectance] = useState(0.9);
  const { spacingHz, linewidthHz, finesse } = cavityProfile(length, reflectance);
  const [spacing, half] = [spacingHz / 1e6, linewidthHz / 2e6];
  const valley = cavityTransmission(0.5, reflectance);
  const peaks = Array.from({ length: 2 * Math.floor(scan / spacing) + 1 }, (_, k) => (k - Math.floor(scan / spacing)) * spacing);
  const near = [-8, -4, -2.5, -1.5, -1, -0.6, -0.3, 0, 0.3, 0.6, 1, 1.5, 2.5, 4, 8].map(k => k * half);
  const detunings = [...samples(x => x, -scan, scan, 160).map(([x]) => x), ...peaks.flatMap(at => near.map(d => at + d))].filter(x => Math.abs(x) <= scan).sort((a, b) => a - b);

  return <Lab caption="A passive cavity in vacuum with two equal lossless mirrors and one beam shape that matches it. It has no gain, so this is a filter and not yet a laser. The second plot stretches its axis to fit one peak, so read the numbers under it.">
    <StagePair>
      <PlotStage formula="A wide scan" status={`peaks ${show(spacing, 1, 'MHz')} apart`} statusLive><Drawing height={320} maxWidth={440} label={`A cavity ${show(length, 2)} metres long. Transmission peaks are ${show(spacing, 1)} megahertz apart and fall to ${show(valley, 5)} halfway between them.`}>{width => { const gap = (width - 90) * length / 0.5; const [a, b] = [40, 40 + gap]; const bounces = Array.from({ length: 6 }, (_, k) => k); return <>
        <Mirror x={a} y={44} h={56} flip /><Mirror x={b} y={44} h={56} />{bounces.map(k => <g key={k} opacity={Math.max(0.08, reflectance ** k)}><Line d={`M${k % 2 ? b - 4 : a + 4} ${24 + 7 * k}L${k % 2 ? a + 4 : b - 4} ${31 + 7 * k}`} color={tone.light} width={2.6} /></g>)}<Mark x={a} y={92} anchor="start">{`mirrors ${show(length, 2, 'm')} apart`}</Mark>
        <FigurePlot x={42} y={126} w={width - 64} h={142} xDomain={[-scan, scan]} yDomain={[0, 1]} xTicks={[[-2000, '−2000'], [-1000, '−1000'], 0, 1000]} yTicks={[0, 0.5, 1]} xLabel="Distance from one peak (MHz)" yLabel="Share passed">{(px, py) => <><Curve points={detunings.map(x => [x, cavityTransmission(x / spacing, reflectance)])} px={px} py={py} tone={tone.light} width={2.2} /><Dot x={px(spacing / 2)} y={py(valley)} color={tone.total} /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['share passed', tone.light], ['halfway between peaks', tone.total, 'dot']]} /></Key></PlotStage>
      <PlotStage formula="One peak, enlarged to fit" status={`full width ${show(2 * half, 2, 'MHz')}`}><Drawing height={320} maxWidth={440} label={`The centre peak falls to half at ${show(half, 2)} megahertz on each side, so its full width is ${show(2 * half, 2)} megahertz.`}>{width => <FigurePlot x={42} y={36} w={width - 64} h={232} xDomain={[-3 * half, 3 * half]} yDomain={[0, 1]} xTicks={[[-half, show(-half, 2)], [0, '0'], [half, show(half, 2)]]} yTicks={[0, 0.5, 1]} xLabel="Distance from the peak (MHz)" yLabel="Share passed">{(px, py) => <><Curve points={samples(x => cavityTransmission(x / spacing, reflectance), -3 * half, 3 * half, 120)} px={px} py={py} tone={tone.light} width={3} /><Guide d={`M${px(-3 * half)} ${py(0.5)}H${px(3 * half)}`} color={tone.limit} dash="8 4" width={2.2} /><Span x1={px(-half)} x2={px(half)} y1={py(0.42)} y2={py(0.42)} color={tone.limit} /><Dot x={px(-half)} y={py(0.5)} color={tone.limit} /><Dot x={px(half)} y={py(0.5)} color={tone.limit} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['half power', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Cavity"><Slider name="One-way cavity length" min={0.08} max={0.5} step={0.01} value={length} onChange={setLength} format={showIn('m', 2)} /><Slider name="Mirror power reflectance" min={0.5} max={0.98} step={0.01} value={reflectance} onChange={setReflectance} format={value => show(100 * value, 0, '%')} /></ControlGroup>
    <Metrics items={[['Resonance spacing', show(spacing, 1, 'MHz')], ['Peak linewidth', show(2 * half, 2, 'MHz')], ['Finesse', show(finesse, 2)], ['Share passed halfway between', show(valley, 5)]]} />
  </Lab>;
}

const lostTiming = spread(15, 7);

export function PulsesLab() {
  const [count, setCount] = useState(5);
  const [locked, setLocked] = useState(true);
  const phases = locked ? [] : lostTiming;
  const power = time => modeSumPower(count, time, phases) / count;
  const curve = samples(power, -0.5, 1.5, 480);
  const peak = Math.max(...curve.map(([, value]) => value));
  // Two or three modes still meet once a trip, whatever their timing.
  const onlyMoved = !locked && count > 1 && peak > 0.8 * count;

  return <Lab caption="Each row in the first drawing is one cavity mode, and each has a slightly higher frequency than the one below it. Real modes have millions of cycles in each round trip, so only the small differences are drawn. The second plot adds the waves and squares the sum.">
    <StagePair>
      <PlotStage formula="The separate modes" status={count === 1 ? 'one mode' : locked ? 'crests line up' : onlyMoved ? 'in step at another time' : 'crests do not line up'}><Drawing height={290} maxWidth={440} label={`${count} modes with evenly spaced frequencies. ${count === 1 ? '' : locked ? 'Their crests line up once each round trip.' : onlyMoved ? 'They come into step once each round trip, at another time.' : 'Their crests never all line up.'}`}>{width => { const [a, b] = [22, width - 22]; const step = 220 / count; const at = t => a + (b - a) * (t + 0.5) / 2; return <>
        {count > 1 && locked && [0, 1].map(t => <rect key={t} x={at(t) - 9} y={16} width="18" height="226" fill={tone.total} fillOpacity=".22" />)}{Array.from({ length: count }, (_, k) => { const y = 238 - step * (k + 0.5); const cycles = 2 * (k + 2); return <Wave key={k} x1={a} x2={b} y={y} a={Math.min(22, step * 0.42)} cycles={cycles} count={cycles * 20} phase={Math.PI / 2 - Math.PI * cycles / 2 + 2 * Math.PI * (phases[k] ?? 0)} color={k % 2 ? tone.second : tone.light} width={1.8} />; })}<Mark x={at(0)} y={266} mono>0</Mark><Mark x={at(1)} y={266} mono>1</Mark><Mark x={width / 2} y={284}>Time (round trips)</Mark></>; }}</Drawing>{count > 1 && locked && <Key><Legend items={[['every mode at a crest', tone.total, 'band']]} /></Key>}</PlotStage>
      <PlotStage formula="Power of all the modes together" status={`peak ${show(peak, 1)} times the average`} statusLive><Drawing height={290} maxWidth={440} label={`Power against time, compared with the average. The highest point is ${show(peak, 1)} times the average.`}>{width => <FigurePlot x={42} y={36} w={width - 60} h={202} xDomain={[-0.5, 1.5]} yDomain={[0, 16]} xTicks={[[-0.5, '−0.5'], 0, 0.5, 1]} yTicks={[1, 5, 10, 15]} xLabel="Time (round trips)" yLabel="Power ÷ average power">{(px, py) => <><Curve points={curve} px={px} py={py} tone={tone.total} width={2.6} /><Guide d={`M${px(-0.5)} ${py(1)}H${px(1.5)}`} color={tone.limit} dash="8 4" width={2.2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['power', tone.total], ['average', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Modes"><Slider name="Number of modes" min={1} max={15} step={1} value={count} onChange={setCount} format={value => String(value)} />{count > 1 && <ChipToggle label="Modes in step" checked={locked} onChange={setLocked} />}</ControlGroup>
    <Metrics items={[['Peak ÷ average power', show(peak, 1)], ['Pulse width, about', count > 1 && locked ? `1/${count} of a round trip` : onlyMoved ? 'The pulse only moves' : 'No single pulse'], ['Average power', 'Set by the number of modes, not by their timing']]} />
  </Lab>;
}
