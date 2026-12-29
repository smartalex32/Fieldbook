import React, { useState } from 'react';
import { Dot, Line, Text, tone } from '../parts.jsx';
import { Bench, c, ControlGroup, Drawing, FigurePlot, Legend, Playback, PlotStage, Segmented, Select, Slider, usePlayhead } from './bench.jsx';
import { transportTrace } from './models.js';
import { parts, startEngine } from './streams.js';

const signed = value => String(value).replace('-', '−');
const ticks = count => `${count} ${count === 1 ? 'tick' : 'ticks'}`;

function Reports({ now, delay, trace }) {
  const both = trace.before !== null && trace.after !== null;
  const sent = Array.from({ length: Math.floor(now / 2) + 1 }, (_, index) => index * 2);
  return <PlotStage formula="Drawn moment = now − buffer" status={both ? 'a report on both sides' : 'a report is missing'} tone={both ? 'success' : 'danger'}>
    <Drawing height={250} maxWidth={680} label={`It is tick ${now}. The view wants tick ${signed(trace.target)}. ${trace.before === null ? 'There is no earlier report' : 'The earlier report is from tick ' + trace.before} and ${trace.after === null ? 'no later one' : 'the later one from tick ' + trace.after}.`}>
      {width => {
        const x = tick => 18 + (tick + 6) / 18 * (width - 36);
        return <>
          <Text x={8} y={20} anchor="start" tone={tone.world}>Server sends a report every 2 ticks</Text>
          <Line from={[x(-6), 42]} to={[x(12), 42]} /><Line from={[x(-6), 134]} to={[x(12), 134]} />
          <Text x={8} y={158} anchor="start" tone={tone.view}>Your copy receives them</Text>
          {sent.map(tick => { const there = tick + delay <= now; const share = delay ? Math.min(1, (now - tick) / delay) : 1; const end = [x(tick + delay * share), 42 + 92 * share];
            return <g key={tick}><Line from={[x(tick), 42]} to={end} tone={tone.ask} dash={there ? undefined : '5 4'} /><Dot x={x(tick)} y={42} r={5} />{there ? <Dot x={end[0]} y={134} r={5} tone={tone.ask} /> : <rect x={end[0] - 5} y={end[1] - 4} width="10" height="8" fill={tone.ask} />}</g>; })}
          <Line from={[x(now), 32]} to={[x(now), 144]} tone={tone.rest} dash="3 4" />
          <Line from={[x(-6), 200]} to={[x(12), 200]} />
          {both && <Line from={[x(trace.before), 200]} to={[x(trace.after), 200]} tone={tone.good} width={7} />}
          {sent.filter(tick => tick + delay <= now).map(tick => { const used = tick === trace.before || tick === trace.after; return <Dot key={tick} x={x(tick)} y={200} r={used ? 7 : 4} tone={used ? tone.good : tone.ask} open={used} />; })}
          <path d={`M${x(trace.target)} 192l-7 -13h14z`} fill={tone.view} />
          {[-6, -3, 0, 3, 6, 9, 12].map(tick => <g key={tick}><path d={`M${x(tick)} 196v8`} stroke={c.axis} strokeWidth="1.4" /><Text x={x(tick)} y={222} tone={c.muted}>{String(tick).replace('-', '−')}</Text></g>)}
          <Text x={width / 2} y={242} tone={c.muted}>Tick that a report describes</Text>
        </>;
      }}
    </Drawing>
  </PlotStage>;
}

function Correction({ now, trace }) {
  const { authoritative, shown, corrected } = trace.traces;
  const line = states => states.map(state => [state.tick, state.position]);
  const path = (points, px, py) => 'M' + points.map(([a, b]) => px(a).toFixed(1) + ' ' + py(b).toFixed(1)).join('L');
  const title = { pending: now < 3 ? 'Before the stop' : 'Waiting for the stop', replayed: 'Go back to tick 2, then run again', resynchronised: 'Too late to go back: take the complete state' }[trace.correction];
  return <PlotStage formula={title} status={trace.correction === 'pending' ? now < 3 ? 'no stop yet' : 'the stop is on its way' : trace.correction === 'replayed' ? 'ran the ticks again' : 'took the complete state'} tone={trace.correction === 'pending' ? 'signal' : trace.correction === 'replayed' ? 'success' : 'primary'}>
    <Drawing height={300} maxWidth={680} label={`At tick ${now} your copy shows cell ${trace.position} and the server has cell ${trace.authorityPosition}. ${trace.correction === 'pending' ? 'The stop has not arrived.' : 'The copy was corrected.'}`}>
      {width => <FigurePlot x={38} y={34} w={width - 56} h={216} xDomain={[0, 12]} yDomain={[0, 12]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 2, 4, 6, 8, 10, 12]} xLabel="Tick" yLabel="Cell of the worker">
        {(px, py) => <>
          {trace.correction === 'replayed' && <rect x={px(2)} y={py(12)} width={px(shown.at(-1).tick) - px(2)} height={py(0) - py(12)} fill={tone.good} fillOpacity=".08" />}
          {authoritative.length > 1 && <path d={path(line(authoritative), px, py)} fill="none" stroke={tone.world} strokeWidth="7" strokeOpacity=".4" />}
          {shown.length > 1 && <path d={path(line(shown), px, py)} fill="none" stroke={tone.view} strokeWidth="2.6" strokeDasharray="6 4" />}
          {corrected.length > 1 && <path d={path(line(corrected), px, py)} fill="none" stroke={tone.good} strokeWidth="2.8" />}
          {corrected.length > 0 && <Line from={[px(shown.at(-1).tick), py(shown.at(-1).position)]} to={[px(shown.at(-1).tick), py(2)]} tone={tone.bad} dash="3 4" />}
          <circle cx={px(now)} cy={py(trace.position)} r="6" fill={corrected.length ? tone.good : tone.view} />
        </>}
      </FigurePlot>}
    </Drawing>
  </PlotStage>;
}

export function NetworkLab({ initialView = 'snapshots' }) {
  const [view, setView] = useState(initialView);
  const [now, setNow] = useState(initialView === 'snapshots' ? 8 : 12);
  const [delay, setDelay] = useState(initialView === 'snapshots' ? 2 : 5);
  const [buffer, setBuffer] = useState(3);
  const [effects, setEffects] = useState('deduplicate');
  const trace = transportTrace(now, delay, buffer, effects === 'deduplicate');
  const snapshots = view === 'snapshots';
  const both = trace.before !== null && trace.after !== null;
  const result = snapshots ? trace.target < 0 ? `The view wants tick ${signed(trace.target)}, which lies before the first report. There is nothing to draw yet.`
    : trace.before === null ? `The view wants tick ${trace.target}, but no report has arrived yet. There is nothing to draw.`
    : both ? trace.before === trace.after ? `The view wants tick ${trace.target}, and a report for exactly this tick is there.` : `The view draws tick ${trace.target}, between the reports ${trace.before} and ${trace.after}.`
    : `The view wants tick ${trace.target}, but no report that late has arrived. It must hold the last position or guess.`
    : trace.correction === 'pending' ? now < 3 ? 'The worker has not been stopped yet. Both copies agree so far.' : `The server stopped the worker at tick 3. Your copy hears of it at tick ${3 + delay} and still lets it walk.`
      : trace.correction === 'replayed' ? `The state after tick 2 was still there. ${ticks(trace.replayTicks)} ran again, and both copies agree.` : `Your own state after tick 2 was too old. The message at tick ${3 + delay} brought the server’s complete state of tick ${trace.restoredTick}. Your copy took it and ran forward from there, and both copies agree.`;
  return <Bench result={result}
    items={snapshots ? [['Tick to draw', signed(trace.target)], ['Report before it', trace.before ?? 'none'], ['Report after it', trace.after ?? 'none']]
      : [['Correction', { pending: 'pending', replayed: 'replayed', resynchronised: 'resynchronised' }[trace.correction]], ['Ticks run again', trace.replayTicks ?? (trace.correction === 'pending' ? 'none' : `none, ${delay} run forward from the server’s state`)], ['Speculative moves cancelled', trace.cancelledMoves],
        ['Stop effects played', trace.effectCount], ['Your copy and the server', `cell ${trace.position} and cell ${trace.authorityPosition}`], ['State comparison', trace.converged === null ? 'Pending' : trace.converged ? 'Agrees' : 'Differs']]}
    caption={snapshots ? 'Every message needs the same time in this example. Your copy is assumed to know the server’s tick exactly. Real delays change from message to message, and the tick must be estimated.'
      : 'The worker moves by one cell in each tick, and a stop counts from the start of tick 3. Your copy keeps its own states of the last six ticks. If the right one is gone, it takes the state that comes with the message. That state is as old as the time on the way. The stop is reported twice, by the correction and by the server’s confirmation.'}>
    {snapshots ? <Reports now={now} delay={delay} trace={trace} /> : <Correction now={now} trace={trace} />}
    <Legend items={snapshots ? [['Report on its way', tone.ask], ['Reports in use', tone.good, 'open'], ['Tick to draw', tone.view], ['Now', tone.rest, 'dashed']]
      : [['Server', tone.world, 'band'], ['Your copy before the correction', tone.view, 'dashed'], ['Your copy after it', tone.good], ['Jump', tone.bad, 'dotted']]} />
    <ControlGroup title="Connection">
      <Segmented label="Show" value={view} onChange={setView} options={[['snapshots', 'Reports'], ['correction', 'Correction']]} />
      <Slider name="Observation (tick)" value={now} min={0} max={12} onChange={setNow} />
      <Slider name="One-way delay (ticks)" value={delay} min={0} max={8} onChange={setDelay} />
      {snapshots ? <Slider name="Render buffer (ticks)" value={buffer} min={0} max={6} onChange={setBuffer} />
        : <Select name="Repeated effects" value={effects} onChange={setEffects} options={[['deduplicate', 'Suppress by event ID'], ['repeat', 'Play on every delivery']]} />}
    </ControlGroup>
  </Bench>;
}

const platforms = {
  test: { has: ['world', 'files'], required: ['world', 'files'] },
  phone: { has: ['world', 'files', 'draw', 'sound'], required: ['world', 'files', 'draw'] },
  desktop: { has: ['world', 'files', 'draw', 'sound'], required: ['world', 'files', 'draw'] },
};
const said = { started: 'starts', failed: 'cannot start', skipped: 'is left out', stopped: 'stops' };

export function StartupLab() {
  const [platform, setPlatform] = useState('desktop');
  const [missing, setMissing] = useState('none');
  const { has, required } = platforms[platform];
  const { ok, steps } = startEngine({ missing, required, has });
  const harmless = missing !== 'none' && !has.includes(missing);
  const clock = usePlayhead({ duration: steps.length, step: 1, rate: 1.2 });
  const count = Math.floor(clock.time + 1e-6);
  const step = steps[count - 1];
  const running = step?.running ?? [];
  const passed = steps.slice(0, count);
  const name = id => parts.find(part => part.id === id).name;
  const state = id => passed.findLast(item => item.part === id)?.change;
  const upFrom = steps.findIndex(item => item.change === 'stopped');
  const names = running.map(name).join(', ');
  return <Bench
    result={!step ? 'Nothing runs yet. Step to start the first part.'
      : step.change === 'failed' ? `“${name(step.part)}” cannot start, and this device cannot do without it. The parts that already run must be stopped.`
        : step.change === 'skipped' ? `“${name(step.part)}” cannot start, but it is not needed here. The engine goes on without it.`
          : step.change === 'stopped' ? running.length ? `“${name(step.part)}” stops. The part that was started last goes first.` : 'All parts have stopped, and nothing is left behind.'
            : ok && count === upFrom ? `The engine runs with ${running.length} parts. ${harmless ? `This device has no part called “${name(missing)}”, so that fault cannot stop it. ` : ''}The next steps close it again.` : `“${name(step.part)}” starts. Everything it needs is already running.`}
    items={[['Running', names || 'nothing'], ['Needed on this device', required.map(name).join(', ')], ['Outcome', ok ? missing === 'none' || harmless ? 'starts completely' : 'starts without one part' : 'does not start']]}
    caption="A line leads from each part to the one it needs. Drawing and sound need the pictures and sounds in the files. The test without a screen has no drawing and no sound at all. Which other parts a device cannot do without is a decision of this example. The steps after a full start show an orderly stop.">
    <PlotStage formula="Start what others need first, stop it last" status={!step ? 'off' : step.change === 'failed' ? 'failure' : `${running.length} running`} tone={step?.change === 'failed' ? 'danger' : step?.change === 'skipped' ? 'signal' : 'primary'}>
      <Drawing height={236} maxWidth={560} label={`Step ${count} of ${steps.length}. ${names ? 'Running: ' + names : 'Nothing is running'}.`}>
        {width => {
          const centre = { world: [width / 2, 204], files: [width / 2, 122], draw: [width * 0.25, 40], sound: [width * 0.75, 40] };
          const w = Math.min(150, width * 0.44);
          return <>
            {parts.flatMap(part => part.needs.map(need => <Line key={part.id} from={[centre[part.id][0], centre[part.id][1] + 24]} to={[centre[need][0] + (centre[part.id][0] - centre[need][0]) * 0.3, centre[need][1] - 24]} tone={running.includes(part.id) ? tone.good : c.axis} width={running.includes(part.id) ? 4 : 2} />))}
            {parts.map(({ id, name: title }) => { const [x, y] = centre[id]; const on = running.includes(id); const now = state(id); const absent = !has.includes(id); const colour = on ? tone.good : now === 'failed' ? tone.bad : now === 'skipped' ? tone.stock : tone.rest;
              return <g key={id}><rect x={x - w / 2} y={y - 24} width={w} height="48" rx="6" fill={colour} fillOpacity={on ? 0.28 : 0.07} stroke={colour} strokeWidth={step?.part === id ? 4 : 2} strokeDasharray={on ? undefined : absent ? '1 6' : '5 4'} />
                <Text x={x} y={y - 3} tone={absent ? c.muted : undefined}>{title}</Text><Text x={x} y={y + 15} tone={on || now === 'failed' ? c.ink : c.muted}>{absent ? 'not on this device' : on ? 'runs' : now ? { failed: 'failed', skipped: 'left out', stopped: 'stopped' }[now] : 'off'}</Text></g>; })}
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Next step" readout={`Step ${count} of ${steps.length}${step ? `: ${name(step.part)} ${said[step.change]}` : ''}`} />
    </PlotStage>
    <Legend items={[['Runs', tone.good, 'band'], ['Cannot start and is needed', tone.bad, 'band'], ['Left out', tone.stock, 'band']]} />
    <ControlGroup title="Device and fault">
      <Segmented label="Device" value={platform} onChange={setPlatform} options={[['test', 'Test'], ['phone', 'Phone'], ['desktop', 'Desktop']]} />
      <Segmented label="What cannot start" value={missing} onChange={setMissing} options={[['none', 'Nothing'], ['draw', 'Drawing'], ['sound', 'Sound'], ['files', 'Files']]} />
    </ControlGroup>
  </Bench>;
}
