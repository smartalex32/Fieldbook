import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Dots, Guide, inUnit, Key, Line, Mark, show } from '../../../components/lab/ModelParts.jsx';
import { Envelope, Screen, tone, Tram } from '../figures/parts.jsx';
import { federationTrace, renderCart, reportedCart, staleAfterMs } from './models.js';

const milliseconds = inUnit('ms');
const metres = inUnit('m', 2);

/** Moves from a to b while `time` runs from start to end. */
const between = (time, start, end, a, b) => a + (b - a) * Math.max(0, Math.min(1, (time - start) / (end - start)));

export function FederationLab() {
  const [delay, setDelay] = useState(0);
  const trace = federationTrace(delay);
  const duration = 840;
  const clock = usePlayhead({ duration, rate: 70, step: 40, initial: 0 });
  const now = clock.time;
  const reached = trace.filter(row => row.wallMs <= now).at(-1);
  const applied = trace.at(-1).wallMs;
  const arrival = trace[3].wallMs;
  const tramPosition = 12 + (now - 80) / 1000 * 5;
  const status = now >= applied ? 'copy updated' : now >= 80 ? 'message on its way' : 'nothing sent yet';
  return <Lab caption="The tram keeps moving while its message travels, so the display is always a little behind. Delay moves the arrival on the wall clock. It never changes the 5 s stamp inside the message, because that says when the position was true in the scenario.">
    <PlotStage formula="A position on its way to the display" status={status} tone={now >= applied ? 'primary' : 'warning'}><Drawing height={176} maxWidth={620} label={`At wall time ${show(now, 0)} milliseconds: ${reached.label}`}>{width => { const [a, b, d] = [56, width / 2, width - 56]; const x = now < 120 ? between(now, 80, 120, a + 40, b) : between(now, 120, arrival, b, d - 40); const onTrack = (screen, value) => screen - 26 + (value - 11.6) * 12.2; return <>
      {[[a, 'tram', tone.tram], [b, 'router', tone.hub], [d, 'display', tone.signal]].map(([at, name, color]) => <g key={name}><Mark x={at} y={20} color={color}>{name}</Mark>{name !== 'router' && <Screen x={at - 44} y={32} w={88} h={56} color={color} />}</g>)}<rect x={b - 22} y="48" width="44" height="24" rx="5" fill={c.plot} stroke={tone.hub} strokeWidth="2.2" /><Line d={`M${a + 48} 60H${b - 26}M${b + 26} 60H${d - 48}`} width={1.6} />
      <Tram x={onTrack(a, tramPosition)} y={82} s={0.55} /><Mark x={a} y={120}>{`now ${show(tramPosition, 1)} m`}</Mark>{now >= applied ? <Tram x={onTrack(d, 12)} y={82} s={0.55} color={tone.signal} dash="5 3" /> : <Mark x={d} y={66}>no data</Mark>}<Mark x={d} y={120}>{now >= applied ? 'shows 12.0 m' : 'waiting'}</Mark>
      {now >= 80 && now < arrival && <Envelope x={x} y={60} />}<Mark x={b} y={150}>{now >= 80 ? 'message: 12 m, stamped 5 s' : 'no message yet'}</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="Wall clock" status={`${show(now, 0)} ms`}><Drawing height={132} maxWidth={620} label={`The update is sent at 80, forwarded at 120, received at ${arrival} and applied at ${applied} milliseconds of wall time.`}>{width => { const x = ms => 24 + ms * (width - 48) / duration; return <>
      <Line d={`M${x(0)} 62H${x(duration)}`} width={2} />{[0, 200, 400, 600, 800].map(ms => <g key={ms}><Line d={`M${x(ms)} 58v8`} width={1.6} /><Mark x={x(ms)} y={84} color={c.muted} mono>{ms}</Mark></g>)}<Line d={`M${x(80)} 62H${x(arrival)}`} color={tone.late} width={6} /><Dots points={[[x(80), 62]]} color={tone.tram} r={6} /><Dots points={[[x(applied), 62]]} color={tone.signal} r={6} /><Mark x={x(80) - 6} y={46} anchor="start" color={tone.tram}>sent</Mark><Mark x={x(applied)} y={46} anchor={delay > 400 ? 'end' : 'start'} color={tone.signal}>applied</Mark><Guide d={`M${x(now)} 24V70`} color={c.ink} /><Mark x={width / 2} y={112} color={c.muted}>Wall time (ms)</Mark></>; }}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="Forward 40 ms" readout={milliseconds(now)} />
    <ControlGroup title="Network"><Slider name="Extra wall delay" value={delay} min={0} max={600} step={20} format={milliseconds} onChange={value => { setDelay(value); clock.reset(); }} /></ControlGroup>
    <Metrics items={[['Latest record', reached.label], ['Applied at the display, wall time', milliseconds(applied)], ['Timestamp in the message', '5 s of simulation time']]} />
  </Lab>;
}

const thresholds = [0.1, 0.25, 0.5, 1, 2];
export function ReportLab() {
  const [thresholdIndex, setThreshold] = useState(2);
  const [heartbeat, setHeartbeat] = useState(4);
  const threshold = thresholds[thresholdIndex];
  const { path, reports, largestError } = reportedCart(threshold, heartbeat);
  const clock = usePlayhead({ duration: 8, rate: 1.2, step: 0.5, startAtEnd: true });
  const now = path.filter(row => row.time <= clock.time + 1e-9).at(-1);
  const sent = reports.filter(row => row.time <= clock.time + 1e-9).length;
  const byThreshold = reports.filter(({ reason }) => reason === 'threshold').length;
  return <Lab caption="Between reports the receiver carries the cart on in a straight line at the last speed. The sender works out the same guess and speaks up when it is too far out. The heartbeat is a report sent after a quiet spell, to show that the sender is still there.">
    <PlotStage formula={`Track at ${show(clock.time, 1)} s`} status={`display out by ${metres(Math.abs(now.position - now.guess))}`}><Drawing height={132} maxWidth={620} label={`The cart is at ${metres(now.position)} and the display shows ${metres(now.guess)}.`}>{width => { const x = value => 40 + value * (width - 80) / 20; return <>
      <Line d={`M12 84H${width - 12}`} /><Tram x={x(now.position)} y={84} s={0.8} color={tone.truth} /><Tram x={x(now.guess)} y={84} s={0.8} color={tone.signal} dash="4 3" />{[0, 5, 10, 15, 20].map(value => <Mark key={value} x={x(value)} y={104} color={c.muted} mono>{value}</Mark>)}<Mark x={width / 2} y={124} color={c.muted}>Position (m)</Mark><Mark x={12} y={22} anchor="start">Solid: real cart. Dashed: display.</Mark></>; }}</Drawing></PlotStage>
    <StagePair>
      <PlotStage formula="Position" status={`${sent} of ${reports.length} reports sent`}><Drawing height={236} maxWidth={440} label={`${reports.length} reports in 8 seconds.`}>{width => <FigurePlot x={44} y={32} w={width - 62} h={150} xDomain={[0, 8.2]} yDomain={[0, 22]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 10, 20]} xLabel="Time (s)" yLabel="Position (m)">{(px, py) => <><Curve points={path.map(row => [row.time, row.position])} px={px} py={py} tone={tone.truth} width={2.8} /><Curve points={path.map(row => [row.time, row.guess])} px={px} py={py} tone={tone.signal} dash="5 4" width={2} /><Dots points={reports.map(row => [px(row.time), py(row.position)])} color={tone.tram} r={4} /><Guide d={`M${px(clock.time)} ${py(22)}V${py(0)}`} color={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Error of the guess" status={`largest ${metres(largestError)}`}><Drawing height={236} maxWidth={440} label={`The largest error is ${metres(largestError)}. The threshold is ${metres(threshold)}.`}>{width => <FigurePlot x={44} y={32} w={width - 62} h={150} xDomain={[0, 8.2]} yDomain={[0, 2.4]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 1, 2]} xLabel="Time (s)" yLabel="Distance out (m)">{(px, py) => <><Curve points={path.map(row => [row.time, Math.abs(row.position - row.guess)])} px={px} py={py} tone={tone.signal} /><Guide d={`M${px(0)} ${py(threshold)}H${px(8.2)}`} color={tone.late} width={2.2} dash="6 4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Forward 0.5 s" readout={`${show(clock.time, 1)} s`} />
    <Key><Legend items={[['real cart', tone.truth], ['display, dashed', tone.signal, 'dashed'], ['report', tone.tram, 'dot'], ['threshold, dashed', tone.late, 'dashed']]} /></Key>
    <ControlGroup title="Reporting rule"><Slider name="Error threshold" min={0} max={4} value={thresholdIndex} onChange={setThreshold} format={index => metres(thresholds[index])} /><Slider name="Heartbeat" min={1} max={8} value={heartbeat} onChange={setHeartbeat} format={inUnit('s')} /></ControlGroup>
    <Metrics items={[['Reports in 8 s', `${reports.length}`], ['Sent because the guess was wrong', `${byThreshold}`], ['Largest error', metres(largestError)]]} />
  </Lab>;
}

export function LatencyLab() {
  const [delayMs, setDelay] = useState(120);
  const [variationMs, setVariation] = useState(20);
  const [burstLoss, setBurstLoss] = useState(false);
  const [renderMs, setRender] = useState(450);
  const model = renderCart({ delayMs, variationMs, burstLoss, renderMs });
  const { latest, truth } = model;
  const age = latest ? milliseconds(model.ageMs) : 'no sample yet';
  const result = value => latest ? `${metres(value)}, out by ${metres(Math.abs(truth - value))}` : 'no sample yet';
  return <Lab caption="Each sloping line is one position report, from the moment it was sampled to the moment it arrived. A crossed line never arrives. The display can only use reports that landed before the drawing time, and it keeps the one with the newest sample.">
    <PlotStage formula="Reports on their way" status={latest ? model.stale ? `stale: over ${staleAfterMs} ms old` : 'fresh enough' : 'waiting for the first report'} tone={!latest || model.stale ? 'warning' : 'primary'}><Drawing height={236} maxWidth={620} label={`At ${renderMs} milliseconds the newest sample that has arrived was taken at ${latest ? latest.sampleMs + ' milliseconds' : 'no time yet'}.`}>{width => { const x = ms => 26 + ms * (width - 52) / 1400; const [top, bottom] = [48, 138]; return <>
      <Line d={`M${x(0)} ${top}H${x(1400)}M${x(0)} ${bottom}H${x(1400)}`} width={2} />
      {model.packets.map(({ sampleMs, arrivalMs }) => { const lost = arrivalMs === null; const used = latest?.sampleMs === sampleMs; const end = lost ? x(sampleMs + delayMs * 0.5) : x(arrivalMs); const y = lost ? (top + bottom) / 2 : bottom; return <g key={sampleMs}><Line d={`M${x(sampleMs)} ${top}L${end} ${y}`} color={lost ? tone.fault : used ? tone.signal : tone.tram} width={used ? 3.4 : 1.6} dash={lost ? '4 4' : undefined} /><Dots points={[[x(sampleMs), top]]} color={tone.tram} r={3.5} />{lost ? <path d={`M${end - 5} ${y - 5}l10 10m0 -10l-10 10`} stroke={tone.fault} strokeWidth="2.2" /> : <Dots points={[[end, bottom]]} open={arrivalMs > renderMs} color={used ? tone.signal : tone.tram} r={3.5} />}</g>; })}
      <Guide d={`M${x(renderMs)} 34V152`} color={c.ink} width={2.2} /><Mark x={x(renderMs)} y={28} anchor={renderMs > 700 ? 'end' : 'start'}>drawing time</Mark>{[0, 400, 800, 1200].map(ms => <Mark key={ms} x={x(ms)} y={166} color={c.muted} mono>{ms}</Mark>)}<Mark x={width / 2} y={186} color={c.muted}>Wall time (ms)</Mark><Mark x={12} y={208} anchor="start" color={tone.tram}>upper line: samples taken at the cart</Mark><Mark x={12} y={228} anchor="start" color={tone.signal}>lower line: arrivals at the display</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="Where the display draws the cart" status={`sample age ${age}`} tone={!latest || model.stale ? 'warning' : 'primary'}><Drawing height={196} maxWidth={620} label={latest ? `True position ${metres(truth)}, held ${metres(model.held)}, projected ${metres(model.projected)}.` : `True position ${metres(truth)}. No report has arrived.`}>{width => { const x = value => 40 + value * (width - 80) / 5.2; const row = (y, name, value, color, dash) => <g><Mark x={12} y={y - 32} anchor="start" color={color}>{name}</Mark><Line d={`M20 ${y}H${width - 20}`} width={1.4} />{value === undefined ? <Mark x={width / 2} y={y - 8}>nothing to draw yet</Mark> : <Tram x={x(value)} y={y} s={0.62} color={color} dash={dash} />}</g>; return <>
      {row(46, 'real', truth, tone.truth)}{row(98, 'held', model.held, tone.late, '2 3')}{row(150, 'projected', model.projected, tone.signal, '5 3')}<Guide d={`M${x(truth)} 48V154`} color={tone.truth} />{[0, 1, 2, 3, 4, 5].map(value => <Mark key={value} x={x(value)} y={168} color={c.muted} mono>{value}</Mark>)}<Mark x={width / 2} y={188} color={c.muted}>Position (m)</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['report', tone.tram], ['newest sample in use, thick', tone.signal], ['lost, dashed', tone.fault, 'dashed']]} /></Key>
    <ControlGroup title="Network and display"><Slider name="Base one-way delay" value={delayMs} min={0} max={250} step={10} format={milliseconds} onChange={setDelay} /><Slider name="Delay variation" value={variationMs} min={0} max={120} step={10} format={value => `±${value} ms`} onChange={setVariation} /><Slider name="Render time" value={renderMs} min={0} max={1200} step={10} format={milliseconds} onChange={setRender} /><ChipToggle label="Burst loss: samples at 200, 300 and 400 ms" checked={burstLoss} onChange={setBurstLoss} /></ControlGroup>
    <Metrics items={[['Real position', metres(truth)], ['Held position', result(model.held)], ['Projected position', result(model.projected)], ['Age of the sample', age], ['Older reports that arrived late', `${model.obsoleteArrivals}`]]} />
  </Lab>;
}
