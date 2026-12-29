import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlaybackBar, PlotStage, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Badge, Cell, Lines, Screen, tone } from '../parts.jsx';
import { Actions, Bench, Result } from './bench.jsx';
import { alarmEvents, alarmQueue, freshness, probeAnswers, replayAges, streamView, streamWind } from './models.js';

const at = minute => '09:' + String(minute).padStart(2, '0');

function StreamDrawing({ view, labels, paused }) {
  const stacked = width => width < 460;
  return <Drawing height={width => stacked(width) ? 316 : 170} maxWidth={680} label={`Map shows ${streamWind(view.observed)} metres per second. Trend ends at ${at(view.trendEnd)}.` + (labels ? ` The last reading is from ${at(view.observed)} and is ${view.status.toLowerCase()}.` : '')}>
    {width => {
      const narrow = stacked(width);
      const inset = Math.max(8, width * 0.04 - 6);
      const w = narrow ? width - 2 * inset : (width - 2 * inset - 12) / 2;
      const [tx, ty] = narrow ? [inset, 162] : [inset + 12 + w, 8];
      const px = minute => tx + 20 + minute * (w - 40) / 12;
      const py = value => ty + 122 - (value - 8) * 8;
      return <>
        <Screen x={inset} y={8} w={w} h={146} title="Map, North 07"><Label x={inset + w / 2} y={78} size={22} weight={700} halo="none">{streamWind(view.observed)} m/s</Label>
          {labels ? <><Label x={inset + w / 2} y={104} size={13} weight={500} halo="none">seen {at(view.observed)} UTC</Label><Badge x={inset + w / 2 - 44} y={116} state={view.status} /></> : <Label x={inset + w / 2} y={104} size={13} weight={500} tone={c.muted} halo="none">wind</Label>}</Screen>
        <Screen x={tx} y={ty} w={w} h={146} title="Trend, North 07">
          {Array.from({ length: view.trendEnd }, (_, index) => <path key={index} d={`M${px(index)} ${py(streamWind(index))}L${px(index + 1)} ${py(streamWind(index + 1))}`} stroke={tone.data} strokeWidth="2.4" />)}
          <circle cx={px(view.trendEnd)} cy={py(streamWind(view.trendEnd))} r="5" fill={tone.data} />
          {labels && <><path d={`M${px(view.now)} ${ty + 34}V${ty + 122}`} stroke={tone.person} strokeWidth="2" strokeDasharray="4 3" /><Label x={tx + 12} y={ty + 140} anchor="start" size={13} weight={500} halo="none">{paused ? `paused, ends ${at(view.trendEnd)}` : `ends ${at(view.trendEnd)}`}</Label><Label x={tx + w - 10} y={ty + 140} anchor="end" size={13} tone={tone.person} halo="none">now</Label></>}
        </Screen>
      </>;
    }}
  </Drawing>;
}

export function StreamLab() {
  const [lastSent, setLastSent] = useState(3);
  const [labels, setLabels] = useState(false);
  const [pausedAt, setPausedAt] = useState(null);
  const clock = usePlayhead({ duration: 12, rate: 1.5, step: 1 });
  const minute = Math.floor(clock.time + 1e-6);
  const advance = action => {
    if (clock.time === 12) setPausedAt(null);
    action();
  };
  const view = streamView(minute, lastSent, pausedAt);
  const paused = pausedAt !== null;
  return <Bench caption="The status turns to Stale when the last reading is more than 120 s old.">
    <PlotStage formula={'wall clock ' + at(minute)} status={labels ? view.status : 'No times shown'} tone={!labels ? 'primary' : view.status === 'Stale' ? 'signal' : 'success'}>
      <StreamDrawing view={view} labels={labels} paused={paused} />
    </PlotStage>
    <PlaybackBar playing={clock.playing} onTogglePlay={() => advance(clock.toggle)} onStep={() => advance(clock.step)} onReset={() => { clock.reset(); setPausedAt(null); }} stepLabel="1 min" readout={at(minute)} />
    <ControlGroup title="Screen and station">
      <ChipToggle label="Show times and age" checked={labels} onChange={setLabels} />
      <ChipToggle label="Pause the trend" checked={paused} onChange={on => setPausedAt(on ? minute : null)} />
      <Slider name="Last reading sent at" min={1} max={12} step={1} value={lastSent} format={at} onChange={setLastSent} />
    </ControlGroup>
    <Result items={labels ? [['Observed', at(view.observed)], ['Age', view.age + ' s'], ['Trend is missing', view.waiting + (view.waiting === 1 ? ' reading' : ' readings')]] : [['Observed', 'not shown'], ['Age', 'not shown'], ['Trend is missing', 'not shown']]}>
      {!labels && paused ? 'The trend is paused, and nothing on the screen says so.' : !labels ? 'Both views look healthy. Nothing on the screen says how old they are.'
        : view.waiting ? 'The trend is paused and ends earlier than the map. Its label says so.'
          : view.age ? `The station has been silent for ${view.age} s. Both views keep the last value and say when it was measured.` : 'Both views show the reading of this minute.'}
    </Result>
  </Bench>;
}

function ReplayDrawing({ second, hidden }) {
  return <Drawing height={150} maxWidth={480} label={hidden ? 'The screen is hidden.' : replayAges(second).map(({ id, age }) => `${id} ${age} seconds old`).join(', ') + '.'}>
    {width => {
      const left = 8;
      return <Screen x={left} y={8} w={width - 16} h={132} title={hidden ? 'Replay stopped' : 'All stations'}>
        {hidden ? <><rect x={left + 1} y="33" width={width - 18} height="106" fill={c.ink} fillOpacity=".12" /><Lines x={width / 2} y={82} gap={20} halo="none" lines={['The screen is hidden.', 'Answer from memory.']} /></>
          : replayAges(second).map(({ id, age }, index) => <g key={id}><Label x={left + 14} y={60 + index * 32} anchor="start" size={14} halo="none">{id}</Label><Label x={width * 0.53} y={60 + index * 32} anchor="end" size={14} mono halo="none">{age} s</Label><Badge x={width - 112} y={43 + index * 32} state={freshness(age)} /></g>)}
      </Screen>;
    }}
  </Drawing>;
}

const questions = {
  seen: ['How old was the last reading of North 07?', [['a', 'up to 95 s'], ['b', '96 to 115 s'], ['c', '116 s or more']]],
  meaning: ['Could that reading support a report on the wind now?', [['yes', 'Yes, it was current'], ['no', 'No, it was stale']]],
  soon: ['If the station stays silent, what will its badge say in 30 seconds?', [['yes', 'Current'], ['no', 'Stale']]],
};

export function ProbeLab() {
  const [frozen, setFrozen] = useState(false);
  const [answers, setAnswers] = useState({});
  const clock = usePlayhead({ duration: 60, rate: 3, step: 5 });
  const second = Math.floor(clock.time + 1e-6);
  const truth = probeAnswers(second);
  const done = Object.keys(answers).filter(key => answers[key]).length === 3;
  const right = Object.keys(questions).filter(key => answers[key] === truth[key]).length;
  const hidden = frozen && !done;
  return <Bench caption="The replay runs at three times normal speed. North 07 sends nothing, so its age only grows.">
    <PlotStage formula={frozen ? 'frozen' : 'replay'} status={done ? `${right} of 3 right` : frozen ? 'Answer below' : clock.time >= 60 ? 'Replay over' : 'Watch'} tone={done ? right === 3 ? 'success' : 'signal' : 'primary'}>
      <ReplayDrawing second={second} hidden={hidden} />
    </PlotStage>
    {!frozen && <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="5 s" readout={second + ' s'} />}
    <Actions>
      {frozen ? <button type="button" className="button" onClick={() => { setFrozen(false); setAnswers({}); }}>{done ? 'Go on with the replay' : 'Show the screen again'}</button>
        : <button type="button" className="button button-primary" onClick={() => { if (clock.playing) clock.toggle(); setFrozen(true); setAnswers({}); }}>Freeze and ask</button>}
    </Actions>
    {frozen && <ControlGroup title="Answer all three">
      {Object.entries(questions).map(([key, [question, options]]) => <Select key={key} name={question} value={answers[key] ?? ''} onChange={value => { if (!done) setAnswers({ ...answers, [key]: value }); }} options={[['', 'choose'], ...options]} />)}
    </ControlGroup>}
    <Result items={Object.keys(questions).map((key, index) => [['Perception', 'Comprehension', 'Projection'][index], !done ? 'open' : answers[key] === truth[key] ? 'right' : 'not right'])}>
      {!frozen ? 'Try to keep all three stations in mind. You do not know when the replay will stop.'
        : !done ? 'The answers appear when you have chosen all three.'
          : `North 07 was ${replayAges(second)[0].age} s old, so it was ${freshness(replayAges(second)[0].age).toLowerCase()}. After 30 more seconds of silence it is ${freshness(replayAges(second)[0].age + 30).toLowerCase()}.`}
    </Result>
  </Bench>;
}

const queue = alarmQueue(alarmEvents);
const kindTone = { 'north-outage': tone.stop, 'south-clock': tone.limit, sync: tone.rest };

function MinuteDrawing({ mode, acknowledged }) {
  return <Drawing height={156} maxWidth={680} label={mode === 'raw' ? '40 messages in one minute: 10 about North 07, one about South 01 and 29 about routine work.' : `Two active problems. North 07 is ${acknowledged ? 'acknowledged' : 'not acknowledged'}.`}>
    {width => {
      const x = second => 12 + (second - 1) * (width - 24) / 40;
      return <>
        {alarmEvents.map(event => <rect key={event.second} x={x(event.second)} y={event.action ? 14 : 28} width={Math.max(3, (width - 24) / 40 - 3)} height={event.action ? 40 : 26} rx="1.5" fill={kindTone[event.key]} fillOpacity={mode === 'queue' && !event.action ? 0.15 : event.action ? 1 : 0.6} />)}
        <Label x={12} y={72} anchor="start" size={13} mono weight={500}>1 s</Label><Label x={x(41)} y={72} anchor="end" size={13} mono weight={500}>40 s</Label>
        {mode === 'raw' ? <><Label x={width / 2} y={108} size={13}>40 messages, one row for each</Label><Label x={width / 2} y={130} size={13} weight={500} tone={c.muted}>tall bars need a person</Label></>
          : <><Arrow x1={x(14.5)} y1={58} x2={x(14.5)} y2={82} color={tone.stop} /><Arrow x1={x(26.5)} y1={58} x2={x(26.5)} y2={118} color={tone.limit} />
            <Cell x={12} y={86} w={Math.min(230, x(26) - 16)} h={28} tone={tone.stop} strong={!acknowledged}>{acknowledged ? 'North 07, seen' : 'North 07, new'}</Cell><Cell x={width / 2} y={122} w={width / 2 - 12} h={28} tone={tone.limit} strong>South 01, new</Cell></>}
      </>;
    }}
  </Drawing>;
}

export function AlarmLab() {
  const [mode, setMode] = useState('raw');
  const [acknowledged, setAcknowledged] = useState(false);
  const rows = mode === 'raw' ? alarmEvents : queue;
  return <Bench caption="The seconds are counted from the start of the replay. The priorities and time limits are examples.">
    <PlotStage formula={mode === 'raw' ? 'every message' : 'one row per problem'} status={rows.length + ' rows'} tone={mode === 'raw' ? 'signal' : 'success'}>
      <MinuteDrawing mode={mode} acknowledged={acknowledged} />
    </PlotStage>
    <ControlGroup title="View">
      <Select name="One-minute replay view" value={mode} onChange={setMode} options={[['raw', 'Raw messages'], ['queue', 'Rationalised queue']]} />
    </ControlGroup>
    <div className="ux-table ux-table-long" tabIndex={0} role="region" aria-label="Replay entries">
      <table>
        <caption>{mode === 'raw' ? 'Messages in order of time' : 'Active problems by first message'}</caption>
        <thead><tr><th scope="col">Second</th><th scope="col">Problem or message</th><th scope="col">Action and state</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.second}>
          <td className="ux-number">{row.second}</td><th scope="row">{row.title}{row.repeats > 1 && `, ${row.repeats} messages`}</th>
          <td>{row.action ?? 'Log only'}{row.priority && <><br />{row.priority}: {row.response}</>}
            {row.key === 'north-outage' && <><br />{acknowledged ? 'Acknowledged, still active' : 'Not acknowledged'}</>}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <Actions><button type="button" className="button button-primary" aria-disabled={acknowledged} onClick={() => setAcknowledged(true)}>Acknowledge North 07 outage</button></Actions>
    <p role="status">{acknowledged && 'North 07 outage acknowledged. The feed remains stale.'}</p>
    <Result items={[['Messages recorded', alarmEvents.length], ['Rows to read', rows.length], ['Problems that need a person', queue.length]]}>
      {acknowledged ? 'Someone now owns the problem. The station is still silent.' : mode === 'raw' ? 'The ten North 07 messages sit between routine ones, and the single one about South 01 is easy to miss.' : 'Two rows are left. The history of 40 messages is still recorded.'}
    </Result>
  </Bench>;
}
