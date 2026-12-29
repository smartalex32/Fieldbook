import React, { useEffect, useId, useRef, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Cursor, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { cutOff, handoffErrors, pointerAt, targetModel } from './models.js';

const reference = { name: 'A', distance: 240, width: 24, choices: 4 };
const raceEnd = 1200;
const pixels = value => value + ' px';

function RaceDrawing({ rows, time }) {
  return <Drawing height={2 * 124 + 24} maxWidth={620} label={`At ${Math.round(time)} milliseconds: ` + rows.map(row => `${row.name} is ${time < row.choice ? 'choosing' : time < row.total ? 'moving' : 'on the target'}`).join(', ') + '.'}>
    {width => {
      const scale = (width - 60) / 352;
      const clock = value => 14 + value * (width - 28) / raceEnd;
      return <>
        {rows.map((row, index) => {
          const y = 10 + index * 124;
          const target = 26 + row.distance * scale;
          const reached = pointerAt(time - row.choice, row.distance, row.movement) * scale;
          return <g key={row.name}>
            <Label x={14} y={y + 14} anchor="start" size={13} weight={700}>{row.name}</Label>
            <path d={`M26 ${y + 40}H${target}`} stroke={c.axis} strokeDasharray="4 4" />
            <rect x={target - row.width * scale / 2} y={y + 24} width={row.width * scale} height="32" rx="4" fill={tone.screen} fillOpacity={time >= row.total ? 0.5 : 0.18} stroke={tone.screen} strokeWidth="2" />
            <circle cx="26" cy={y + 40} r="4" fill={c.axis} />
            <Cursor x={26 + reached} y={y + 38} />
            <Cell x={clock(0)} y={y + 78} w={clock(row.choice) - clock(0)} h={24} tone={tone.data}>choose</Cell>
            <Cell x={clock(row.choice)} y={y + 78} w={clock(row.total) - clock(row.choice)} h={24} tone={tone.person}>move</Cell>
            <path d={`M${clock(time)} ${y + 72}V${y + 108}`} stroke={c.ink} strokeWidth="2" />
          </g>;
        })}
        <Label x={clock(0)} y={268} anchor="start" size={13} mono weight={500}>0</Label><Label x={clock(600)} y={268} size={13} mono weight={500}>600 ms</Label><Label x={clock(raceEnd)} y={268} anchor="end" size={13} mono weight={500}>1200</Label>
      </>;
    }}
  </Drawing>;
}

export function TargetLab() {
  const [distance, setDistance] = useState(240);
  const [width, setWidth] = useState(48);
  const [choices, setChoices] = useState('4');
  const clock = usePlayhead({ duration: raceEnd, rate: 250, step: 100, initial: 700 });
  const rows = [reference, { name: 'B', distance, width, choices: Number(choices) }].map(row => {
    const model = targetModel(row.distance, row.width, row.choices);
    return { ...row, ...model, total: model.choice + model.movement };
  });
  const [a, b] = rows;
  const saved = Math.round(a.total - b.total);
  return <Bench caption="Distances and widths share one scale. Playback runs at a quarter of the real speed.">
    <PlotStage formula="choose, then move" status={saved === 0 ? 'Same time' : `B ${saved > 0 ? 'faster' : 'slower'} by ${Math.abs(saved)} ms`} tone={saved > 0 ? 'success' : 'primary'}>
      <RaceDrawing rows={rows} time={clock.time} />
    </PlotStage>
    <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="100 ms" readout={`${Math.round(clock.time)} ms`} />
    <ControlGroup title="Target B">
      <Slider name="Target distance" value={distance} min={40} max={320} step={20} format={pixels} onChange={setDistance} />
      <Slider name="Target width" value={width} min={16} max={64} step={8} format={pixels} onChange={setWidth} />
      <Select name="Equally likely choices" value={choices} onChange={setChoices} options={['2', '4', '8', '16'].map(n => [n, n])} />
    </ControlGroup>
    <Result items={[['Difficulty of B', b.difficulty.toFixed(2) + ' bits'], ['Moving, A and B', `${a.movement.toFixed(1)} and ${b.movement.toFixed(1)} ms`], ['Uncertainty of B', b.entropy + (b.entropy === 1 ? ' bit' : ' bits')], ['Choosing, A and B', `${a.choice.toFixed(0)} and ${b.choice.toFixed(0)} ms`]]}>
      {b.choice !== a.choice ? 'The number of choices changes how long the pointer waits. It does not change how it moves.'
        : b.difficulty === a.difficulty ? 'Both targets have the same distance-to-width ratio, so the model gives them the same movement time.'
          : b.difficulty < a.difficulty ? 'B is wider for its distance, so the reach needs less precision and ends sooner.' : 'B is narrower for its distance, so the reach needs more precision and takes longer.'}
    </Result>
  </Bench>;
}

export function FormLab() {
  const prefix = useId();
  const stationField = useRef(null);
  const noteField = useRef(null);
  const [variant, setVariant] = useState('generic');
  const [station, setStation] = useState('North 07');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [outcome, setOutcome] = useState(null);
  const specific = variant === 'specific';
  useEffect(() => {
    if (specific && (errors.station || errors.note)) (errors.station ? stationField : noteField).current.focus();
  }, [specific, errors]);
  function reset(value) {
    setVariant(value);
    setStation('North 07');
    setNote('');
    setErrors({});
    setStatus('');
    setOutcome(null);
  }
  function submit(event) {
    event.preventDefault();
    const next = handoffErrors(station, note);
    const focused = { [prefix + '-station']: 'Station field', [prefix + '-note']: 'Note field' }[document.activeElement.id] ?? (event.currentTarget.contains(document.activeElement) ? 'Submit button' : 'not in the form');
    const typed = [station, note].filter(value => value.trim()).length;
    setErrors(next);
    if (next.station || next.note) {
      setStatus(specific ? 'Correct the marked field.' : 'Submission failed. Try again.');
      setOutcome({ kept: specific ? typed : 0, typed, focus: specific ? next.station ? 'Station field' : 'Note field' : focused });
      if (!specific) {
        setStation('');
        setNote('');
      }
    } else {
      const name = station.trim();
      setStatus('Handoff saved for ' + name + ' in this example.' + (name === 'North 07' ? '' : ' The exercise asks for North 07.'));
      setOutcome({ kept: typed, typed, focus: focused, saved: true });
    }
  }
  const message = field => specific && errors[field] && <p id={`${prefix}-${field}-error`} className="ux-field-error"><span aria-hidden="true">▲</span> {errors[field]}</p>;
  return <Bench caption="The forms accept the station names of this course: North 07, East 04, West 02 and South 01.">
    <PlotStage formula={specific ? 'errors at the field' : 'one general error'} status={!outcome ? 'Not submitted' : outcome.saved ? 'Saved' : 'Not saved'} tone={!outcome ? 'primary' : outcome.saved ? 'success' : 'danger'}>
      <form className="ux-form" onSubmit={submit} noValidate>
        <label htmlFor={prefix + '-station'}>Station identifier (required)</label>
        <input id={prefix + '-station'} ref={stationField} value={station} required aria-invalid={Boolean(specific && errors.station)}
          aria-describedby={specific && errors.station ? prefix + '-station-error' : undefined} onChange={event => setStation(event.target.value)} />
        {message('station')}
        <label htmlFor={prefix + '-note'}>Handoff note (required)</label>
        <textarea id={prefix + '-note'} ref={noteField} value={note} required rows={2} aria-invalid={Boolean(specific && errors.note)}
          aria-describedby={specific && errors.note ? prefix + '-note-error' : undefined} onChange={event => setNote(event.target.value)} />
        {message('note')}
        <button type="submit" className="button button-primary">Submit handoff</button>
        <p role="status">{status}</p>
      </form>
    </PlotStage>
    <ControlGroup title="How the form reports a problem">
      <Select name="Error treatment" value={variant} onChange={reset} options={[['generic', 'Generic error'], ['specific', 'Preserved input and field errors']]} />
    </ControlGroup>
    <Result items={[['Entries kept', outcome ? `${outcome.kept} of ${outcome.typed}` : '–'], ['Keyboard focus', outcome ? outcome.focus : '–']]}>
      {!outcome ? 'The note is still empty. Submit to see how this form reacts.'
        : outcome.saved ? 'Both fields are valid, so the form names the station that it saved.'
          : specific ? 'The form says what to fix, keeps what you typed and puts the cursor there.' : 'The form names no field and clears what you typed. You have to start again.'}
    </Result>
  </Bench>;
}

const contentWidth = 400;

function WindowDrawing({ width: windowWidth, reflows }) {
  const lost = cutOff(windowWidth, contentWidth, reflows);
  return <Drawing height={176} maxWidth={600} label={`A window ${windowWidth} pixels wide. ${lost ? lost + ' pixels of the page are cut off.' : 'The whole page fits.'}`}>
    {width => {
      const scale = (width - 8) / 570;
      const edge = 4 + windowWidth * scale;
      const stacked = reflows && windowWidth < contentWidth + 20;
      const pageWidth = (reflows ? windowWidth - 12 : contentWidth) * scale;
      const column = stacked ? pageWidth : pageWidth / 2 - 3;
      return <>
        <rect x="4" y="30" width={windowWidth * scale} height="138" rx="6" fill={c.surface} stroke={tone.person} strokeWidth="2.4" />
        <Label x={4} y={20} anchor="start" size={13} tone={tone.person}>window {windowWidth} px</Label>
        <Cell x={9} y={38} w={column} h={stacked ? 58 : 122} tone={tone.limit}>Status</Cell>
        <Cell x={stacked ? 9 : 15 + column} y={stacked ? 102 : 38} w={column} h={stacked ? 58 : 122} tone={tone.screen}>Details</Cell>
        {lost > 0 && <><path d={`M${edge} 30V168`} stroke={tone.stop} strokeWidth="3" /><Label x={width - 4} y={20} anchor="end" size={13} tone={tone.stop}>{lost} px cut off</Label></>}
      </>;
    }}
  </Drawing>;
}

export function ResponsiveLab() {
  const [width, setWidth] = useState(280);
  const [variant, setVariant] = useState('fixed');
  const reflows = variant === 'reflow';
  const lost = cutOff(width, contentWidth, reflows);
  return <Bench caption="The fixed page needs 400 px. The reflowing page stacks its columns below 420 px. The live preview uses the window width up to the space you have here.">
    <PlotStage formula={reflows ? 'columns stack' : 'columns stay side by side'} status={lost ? 'Scroll sideways' : 'Fits'} tone={lost ? 'danger' : 'success'}>
      <WindowDrawing width={width} reflows={reflows} />
    </PlotStage>
    <div className="ux-preview" style={{ width }} role="group" aria-label="Live preview">
      <div className={'ux-preview-content ux-preview-' + variant}>
        <section><h3>North 07</h3><p>Stale, last seen 09:01 UTC</p></section>
        <details><summary>Station details</summary><p>Wind 12 m/s, channel N7-A</p></details>
      </div>
    </div>
    <ControlGroup title="Window and page">
      <Segmented label="Layout" value={variant} onChange={setVariant} options={[['fixed', 'Fixed columns'], ['reflow', 'Reflowing columns']]} />
      <Slider name="Window width" min={240} max={560} step={20} value={width} format={pixels} onChange={setWidth} />
    </ControlGroup>
    <Result items={[['Window', pixels(width)], ['Cut off', lost ? pixels(lost) : 'nothing']]}>
      {lost ? 'Part of the second column lies outside the window. You must scroll sideways to reach it.'
        : reflows && width < contentWidth + 20 ? 'The columns stack in reading order, so everything fits without sideways scrolling.' : 'There is room for both columns side by side.'}
    </Result>
  </Bench>;
}
