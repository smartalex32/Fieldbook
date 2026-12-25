import React, { useMemo, useState } from 'react';
import { FIBRE_FAMILIES, FIBRE_NUMERICAL_APERTURE, FIRST_HIGHER_MODE_CUTOFF, fibreLink, fibreMode, fibreVNumber, guidedFamilies, LINK_SCENARIO, modulatorPower } from './models.js';
import { bump, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, Picture, PlotStage, samples, show, showIn, Slider, Span, StagePair, tone } from './LabParts.jsx';

const shapeNames = ['fundamental', '2 lobes', '4 lobes', 'spot and ring', '6 lobes'];
const cells = 21;

/** Brightness over a square two and a bit core radii from side to side. */
function faceOf(v, family) {
  const mode = fibreMode(v, family);
  if (!mode) return null;
  const table = Array.from({ length: 33 }, (_, k) => mode.field(Math.max(0.001, k / 16)));
  return Array.from({ length: cells }, (_, row) => Array.from({ length: cells }, (_, col) => {
    const [x, y] = [(col - (cells - 1) / 2) * 2.8 / cells, ((cells - 1) / 2 - row) * 2.8 / cells];
    const r = Math.hypot(x, y);
    const place = Math.min(31.999, r * 16);
    const radial = table[Math.floor(place)] + (table[Math.floor(place) + 1] - table[Math.floor(place)]) * (place % 1);
    return (radial * Math.cos(family.order * Math.atan2(y, x))) ** 2;
  }));
}

export function FibreLab() {
  const [radius, setRadius] = useState(4.1);
  const [wavelength, setWavelength] = useState(1550);
  const v = fibreVNumber(radius, wavelength);
  const cutoff = 2 * Math.PI * radius * 1000 * FIBRE_NUMERICAL_APERTURE / FIRST_HIGHER_MODE_CUTOFF;
  const faces = useMemo(() => FIBRE_FAMILIES.map(family => faceOf(v, family)), [v]);
  const count = guidedFamilies(v).length;

  return <Lab caption="An ideal round fibre with an abrupt core edge, a small index difference and a numerical aperture of 0.12. The pictures show which shapes the fibre can guide. How much light each one carries depends on the way the light enters. A measured cable cutoff needs a separate test.">
    <StagePair>
      <PlotStage formula="Shapes the fibre can guide" status={count === 1 ? 'only the fundamental' : `${count} families`} statusLive><Drawing height={290} maxWidth={440} label={`At V equal to ${show(v, 2)} the fibre guides ${count === 1 ? 'the fundamental shape only' : `${count} families: ${shapeNames.slice(0, count).join(', ')}`}.`}>{width => { const side = Math.min(100, (width - 36) / 3); const cell = side / cells; return <>{faces.map((rows, k) => { const x = (k < 3 ? width / 2 - 1.5 * side - 8 + k * (side + 8) : width / 2 - side - 4 + (k - 3) * (side + 8)); const y = k < 3 ? 12 : 150; return <g key={k}>{rows ? <Picture x={x} y={y} cell={cell} rows={rows} max={1} /> : <rect x={x} y={y} width={side} height={side} fill="none" stroke={c.axis} strokeWidth="1.4" strokeDasharray="4 4" />}<circle cx={x + side / 2} cy={y + side / 2} r={side / 2.8} fill="none" stroke={rows ? tone.glass : c.axis} strokeWidth="1.8" strokeDasharray="4 3" />{!rows && <Mark x={x + side / 2} y={y + side / 2 + 5} color={c.muted}>no</Mark>}<Mark x={x + side / 2} y={y + side + 18}>{shapeNames[k]}</Mark></g>; })}</>; }}</Drawing><Key><Legend items={[['edge of the core', tone.glass, 'dashed'], ['no: not guided', c.axis, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="V-number at each wavelength" status={`V = ${show(v, 2)}`}><Drawing height={290} maxWidth={440} label={`V-number against wavelength for a core radius of ${show(radius, 1)} micrometres. At ${wavelength} nanometres it is ${show(v, 2)}. New families start at 2.405, 3.832 and 5.136.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={202} xDomain={[850, 1650]} yDomain={[0, 6]} xTicks={[850, 1250, 1650]} yTicks={[0, 1, 2, 3, 4, 5, 6]} xLabel="Wavelength in vacuum (nm)" yLabel="V-number">{(px, py) => <><Guide d={`M${px(850)} ${py(FIRST_HIGHER_MODE_CUTOFF)}H${px(1650)}`} color={tone.limit} dash="8 4" width={2.6} /><Guide d={`M${px(850)} ${py(3.8317)}H${px(1650)}M${px(850)} ${py(5.1356)}H${px(1650)}`} color={tone.limit} dash="2 4" width={1.8} /><Curve points={samples(nm => fibreVNumber(radius, nm), 850, 1650, 90)} px={px} py={py} tone={tone.total} width={3} /><Dot x={px(wavelength)} y={py(v)} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['V-number', tone.total], ['first cutoff, 2.405', tone.limit, 'dashed'], ['later cutoffs', tone.limit, 'dotted']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Fibre and light"><Slider name="Core radius" min={2.5} max={6} step={0.1} value={radius} onChange={setRadius} format={showIn('µm', 1)} /><Slider name="Vacuum wavelength" min={850} max={1650} step={10} value={wavelength} onChange={setWavelength} format={showIn('nm')} /></ControlGroup>
    <Metrics items={[['V-number', show(v, 3)], ['Guided families', count === 1 ? 'Fundamental only' : `${count}, higher-order included`], ['More than one below', show(cutoff, 0, 'nm')]]} />
  </Lab>;
}

const bits = [1, 0, 1, 1, 0, 1];
const peakUw = 10;

export function ModulatorLab() {
  const [swing, setSwing] = useState(0.5);
  const [rest, setRest] = useState(0);
  const power = cycles => peakUw * modulatorPower(2 * cycles);
  const [one, zero] = [power(rest), power(rest + swing)];
  const [high, low] = [Math.max(one, zero), Math.min(one, zero)];
  const ratio = low < 1e-6 * high ? null : high / low;
  const same = high - low < 0.005;
  const state = same ? 'the bits look the same' : one > zero ? 'a 1 is the brighter level' : 'a 1 is the darker level';

  return <Lab caption="An ideal Mach–Zehnder modulator with equal arms and a highest output of 10 µW. A 1 leaves the phase at its resting value, and a 0 adds the drive swing. The swing follows from the voltage in a real device.">
    <StagePair>
      <PlotStage formula="Phase in, power out" status={`swing ${show(high - low, 1, 'µW')}`}><Drawing height={270} maxWidth={440} label={`Output power against the phase difference between the arms. A 1 gives ${show(one, 1)} microwatts and a 0 gives ${show(zero, 1)}.`}>{width => <FigurePlot x={42} y={36} w={width - 60} h={176} xDomain={[0, 1.5]} yDomain={[0, 10]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 5, 10]} xLabel="Phase difference (cycles)" yLabel="Output (µW)">{(px, py) => <><Curve points={samples(power, 0, 1.5, 150)} px={px} py={py} tone={tone.total} width={2.6} /><Span x1={px(rest)} x2={px(rest + swing)} y1={py(0.6)} y2={py(0.6)} color={tone.reading} /><Guide d={`M${px(rest)} ${py(one)}H${px(1.5)}`} color={tone.light} dash="3 4" /><Guide d={`M${px(rest + swing)} ${py(zero)}H${px(1.5)}`} color={tone.light} dash="3 4" /><Dot x={px(rest)} y={py(one)} r={6} color={tone.light} /><Dot x={px(rest + swing)} y={py(zero)} r={6} color={tone.light} open /></>}</FigurePlot>}</Drawing><Key><Legend items={[['a 1', tone.light, 'dot'], ['a 0', tone.light, 'open'], ['drive swing', tone.reading]]} /></Key></PlotStage>
      <PlotStage formula="The light that leaves" status={state} statusLive><Drawing height={270} maxWidth={440} label={`Output power for the bits 1 0 1 1 0 1. The levels are ${show(high, 1)} and ${show(low, 1)} microwatts, and ${state}.`}>{width => <FigurePlot x={42} y={36} w={width - 60} h={176} xDomain={[0, 6]} yDomain={[0, 10]} xTicks={bits.map((bit, k) => [k + 0.5, String(bit)])} yTicks={[0, 5, 10]} xLabel="Bits sent, in order" yLabel="Output (µW)">{(px, py) => <><path d={bits.map((bit, k) => { const y = py(bit ? one : zero).toFixed(1); return `${k ? 'V' + y : `M${px(0)} ${y}`}H${px(k + 1).toFixed(1)}`; }).join('')} fill="none" stroke={tone.light} strokeWidth="3" />{high - low > 1.5 && <Span x1={px(1.5)} x2={px(1.5)} y1={py(high)} y2={py(low)} color={tone.total} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['light out', tone.light], ['separation of the levels', tone.total]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Modulator"><Slider name="Drive swing" min={0} max={0.5} step={0.05} value={swing} onChange={setSwing} format={showIn('cycles', 2)} /><Slider name="Resting phase" min={0} max={1} step={0.05} value={rest} onChange={setRest} format={showIn('cycles', 2)} /></ControlGroup>
    <Metrics items={[['High level', show(high, 2, 'µW')], ['Low level', show(low, 2, 'µW')], ['Extinction ratio', same ? '1.0, no data' : ratio === null ? 'No light in the low level' : ratio > 9999 ? 'over 9999' : `${show(ratio, 1)}, or ${show(10 * Math.log10(ratio), 1, 'dB')}`]]} />
  </Lab>;
}

const { sensitivityDbm, allowanceDb, timingAllowancePs } = LINK_SCENARIO;
const needed = sensitivityDbm + allowanceDb;

export function LinkLab() {
  const [span, setSpan] = useState(20);
  const [width, setWidth] = useState(0.4);
  const { receivedDbm, reserveDb, spreadPs, powerPass, timingPass, fibreLossDb } = fibreLink(span, width);
  const at = km => fibreLink(km, width).receivedDbm;

  return <Lab caption="A made-up 1550 nm link that launches −4 dBm, loses 3 dB at its joints and 0.25 dB in each kilometre, and spreads 17 ps for each nanometre of source width and kilometre. dBm means decibels compared with one milliwatt. A real link needs tests of the received signal.">
    <StagePair>
      <PlotStage formula="Enough power?" status={powerPass ? 'power passes' : 'power fails'} statusLive><Drawing height={280} maxWidth={440} label={`Received power falls from −7 dBm with distance. At ${span} kilometres it is ${show(receivedDbm, 2)} dBm and ${show(needed, 0)} dBm is needed, so power ${powerPass ? 'passes' : 'fails'}.`}>{plot => <FigurePlot x={46} y={36} w={plot - 66} h={190} xDomain={[0, 60]} yDomain={[-24, 0]} xTicks={[0, 20, 40, 60]} yTicks={[-24, -18, -12, -6, 0]} xLabel="Fibre length (km)" yLabel="Power (dBm)">{(px, py) => <><rect x={px(0)} y={py(needed)} width={px(60) - px(0)} height={py(sensitivityDbm) - py(needed)} fill={tone.limit} fillOpacity=".2" /><Guide d={`M${px(0)} ${py(needed)}H${px(60)}`} color={tone.limit} dash="8 4" width={2.4} /><Guide d={`M${px(0)} ${py(sensitivityDbm)}H${px(60)}`} color={tone.fault} dash="2 4" width={2.4} /><Curve points={[[0, at(0)], [60, at(60)]]} px={px} py={py} tone={tone.light} width={3} />{Math.abs(reserveDb) > 1.5 && <Span x1={px(span)} x2={px(span)} y1={py(receivedDbm)} y2={py(needed)} color={tone.total} />}<Dot x={px(span)} y={py(receivedDbm)} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['received power', tone.light], ['needed, with allowance', tone.limit, 'dashed'], ['receiver limit', tone.fault, 'dotted']]} /></Key></PlotStage>
      <PlotStage formula="Clean timing?" status={timingPass ? 'timing passes' : 'timing fails'} statusLive><Drawing height={280} maxWidth={440} label={`The two edges of the colour range arrive ${show(spreadPs, 1)} picoseconds apart. The limit is 100 picoseconds, so timing ${timingPass ? 'passes' : 'fails'}.`}>{plot => <FigurePlot x={24} y={36} w={plot - 48} h={190} xDomain={[-60, 680]} yDomain={[0, 1.6]} xTicks={[0, 100, 300, 500]} xLabel="Arrival time (ps)">{(px, py) => <><rect x={px(0)} y={py(1.35)} width={px(timingAllowancePs) - px(0)} height={py(0) - py(1.35)} fill={tone.limit} fillOpacity=".2" /><Guide d={`M${px(timingAllowancePs)} ${py(0)}V${py(1.35)}`} color={tone.limit} dash="8 4" width={2.4} /><Curve points={samples(t => bump(t, 0, 40), -60, 680, 370)} px={px} py={py} tone={tone.light} width={2.6} /><Curve points={samples(t => bump(t, spreadPs, 40), -60, 680, 370)} px={px} py={py} tone={tone.second} dash="6 4" width={2.6} />{spreadPs > 30 && <Span x1={px(0)} x2={px(spreadPs)} y1={py(1.15)} y2={py(1.15)} color={timingPass ? tone.total : tone.fault} />}<Mark x={px(680)} y={py(1.45)} anchor="end" color={timingPass ? tone.total : tone.fault}>{`${show(spreadPs, 1, 'ps')} apart`}</Mark></>}</FigurePlot>}</Drawing><Key><Legend items={[['shortest wave', tone.light], ['longest wave', tone.second, 'dashed'], ['100 ps limit', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Link"><Slider name="Fibre span" min={0} max={60} step={1} value={span} onChange={setSpan} format={showIn('km')} /><Slider name="Source spectral width" min={0.05} max={0.6} step={0.05} value={width} onChange={setWidth} format={showIn('nm', 2)} /></ControlGroup>
    <Metrics items={[['Loss in the fibre', show(fibreLossDb, 2, 'dB')], ['Received power', show(receivedDbm, 2, 'dBm')], ['Power after allowance', `${show(reserveDb, 2, 'dB')} ${powerPass ? 'to spare' : ', too little'}`.replace(' ,', ',')], ['Chromatic spread', show(spreadPs, 1, 'ps')], ['Timing', timingPass ? 'Meets the 100 ps allowance' : 'Exceeds the 100 ps allowance']]} />
  </Lab>;
}
