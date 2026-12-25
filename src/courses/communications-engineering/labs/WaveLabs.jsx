import React, { useMemo, useState } from 'react';
import { analyticBer, constellationTrial } from './decision-models.js';
import { Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlayCycle, PlotStage, samples, Segmented, show, showIn, Slider, Span, StagePair, tone, useCycle, Parts } from './LabParts.jsx';
import { analogState, eyeModel, raisedCosine, waveModes, waveformBits, waveforms } from './waveform-models.js';

const rad = Math.PI / 180;

export function IqLab({ chooser }) {
  const [i, setI] = useState(0.8);
  const [q, setQ] = useState(0.6);
  const clock = useCycle({ initial: 0 });
  const angle = clock.time;
  const size = Math.hypot(i, q);
  const phase = size < 1e-9 ? null : Math.atan2(q, i) / rad;
  const parts = [t => i * Math.cos(t * rad), t => -q * Math.sin(t * rad)];
  const total = t => parts[0](t) + parts[1](t);

  return <Lab caption="Two sliders set a point. The same two numbers weigh the two reference waves, and their sum is what the transmitter sends. The length of the arrow is the height of that wave. The angle of the arrow moves the wave earlier or later in the cycle.">
    {chooser}
    <StagePair>
      <PlotStage formula="A point on the plane" status={phase === null ? 'no wave' : `size ${show(size, 2)}, phase ${show(phase, 0, '°')}`} statusLive><Drawing height={width => Math.min(width, 320)} maxWidth={440} label={`Point with I ${show(i, 1)} and Q ${show(q, 1)}. ${phase === null ? 'It has no length.' : `Its length is ${show(size, 2)} and its angle ${show(phase, 0)} degrees.`}`}>{(width, height) => { const [x, y, r] = [width / 2, height / 2, height / 2 - 28]; const [tx, ty] = [x + r * i / 1.5, y - r * q / 1.5]; return <>
        <path d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} stroke={c.axis} strokeWidth="1.6" /><circle cx={x} cy={y} r={r / 1.5} fill="none" stroke={c.grid} strokeWidth="1.4" /><Mark x={x + r + 8} y={y + 5} anchor="start">I</Mark><Mark x={x} y={y - r - 7}>Q</Mark>
        <path d={`M${x} ${y}H${tx}`} stroke={tone.sent} strokeWidth="5" /><path d={`M${x} ${y}V${ty}`} stroke={tone.back} strokeWidth="5" /><Guide d={`M${tx} ${ty}V${y}M${tx} ${ty}H${x}`} color={c.muted} />{size > 0.05 && <Arrow x1={x} y1={y} x2={tx} y2={ty} color={tone.total} width={3.4} head={10} />}</>; }}</Drawing><Key><Legend items={[['I', tone.sent], ['Q', tone.back], ['the signal', tone.total]]} /></Key></PlotStage>
      <PlotStage formula="The waves it stands for" status={`sent now: ${show(total(angle), 2)}`}><Drawing height={320} maxWidth={440} label={`Two weighted waves and their sum over one carrier cycle. At ${show(angle, 0)} degrees the parts are ${show(parts[0](angle), 2)} and ${show(parts[1](angle), 2)}, and the sum is ${show(total(angle), 2)}.`}>{width => <FigurePlot x={44} y={34} w={width - 64} h={222} xDomain={[0, 360]} yDomain={[-1.5, 1.5]} xTicks={[0, 90, 180, 270, 360]} yTicks={[-1, 0, 1]} xLabel="Place in the carrier cycle (°)" yLabel="Level">{(px, py) => <><Curve points={samples(parts[0], 0, 360)} px={px} py={py} tone={tone.sent} width={2} dash="6 4" /><Curve points={samples(parts[1], 0, 360)} px={px} py={py} tone={tone.back} width={2} dash="2 4" /><Curve points={samples(total, 0, 360)} px={px} py={py} tone={tone.total} width={3.2} /><Guide d={`M${px(angle)} ${py(-1.5)}V${py(1.5)}`} color={c.ink} /><Dot x={px(angle)} y={py(total(angle))} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['I part', tone.sent, 'dashed'], ['Q part', tone.back, 'dotted'], ['sum', tone.total]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Coordinates"><Slider name="I weight" min={-1} max={1} step={0.1} value={i} onChange={setI} format={showIn('', 1)} /><Slider name="Q weight" min={-1} max={1} step={0.1} value={q} onChange={setQ} format={showIn('', 1)} /></ControlGroup>
    <ControlGroup title="Carrier"><Slider name="Place in the cycle" min={0} max={360} step={5} value={Math.round(angle)} onChange={clock.seek} format={showIn('°')} /><PlayCycle clock={clock} /></ControlGroup>
    <Metrics items={[['Size', show(size, 2)], ['Phase', phase === null ? 'none' : show(phase, 1, '°')], ['Power, with size 1 as 1', show(size * size, 2)]]} />
  </Lab>;
}

const short = { AM: 'AM', FM: 'FM', PM: 'PM', ASK: 'ASK', FSK: 'FSK', BPSK: 'BPSK' };
const signalPoints = settings => waveforms(settings).map(({ timeMs, value }) => [timeMs, value]);
const analogNotes = { AM: 'size follows the message', FM: 'pace follows the message', PM: 'pace follows the slope' };

export function AnalogLab() {
  const [mode, setMode] = useState('AM');
  const [strength, setStrength] = useState(0.5);
  const [time, setTime] = useState(0.5);
  const state = analogState({ mode, strength, timeMs: time });
  const message = Math.cos(Math.PI * time);
  const at = key => t => analogState({ mode, strength, timeMs: t })[key];

  return <Lab caption="The dashed curve is the message. In AM the height of the carrier follows it and the pace stays at 4 kHz. In FM the height is fixed and the pace follows the message. In PM the pace is highest where the message climbs fastest.">
    <StagePair>
      <PlotStage formula={waveModes[mode]} status={strength ? analogNotes[mode] : 'no message applied'}><Drawing height={300} maxWidth={440} label={`${waveModes[mode]} over 4 milliseconds at ${show(100 * strength, 0)} percent strength, with the message. At ${show(time, 2)} milliseconds the message is ${show(message, 2)}.`}>{width => <FigurePlot x={44} y={34} w={width - 64} h={204} xDomain={[0, 4]} yDomain={[-2, 2]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-2, -1, 0, 1, 2]} xLabel="Time (ms)" yLabel="Level">{(px, py) => <><Curve points={signalPoints({ mode, strength })} px={px} py={py} tone={tone.sent} width={2} />{mode === 'AM' && [1, -1].map(side => <Curve key={side} points={samples(t => side * at('envelope')(t), 0, 4)} px={px} py={py} tone={c.muted} width={1.6} />)}<Curve points={samples(t => Math.cos(Math.PI * t), 0, 4)} px={px} py={py} tone={tone.total} width={2.6} dash="7 4" /><Guide d={`M${px(time)} ${py(-2)}V${py(2)}`} color={c.ink} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['carrier', tone.sent], ['message', tone.total, 'dashed'], ...(mode === 'AM' ? [['outline', c.muted]] : [])]} /></Key></PlotStage>
      <PlotStage formula="Size and pace" status={`${show(state.frequency, 2, 'kHz')} now`}><Drawing height={300} maxWidth={440} label={`At ${show(time, 2)} milliseconds the carrier has size ${show(state.envelope, 2)} and frequency ${show(state.frequency, 2)} kilohertz.`}>{width => <>{[['envelope', 'Size', [0, 2], [0, 1, 2], 34], ['frequency', 'Frequency (kHz)', [1.5, 6.5], [2, 4, 6], 160]].map(([key, name, domain, ticks, y]) => <FigurePlot key={key} x={44} y={y} w={width - 64} h={78} xDomain={[0, 4]} yDomain={domain} xTicks={key === 'frequency' ? [0, 1, 2, 3, 4] : []} yTicks={ticks} xLabel={key === 'frequency' ? 'Time (ms)' : undefined} yLabel={name}>{(px, py) => <><Curve points={samples(at(key), 0, 4)} px={px} py={py} tone={tone.sent} width={3} /><Guide d={`M${px(time)} ${py(domain[0])}V${py(domain[1])}`} color={c.ink} /><Dot x={px(time)} y={py(state[key])} /></>}</FigurePlot>)}</>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Modulation"><Segmented label="Scheme" value={mode} options={['AM', 'FM', 'PM'].map(m => [m, short[m]])} onChange={setMode} /><Slider name="Strength" min={0} max={1} step={0.05} value={strength} onChange={setStrength} format={value => show(100 * value, 0, '%')} /></ControlGroup>
    <ControlGroup title="Reading"><Slider name="Time" min={0} max={4} step={0.05} value={time} onChange={setTime} format={showIn('ms', 2)} /></ControlGroup>
    <Metrics items={[['Message now', show(message, 2)], ['Carrier size now', show(state.envelope, 2)], ['Frequency now', show(state.frequency, 2, 'kHz')]]} />
  </Lab>;
}

const keying = {
  ASK: { ask: 'How large is the wave?', values: [0.25, 1], limit: 0.625, domain: [0, 1.2], ticks: [0, 0.5, 1], y: 'Size' },
  FSK: { ask: 'How many turns in the slot?', values: [3, 5], limit: 4, domain: [0, 6], ticks: [0, 2, 4, 6], y: 'Turns' },
  BPSK: { ask: 'Same way up as the reference?', values: [-1, 1], limit: 0, domain: [-1.3, 1.3], ticks: [-1, 0, 1], y: 'Match with the reference' },
};

export function KeyingLab() {
  const [mode, setMode] = useState('ASK');
  const [slot, setSlot] = useState(1);
  const { ask, values, limit, domain, ticks, y: yLabel } = keying[mode];
  const bit = waveformBits[slot - 1];
  const value = values[bit];

  return <Lab caption="All three signals carry the same four bits, one in each millisecond. Pick a slot and compare it with its neighbours. The second chart shows the one number a receiver needs to measure for that scheme.">
    <StagePair>
      <PlotStage formula={waveModes[mode]} status={`slot ${slot} carries ${bit}`}><Drawing height={300} maxWidth={440} label={`${waveModes[mode]} carrying the bits ${waveformBits.join(', ')}. Slot ${slot} is outlined and carries ${bit}.`}>{width => <FigurePlot x={44} y={64} w={width - 64} h={174} xDomain={[0, 4]} yDomain={[-1.3, 1.3]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-1, 0, 1]} xLabel="Time (ms)" yLabel="Level">{(px, py) => <><rect x={px(slot - 1)} y={py(1.3)} width={px(1) - px(0)} height={py(-1.3) - py(1.3)} fill={tone.total} fillOpacity=".14" stroke={tone.total} strokeWidth="1.8" />{waveformBits.map((b, k) => <g key={k}><rect x={px(k + 0.5) - 13} y={8} width="26" height="26" rx="3" fill={k === slot - 1 ? tone.total : c.axis} fillOpacity={k === slot - 1 ? 0.3 : 0.1} stroke={k === slot - 1 ? tone.total : c.axis} strokeWidth="1.6" /><Mark x={px(k + 0.5)} y={26} mono>{b}</Mark></g>)}<Curve points={signalPoints({ mode, strength: 0 })} px={px} py={py} tone={tone.sent} width={2.2} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula={ask} status={`slot ${slot} reads ${show(value, mode === 'ASK' ? 2 : 0)}`}><Drawing height={300} maxWidth={440} label={`Measured value in each slot: ${waveformBits.map(b => show(values[b], 2)).join(', ')}. Values above ${show(limit, 3)} are read as 1.`}>{width => <FigurePlot x={44} y={40} w={width - 64} h={198} xDomain={[0, 4]} yDomain={domain} xTicks={[[0.5, '1'], [1.5, '2'], [2.5, '3'], [3.5, '4']]} yTicks={ticks} xLabel="Slot" yLabel={yLabel}>{(px, py) => <>{waveformBits.map((b, k) => <rect key={k} x={px(k + 0.5) - 14} y={py(Math.max(0, values[b]))} width="28" height={Math.abs(py(values[b]) - py(0))} fill={k === slot - 1 ? tone.total : tone.sent} fillOpacity=".35" stroke={k === slot - 1 ? tone.total : tone.sent} strokeWidth="1.8" />)}<Guide d={`M${px(0)} ${py(limit)}H${px(4)}`} color={tone.limit} width={2.6} dash="7 4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['limit between 0 and 1', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Signal"><Segmented label="Scheme" value={mode} options={['ASK', 'FSK', 'BPSK'].map(m => [m, short[m]])} onChange={setMode} /><Slider name="Slot" min={1} max={4} value={slot} onChange={setSlot} format={showIn('')} /></ControlGroup>
    <Metrics items={[['Bit in this slot', String(bit)], ['Carrier size', show(mode === 'ASK' ? value : 1, 2)], ['Carrier frequency', show(mode === 'FSK' ? value : 4, 0, 'kHz')], ['Symbol rate', '1,000 per second']]} />
  </Lab>;
}

const modeNames = [['BPSK', 'BPSK'], ['QPSK', 'QPSK'], ['16-QAM', '16-QAM']];
const rate = value => value === 0 ? '0' : value < 0.001 ? value.toExponential(1).replace('e-', ' × 10⁻').replace(/⁻(\d+)$/, (_, n) => '⁻' + [...n].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')) : show(100 * value, 2, '%');
const gapOf = { BPSK: 2, QPSK: Math.SQRT2, '16-QAM': 2 / Math.sqrt(10) };

export function ConstellationLab({ chooser, initialMode = 'QPSK', initialEbN0Db = 6 }) {
  const [mode, setMode] = useState(initialMode);
  const [ebN0Db, setEbN0Db] = useState(initialEbN0Db);
  const trial = useMemo(() => constellationTrial({ mode, ebN0Db }), [mode, ebN0Db]);
  const { ideal, samples: received, symbolErrors, bitErrors, bitCount, symbolCount, ser, ber, theory } = trial;
  const plotted = received.slice(0, 300).filter(({ i, q }) => Math.max(Math.abs(i), Math.abs(q)) <= 2.5);
  const at = db => Math.log10(analyticBer(mode, db));

  return <Lab caption={`Squares are the allowed points and small marks are what arrived. A cross is a wrong decision: the value landed nearer to another square. The picture shows up to 300 of the ${symbolCount.toLocaleString('en')} symbols in the test. The counts use all of them.`}>
    {chooser}
    <StagePair>
      <PlotStage formula={`${mode} symbols`} status={`${symbolErrors.toLocaleString('en')} of ${symbolCount.toLocaleString('en')} wrong`} statusLive><Drawing height={width => Math.min(width, 330)} maxWidth={440} label={`${ideal.length} allowed points and the received values around them. ${symbolErrors} of ${symbolCount} symbols were read wrongly.`}>{(width, height) => { const side = height - 62; const x = (width - side) / 2 + 12; return <FigurePlot x={x} y={24} w={side} h={side} xDomain={[-2.5, 2.5]} yDomain={[-2.5, 2.5]} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-2, -1, 0, 1, 2]}>{(px, py) => <><path d={`M${px(-2.5)} ${py(0)}H${px(2.5)}M${px(0)} ${py(-2.5)}V${py(2.5)}`} stroke={c.axis} strokeWidth="1.4" /><Mark x={px(2.5) + 6} y={py(0) + 5} anchor="start">I</Mark><Mark x={px(0)} y={py(2.5) - 7}>Q</Mark>{plotted.map(({ i, q, error }, k) => error ? null : <circle key={k} cx={px(i)} cy={py(q)} r="1.8" fill={tone.back} fillOpacity=".7" />)}{ideal.map(({ i, q, bits }) => <rect key={bits} x={px(i) - 5} y={py(q) - 5} width="10" height="10" fill={c.plot} stroke={tone.sent} strokeWidth="2.6" />)}<path d={'M' + plotted.filter(p => p.error).map(({ i, q }) => { const [a, b] = [Math.min(px(2.44), Math.max(px(-2.44), px(i))), Math.min(py(-2.44), Math.max(py(2.44), py(q)))]; return `${a - 3} ${b - 3}l6 6m0 -6l-6 6`; }).join('M') + (plotted.some(p => p.error) ? '' : `${px(0)} ${py(0)}h0`)} stroke={tone.fault} strokeWidth="2" fill="none" /></>}</FigurePlot>; }}</Drawing><Key><Legend items={[['allowed point', tone.sent], ['right decision', tone.back, 'dot'], ['wrong decision', tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="Chance that a bit is wrong" status={`predicted ${rate(theory)}`}><Drawing height={330} maxWidth={440} label={`Predicted bit error probability against energy per bit. At ${ebN0Db} decibels it is ${rate(theory)}, and the test counted ${bitErrors} wrong bits in ${bitCount}.`}>{width => <FigurePlot x={58} y={34} w={width - 78} h={228} xDomain={[-4, 10]} yDomain={[-6, 0]} xTicks={[-4, 0, 4, 8]} yTicks={[[0, '1'], [-2, '1/100'], [-4, '10⁻⁴'], [-6, '10⁻⁶']]} xLabel="Energy per bit ÷ noise density (dB)" yLabel="Bit error probability">{(px, py) => <>{modeNames.filter(([key]) => key !== 'QPSK').map(([key]) => <Curve key={key} points={samples(db => Math.log10(analyticBer(key, db)), -4, 10, 140)} px={px} py={py} tone={(key === '16-QAM') === (mode === '16-QAM') ? tone.limit : c.muted} width={(key === '16-QAM') === (mode === '16-QAM') ? 3 : 1.6} dash={(key === '16-QAM') === (mode === '16-QAM') ? undefined : '3 4'} />)}<Guide d={`M${px(ebN0Db)} ${py(-6)}V${py(0)}`} color={c.ink} /><Dot x={px(ebN0Db)} y={py(at(ebN0Db))} color={tone.limit} />{bitErrors > 0 && <Dot x={px(ebN0Db)} y={py(Math.log10(ber))} color={tone.fault} r={7} open />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['predicted', tone.limit], ['counted in the test', tone.fault, 'open'], [mode === '16-QAM' ? 'BPSK and QPSK' : '16-QAM', c.muted, 'dotted']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Signal"><Segmented label="Scheme" value={mode} options={modeNames} onChange={setMode} /></ControlGroup>
    <ControlGroup title="Noise"><Slider name="Energy per bit ÷ noise density" min={-4} max={10} value={ebN0Db} onChange={setEbN0Db} format={showIn('dB')} /></ControlGroup>
    <Metrics items={[['Gap between nearest points', show(gapOf[mode], 2)], ['Wrong symbols', `${symbolErrors.toLocaleString('en')} of ${symbolCount.toLocaleString('en')}`], ['Wrong bits', `${bitErrors.toLocaleString('en')} of ${bitCount.toLocaleString('en')}`], ['Symbol error ratio', rate(ser)], ['Bit error ratio', rate(ber)], ['Predicted bit error', rate(theory)]]} />
  </Lab>;
}

export function EyeLab() {
  const [rolloff, setRolloff] = useState(0.35);
  const [echoGain, setEchoGain] = useState(0);
  const [samplePhase, setSamplePhase] = useState(0);
  const { traces, lowestPositive, highestNegative, opening, worstGap } = useMemo(() => eyeModel({ rolloff, echoGain, samplePhase }), [rolloff, echoGain, samplePhase]);
  const extent = Math.ceil(Math.max(2, ...traces.flatMap(trace => trace.points.map(([, value]) => Math.abs(value)))));
  const pulse = t => raisedCosine(t, rolloff) + echoGain * raisedCosine(t - 1, rolloff);
  const neighbours = [-3, -2, -1, 1, 2, 3].map(k => k + samplePhase);
  const leak = Math.max(...neighbours.map(t => Math.abs(pulse(t))));
  const path = tracesOf => 'M' + tracesOf.map(points => points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')).join('M');

  return <Lab caption="The first chart follows one pulse and its echo. Every filled dot except the middle one is a value it adds to another symbol. When those dots are at zero, the symbols do not disturb each other. The second chart overlays many symbols. Its opening is the space left for noise at your sampling time.">
    <StagePair>
      <PlotStage formula="One pulse, read once per symbol" status={leak < 0.005 ? 'neighbours are undisturbed' : `up to ${show(leak, 2)} added to a neighbour`}><Drawing height={300} maxWidth={440} label={`One pulse with an echo of gain ${show(echoGain, 2)}, read at ${show(samplePhase, 2)} symbols from its centre. It reads ${show(pulse(samplePhase), 2)} there, and adds up to ${show(leak, 2)} to another symbol.`}>{width => <FigurePlot x={44} y={34} w={width - 64} h={204} xDomain={[-4, 4]} yDomain={[-0.5, 1.5]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, 0.5, 1, 1.5]} xLabel="Time (symbols)" yLabel="Level">{(px, py) => <><path d={`M${px(-4)} ${py(0)}H${px(4)}`} stroke={c.axis} strokeWidth="1.6" /><Curve points={samples(pulse, -4, 4, 240)} px={px} py={py} tone={tone.sent} width={2.8} />{neighbours.map(t => <Dot key={t} x={px(t)} y={py(pulse(t))} color={tone.fault} r={4.5} />)}<Dot x={px(samplePhase)} y={py(pulse(samplePhase))} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['its own reading', tone.total, 'dot'], ['added to other symbols', tone.fault, 'dot']]} /></Key></PlotStage>
      <PlotStage formula="Eye diagram" status={opening > 0 ? `opening ${show(opening, 2)}` : 'eye closed'} statusLive><Drawing height={300} maxWidth={440} label={`Eye diagram sampled at ${show(samplePhase, 2)} symbols. The lowest value for plus one is ${show(lowestPositive, 2)} and the highest for minus one is ${show(highestNegative, 2)}.`}>{width => <FigurePlot x={44} y={34} w={width - 64} h={204} xDomain={[-1, 1]} yDomain={[-extent, extent]} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[-extent, 0, extent]} xLabel="Time from centre (symbols)" yLabel="Level">{(px, py) => <>{[1, -1].map(sign => <path key={sign} d={path(traces.filter(t => t.symbol === sign).map(t => t.points.map(([x, y]) => [px(x), py(y)])))} fill="none" stroke={sign > 0 ? tone.sent : tone.back} strokeWidth="1.1" strokeDasharray={sign > 0 ? undefined : '4 3'} />)}<Guide d={`M${px(samplePhase)} ${py(-extent)}V${py(extent)}`} color={c.ink} />{opening > 0.25 && <Span x1={px(samplePhase)} x2={px(samplePhase)} y1={py(lowestPositive)} y2={py(highestNegative)} color={tone.total} width={3} head={6} />}<Dot x={px(samplePhase)} y={py(lowestPositive)} color={tone.sent} /><Dot x={px(samplePhase)} y={py(highestNegative)} color={tone.back} open /></>}</FigurePlot>}</Drawing><Key><Legend items={[['+1 sent', tone.sent], ['−1 sent', tone.back, 'dashed'], ['sampling time', c.ink, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Pulse and path"><Slider name="Roll-off" min={0} max={1} step={0.05} value={rolloff} onChange={setRolloff} format={showIn('', 2)} /><Slider name="Echo gain" min={0} max={0.9} step={0.05} value={echoGain} onChange={setEchoGain} format={showIn('', 2)} /></ControlGroup>
    <ControlGroup title="Receiver clock"><Slider name="Sampling time" min={-0.5} max={0.5} step={0.05} value={samplePhase} onChange={setSamplePhase} format={showIn('symbols', 2)} /></ControlGroup>
    <Metrics items={[['Lowest value for +1', show(lowestPositive, 2)], ['Highest value for −1', show(highestNegative, 2)], ['Opening on this chart', show(opening, 2)], ['Worst case, 200 symbols each side', show(worstGap, 2)]]} />
  </Lab>;
}

const symbolParts = [['wave', 'One symbol as a wave', IqLab], ['cloud', 'Many symbols in noise', ConstellationLab]];
export const SymbolLab = () => <Parts parts={symbolParts} />;
