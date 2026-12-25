import React, { useRef, useState } from 'react';
import { bistaticEllipse, delayUs, echoTrace, halfBeam, inBeam, localPosition, pulseFlight, pulseTrain, sceneReturns, twoEchoes } from './basics-models.js';
import { bearing, bump, c, ChipToggle, ControlGroup, Curve, Dish, Dots, Drawing, Echo, evenScale, FigurePlot, Fronts, Guide, inUnit, Key, Lab, Legend, Line, linePath, Mark, Metrics, Playback, PlotStage, RainCloud, samples, Segmented, Sent, show, Slider, Span, StagePair, Step, tone, usePlayhead, wavePath, Wedge } from './parts.jsx';

/* The measurement chain, one stage at a time. */
const stages = [
  ['1 Send', 'The transmitter makes a short burst. The antenna sends it out and the clock starts.'],
  ['2 Scatter', 'The wave reaches the rain. The drops scatter a little of it in every direction.'],
  ['3 Return', 'A small part travels back toward the antenna.'],
  ['4 Receive', 'The antenna collects the echo. The receiver strengthens it and the clock is read.'],
  ['5 Show', 'Half of the total path gives the range. The display puts a mark there, in the direction of the beam.'],
];
export function EchoChainLab() {
  const [stage, setStage] = useState(0);
  const [range, setRange] = useState(10);
  const total = delayUs(range);
  const clock = [0, total / 2, total * 0.75, total, total][stage];
  return <Lab caption="Distances in the scene are to scale along the ground. The antenna, the cloud and the wave are drawn far larger than they are.">
    <StagePair>
      <PlotStage formula="The scene" status={stages[stage][0].slice(2)}><Drawing height={210} maxWidth={440} label={`Stage ${stages[stage][0]}. ${stages[stage][1]} The rain is ${range} kilometres away.`}>{width => { const x = km => 34 + km * (width - 92) / 20; const at = x(range); return <>
        <Guide d={`M8 158H${width - 8}`} dash="" color={tone.frame} /><Dish x={30} y={110} base={158} tilt={4} /><RainCloud x={at} y={78} s={0.7} />
        {stage === 0 && <Fronts x={36} y={108} radii={[24, 36, 48]} from={-14} to={26} />}
        {stage === 1 && <><Sent x1={52} y1={104} x2={at - 25} y2={86} />{[30, 100, 170, 240, 310].map(a => <circle key={a} cx={at + 24 * Math.cos(a)} cy={104 + 12 * Math.sin(a)} r="9" fill="none" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="4 3" />)}</>}
        {stage === 2 && <Echo x1={at - 25} y1={98} x2={Math.min(at - 47, (at + 30) / 2 - 4)} y2={104} />}{stage === 3 && <Echo x1={at - 25} y1={98} x2={54} y2={110} />}
        {stage === 4 && <><Sent x1={52} y1={102} x2={at - 25} y2={84} width={1.8} /><Echo x1={at - 25} y1={100} x2={54} y2={114} width={1.8} /></>}
        {[0, 5, 10, 15, 20].map(km => <g key={km}><Line d={`M${x(km)} 158v6`} width={1.6} /><Mark x={x(km)} y={180} mono color={c.muted}>{km}</Mark></g>)}<Mark x={x(10)} y={200}>Distance from the radar (km)</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="What the radar knows" status={stage < 3 ? 'no echo yet' : stage === 3 ? 'echo received' : `rain at ${range} km`}><Drawing height={210} maxWidth={440} label={`The clock reads ${show(clock, 0)} microseconds. ${stage === 4 ? `The display shows a mark at ${range} kilometres.` : 'The display is blank.'}`}>{width => { const r = 74; const o = [width - r - 18, 100]; return <>
        <Mark x={14} y={52} anchor="start">clock</Mark><Mark x={14} y={76} anchor="start" mono>{show(clock, 0, 'µs')}</Mark><Mark x={14} y={116} anchor="start">path so far</Mark><Mark x={14} y={140} anchor="start" mono>{show([0, range, range * 1.5, range * 2, range * 2][stage], 0, 'km')}</Mark>
        <circle cx={o[0]} cy={o[1]} r={r} fill={c.plot} stroke={tone.frame} strokeWidth="2" /><circle cx={o[0]} cy={o[1]} r={r / 2} fill="none" stroke={c.grid} strokeWidth="1.4" /><Wedge x={o[0]} y={o[1]} r={r} from={50} to={70} opacity={stage === 4 ? 0.12 : 0.05} /><circle cx={o[0]} cy={o[1]} r="3.5" fill={c.ink} />
        {stage === 4 && <><Dots points={[bearing(...o, range / 20 * r, 60)]} r={6} /><circle cx={o[0]} cy={o[1]} r={range / 20 * r} fill="none" stroke={tone.echo} strokeWidth="1.6" strokeDasharray="5 4" /></>}<Mark x={o[0]} y={200}>display, 20 km to the edge</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Step>{stages[stage][1]}</Step>
    <Segmented label="Stage" value={stage} onChange={setStage} options={stages.map(([name], k) => [k, name])} />
    <Slider name="Distance to the rain" min={8} max={20} value={range} onChange={setRange} format={inUnit('km')} />
    <Metrics items={[['Delay when the echo arrives', show(total, 0, 'µs')], ['Total path', show(2 * range, 0, 'km')], ['Range', show(range, 0, 'km'), 'success']]} />
  </Lab>;
}

/* One pulse in flight beside its timing chart. */
function PulseFlightLab() {
  const [range, setRange] = useState(30);
  const total = delayUs(range);
  const clock = usePlayhead({ duration: 800, rate: 160, step: 100 });
  const pulse = pulseFlight(clock.time, range);
  return <Lab caption="One ideal reflector in clear air. The pulse and its echo are drawn much wider than a real 1 µs pulse, and the echo is drawn far stronger than a real one.">
    <StagePair>
      <PlotStage formula="Along the path" status={pulse.done ? 'echo received' : pulse.leg === 'out' ? 'travelling out' : 'echo travelling back'} tone={pulse.done ? 'success' : 'primary'}><Drawing height={190} maxWidth={440} label={`Reflector at ${range} kilometres. After ${show(clock.time, 0)} microseconds the wave has travelled ${show(pulse.travelled, 0)} kilometres and is ${show(pulse.at, 0)} kilometres from the radar.`}>{width => { const x = km => 56 + km * (width - 80) / 120; const at = x(pulse.at); return <>
        <Guide d={`M8 126H${width - 8}`} dash="" color={tone.frame} /><Dish x={22} y={88} base={126} s={0.9} /><rect x={x(range)} y={54} width="12" height="72" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="2" /><Mark x={Math.min(width - 38, x(range) + 6)} y={44}>reflector</Mark>
        {!pulse.done && <Line d={wavePath(at - 11, at + 11, pulse.leg === 'out' ? 76 : 100, pulse.leg === 'out' ? 13 : 8, 7.3)} color={pulse.leg === 'out' ? tone.sent : tone.echo} width={2.6} />}
        {[0, 30, 60, 90, 120].map(km => <g key={km}><Line d={`M${x(km)} 126v6`} width={1.6} /><Mark x={x(km)} y={148} mono color={c.muted}>{km}</Mark></g>)}<Mark x={width / 2} y={170}>Distance from the radar (km)</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Timing chart" status={`echo at ${show(total, 0)} µs`}><Drawing height={190} maxWidth={440} label={`Pulse sent at 0. Echo begins at ${show(total, 0)} microseconds.`}>{width => <FigurePlot x={20} y={40} w={width - 40} h={86} xDomain={[0, 800]} yDomain={[0, 1.1]} xTicks={[0, 200, 400, 600, 800]} xLabel="Time since the pulse left (µs)">{(px, py) => <>
        <rect x={px(0)} y={py(1)} width="9" height={py(0) - py(1)} fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="2" /><Mark x={px(0) + 14} y={py(1) + 12} anchor="start">sent</Mark>
        <rect x={px(total)} y={py(0.55)} width="9" height={py(0) - py(0.55)} fill={tone.echo} fillOpacity={pulse.done ? 0.5 : 0} stroke={tone.echo} strokeWidth="2" strokeDasharray={pulse.done ? undefined : '4 3'} /><Mark x={px(total) + 4} y={py(0.55) - 8}>echo</Mark>
        <Line d={`M${px(clock.time)} ${py(0)}V${py(1.1)}`} color={c.ink} width={1.8} /><Span x1={px(0)} x2={px(total)} y1={py(0.2)} y2={py(0.2)} color={tone.echo} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="100 µs on" readout={`${show(clock.time, 0)} µs`} />
    <Slider name="Target range" min={5} max={115} step={5} value={range} onChange={setRange} format={inUnit('km')} />
    <Metrics items={[['Echo delay', show(total, 0, 'µs')], ['Total path', show(2 * range, 0, 'km')], ['Half of the path', show(range, 0, 'km'), 'success']]} />
  </Lab>;
}

/* Repeated pulses and two close reflectors. */
function PulseTrainLab() {
  const [widthUs, setWidthUs] = useState(1);
  const [separation, setSeparation] = useState(300);
  const [prf, setPrf] = useState(1000);
  const [range, setRange] = useState(120);
  const train = pulseTrain({ prf, rangeKm: range });
  const pair = twoEchoes({ widthUs, separation });
  const pulses = Array.from({ length: Math.ceil(2.4 / train.interval) }, (_, k) => k * train.interval).filter(t => t < 2.38);
  return <Lab caption="Every pulse sends back an echo, but only the echo of the first pulse is drawn. The chart of two reflectors shows echo power after a filter matched to a rectangular pulse, with the powers of two equal reflectors added. Two reflectors count as separate here when the power between the peaks falls to half of the peak or less. The PRI is the time between pulse starts.">
    <StagePair>
      <PlotStage formula={train.missed ? `${train.missed} later ${train.missed === 1 ? 'pulse has' : 'pulses have'} left` : 'Echo before the next pulse'} status={train.missed ? 'range is folded' : 'range is right'} tone={train.missed ? 'danger' : 'success'}><Drawing height={250} maxWidth={440} label={`Pulses every ${show(train.interval, 2)} milliseconds. The echo of the first returns after ${show(train.delay, 2)} milliseconds and is reported at ${show(train.apparentKm, 0)} kilometres.`}>{width => <FigurePlot x={20} y={36} w={width - 40} h={96} xDomain={[0, 2.4]} yDomain={[0, 1.1]} xTicks={[0, 0.5, 1, 1.5, 2]} xLabel="Time since the first pulse (ms)">{(px, py) => { const label = (at, text) => { const half = text.length * 3.9; return Math.max(half + 4, Math.min(width - half - 4, at)); }; const truth = `true: ${show(range, 0)} km`; const read = `reported: ${show(train.apparentKm, 0)} km`; return <>
        {pulses.map((t, k) => <g key={k}><rect x={px(t)} y={py(1)} width="6" height={py(0) - py(1)} fill={tone.sent} fillOpacity={k ? 0.12 : 0.5} stroke={tone.sent} strokeWidth="1.8" /></g>)}<Mark x={px(0) + 10} y={py(1) - 7} anchor="start">first pulse</Mark>
        <rect x={px(train.delay)} y={py(0.55)} width="6" height={py(0) - py(0.55)} fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" strokeDasharray="4 3" /><Mark x={label(px(train.delay), 'echo')} y={py(0.55) - 8} color={tone.echo}>echo</Mark>
        <Span x1={px(0)} x2={px(train.delay)} y1={186} y2={186} color={tone.truth} dashed="6 4" /><Mark x={label(px(train.delay / 2), truth)} y={204} color={tone.truth}>{truth}</Mark>
        {train.apparentDelay > 0.002 && <Span x1={px(train.missed * train.interval)} x2={px(train.delay)} y1={222} y2={222} color={train.missed ? tone.fault : tone.echo} width={2.4} />}<Mark x={label(px(train.delay - train.apparentDelay / 2), read)} y={240} color={train.missed ? tone.fault : tone.echo}>{read}</Mark></>; }}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula={`Two reflectors ${separation} m apart`} status={pair.separate ? 'far enough apart to separate' : 'too close to separate'} tone={pair.separate ? 'success' : 'danger'}><Drawing height={250} maxWidth={440} label={`Combined echo of two reflectors ${separation} metres apart with a resolution of ${show(pair.resolution, 0)} metres. Between the peaks the power ${pair.ratio < 0.995 ? `falls to ${show(100 * pair.ratio, 0)} per cent of the peak` : 'does not fall'}. ${pair.separate ? 'Far enough apart to separate.' : 'Too close to separate.'}`}>{width => <FigurePlot x={34} y={36} w={width - 50} h={156} xDomain={[-700, 1700]} yDomain={[0, 2.1]} xTicks={[0, 500, 1000, 1500]} yTicks={[0, 1, 2]} yLabel="Echo power (one = 1)" xLabel="Range from the first reflector (m)">{(px, py) => <>
        <path d={linePath(samples(pair.power, -700, 1700, 480), px, py)} fill={tone.echo} fillOpacity=".14" stroke="none" /><Curve points={samples(pair.power, -700, 1700, 480)} px={px} py={py} tone={tone.echo} width={2.8} />
        <Curve points={samples(pair.single, -700, 1700, 480)} px={px} py={py} tone={c.ink} width={1.4} dash="4 4" /><Curve points={samples(x => pair.single(x - separation), -700, 1700, 480)} px={px} py={py} tone={c.ink} width={1.4} dash="1 4" /><Guide d={`M${px(-700)} ${py(pair.peak / 2)}H${px(1700)}`} color={tone.limit} dash="8 4" width={2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['both together', tone.echo], ['first alone', c.ink, 'dashed'], ['second alone', c.ink, 'dotted'], ['half of the peak', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Repeating pulses"><Slider name="Pulse repetition frequency" min={400} max={3000} step={50} value={prf} onChange={setPrf} format={inUnit('Hz')} /><Slider name="Target range" min={10} max={300} step={10} value={range} onChange={setRange} format={inUnit('km')} /></ControlGroup>
    <ControlGroup title="Two close reflectors"><Slider name="Pulse width" min={0.2} max={4} step={0.2} value={widthUs} onChange={setWidthUs} format={inUnit('µs', 1)} /><Slider name="Scatterer separation" min={0} max={1000} step={20} value={separation} onChange={setSeparation} format={inUnit('m')} /></ControlGroup>
    <Metrics items={[['Time between pulses (PRI)', show(train.interval, 2, 'ms')], ['Unambiguous range', show(train.unambiguousKm, 0, 'km')], ['Reported range', show(train.apparentKm, 0, 'km'), train.missed ? 'danger' : 'success'], ['Width-limited resolution', show(pair.resolution, 0, 'm')], ['Power between the peaks', pair.ratio < 0.995 ? `falls to ${show(100 * pair.ratio, 0)}% of the peak` : 'no dip', pair.separate ? 'success' : 'danger']]} />
  </Lab>;
}
export const PulseLab = ({ view = 'train' }) => view === 'flight' ? <PulseFlightLab /> : <PulseTrainLab />;

/* The same four echoes on four displays. */
const views = { PPI: 'Plan view (PPI)', RHI: 'Height view (RHI)', 'A-scope': 'Strength (A-scope)', 'B-scope': 'Bearing and range (B-scope)' };
/** Radius of a dot for an echo of this strength. */
const dotSize = level => 4 + 14 * (level - 0.6);
const Named = ({ x, y, item, on, width, hillOffset = 15 }) => <><Dots points={[[x, y]]} open={!on} r={dotSize(item.level)} color={on ? tone.echo : tone.ground} /><Mark x={x + (x > width - 90 ? -13 : 13)} y={y + (item.name === 'Rain layer' ? -9 : item.name === 'Hill' ? hillOffset : 5)} anchor={x > width - 90 ? 'end' : 'start'} color={on ? c.ink : c.muted}>{item.name}</Mark></>;
function PlanView({ look, height }) {
  return <Drawing height={height} maxWidth={440} label={`Plan view of four echoes, looking down. The beam points at ${look} degrees and includes ${inBeam(look).map(item => item.name).join(', ') || 'none of them'}.`}>{width => { const [x, y, k] = evenScale({ x: 34, y: 24, w: width - 50, h: height - 74 }, [0, 48], [0, 40]); const o = [x(0), y(0)]; const end = angle => Math.min(48 / Math.max(1e-6, Math.sin(angle * Math.PI / 180)), 40 / Math.max(1e-6, Math.cos(angle * Math.PI / 180))); return <>
    {[0, 10, 20, 30, 40].map(v => <g key={v}><path d={`M${x(v)} ${y(0)}V${y(40)}M${x(0)} ${y(v)}H${x(48)}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={x(v)} y={y(0) + 19} mono color={c.muted}>{v}</Mark>{v > 0 && <Mark x={x(0) - 6} y={y(v) + 5} anchor="end" mono color={c.muted}>{v}</Mark>}</g>)}
    {[10, 20, 30].map(r => <path key={r} d={`M${x(0)} ${y(r)}A${r * k} ${r * k} 0 0 1 ${x(r)} ${y(0)}`} fill="none" stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 4" />)}
    <path d={`M${o.join(' ')}` + samples(a => a, Math.max(0, look - halfBeam), Math.min(90, look + halfBeam), 20).map(([a]) => 'L' + bearing(...o, end(a) * k, a).map(v => v.toFixed(1)).join(' ')).join('') + 'Z'} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="1.4" /><Line d={`M${o.join(' ')}L${bearing(...o, end(look) * k, look).join(' ')}`} color={tone.sent} width={2} />
    {sceneReturns.map(item => <Named key={item.name} item={item} on={inBeam(look).includes(item)} width={width} x={bearing(...o, item.range * k, item.bearing)[0]} y={bearing(...o, item.range * k, item.bearing)[1]} />)}<Mark x={(x(0) + x(48)) / 2} y={y(0) + 38}>East (km)</Mark><Mark x={x(0) + 4} y={14} anchor="start">North (km)</Mark></>; }}</Drawing>;
}
function Trace({ look, height, simple }) {
  return <Drawing height={height} maxWidth={440} label={`Echo strength against slant range at ${look} degrees. ${inBeam(look).length} echoes.`}>{width => <FigurePlot x={44} y={32} w={width - 60} h={height - 82} xDomain={[0, 48]} yDomain={[0, 1.6]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 0.5, 1, 1.5]} xLabel={simple ? 'Distance along the line of sight (km)' : 'Slant range (km)'} yLabel="Echo strength">{(px, py) => <Curve points={samples(r => echoTrace(look, r), 0, 48, 384)} px={px} py={py} tone={tone.echo} />}</FigurePlot>}</Drawing>;
}
export function ScopesLab({ simple = false }) {
  const [view, setView] = useState('RHI');
  const [look, setLook] = useState(32);
  const inside = inBeam(look);
  const names = inside.map(item => item.name.toLowerCase()).join(', ') || 'none';
  if (simple) return <Lab caption={`Four made-up echoes. The antenna collects whatever lies within ${halfBeam}° of its pointing direction. Filled dots are inside the beam, and a larger dot means a stronger echo. The hill and the rain layer are at the same map distance, but the rain is higher, so its direct distance is a little longer.`}>
    <StagePair><PlotStage formula="Plan view, from above" status={`beam at ${String(look).padStart(3, '0')}°`}><PlanView look={look} height={290} /></PlotStage><PlotStage formula="What this direction receives" status={`${inside.length} ${inside.length === 1 ? 'echo' : 'echoes'}`}><Trace look={look} height={290} simple /></PlotStage></StagePair>
    <Slider name="Look bearing" min={0} max={80} value={look} onChange={setLook} format={value => `${String(value).padStart(3, '0')}°`} /><Metrics items={[['Echoes in the beam', names]]} /></Lab>;
  return <Lab caption={`The same four made-up echoes in every view. The plan view and the B-scope show all of them, filled when they are within ${halfBeam}° of the look bearing. The height view and the A-scope only use echoes inside that slice. The plan view and height view use distance along the ground. The other two use slant range. A larger dot means a stronger echo. Real screens usually show strength by brightness or colour.`}>
    <StagePair><PlotStage formula={views.PPI} status={`beam at ${String(look).padStart(3, '0')}°`}><PlanView look={look} height={290} /></PlotStage>
      <PlotStage formula={views[view]} status={`${inside.length} in the slice`}>{view === 'A-scope' ? <Trace look={look} height={290} /> : <Drawing height={290} maxWidth={440} label={view === 'RHI' ? `Height versus ground range for echoes in the slice: ${names}.` : 'Bearing across and slant range up for all four echoes.'}>{width => view === 'RHI'
        ? <FigurePlot x={44} y={32} w={width - 60} h={208} xDomain={[0, 48]} yDomain={[0, 16]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10, 15]} xLabel="Ground range (km)" yLabel="Height (km)">{(px, py) => inside.map(item => <Named key={item.name} item={item} on width={width} hillOffset={-12} x={px(item.range)} y={py(item.height)} />)}</FigurePlot>
        : <FigurePlot x={44} y={32} w={width - 60} h={208} xDomain={[0, 80]} yDomain={[0, 48]} xTicks={[0, 20, 40, 60, 80]} yTicks={[0, 10, 20, 30, 40]} xLabel="Bearing (°)" yLabel="Slant range (km)">{(px, py) => <><rect x={px(Math.max(0, look - halfBeam))} width={px(Math.min(80, look + halfBeam)) - px(Math.max(0, look - halfBeam))} y={py(48)} height={py(0) - py(48)} fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.4" />{sceneReturns.map(item => <Named key={item.name} item={item} on={inside.includes(item)} width={width} x={px(item.bearing)} y={py(item.slant)} />)}</>}</FigurePlot>}</Drawing>}</PlotStage></StagePair>
    <Segmented label="Radar display view" value={view} onChange={setView} options={['RHI', 'A-scope', 'B-scope'].map(id => [id, id])} /><Slider name="Look bearing" min={0} max={80} value={look} onChange={setLook} format={value => `${String(value).padStart(3, '0')}°`} />
    <Metrics items={[['In the slice', names], ['Slice width', `±${halfBeam}°`]]} />
  </Lab>;
}

/* Slant range, height and a separate receiver in three dimensions. */
const turn = Math.PI / 180;
export function GeometryLab() {
  const [azimuth, setAzimuth] = useState(30);
  const [range, setRange] = useState(10);
  const [elevation, setElevation] = useState(12);
  const [apart, setApart] = useState(false);
  const [baseline, setBaseline] = useState(6);
  const [view, setView] = useState([-32, 29]);
  const drag = useRef(null);
  const p = localPosition({ range, azimuth, elevation });
  const spot = [p.east, p.north, p.up]; const receiver = [apart ? baseline : 0, 0, 0];
  const back = Math.hypot(spot[0] - receiver[0], spot[1], spot[2]); const sum = range + back;
  const { excess } = bistaticEllipse(baseline, sum);
  const tilt = value => Math.max(10, Math.min(80, value));
  const onKeyDown = event => { const move = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[event.key]; if (!move) return; event.preventDefault(); setView(([a, b]) => [a + move[0], tilt(b + move[1])]); };
  return <Lab caption="Drag the picture sideways, or focus it and use the arrow keys, to walk around it. The ground is flat in this model. Grid squares are 2 km wide.">
    <PlotStage formula="Three-dimensional view" status={apart ? `echo path ${show(sum, 2)} km` : `slant range ${show(range, 1)} km`}>
      <div tabIndex={0} role="group" aria-label="Turn the view with the arrow keys" style={{ touchAction: 'pan-y', cursor: 'grab' }} onKeyDown={onKeyDown}
        onPointerDown={event => { if (event.button) return; drag.current = [event.clientX, event.clientY, ...view]; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={event => { const from = drag.current; if (from) setView([from[2] + (event.clientX - from[0]) * 0.6, tilt(from[3] + (event.clientY - from[1]) * 0.4)]); }} onLostPointerCapture={() => { drag.current = null; }}>
        <Drawing height={width => Math.min(360, width * 0.86)} maxWidth={620} label={`Rotatable three-dimensional view. The reflector is ${show(p.east, 2)} kilometres east, ${show(p.north, 2)} north and ${show(p.up, 2)} up.${apart ? ` The receiver is ${baseline} kilometres east of the transmitter.` : ''}`}>{(width, height) => {
          const k = Math.min(width / 21, height / 16); const [a, b] = view.map(v => v * turn);
          const at = ([x, y, z]) => { const across = (x - 5) * Math.cos(a) - (y - 5) * Math.sin(a); const depth = (x - 5) * Math.sin(a) + (y - 5) * Math.cos(a); return [width / 2 + k * across, height * 0.62 - k * (z * Math.cos(b) + depth * Math.sin(b))]; };
          const path = (...points) => 'M' + points.map(q => at(q).map(v => v.toFixed(1)).join(' ')).join('L'); const o = at([0, 0, 0]); const r = at(receiver); const s = at(spot); const g = at([p.east, p.north, 0]);
          // First place around the reflector where its name fits and stays clear of the word north.
          const north = at([0, 10.4, 0]); const name = [[0, -14], [46, 5], [0, 25], [-46, 5]].map(([dx, dy]) => [Math.max(38, Math.min(width - 38, s[0] + dx)), s[1] + dy]).find(([x, y]) => y > 16 && (Math.abs(x - north[0] + 22) > 60 || Math.abs(y - north[1] - 4) > 20)) ?? [s[0], s[1] + 25];
          return <><path d={[0, 2, 4, 6, 8, 10].map(v => path([v, 0, 0], [v, 10, 0]) + path([0, v, 0], [10, v, 0])).join('')} fill="none" stroke={c.grid} strokeWidth="1.3" /><path d={path([10, 0, 0], [0, 0, 0], [0, 10, 0])} fill="none" stroke={c.axis} strokeWidth="1.8" />
            {[['east', [10.4, 0, 0]], ['north', [0, 10.4, 0]]].map(([text, q]) => { const left = at(q)[0] < o[0] || text === 'north'; return <Mark key={text} x={at(q)[0] + (left ? -4 : 4)} y={at(q)[1] + 4} anchor={left ? 'end' : 'start'} color={c.muted}>{text}</Mark>; })}
            <Guide d={path([0, 0, 0], [p.east, p.north, 0])} color={c.ink} /><Guide d={path([p.east, p.north, 0], spot)} color={c.ink} /><Sent x1={o[0]} y1={o[1]} x2={s[0]} y2={s[1]} />{apart ? <Echo x1={s[0]} y1={s[1]} x2={r[0]} y2={r[1]} /> : <Echo x1={s[0] - 1} y1={s[1] + 8} x2={o[0] + 8} y2={o[1] + 5} />}
            {apart && <Guide d={path([0, 0, 0], receiver)} color={tone.echo} dash="2 4" />}<circle cx={g[0]} cy={g[1]} r="3.4" fill={c.ink} /><circle cx={o[0]} cy={o[1]} r="6" fill={tone.sent} /><circle cx={s[0]} cy={s[1]} r="7" fill={c.plot} stroke={tone.echo} strokeWidth="3" /><Mark x={name[0]} y={name[1]}>reflector</Mark>
            {apart ? <><circle cx={r[0]} cy={r[1]} r="6" fill={tone.echo} /><Mark x={Math.max(34, Math.min(width - 34, o[0]))} y={o[1] + 22}>sender</Mark><Mark x={Math.max(34, Math.min(width - 34, r[0]))} y={r[1] + (Math.abs(r[0] - o[0]) < 64 ? 40 : 22)}>receiver</Mark></> : <Mark x={Math.max(26, Math.min(width - 26, o[0]))} y={o[1] + 22}>radar</Mark>}</>;
        }}</Drawing></div></PlotStage>
    <Legend items={[['outgoing path', tone.sent], ['echo path', tone.echo, 'dashed'], ['ground distance and height', c.ink, 'dotted']]} />
    <ControlGroup title="Measurement"><Slider name="Slant range from the transmitter" min={4} max={10} step={0.5} value={range} onChange={setRange} format={inUnit('km', 1)} /><Slider name="Azimuth from north" min={0} max={90} value={azimuth} onChange={setAzimuth} format={value => `${String(value).padStart(3, '0')}°`} /><Slider name="Elevation" min={0} max={60} value={elevation} onChange={setElevation} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Sites"><ChipToggle label="Separate receiver" checked={apart} onChange={setApart} />{apart && <Slider name="Distance to the receiver" min={1} max={10} value={baseline} onChange={setBaseline} format={inUnit('km')} />}</ControlGroup>
    <Metrics items={[['Ground distance', show(p.ground, 2, 'km')], ['East, north, up', `${show(p.east, 2)}, ${show(p.north, 2)}, ${show(p.up, 2)} km`], ...(apart ? [['Reflector to receiver', show(back, 2, 'km')], ['Longer than the direct path by', show(excess, 2, 'km')]] : [['Whole echo path', show(sum, 2, 'km')]])]} />
  </Lab>;
}
