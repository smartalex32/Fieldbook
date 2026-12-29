import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Block, Curve, Dots, inUnit, Key, Line, Mark, samples, show, signed } from '../../../components/lab/ModelParts.jsx';
import { dash, path, tone } from '../figures/parts.jsx';
import { fundamentalWavenumberSquared, rmsError } from './heat-model.js';
import { inverseEstimate, maxAlpha, minAlpha } from './inverse-model.js';
import { decimal, ExactTable, kelvin, Profiles } from './LabParts.jsx';
import { applyOperator, learnedGains } from './operator-model.js';
import { blendedForecast, motionRun, motionTime, sensitivitySteps } from './study-models.js';

export function InverseLab() {
  const [time, setTime] = useState(0.7);
  const [noise, setNoise] = useState(0);
  const [amplitudeMode, setAmplitudeMode] = useState('known');
  const [sampleMode, setSampleMode] = useState('one');
  const fit = amplitudeMode === 'fit';
  const result = inverseEstimate(time, noise, fit, sampleMode === 'two');
  const { estimate, tied, observations, times, losses } = result;
  const tried = [minAlpha, 0.07, 0.12, 0.17, maxAlpha];
  const curveFor = alpha => { const { amplitude } = losses.reduce((a, b) => Math.abs(b.x - alpha) < Math.abs(a.x - alpha) ? b : a); return samples(t => amplitude * Math.exp(-alpha * fundamentalWavenumberSquared * t), 0, 2.2, 50); };
  const worst = Math.max(...losses.map(({ y }) => 1000 * y));
  const top = [1, 4, 10, 20, 40, 100, 200, 400].find(limit => worst <= limit) ?? 400;
  return <Lab caption="Each thin curve is a guess at the material. The best guess passes nearest to the readings. If many guesses pass equally near, the readings cannot tell them apart, and the curve in the second panel is flat along its lowest part.">
    <StagePair>
      <PlotStage formula="Guesses and readings" status={estimate === null ? 'cannot tell' : `best ${show(estimate, 3, 'm²/s')}`} tone={estimate === null ? 'warning' : 'primary'}><Drawing height={254} maxWidth={440} label={`Readings ${observations.map((value, k) => `${kelvin(value)} at ${show(times[k], 2)} seconds`).join(' and ')}.`}>{width => <FigurePlot x={48} y={34} w={width - 64} h={164} xDomain={[0, 2.24]} yDomain={[0, fit ? 2.1 : 1.18]} xTicks={[0, 1, 2]} yTicks={fit ? [0, 1, 2] : [0, 0.5, 1]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <>{tried.map(alpha => <Curve key={alpha} points={curveFor(alpha)} px={px} py={py} tone={c.muted} width={1.4} />)}{estimate !== null && <Curve points={curveFor(estimate)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} />}<Dots points={observations.map((value, k) => [px(times[k]), py(value)])} color={tone.reading} r={5.5} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Miss for each diffusivity" status={tied ? `${tied.length} equal best guesses` : time === 0 ? 'all guesses equal' : 'one best guess'} tone={tied || time === 0 ? 'warning' : 'primary'}><Drawing height={254} maxWidth={440} label={result.status}>{width => <FigurePlot x={52} y={34} w={width - 68} h={164} xDomain={[minAlpha, maxAlpha]} yDomain={[-top * 0.04, top * 1.08]} xTicks={[0.05, 0.1, 0.15, 0.2]} yTicks={[0, top / 2, top]} xLabel="Diffusivity (m²/s)" yLabel="Mean squared miss (10⁻³ K²)">{(px, py) => <><Curve points={losses.map(({ x, y }) => [x, 1000 * y])} px={px} py={py} tone={tone.fault} width={2.8} />{estimate !== null && <Dots points={[[px(estimate), py(1000 * result.minimumLoss)]]} color={tone.learned} r={6} />}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <p className="lab-caption" role="status">{estimate === null ? result.status : 'One diffusivity fits best.'}</p>
    <Key><Legend items={[['guess', c.muted], ['best guess', tone.learned, 'dotted'], ['reading', tone.reading, 'dot'], ['miss', tone.fault]]} /></Key>
    <ControlGroup title="Readings"><Slider name="Observation time" min={0} max={1.1} step={0.05} value={time} onChange={setTime} format={inUnit('s', 2)} /><Slider name="Noise bound" min={0} max={0.08} step={0.01} value={noise} onChange={setNoise} format={inUnit('K', 2)} /><Select name="Number of samples" value={sampleMode} onChange={setSampleMode} options={[['one', 'One sample'], ['two', 'Two samples']]} /></ControlGroup>
    <ControlGroup title="What is unknown"><Select name="Starting amplitude" value={amplitudeMode} onChange={setAmplitudeMode} options={[['known', 'Known, 1 K'], ['fit', 'Fit amplitude']]} /></ControlGroup>
    <Metrics items={[['Estimated diffusivity', estimate === null ? 'Unavailable' : decimal(estimate) + ' m²/s'], ['Starting excess in the fit', result.amplitude === undefined ? 'Unavailable' : decimal(result.amplitude) + ' K'], ['First reading', decimal(observations[0]) + ' K'], ...(observations.length > 1 ? [['Second reading', `${decimal(observations[1])} K at ${show(times[1], 2)} s`]] : []), ['Sensitivity of the first reading', show(result.sensitivity, 2, 'K per m²/s')]]} />
    <ExactTable caption="Miss for each diffusivity tried" columns={['Diffusivity (m²/s)', 'Starting excess (K)', 'Mean squared miss (K²)']} rows={losses.map(({ x, y, amplitude }) => [decimal(x, 3), decimal(amplitude), y.toExponential(5).replace('e-', 'e−')])} />
  </Lab>;
}

export function SensitivityLab() {
  const [hundredths, setHundredths] = useState(10);
  const [count, setCount] = useState(4);
  const alpha = hundredths / 100;
  const { rows, check } = sensitivitySteps(alpha, count);
  const last = rows.at(-1);
  return <Lab caption="Every step does two things to the sensitivity. It shrinks what was carried from the step before, and it adds a new part, because the step itself depends on the diffusivity. The amplitude and its sensitivity must be moved forward together.">
    <StagePair>
      <PlotStage formula="Amplitude after each step" status={show(last.amplitude, 4, 'K')}><Drawing height={254} maxWidth={440} label={rows.map(({ amplitude }, n) => `step ${n}: ${show(amplitude, 3)} kelvins`).join(', ')}>{width => <FigurePlot x={48} y={34} w={width - 64} h={164} xDomain={[-0.6, count + 0.6]} yDomain={[0, 1.08]} xTicks={rows.map((_, n) => n)} yTicks={[0, 0.5, 1]} xLabel="Step" yLabel="Amplitude (K)">{(px, py) => rows.map(({ amplitude }, n) => <Block key={n} x={px(n - 0.36)} y={py(amplitude)} w={px(0.72) - px(0)} h={py(0) - py(amplitude)} color={tone.solver} />)}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Sensitivity to diffusivity" status={show(last.sensitivity, 3, 'K per m²/s')}><Drawing height={254} maxWidth={440} label={rows.slice(1).map(({ carried, added }, k) => `step ${k + 1}: ${show(carried, 2)} carried and ${show(added, 2)} added`).join(', ')}>{width => <FigurePlot x={48} y={34} w={width - 64} h={164} xDomain={[-0.6, count + 0.6]} yDomain={[-14.4, 0]} xTicks={rows.map((_, n) => n)} yTicks={[-12, -8, -4, 0]} xLabel="Step" yLabel="K per m²/s">{(px, py) => rows.map(({ carried = 0, added = 0 }, n) => <g key={n}><Block x={px(n - 0.36)} y={py(0)} w={px(0.72) - px(0)} h={py(carried) - py(0)} color={tone.learned} rx={0} /><Block x={px(n - 0.36)} y={py(carried)} w={px(0.72) - px(0)} h={py(carried + added) - py(carried)} color={tone.start} dash="4 3" rx={0} /></g>)}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['amplitude', tone.solver, 'square'], ['carried forward', tone.learned, 'square'], ['added in this step, dashed', tone.start, 'square']]} /></Key>
    <ControlGroup title="Solver"><Slider name="Diffusivity" min={2} max={30} value={hundredths} onChange={setHundredths} format={value => show(value / 100, 2, 'm²/s')} /><Slider name="Steps" min={1} max={10} value={count} onChange={setCount} /></ControlGroup>
    <Metrics items={[['Factor in each step', show(1 - 2 * alpha, 2)], ['Sensitivity carried through the steps', show(last.sensitivity, 3)], ['Check from two extra runs', show(check, 3)]]} />
  </Lab>;
}

export function BlendLab() {
  const [forecastSpread, setForecastSpread] = useState(0.2);
  const [readingSpread, setReadingSpread] = useState(0.1);
  const [offset, setOffset] = useState(0);
  const [useReadings, setUseReadings] = useState(true);
  const steps = blendedForecast(forecastSpread, readingSpread, offset, useReadings);
  const clock = usePlayhead({ duration: steps.length - 1, rate: 1, step: 1, initial: steps.length - 1 });
  const at = Math.floor(clock.time + 1e-9);
  const now = steps[at];
  const seen = steps.slice(0, at + 1);
  const track = seen.flatMap(({ time, forecast, updated }) => [[time, forecast], [time, updated]]);
  const last = Math.abs(now.updated - now.truth);
  return <Lab caption="The forecast starts 0.3 K too low. At every reading, it moves part of the way towards the measured value. The more certain the forecast has become, the smaller the part. An offset in the sensor pulls the estimate away from the truth, and the band gives no warning.">
    <PlotStage formula="Forecast and readings" status={`off by ${show(last, 2, 'K')}`} tone={last > 0.1 ? 'warning' : 'primary'}><Drawing height={284} maxWidth={620} label={`At ${show(now.time, 2)} seconds the estimate is ${show(now.updated, 3)} kelvins and the true value is ${show(now.truth, 3)}.`}>{width => <FigurePlot x={52} y={34} w={width - 68} h={194} xDomain={[-0.08, 1.84]} yDomain={[-0.35, 1.8]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 0.5, 1, 1.5]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <>{seen.map(({ time, updated, updatedSd }) => <Line key={time} d={`M${px(time)} ${py(updated - 1.96 * updatedSd)}V${py(updated + 1.96 * updatedSd)}`} color={tone.learned} width={7} />)}<Curve points={steps.map(({ time, truth }) => [time, truth])} px={px} py={py} tone={tone.exact} width={3} /><path d={path(track.map(([a, b]) => [px(a), py(b)]))} fill="none" stroke={tone.solver} strokeWidth="2.6" strokeDasharray={dash.solver} />{useReadings && <Dots points={seen.map(({ time, reading }) => [px(time), py(reading)])} color={tone.reading} r={5} />}</>}</FigurePlot>}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="Next reading" readout={show(now.time, 2, 's')} />
    <Key><Legend items={[['true', tone.exact], ['forecast, with its jumps', tone.solver, 'dashed'], ['95% band after the update', tone.learned, 'square'], ...(useReadings ? [['reading', tone.reading, 'dot']] : [])]} /></Key>
    <ControlGroup title="How far to trust each"><Slider name="Spread of the first forecast" min={0.02} max={0.4} step={0.02} value={forecastSpread} onChange={setForecastSpread} format={inUnit('K', 2)} /><Slider name="Spread of a reading" min={0.02} max={0.4} step={0.02} value={readingSpread} onChange={setReadingSpread} format={inUnit('K', 2)} /></ControlGroup>
    <ControlGroup title="Sensor"><ChipToggle label="Use the readings" checked={useReadings} onChange={setUseReadings} />{useReadings && <Slider name="Fixed offset of the sensor" min={0} max={0.3} step={0.05} value={offset} onChange={setOffset} format={inUnit('K', 2)} />}</ControlGroup>
    <Metrics items={[['Forecast before this reading', show(now.forecast, 3, 'K')], ['Share of the gap applied (gain)', show(now.gain, 2)], ['Estimate after it', show(now.updated, 3, 'K')], ['True value', show(now.truth, 3, 'K')]]} />
  </Lab>;
}

export function MotionLab() {
  const [error, setError] = useState(0);
  const [stepIndex, setStep] = useState(2);
  const [method, setMethod] = useState('euler');
  const step = [0.01, 0.02, 0.05, 0.1][stepIndex];
  const rows = motionRun(error / 100, step, method);
  const clock = usePlayhead({ duration: motionTime, rate: 1.2, step: 0.25, initial: motionTime });
  const at = Math.min(rows.length - 1, Math.round(clock.time / step));
  const now = rows[at];
  const seen = rows.slice(0, at + 1);
  const largest = Math.max(...rows.map(({ q }) => Math.abs(q)));
  return <Lab caption="There are two ways to go wrong here. If the learned rate is too strong or too weak, the peaks arrive early or late, even with a careful solver. If the solver takes crude steps, the swings grow, even with the exact rate.">
    <PlotStage formula="Displacement of the mount" status={`off by ${show(Math.abs(now.q - now.exact), 2, 'm')}`} tone={Math.abs(now.q - now.exact) > 0.1 ? 'warning' : 'primary'}><Drawing height={286} maxWidth={620} label={`At ${show(now.time, 2)} seconds the computed displacement is ${show(now.q, 3)} metres and the exact one is ${show(now.exact, 3)}.`}>{width => <FigurePlot x={52} y={34} w={width - 68} h={196} xDomain={[0, 6.1]} yDomain={[-2.1, 2.1]} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[-2, -1, 0, 1, 2]} xLabel="Time (s)" yLabel="Displacement (m)">{(px, py) => <><Curve points={samples(t => 0.5 * Math.cos(2 * t), 0, 6, 90)} px={px} py={py} tone={tone.exact} width={3} />{seen.length > 1 && <Curve points={seen.map(({ time, q }) => [time, q])} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} />}<Dots points={[[px(now.time), py(now.q)]]} color={tone.learned} r={5.5} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="0.25 s" readout={show(now.time, 2, 's')} />
    <Key><Legend items={[['exact motion', tone.exact], ['learned rate, stepped', tone.learned, 'dotted']]} /></Key>
    <ControlGroup title="Learned rate"><Slider name="Error in the learned rate" min={-20} max={20} step={5} value={error} onChange={setError} format={value => signed(value, 0, '%')} /></ControlGroup>
    <ControlGroup title="Solver"><Segmented label="Method" value={method} onChange={setMethod} options={[['euler', 'Euler'], ['midpoint', 'Midpoint']]} /><Slider name="Time step" min={0} max={3} value={stepIndex} onChange={setStep} format={index => show([0.01, 0.02, 0.05, 0.1][index], 2, 's')} /></ControlGroup>
    <Metrics items={[['Displacement now', show(now.q, 3, 'm')], ['Exact', show(now.exact, 3, 'm')], ['Largest swing', `${show(largest, 2)} m, exact 0.50 m`]]} />
  </Lab>;
}

export function OperatorLab() {
  const [first, setFirst] = useState(0.7);
  const [second, setSecond] = useState(0.1);
  const [third, setThird] = useState(0.8);
  const { x, input, reference, numerical, fitted } = applyOperator(first, second, third);
  const gains = [...learnedGains, 0];
  const exact = [1, 2, 3].map(k => Math.exp(-0.1 * 0.25 * k * k * fundamentalWavenumberSquared));
  const amounts = [first, second, third];
  const error = rmsError(fitted, reference);
  return <Lab caption="The fitted map splits the start into shapes, shrinks each one by its learned gain and adds them up again. It has only learned two shapes. The third is lost at the first step, so the answer looks smooth and plausible but is wrong.">
    <StagePair>
      <PlotStage formula="Start" status="0 s"><Drawing height={250} maxWidth={440} label={`A start with ${show(first, 1)}, ${show(second, 1)} and ${show(third, 1)} kelvins of the three shapes.`}>{width => <Profiles width={width} height={164} x={x} yDomain={[-1.4, 2.4]} yTicks={[-1, 0, 1, 2]} series={[['start', input]]} />}</Drawing></PlotStage>
      <PlotStage formula="After 0.25 s" status={`map off by ${show(error, 3, 'K')}`} tone={error > 0.03 ? 'warning' : 'primary'}><Drawing height={250} maxWidth={440} label={`The fitted map has a root mean square error of ${show(error, 4)} kelvins.`}>{width => <Profiles width={width} height={164} x={x} yDomain={[-0.35, 1.05]} yTicks={[0, 0.5, 1]} series={[['exact', reference], ['solver', numerical], ['learned', fitted]]} />}</Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="How much of each shape is left" status="sizes, without the sign"><Drawing height={150} maxWidth={620} label={amounts.map((amount, k) => `shape ${k + 1}: ${show(amount * exact[k], 3)} kelvins exact, ${show(amount * gains[k], 3)} from the map`).join('. ')}>{width => <>{amounts.map((amount, k) => { const w = (width - 24) / 3; const x0 = 12 + k * w; const scale = (w - 26) / 1; return <g key={k}><Mark x={x0} y={22} anchor="start">{`shape ${k + 1}`}</Mark><Block x={x0} y={34} w={Math.abs(amount) * scale} h={20} color={tone.start} open dash="10 3 3 3" /><Block x={x0} y={60} w={Math.abs(amount * exact[k]) * scale} h={20} color={tone.exact} /><Block x={x0} y={86} w={Math.abs(amount * gains[k]) * scale} h={20} color={tone.learned} dash="4 3" /><Mark x={x0} y={130} anchor="start" color={k === 2 ? tone.fault : c.ink}>{k === 2 ? 'not learned' : `gain ${show(gains[k], 2)}`}</Mark></g>; })}</>}</Drawing></PlotStage>
    <Key><Legend items={[['start', tone.start, 'dashed'], ['exact', tone.exact], ['grid solver', tone.solver, 'dashed'], ['fitted map', tone.learned, 'dotted']]} /></Key>
    <ControlGroup title="Starting profile"><Slider name="First shape" min={0} max={1} step={0.1} value={first} onChange={setFirst} format={inUnit('K', 1)} /><Slider name="Second shape" min={-0.6} max={0.6} step={0.1} value={second} onChange={setSecond} format={inUnit('K', 1)} /><Slider name="Third shape, never seen in training" min={0} max={1} step={0.1} value={third} onChange={setThird} format={inUnit('K', 1)} /></ControlGroup>
    <Metrics items={[['Learned gains', learnedGains.map(gain => decimal(gain)).join(' and ')], ['Error of the fitted map', decimal(error) + ' K'], ['Error of the grid solver', decimal(rmsError(numerical, reference)) + ' K']]} />
    <ExactTable caption="Start and results at every position" columns={['Position (m)', 'Start (K)', 'Exact (K)', 'Grid (K)', 'Fitted (K)']} rows={x.map((place, k) => [decimal(place, 3), decimal(input[k]), decimal(reference[k]), decimal(numerical[k]), decimal(fitted[k])])} />
  </Lab>;
}
