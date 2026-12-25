import React, { useRef, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Arrow, c, Cross, Device, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Lines, Screen, stateTone, tone } from '../parts.jsx';
import { Actions, Bench, Result } from './bench.jsx';
import { chanceText, discoveryChance, firstView, freshness, refresh, searchDisplay } from './models.js';

const seconds = value => value.toFixed(1) + ' s';

function SearchDrawing({ marks, answered }) {
  return <Drawing height={width => 34 + Math.ceil(marks.length / (width < 420 ? 6 : 8)) * 44} maxWidth={560} label={marks.length + ' marks. Is there a filled triangle?'}>
    {width => {
      const columns = width < 420 ? 6 : 8;
      const pitch = Math.min(62, (width - 16) / columns);
      const left = (width - columns * pitch) / 2;
      return marks.map((mark, index) => {
        const x = left + (index % columns + 0.5) * pitch + ((index * 5) % 3 - 1) * 5;
        const y = 34 + Math.floor(index / columns) * 44 + ((index * 7) % 3 - 1) * 5;
        const look = { fill: mark.filled ? tone.screen : 'none', stroke: tone.screen, strokeWidth: 2.4 };
        return <g key={index}>
          {mark.triangle ? <path d={`M${x} ${y - 11}l11 20h-22Z`} {...look} /> : <circle cx={x} cy={y} r="9.5" {...look} />}
          {answered && mark.target && <circle cx={x} cy={y + 1} r="19" fill="none" stroke={tone.person} strokeWidth="3" />}
        </g>;
      });
    }}
  </Drawing>;
}

const average = times => times.length ? seconds(times.reduce((sum, time) => sum + time, 0) / times.length) : 'none yet';

export function SearchLab() {
  const [kind, setKind] = useState('shape');
  const [count, setCount] = useState(8);
  const [trial, setTrial] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [times, setTimes] = useState({ shape: [], both: [] });
  const started = useRef(null);
  const marks = searchDisplay(kind, count, trial);
  const present = marks.some(mark => mark.target);
  function show(change) {
    change();
    setAnswer(null);
    setTrial(trial + 1);
    started.current = performance.now();
  }
  function reply(claim) {
    if (answer !== null) return;
    const right = claim === present;
    const time = started.current === null ? null : (performance.now() - started.current) / 1000;
    setAnswer({ right, time });
    if (right && time !== null) setTimes({ ...times, [kind]: [...times[kind], time] });
  }
  return <Bench caption="Only correct answers count towards your averages. The clock starts when a new display appears.">
    <PlotStage formula="find the filled triangle" status={answer === null ? 'Is it there?' : answer.right ? 'Correct' : 'Not correct'} tone={answer === null ? 'primary' : answer.right ? 'success' : 'danger'}>
      <SearchDrawing marks={marks} answered={answer !== null} />
    </PlotStage>
    <Actions>
      <button type="button" className="button" aria-disabled={answer !== null} onClick={() => reply(true)}>It is there</button>
      <button type="button" className="button" aria-disabled={answer !== null} onClick={() => reply(false)}>It is not there</button>
      <button type="button" className="button button-primary" onClick={() => show(() => {})}>Next display</button>
    </Actions>
    <ControlGroup title="What has to be checked">
      <Segmented label="What makes the target different" value={kind} onChange={value => show(() => setKind(value))} options={[['shape', 'Shape alone'], ['both', 'Shape and shade']]} />
      <Slider name="Marks on the screen" min={8} max={32} step={8} value={count} onChange={value => show(() => setCount(value))} />
    </ControlGroup>
    <Result items={[['Average, shape alone', average(times.shape)], ['Average, shape and shade', average(times.both)], ['This display', answer?.time ? seconds(answer.time) : 'not timed']]}>
      {answer === null ? kind === 'shape' ? 'All other marks are circles. Any triangle is the target.' : 'Some marks share the shape and others share the shade. Only the target has both.'
        : present ? 'The ring shows the filled triangle.' : 'There was no filled triangle in this display.'}
    </Result>
  </Bench>;
}

const clock = minutes => minutes < 0 ? '08:' + (60 + minutes) : '09:' + String(minutes).padStart(2, '0');

function RefreshDrawing({ view, sending, message }) {
  return <Drawing height={226} maxWidth={560} label={`Station ${sending ? 'sending' : 'silent'}. The store holds a reading from ${clock(view.observed)}. The screen says: ${message.join(', ')}.`}>
    {width => {
      const store = width / 2 - (width < 340 ? 30 : 20);
      const screen = Math.min(150, width - store - 66);
      const left = width - screen - 3;
      return <>
        <Device kind="sensor" x={34} y={66} label="North 07" sub={sending ? 'sending' : 'silent'} tone={sending ? tone.data : tone.rest} labelY={38} />
        <Device kind="database" x={store} y={66} label="Store" sub={clock(view.observed)} tone={tone.data} labelY={38} />
        {sending ? <Arrow x1={60} y1={66} x2={store - 24} y2={66} color={tone.data} /> : <><Wire d={`M60 66H${store - 24}`} tone={tone.rest} dash="4 4" /><Cross x={(36 + store) / 2} y={66} /></>}
        <Arrow x1={left - 4} y1={54} x2={store + 22} y2={54} color={tone.person} />
        <Arrow x1={store + 22} y1={78} x2={left - 4} y2={78} color={tone.data} />
        <Screen x={left} y={22} w={screen} h={104} title="North 07" />
        <Lines x={left + screen / 2} y={74} gap={21} halo="none" lines={message} />
        <Label x={12} y={166} anchor="start" size={13} weight={600}>age of the reading</Label>
        <path d={`M12 194H${width - 12}`} stroke={c.axis} strokeWidth="2" />
        <rect x="12" y="186" width={Math.max(2, Math.min(1, view.age / 480) * (width - 24))} height="16" rx="3" fill={stateTone[view.status]} fillOpacity=".4" stroke={stateTone[view.status]} />
        <path d={`M${12 + (width - 24) / 4} 178V210`} stroke={tone.limit} strokeWidth="2" strokeDasharray="4 3" />
        <Label x={12 + (width - 24) / 4 + 6} y={222} anchor="start" size={13} tone={tone.limit}>120 s</Label>
        <Label x={width - 12} y={166} anchor="end" size={13} mono>{view.age} s</Label>
      </>;
    }}
  </Drawing>;
}

export function RefreshLab() {
  const [{ now, observed }, setView] = useState(firstView);
  const [sending, setSending] = useState(false);
  const [wording, setWording] = useState('vague');
  const age = (now - observed) * 60;
  const view = { now, observed, age, status: freshness(age) };
  const over = now >= 30 || (!sending && age >= 480);
  const message = wording === 'vague' ? ['Updated', clock(view.now)] : ['view ' + clock(view.now), 'reading ' + clock(view.observed)];
  return <Bench caption="All times are UTC on one example morning. The bar ends at 480 s.">
    <PlotStage formula="Refresh view reads the store" status={view.status} tone={view.status === 'Current' ? 'success' : 'signal'}>
      <RefreshDrawing view={view} sending={sending} message={message} />
    </PlotStage>
    <Actions>
      <button type="button" className="button button-primary" aria-disabled={over} onClick={() => { if (!over) setView(refresh(view, sending)); }}>Refresh view</button>
      <button type="button" className="button" onClick={() => setView(firstView)}>Start again</button>
    </Actions>
    <ControlGroup title="Station and message">
      <Segmented label="Message after a refresh" value={wording} onChange={setWording} options={[['vague', '“Updated”'], ['clear', 'Both times']]} />
      <ChipToggle label="Station is sending" checked={sending} onChange={setSending} />
    </ControlGroup>
    <Result items={[['Clock', clock(view.now)], ['Last reading', clock(view.observed)], ['Presses', now - firstView.now]]}>
      {over ? 'The example ends here. Press “Start again” for another try.'
        : sending ? age ? `The station is sending again, but the view still holds the reading from ${clock(observed)}. It changes only when you press “Refresh view”.` : 'A new reading had reached the store, and this refresh fetched it.'
        : !age ? 'The station is silent from now on. The store keeps this last reading.'
        : wording === 'vague' ? '“Updated” sounds like a new reading, but only the view is new. The reading is still from ' + clock(observed) + '.'
          : 'The two times make it plain that the view is new and the reading is not.'}
    </Result>
  </Bench>;
}

export function DiscoveryLab() {
  const [chance, setChance] = useState(31);
  const [sessions, setSessions] = useState(5);
  const found = discoveryChance(chance / 100, sessions);
  const shown = Math.min(99, Math.round(100 * found));
  return <Bench caption="100 dots stand for 100 studies of the same size. The share is the model’s expected value, not a simulation.">
    <PlotStage formula="1 − (1 − p)ⁿ" status={chanceText(found) + ' see it'} tone={found >= 0.8 ? 'success' : 'signal'}>
      <Drawing height={width => width < 480 ? 384 : 240} maxWidth={620} label={`${shown} of 100 studies with ${sessions} sessions see the issue at least once.`}>
        {width => {
          const stacked = width < 480;
          const size = stacked ? Math.min(24, (width - 30) / 10) : 19;
          const left = stacked ? (width - 10 * size) / 2 : 8;
          const plot = stacked ? { x: 48, y: 232, w: width - 68, h: 100 } : { x: 270, y: 34, w: width - 290, h: 140 };
          const rows = stacked ? 6 : 10;
          const across = 100 / rows;
          const step = stacked ? (width - 16) / Math.ceil(across) : size;
          return <>
            <Label x={stacked ? 8 : left} y={18} anchor="start" size={13}>100 studies</Label>
            {Array.from({ length: 100 }, (_, index) => {
              const x = stacked ? 8 + (index % 17 + 0.5) * step : left + (index % 10 + 0.5) * size;
              const y = 38 + Math.floor(index / (stacked ? 17 : 10)) * (stacked ? 20 : 18);
              return <circle key={index} cx={x} cy={y} r="5.5" fill={index < shown ? tone.good : 'none'} stroke={index < shown ? tone.good : tone.rest} strokeWidth="1.6" />;
            })}
            <Label x={8} y={stacked ? 174 : 230} anchor="start" size={13} tone={c.muted}>filled: saw the issue</Label>
            <FigurePlot {...plot} xDomain={[1, 15]} yDomain={[0, 1]} xTicks={[1, 5, 10, 15]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="sessions in the study">
              {(px, py) => <>
                <Curve points={samples(n => discoveryChance(chance / 100, n), 1, 15, 56)} px={px} py={py} tone={tone.screen} />
                <path d={`M${px(sessions)} ${py(0)}V${py(found)}`} stroke={tone.person} strokeWidth="1.8" strokeDasharray="4 3" />
                <circle cx={px(sessions)} cy={py(found)} r="6" fill={tone.person} />
              </>}
            </FigurePlot>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The issue and the study">
      <Slider name="Sessions that show the issue" min={5} max={60} value={chance} format={value => value + '%'} onChange={setChance} />
      <Slider name="Sessions in the study" min={1} max={15} value={sessions} onChange={setSessions} />
    </ControlGroup>
    <Result items={[['Seen at least once', chanceText(found)], ['Missed completely', chanceText(1 - found)]]}>
      {found >= 0.8 ? 'Most studies of this size would see this issue at least once.' : `About ${100 - shown} in 100 studies of this size would finish without seeing this issue. An empty result would not show that it is absent.`}
    </Result>
  </Bench>;
}
