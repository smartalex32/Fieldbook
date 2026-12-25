import React, { useState } from 'react';
import { arrowLabels, arrowLayout, matchFrame } from './arrow-layout.js';
import ArrowTriangle from './ArrowTriangle.jsx';
import { Area, Arrow, Box, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Line, Mark, Metrics, PlayCycle, Playback, PlotStage, samples, show, showIn, Slider, SmithGrid, StagePair, tone, useCycle, usePlayhead } from './LabParts.jsx';
import { cableDelay, cablePulse, impedance, inputReflection, lineMoment, pulseStage, reflection, reflectionMetrics, sectionInput, sectionReflection, standingExtrema, standingVoltage } from './models.js';

const metric = (value, digits, suffix = '') => (Number.isFinite(value) ? value.toFixed(digits) : '∞') + suffix;
const complex = ([r, x]) => Number.isFinite(r) && Number.isFinite(x)
  ? Math.abs(r).toFixed(1) + (x < -0.05 ? ' − j' : ' + j') + Math.abs(x).toFixed(1) + ' Ω'
  : 'Open circuit';

export function PulseLab() {
  const [load, setLoad] = useState(50);
  const [lengthM, setLengthM] = useState(2);
  const clock = usePlayhead({ duration: 35, rate: 6, step: 2.5, initial: 7.5 });
  const loadReflection = reflection(load, 0)[0];
  const setup = { lengthM, loadReflection };
  const delay = cableDelay(lengthM);
  const matched = Math.abs(loadReflection) < 1e-9;
  const part = (name, x) => cablePulse(x, clock.time, setup)[name];
  const atSource = t => { const { out, back } = cablePulse(0, t, setup); return out + back; };
  const place = pulseStage(clock.time, delay, matched);

  return <Lab caption="A short pulse leaves the source and takes 5 ns for each metre. A load equal to the cable’s 50 Ω absorbs it. Any other load sends part of it back, and the source learns about the load only when that part arrives.">
    <StagePair>
      <PlotStage formula="Along the cable" status={`pulse ${place}`}><Drawing height={270} maxWidth={440} label={`A ${show(lengthM, 2)} metre cable at ${show(clock.time, 1)} nanoseconds. The pulse ${place}.`}>{width => <>
        <FigurePlot x={46} y={34} w={width - 66} h={130} xDomain={[0, 3]} yDomain={[-1.1, 1.1]} xTicks={[]} yTicks={[-1, 0, 1]} yLabel="Voltage (V)">{(px, py) => <><Area points={samples(x => part('out', x), 0, lengthM, 160)} px={px} py={py} tone={tone.sent} base={0} /><Curve points={samples(x => part('out', x), 0, lengthM, 160)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(x => part('back', x), 0, lengthM, 160)} px={px} py={py} tone={tone.back} width={2.8} dash="7 3" /><Guide d={`M${px(lengthM)} ${py(-1.1)}V${py(1.1)}`} color={tone.limit} /></>}</FigurePlot>
        {(() => { const x = m => 46 + m * (width - 66) / 3; return <><Line x1={x(0)} x2={x(lengthM)} y={190} gap={18} /><rect x={x(lengthM) - 5} y={179} width="10" height="22" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={x(0) - 4} y={222} anchor="start">source</Mark><Mark x={Math.max(122, Math.min(width - 34, x(lengthM)))} y={222}>{`${load} Ω`}</Mark><Mark x={x(0) - 4} y={248} anchor="start" color={c.muted}>{`${show(lengthM, 2, 'm')} of 50 Ω cable`}</Mark></>; })()}</>}</Drawing><Key><Legend items={[['going out', tone.sent], ['coming back', tone.back, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Measured at the source end" status={`${show(clock.time, 1, 'ns')}`}><Drawing height={270} maxWidth={440} label={`Voltage at the source end up to ${show(clock.time, 1)} nanoseconds.${matched ? ' No echo comes back.' : ` An echo of ${show(loadReflection, 2)} volts is centred ${show(2 * delay, 1)} nanoseconds after the pulse.`}`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={180} xDomain={[0, 35]} yDomain={[-1.1, 1.1]} xTicks={[0, 10, 20, 30]} yTicks={[-1, 0, 1]} xLabel="Time (ns)" yLabel="Voltage (V)">{(px, py) => <><rect x={px(clock.time)} y={py(1.1)} width={px(35) - px(clock.time)} height={py(-1.1) - py(1.1)} fill={c.muted} fillOpacity=".12" /><Curve points={samples(atSource, 0, Math.max(0.1, clock.time), 220)} px={px} py={py} tone={tone.total} width={2.8} /><Guide d={`M${px(clock.time)} ${py(-1.1)}V${py(1.1)}`} color={c.ink} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['source-end voltage', tone.total], ['still to come', c.muted, 'band']]} /></Key></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 2.5 ns" readout={`time ${show(clock.time, 1, 'ns')}`} />
    <ControlGroup title="Far end"><Slider name="Load resistance" min={0} max={200} step={5} value={load} onChange={setLoad} format={showIn('Ω')} /></ControlGroup>
    <ControlGroup title="Cable"><Slider name="Cable length" min={0.5} max={3} step={0.25} value={lengthM} onChange={setLengthM} format={showIn('m', 2)} /></ControlGroup>
    <Metrics items={[['One-way delay', show(delay, 2, 'ns')], ['Echo arrives after', matched ? 'no echo' : show(2 * delay, 1, 'ns')], ['Echo height', matched ? 'no echo' : show(loadReflection, 2, 'V')]]} />
  </Lab>;
}

function useLoad() {
  const [resistance, setResistance] = useState(100);
  const [reactance, setReactance] = useState(0);
  return { resistance, reactance, setResistance, setReactance };
}

function LoadControls({ resistance, reactance, setResistance, setReactance }) {
  return <ControlGroup title="Load">
    <Slider name="Load resistance (Ω)" min={0} max={200} step={5} value={resistance} onChange={setResistance} />
    <Slider name="Load reactance (Ω)" min={-100} max={100} step={5} value={reactance} format={value => String(value).replace('-', '−')} onChange={setReactance} />
  </ControlGroup>;
}

export function StandingWaveLab() {
  const load = useLoad();
  const [distance, setDistance] = useState(0.125);
  const clock = useCycle({ step: 30 });
  const gamma = reflection(load.resistance, load.reactance);
  const { powerFraction, vswr, returnLossDb } = reflectionMetrics(gamma);
  const { maximum, minimum, maxAt, minAt } = standingExtrema(gamma);
  const describe = (voltage, where) => metric(voltage, 2, ' V') + ' at ' + metric(where, 3, ' λ');
  const input = inputReflection(gamma, distance);
  const size = Math.hypot(...gamma);
  const here = standingVoltage(gamma, distance);
  const moment = d => lineMoment(gamma, d, clock.time);

  return <Lab caption="The forward wave moves to the right and the returning wave to the left. Their sum stays inside a fixed outline, the standing wave. The arrows show why at the chosen plane: the returning arrow turns once for every half wavelength you move, so it helps in some places and opposes in others. Arrows that would lie on one line are drawn in rows.">
    <StagePair>
      <PlotStage formula="Along the line" status={size < 1e-9 ? 'no standing wave' : `VSWR ${metric(vswr, 2)}`}><Drawing height={262} maxWidth={440} label={`Voltages along one wavelength of line. The outline lies between ${show(minimum, 2)} and ${show(maximum, 2)} volts.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={168} xDomain={[1, 0]} yDomain={[-2.1, 2.1]} xTicks={[1, 0.75, 0.5, 0.25, [0, 'load']]} yTicks={[-2, -1, 0, 1, 2]} xLabel="Distance from the load (λ)" yLabel="Voltage (V)">{(px, py) => <>
        <path d={`M${[...samples(d => standingVoltage(gamma, d), 0, 1, 100), ...samples(d => -standingVoltage(gamma, d), 0, 1, 100).reverse()].map(([d, v]) => `${px(d).toFixed(1)} ${py(v).toFixed(1)}`).join('L')}Z`} fill={tone.total} fillOpacity=".12" stroke={tone.total} strokeWidth="1.6" strokeDasharray="5 4" />
        <Curve points={samples(d => moment(d).forward, 0, 1, 120)} px={px} py={py} tone={tone.sent} width={1.8} /><Curve points={samples(d => moment(d).back, 0, 1, 120)} px={px} py={py} tone={tone.back} width={1.8} dash="7 4" /><Curve points={samples(d => moment(d).total, 0, 1, 120)} px={px} py={py} tone={tone.total} width={3} />
        <Guide d={`M${px(distance)} ${py(-2.1)}V${py(2.1)}`} color={tone.limit} width={2} /><Dot x={px(distance)} y={py(moment(distance).total)} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['forward', tone.sent], ['returning', tone.back, 'dashed'], ['sum and outline', tone.total], ['chosen plane', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="At the chosen plane" status={`peak ${show(here, 2, 'V')}`}><Drawing height={262} maxWidth={440} label={`Forward arrow of 1 volt and a returning arrow of ${show(size, 2)} volts add to ${show(here, 2)} volts at ${show(distance, 3)} wavelengths from the load.`}>{width => { const scale = Math.min(105, (width - 40) / 2.2); const [x, y] = [(width - 2 * scale) / 2, 132]; return <>
        <circle cx={x + scale} cy={y} r={scale * size} fill="none" stroke={tone.back} strokeWidth="1.4" strokeDasharray="4 4" /><Guide d={`M${x} ${y}H${x + 2 * scale}`} />
        <ArrowTriangle layout={arrowLayout({ x, y, scale, first: [1, 0], second: input })} /></>; }}</Drawing><Key><Legend items={[['forward, 1 V', tone.sent], ['returning', tone.back, 'dashed'], ['sum', tone.total]]} /></Key></PlotStage>
    </StagePair>
    <LoadControls {...load} />
    <ControlGroup title="Plane and moment"><Slider name="Distance toward source (λ)" min={0} max={1} step={0.005} value={distance} format={value => value.toFixed(3)} onChange={setDistance} /><Slider name="Moment in the cycle" min={0} max={360} value={Math.floor(clock.time)} onChange={clock.seek} format={showIn('°')} /><PlayCycle clock={clock} noun="waves" /></ControlGroup>
    <Metrics items={[
      ['Reflected power', metric(100 * powerFraction, 1, '%')],
      ['VSWR', metric(vswr, 2)],
      ['Return loss', metric(returnLossDb, 2, ' dB')],
      ['First maximum', maxAt === null ? 'No standing wave' : describe(maximum, maxAt)],
      ['First minimum', minAt === null ? 'Flat 1.00 V envelope' : describe(minimum, minAt)],
    ]} />
  </Lab>;
}

export function SmithLab() {
  const load = useLoad();
  const [distance, setDistance] = useState(0);
  const gamma = reflection(load.resistance, load.reactance);
  const input = inputReflection(gamma, distance);
  const seen = impedance(input);
  const size = Math.hypot(...input);

  return <Lab caption="The filled dot is the load and the open dot is what you would measure at the chosen plane. Moving the plane toward the source carries the point clockwise at a constant distance from the centre. A quarter wavelength is half a turn, and half a wavelength is a full turn.">
    <StagePair>
      <PlotStage formula="On the Smith chart" status={`turned ${show(720 * distance, 0, '°')} clockwise`}><Drawing height={width => Math.min(width, 340)} maxWidth={440} label={`Smith chart for 50 ohms. The load reflection has size ${show(size, 3)}. The input point is turned ${show(720 * distance, 1)} degrees clockwise from it.`}>{(width, height) => { const [x, y] = [width / 2, height / 2]; const r = height / 2 - 26; const at = ([a, b]) => [x + r * a, y - r * b]; const [p, q] = [at(gamma), at(input)]; return <>
        <SmithGrid x={x} y={y} r={r} /><Mark x={x} y={16}>inductive (+j)</Mark><Mark x={x} y={height - 6}>capacitive (−j)</Mark>
        <path d={'M' + samples(k => k, 0, 1, 100).map(([k]) => at(inputReflection(gamma, k * distance)).map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.back} strokeWidth="3.4" strokeLinecap="round" /><Guide d={`M${x} ${y}L${q.map(v => v.toFixed(1)).join(' ')}`} color={tone.back} />
        <Dot x={p[0]} y={p[1]} r={5.5} color={tone.sent} /><Dot x={q[0]} y={q[1]} r={7.5} color={tone.back} open /></>; }}</Drawing></PlotStage>
      <PlotStage formula="On the line" status={complex(seen)}><Drawing height={width => Math.min(width, 340)} maxWidth={440} label={`The plane is ${show(distance, 3)} wavelengths from the load. The impedance there is ${complex(seen)}.`}>{(width, height) => { const [x1, x2, y] = [22, width - 62, height * 0.42]; const at = x2 - (x2 - x1) * distance / 0.5; return <>
        <Line x1={x1} x2={x2} y={y} /><Box x={x2} y={y - 24} w={50} h={48} lines={['load']} tone={tone.sent} size={13} /><Guide d={`M${at} ${y - 56}V${y + 40}`} color={tone.back} width={2.6} /><circle cx={at} cy={y - 56} r="6" fill={c.plot} stroke={tone.back} strokeWidth="2.4" /><circle cx={x2 + 25} cy={y - 38} r="5.5" fill={tone.sent} />
        {[0, 0.125, 0.25, 0.375, 0.5].map(d => { const x = x2 - (x2 - x1) * d / 0.5; return <g key={d}><path d={`M${x} ${y + 44}v8`} stroke={c.axis} strokeWidth="1.6" />{d % 0.25 === 0 && <Mark x={x} y={y + 68} color={c.muted}>{['0', '¼ λ', '½ λ'][d / 0.25]}</Mark>}</g>; })}<Mark x={x1} y={y + 92} anchor="start" color={c.muted}>distance from the load</Mark><Mark x={x1} y={24} anchor="start">to the source</Mark><Arrow x1={x1 + 36} y1={36} x2={x1 + 4} y2={36} color={c.ink} width={2} /><Mark x={width / 2} y={y + 122} color={tone.back}>{complex(seen)}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['load', tone.sent, 'dot'], ['at the chosen plane', tone.back, 'open']]} /></Key>
    <LoadControls {...load} />
    <ControlGroup title="Measurement plane"><Slider name="Distance toward source (λ)" min={0} max={0.5} step={0.005} value={distance} format={value => value.toFixed(3)} onChange={setDistance} /></ControlGroup>
    <Metrics items={[['Input impedance', complex(seen)], ['Reflection magnitude', size.toFixed(3)], ['Reference-plane rotation', show(-720 * distance, 1, '°')]]} />
  </Lab>;
}

const design = 500;
const benchHeight = width => Math.round(184 + 1.2 * matchFrame(width).scale);
export function QuarterWaveLab() {
  const [load, setLoad] = useState(100);
  const [section, setSection] = useState(70.7);
  const [frequency, setFrequency] = useState(500);
  const length = 0.25 * frequency / design;
  const input = sectionInput(load, section, length);
  const total = reflection(...input);
  const front = reflection(section, 0);
  const later = [total[0] - front[0], total[1] - front[1]];
  const [fromFront, fromInside] = [Math.hypot(...front) >= 0.005, Math.hypot(...later) >= 0.005];
  const share = 100 * (total[0] ** 2 + total[1] ** 2);
  const shown = value => value < 0.05 ? 'under 0.1%' : show(value, 1, '%');

  return <Lab caption="Part of the wave turns back at the front of the section. The rest enters, and some of it comes out again after travelling through the section and back. A good design makes those two returns equal and opposite. That happens near the frequency where the section is a quarter wavelength long, and again at three quarters, here 1,500 MHz.">
    <StagePair>
      <PlotStage formula="Two returns" status={`section is ${show(length, 3, 'λ')} long`}><Drawing height={benchHeight} maxWidth={440} label={`A 50 ohm feed, a ${show(section, 1)} ohm section and a ${load} ohm load. ${show(share, 1)} percent of the power returns.`}>{width => { const [a, b] = [width * 0.3, width * 0.76]; const y = 66; const { scale, x: ox, y: oy } = matchFrame(width); const layout = arrowLayout({ x: ox, y: oy, scale, first: front, second: later });
        const names = [fromFront && ['first', '1'], fromInside && ['second', '2'], ['sum', 'sum']].filter(Boolean); const inks = { first: tone.back, second: tone.current, sum: tone.total }; return <>
        <Line x1={8} x2={a} y={y} gap={34} /><Line x1={a} x2={b} y={y} gap={22} color={tone.limit} fill={0.2} /><Box x={b} y={y - 22} w={width - b - 8} h={44} lines={[`${load} Ω`]} tone={c.ink} size={13} />
        <path d={'M' + samples(t => 8 * Math.sin(2 * Math.PI * length * t), 0, 1, 60).map(([t, v]) => `${(a + (b - a) * t).toFixed(1)} ${(y - v).toFixed(1)}`).join('L')} fill="none" stroke={tone.sent} strokeWidth="2.6" /><Mark x={(8 + a) / 2} y={30}>50 Ω</Mark><Mark x={(a + b) / 2} y={30} color={tone.limit}>{show(section, 1, 'Ω')}</Mark>
        {fromFront && <Arrow x1={a - 4} y1={104} x2={a - 48} y2={104} color={tone.back} width={2.6} />}<Mark x={a + 4} y={109} anchor="start" color={tone.back}>{fromFront ? '1. from the front' : 'nothing from the front'}</Mark>{fromInside && <Arrow x1={a - 4} y1={128} x2={a - 48} y2={128} color={tone.current} width={2.6} dashed="7 3" />}<Mark x={a + 4} y={133} anchor="start" color={tone.current}>{fromInside ? '2. from inside' : 'nothing from inside'}</Mark>
        <path d={`M12 146H${width - 12}`} stroke={c.grid} strokeWidth="1.4" /><Guide d={`M12 ${oy}H${width - 12}`} width={1.2} /><circle cx={ox} cy={oy} r={scale / 2} fill="none" stroke={c.axis} strokeWidth="1.3" strokeDasharray="4 4" /><Mark x={12} y={benchHeight(width) - 7} anchor="start" color={c.muted}>ring: 25% returns</Mark><ArrowTriangle layout={layout} first={tone.back} second={tone.current} />
        {arrowLabels(layout, names, [4, 150, width - 4, benchHeight(width) - 23]).map(({ name, text, x, y: at }) => <Mark key={name} x={x} y={at + 5} color={inks[name]}>{text}</Mark>)}</>; }}</Drawing><Key><Legend items={[['front', tone.back], ['inside', tone.current, 'dashed'], ['both together', tone.total]]} /></Key></PlotStage>
      <PlotStage formula="Across frequency" status={`${shown(share)} returns`}><Drawing height={benchHeight} maxWidth={440} label={`Reflected power against frequency. At ${frequency} megahertz ${show(share, 1)} percent returns.`}>{(width, height) => <FigurePlot x={46} y={36} w={width - 66} h={height - 92} xDomain={[250, 1500]} yDomain={[0, 50]} xTicks={width < 330 ? [500, 1000, 1500] : [250, 500, 750, 1000, 1250, 1500]} yTicks={[0, 10, 20, 30, 40, 50]} xLabel="Frequency (MHz)" yLabel="Returned power (%)">{(px, py) => { const at = f => 100 * sectionReflection(load, section, f, design) ** 2; return <>
        <Area points={samples(at, 250, 1500, 160)} px={px} py={py} tone={tone.total} base={0} /><Curve points={samples(at, 250, 1500, 160)} px={px} py={py} tone={tone.total} width={2.8} /><Guide d={`M${px(design)} ${py(0)}V${py(50)}`} color={tone.limit} width={2} /><Dot x={px(frequency)} y={py(at(frequency))} r={6.5} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['returned power', tone.total], ['quarter wavelength', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Signal"><Slider name="Frequency" min={250} max={1500} step={25} value={frequency} onChange={setFrequency} format={showIn('MHz')} /></ControlGroup>
    <ControlGroup title="Section and load"><Slider name="Section impedance" min={50} max={110} step={0.1} value={section} onChange={setSection} format={showIn('Ω', 1)} /><Slider name="Load resistance" min={50} max={200} step={5} value={load} onChange={setLoad} format={showIn('Ω')} /></ControlGroup>
    <Metrics items={[['Input impedance', complex(input)], ['Returned power', shown(share)], ['Best section for this load', show(Math.sqrt(50 * load), 1, 'Ω')]]} />
  </Lab>;
}
