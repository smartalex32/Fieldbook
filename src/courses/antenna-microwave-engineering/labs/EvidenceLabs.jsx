import React, { useMemo, useState } from 'react';
import { abs, polar } from './complex.js';
import { Amplifier, Area, Arrow, c, ChipToggle, ClippedCurve, ControlGroup, Curve, Dish, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, Playback, PlotStage, samples, Select, show, showIn, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';
import { calibrationAxis, calibrationSweep, correct, dbToMagnitude, directivityBound, measure } from './calibration-models.js';
import { fieldFrames, reflectionExperiment } from './fdtd-models.js';
import { echoesMerge, echoResponse, feedNoise } from './field-models.js';
import { C0 } from './link-models.js';

const loads = [['ideal', 'Perfect, no reflection'], ['50', '50 dB return loss'], ['40', '40 dB return loss'], ['30', '30 dB return loss']];
const inLoss = size => -20 * Math.log10(Math.max(size, 1e-9));

export function CalibrationLab() {
  const [device, setDevice] = useState(20);
  const [phase, setPhase] = useState(60);
  const [directivity, setDirectivity] = useState(-30);
  const [sourceMatch, setSourceMatch] = useState(-20);
  const [load, setLoad] = useState('ideal');
  const { rows, terms, solved, rawSpanDb, correctedSpanDb } = useMemo(() => calibrationSweep({ deviceReturnLossDb: device, directivityDb: directivity, sourceMatchDb: sourceMatch, loadReturnLossDb: load === 'ideal' ? Infinity : Number(load) }), [device, directivity, sourceMatch, load]);
  const bound = directivityBound(device, directivity);
  const truth = polar(dbToMagnitude(-device), phase * Math.PI / 180);
  const raw = measure(terms, truth);
  const fixed = correct(solved, raw);
  const most = Math.max(1.3 * (abs(terms.e00) + abs(truth) * 1.12), 1.2 * abs(fixed));
  const { low, high, step } = calibrationAxis(rows, device);
  const peak = Math.max(...rows.map(row => row.correctedDb));
  const tops = Math.max(peak, ...rows.map(row => row.rawDb));

  return <Lab caption="Some of the test signal leaks straight into the receiver without ever reaching the device. That leakage arrow adds to the device’s own arrow. As the device’s phase changes, the leakage sometimes helps and sometimes hinders, so the raw reading swings. Measuring known standards lets the instrument work out the leakage and subtract it.">
    <StagePair>
      <PlotStage formula="Reflections as arrows" status={`edge of plot: ${show(most, most < 0.1 ? 3 : 2)}`}><Drawing height={width => Math.min(width, 320)} maxWidth={440} label={`The true reflection has size ${show(abs(truth), 3)}. Leakage of size ${show(abs(terms.e00), 3)} makes the raw reading ${show(abs(raw), 3)}. After correction it reads ${show(abs(fixed), 3)}.`}>{(width, height) => { const [x, y] = [width / 2, height / 2]; const r = height / 2 - 14; const at = ([a, b]) => [x + r * a / most, y - r * b / most]; const [leak, seen, right, real] = [terms.e00, raw, fixed, truth].map(at); return <>
        <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.4" /><Guide d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} color={c.grid} width={1.4} /><path d={'M' + samples(a => a, 0, 360, 72).map(([a]) => at(measure(terms, polar(abs(truth), a * Math.PI / 180))).map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.back} strokeWidth="1.6" strokeDasharray="4 4" />
        <Arrow x1={x} y1={y} x2={leak[0]} y2={leak[1]} color={tone.fault} width={3} /><Arrow x1={leak[0]} y1={leak[1]} x2={seen[0]} y2={seen[1]} color={tone.sent} width={3} /><Arrow x1={x} y1={y} x2={seen[0]} y2={seen[1]} color={tone.back} width={3} dashed="7 3" /><Dot x={right[0]} y={right[1]} r={6} /><circle cx={real[0]} cy={real[1]} r="10" fill="none" stroke={c.ink} strokeWidth="2" /></>; }}</Drawing><Key><Legend items={[['leakage', tone.fault], ['device', tone.sent], ['raw reading', tone.back, 'dashed'], ['corrected', tone.total, 'dot'], ['true value', c.ink, 'open']]} /></Key></PlotStage>
      <PlotStage formula="As the device’s phase changes" status={correctedSpanDb < 0.005 ? 'correction removes the swing' : `${show(correctedSpanDb, 2, 'dB')} of swing remains`}><Drawing height={320} maxWidth={440} label={`Return loss against device phase. Raw readings swing by ${show(rawSpanDb, 2)} decibels and corrected readings by ${show(correctedSpanDb, 2)} decibels.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={228} xDomain={[0, 360]} yDomain={[low, high]} xTicks={[0, 90, 180, 270, 360]} yTicks={[0, 1, 2, 3, 4].map(k => low + step * k)} xLabel="Phase of the device (°)" yLabel="Return loss (dB)">{(px, py) => <><Curve points={rows.map(row => [row.phaseDeg, row.trueDb])} px={px} py={py} tone={c.ink} width={1.6} dash="2 4" /><ClippedCurve marks points={rows.map(row => [row.phaseDeg, row.rawDb])} low={low} high={high} px={px} py={py} tone={tone.back} width={2.4} dash="7 4" /><ClippedCurve marks points={rows.map(row => [row.phaseDeg, row.correctedDb])} low={low} high={high} px={px} py={py} tone={tone.total} width={2.6} /><Guide d={`M${px(phase)} ${py(low)}V${py(high)}`} color={c.ink} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['raw', tone.back, 'dashed'], ['corrected', tone.total], ['true', c.ink, 'dashed']]} />{tops > high && <p className="lab-caption">An arrow at the top marks a reading above the chart.</p>}</Key></PlotStage>
    </StagePair>
    <ControlGroup title="Device"><Slider name="True return loss" min={10} max={40} value={device} onChange={setDevice} format={showIn('dB')} /><Slider name="Device phase" min={0} max={360} step={5} value={phase} onChange={setPhase} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Test set"><Slider name="Leakage (directivity)" min={-45} max={-15} value={directivity} onChange={setDirectivity} format={showIn('dB')} /><Slider name="Source match" min={-40} max={-10} value={sourceMatch} onChange={setSourceMatch} format={showIn('dB')} /><Select name="Calibration load" value={load} options={loads} onChange={setLoad} /></ControlGroup>
    <Metrics items={[['Raw readings swing by', show(rawSpanDb, 2, 'dB')], ['Corrected readings swing by', correctedSpanDb < 0.005 ? 'under 0.01 dB' : show(correctedSpanDb, 2, 'dB')], ['Range from leakage alone', `${show(bound.lowDb, 2)} to ${Number.isFinite(bound.highDb) ? show(bound.highDb, 2, 'dB') : 'no upper limit'}`], ['Highest corrected reading', show(peak, 2, 'dB')], ['Raw reading now', show(inLoss(abs(raw)), 2, 'dB')]]} />
  </Lab>;
}

const connector = { at: 0.5, size: 0.1 };
const reach = 3;

export function EchoLab() {
  const [fault, setFault] = useState(1);
  const [span, setSpan] = useState(2);
  const [points, setPoints] = useState(201);
  const setup = { echoes: [connector, { at: fault, size: 0.06 }], spanHz: span * 1e9, points, speed: C0 };
  const response = d => 1000 * echoResponse(setup, d).size;
  const { range } = echoResponse(setup, 0);
  const peakWidth = 1.95 * C0 / (2 * span * 1e9);
  const folds = fault > range;
  const shown = folds || connector.at > range ? 'an echo is folded back' : echoesMerge(fault - connector.at, peakWidth) ? 'the two peaks merge' : 'two separate peaks';
  const end = Math.min(reach, range);

  return <Lab caption="Two reflections come back from an air-filled line, one from a connector and one from a fault. The analyser never sees them in time. It rebuilds the times from its frequency samples. A wider span makes each peak narrower. More points move the distance at which far echoes start to fold back.">
    <StagePair>
      <PlotStage formula="On the line" status={`fault ${show(fault, 2, 'm')} away`}><Drawing height={280} maxWidth={440} label={`A line with a connector at 0.50 metres and a fault at ${show(fault, 2)} metres. The echo from the fault takes ${show(2 * fault / C0 * 1e9, 1)} nanoseconds.`}>{width => { const x = d => 46 + (width - 66) * d / reach; const y = 74; return <>
        <path d={`M${x(0)} ${y}H${x(reach)}`} stroke={c.ink} strokeWidth="6" /><rect x={8} y={y - 22} width={x(0) - 8} height="44" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={12} y={34} anchor="start">analyser</Mark>
        <rect x={x(connector.at) - 5} y={y - 13} width="10" height="26" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><path d={`M${x(fault) - 7} ${y - 12}l14 24m0 -24l-14 24`} stroke={tone.fault} strokeWidth="3" />
        {[['connector', connector.at, 126, tone.sent], ['fault', fault, 194, tone.back]].map(([name, d, row, color]) => <g key={name}><Arrow x1={x(0)} y1={row} x2={x(d)} y2={row} color={color} width={2.4} /><Arrow x1={x(d)} y1={row + 13} x2={x(0)} y2={row + 13} color={color} width={2.4} dashed="6 3" /><Mark x={46} y={row + 36} anchor="start">{`${name}: ${show(2 * d / C0 * 1e9, 1, 'ns')} there and back`}</Mark></g>)}
        <Mark x={46} y={262} anchor="start" color={c.muted}>drawn from 0 to 3 m</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="What the analyser shows" status={shown}><Drawing height={280} maxWidth={440} label={`Size of the rebuilt echoes against distance. Each peak is about ${show(1000 * peakWidth, 0)} millimetres wide and the display repeats every ${show(range, 2)} metres. Result: ${shown}.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={188} xDomain={[0, reach]} yDomain={[0, 180]} xTicks={[0, 1, 2, 3]} yTicks={[0, 50, 100, 150]} xLabel="Distance (m)" yLabel="Reflection (thousandths)">{(px, py) => <>
        {range < reach && <rect x={px(range)} y={py(180)} width={px(reach) - px(range)} height={py(0) - py(180)} fill={c.muted} fillOpacity=".18" />}<Area points={samples(response, 0, end, 400)} px={px} py={py} tone={tone.back} base={0} /><Curve points={samples(response, 0, end, 400)} px={px} py={py} tone={tone.back} width={2.6} />
        <Guide d={`M${px(connector.at)} ${py(0)}V${py(180)}M${px(fault)} ${py(0)}V${py(180)}`} color={tone.limit} width={2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['rebuilt echoes', tone.back], ['true places', tone.limit, 'dashed'], ...(range < reach ? [['beyond the display', c.muted, 'band']] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Line"><Slider name="Distance to the fault" min={0.6} max={3} step={0.05} value={fault} onChange={setFault} format={showIn('m', 2)} /></ControlGroup>
    <ControlGroup title="Analyser sweep"><Slider name="Frequency span" min={0.5} max={4} step={0.5} value={span} onChange={setSpan} format={showIn('GHz', 1)} /><Slider name="Number of points" min={11} max={201} step={10} value={points} onChange={setPoints} /></ControlGroup>
    <Metrics items={[['Peak width', show(1000 * peakWidth, 0, 'mm')], ['Gap between the echoes', show(1000 * (fault - connector.at), 0, 'mm')], ['Frequency step', show(1000 * span / (points - 1), 1, 'MHz')], ['Display repeats after', show(range, 2, 'm')]]} />
  </Lab>;
}

export function FeedNoiseLab() {
  const [antennaK, setAntenna] = useState(30);
  const [lossDb, setLoss] = useState(0.5);
  const [amplifierK, setAmplifier] = useState(50);
  const [amplifierFirst, setFirst] = useState(false);
  const setup = { antennaK, lossDb, cableK: 290, amplifierK, amplifierFirst };
  const noise = feedNoise(setup);
  const parts = [['sky', noise.antenna, tone.sent], ['lead', noise.cable, tone.fault], ['amplifier', noise.amplifier, tone.current]];
  const total = loss => feedNoise({ ...setup, lossDb: loss }).total;
  const lossless = total(0);

  return <Lab caption="A lossy lead hurts twice. It weakens the signal, so the amplifier’s own noise counts for more, and the warm metal adds noise of its own. With the amplifier at the antenna, the signal is already 100 times stronger when it enters the lead, so the lead hardly matters. The lead is at 290 K.">
    <StagePair>
      <PlotStage formula="Noise, counted at the antenna" status={`${show(noise.total, 0, 'K')} in total`}><Drawing height={300} maxWidth={440} label={`Of ${show(noise.total, 0)} kelvin, the sky gives ${show(noise.antenna, 0)}, the lead ${show(noise.cable, 0)} and the amplifier ${show(noise.amplifier, 0)}.`}>{width => { const [x1, x2] = [62, width - 16]; const amp = amplifierFirst ? x1 + 28 : x2 - 34; const lead = amplifierFirst ? [amp + 17, x2] : [x1, amp - 15]; return <>
        <Dish x={34} y={64} r={26} flip /><path d={`M34 64H${x2}`} stroke={c.ink} strokeWidth="2.4" /><path d={`M${lead[0]} 64H${lead[1]}`} stroke={tone.fault} strokeWidth="9" strokeOpacity=".5" /><Amplifier x={amp} y={64} /><Mark x={(lead[0] + lead[1]) / 2} y={44}>{`${show(lossDb, 1)} dB lead`}</Mark><Mark x={(lead[0] + lead[1]) / 2} y={94} color={tone.fault}>290 K</Mark>
        {parts.map(([name, kelvin, color], k) => { const y = 142 + 50 * k; return <g key={name}><rect x={12} y={y} width={(width - 24) * kelvin / noise.total} height="20" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.6" /><Mark x={12} y={y - 6} anchor="start">{name}</Mark><Mark x={width - 12} y={y - 6} anchor="end" mono>{`${show(kelvin, kelvin < 10 ? 1 : 0, 'K')}, ${show(100 * kelvin / noise.total, 0, '%')}`}</Mark></g>; })}<Mark x={12} y={286} anchor="start" color={c.muted}>full width is the total</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="What each decibel of loss costs" status={`${show(noise.total - lossless, 0, 'K')} more than no loss`}><Drawing height={300} maxWidth={440} label={`Total noise temperature against lead loss. At ${show(lossDb, 1)} decibels it is ${show(noise.total, 0)} kelvin.`}>{width => <FigurePlot x={50} y={34} w={width - 70} h={208} xDomain={[0, 3]} yDomain={[0, 700]} xTicks={[0, 1, 2, 3]} yTicks={[0, 200, 400, 600]} xLabel="Loss of the lead (dB)" yLabel="System noise (K)">{(px, py) => <><Curve points={samples(l => feedNoise({ ...setup, amplifierFirst: !amplifierFirst, lossDb: l }).total, 0, 3, 60)} px={px} py={py} tone={c.muted} width={2} dash="6 4" /><Curve points={samples(total, 0, 3, 60)} px={px} py={py} tone={tone.total} width={2.8} /><Dot x={px(lossDb)} y={py(noise.total)} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['this order', tone.total], ['the other order', c.muted, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Lead"><Slider name="Lead loss" min={0} max={3} step={0.1} value={lossDb} onChange={setLoss} format={showIn('dB', 1)} /><ChipToggle label="Amplifier at the antenna" checked={amplifierFirst} onChange={setFirst} /></ControlGroup>
    <ControlGroup title="Sky and amplifier"><Slider name="Antenna temperature" min={5} max={100} step={5} value={antennaK} onChange={setAntenna} format={showIn('K')} /><Slider name="Amplifier temperature" min={20} max={150} step={10} value={amplifierK} onChange={setAmplifier} format={showIn('K')} /></ControlGroup>
    <Metrics items={[['System noise', show(noise.total, 0, 'K')], ['Loss as a ratio', show(noise.loss, 3)], ['Added by the lead’s heat', show(noise.cable, 1, 'K')], ['With no loss', show(lossless, 0, 'K')]]} />
  </Lab>;
}

export function SimulationLab() {
  const [resolution, setResolution] = useState(20);
  const [courant, setCourant] = useState(1);
  const [epsilonR, setEpsilonR] = useState(4);
  const clock = usePlayhead({ duration: 15.5, rate: 2, step: 0.5, initial: 7 });
  const { run, movie } = useMemo(() => { const setup = { cellsPerWavelength: resolution, courant, epsilonR }; return { run: reflectionExperiment(setup), movie: fieldFrames(setup) }; }, [resolution, courant, epsilonR]);
  const size = Math.abs(run.incidentPeak.field);
  const frame = movie.frames[Math.min(movie.frames.length - 1, Math.round(clock.time * 10))];
  const inside = resolution / Math.sqrt(epsilonR);
  const traced = trace => { const stride = Math.max(1, Math.floor(trace.length / 400)); return Array.from({ length: Math.floor(trace.length / stride) }, (_, i) => [i * stride * courant / resolution, trace[i * stride] / size]).filter(([t]) => t <= Math.max(0.2, clock.time)); };
  const none = run.reflectedPeak.field === 0;
  const place = clock.time < 1.5 ? 'the pulse is starting' : none ? 'no material, so nothing turns back' : clock.time < 8.5 ? 'travelling to the material' : clock.time < 11.5 ? 'at the surface' : 'part has turned back';
  const difference = 100 * (run.simulatedMagnitude / run.analyticMagnitude - 1);

  return <Lab caption="The solver knows the field only at the grid cells. At every time step it updates each cell from its neighbours, and the pulse moves by itself. The part that returns should match the known answer. With too few cells in a wavelength the pulse changes shape and the result drifts.">
    <StagePair>
      <PlotStage formula="The field in space" status={place}><Drawing height={340} maxWidth={440} label={`Field along the grid after ${show(clock.time, 1)} carrier periods: ${place}. The grid has ${resolution} cells per wavelength in air and ${show(inside, 1)} in the material.`}>{width => <>
        <FigurePlot x={46} y={34} w={width - 66} h={130} xDomain={[0, movie.cells - 1]} yDomain={[-2.1, 2.1]} xTicks={[0, 3, 6, 9, 12].map(w => [w * resolution, String(w)])} yTicks={[-1, 0, 1]} xLabel="Position (wavelengths in air)" yLabel="Field">{(px, py) => <>{epsilonR > 1 && <rect x={px(movie.slabCell)} y={py(2.1)} width={px(movie.cells - 1) - px(movie.slabCell)} height={py(-2.1) - py(2.1)} fill={tone.total} fillOpacity=".16" />}<Guide d={`M${px(movie.probeCell)} ${py(-2.1)}V${py(2.1)}`} color={tone.limit} width={2} /><Curve points={Array.from(frame, (value, k) => [k, value / size])} px={px} py={py} tone={tone.sent} width={2.2} /></>}</FigurePlot>
        <Mark x={12} y={234} anchor="start">Cells across one wavelength</Mark>{[['air', resolution], ['material', inside]].map(([name, cells], row) => { const y = 260 + 48 * row; const [x1, x2] = [86, width - 16]; return <g key={name}><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={'M' + samples(t => Math.sin(2 * Math.PI * t), 0, 1, 80).map(([t, v]) => `${(x1 + (x2 - x1) * t).toFixed(1)} ${(y - 15 * v).toFixed(1)}`).join('L')} fill="none" stroke={c.muted} strokeWidth="1.4" />{Array.from({ length: Math.floor(cells + 1e-9) + 1 }, (_, k) => <circle key={k} cx={x1 + (x2 - x1) * k / cells} cy={y - 15 * Math.sin(2 * Math.PI * k / cells)} r="2.4" fill={tone.sent} />)}</g>; })}</>}</Drawing><Key><Legend items={[['field', tone.sent], ['probe', tone.limit, 'dashed'], ...(epsilonR > 1 ? [['material', tone.total, 'band']] : [])]} /></Key></PlotStage>
      <PlotStage formula="Recorded at the probe" status={`${show(clock.time, 1)} periods`}><Drawing height={340} maxWidth={440} label={`Probe signal up to ${show(clock.time, 1)} periods. The simulated reflection is ${show(run.simulatedMagnitude, 4)} and the known answer is ${show(run.analyticMagnitude, 4)}.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={248} xDomain={[0, 16]} yDomain={[-1.8, 1.8]} xTicks={[0, 4, 8, 12, 16]} yTicks={[-1, 0, 1]} xLabel="Time (carrier periods)" yLabel="Field, incident peak = 1">{(px, py) => <><Curve points={traced(run.incident)} px={px} py={py} tone={tone.sent} width={2.4} />{!none && <><Curve points={traced(run.reflected)} px={px} py={py} tone={tone.back} width={2.4} dash="6 3" /><Guide d={`M${px(10)} ${py(run.analyticMagnitude)}H${px(16)}M${px(10)} ${py(-run.analyticMagnitude)}H${px(16)}`} color={tone.limit} width={2} /></>}</>}</FigurePlot>}</Drawing><Key><Legend items={[['going out', tone.sent], ...(none ? [] : [['coming back', tone.back, 'dashed'], ['known peak size', tone.limit, 'dashed']])]} /></Key></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step half a period" readout={`time ${show(clock.time, 1)} periods`} />
    <ControlGroup title="Grid"><Slider name="Cells per wavelength in air" min={8} max={40} step={2} value={resolution} onChange={setResolution} /><Slider name="Courant number" min={0.5} max={1} step={0.05} value={courant} onChange={setCourant} format={showIn('', 2)} /></ControlGroup>
    <ControlGroup title="Material"><Slider name="Relative permittivity" min={1} max={16} value={epsilonR} onChange={setEpsilonR} /></ControlGroup>
    <Metrics items={[['Simulated reflection', none ? 'none' : show(run.simulatedMagnitude, 4)], ['Known answer', none ? 'none' : show(run.analyticMagnitude, 4)], ['Simulation is off by', none ? 'nothing to compare' : show(difference, 1, '%')], ['Reflected peak', none ? 'none' : `${show(run.reflectedPeak.field / size, 4)} at ${show(run.reflectedPeak.timePeriods, 2)} periods`], ['Wave speed on the grid', show(run.phaseVelocityOverC, 4, 'c')]]} />
    {inside < 8 && <p className="lab-caption">The material has fewer than eight cells per wavelength, so do not trust this result. Add cells and compare.</p>}
  </Lab>;
}
