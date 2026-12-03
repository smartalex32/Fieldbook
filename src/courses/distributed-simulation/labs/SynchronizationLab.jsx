import React, { useState } from 'react';
import { Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { synchronizationWindow } from './models.js';
import './federation.css';

const seconds = value => value + ' s';
const listTimes = times => times.length ? times.map(seconds).join(', ') : 'None';
const axisX = time => 34 + (time - 9) * 72;

function EventTimeline({ model, optimistic }) {
  const marked = optimistic ? model.replay : model.safe;
  const marker = optimistic ? model.inputSeconds : model.boundSeconds;
  const markerLabel = optimistic ? 'Incoming event' : 'Earliest incoming event';
  const eventLabel = optimistic ? 'Replay local event' : 'Safe local event';
  return <figure className="lab-figure extra-plot">
    <svg viewBox="0 0 500 110" role="img" aria-label="Local events and the incoming time on one simulation timeline">
      <line x1={axisX(9)} x2={axisX(15)} y1="64" y2="64" stroke="var(--line-strong)" />
      {[9, 10, 11, 12, 13, 14, 15].map(time => <g key={time}>
        <path d={`M${axisX(time)} 64v8`} stroke="var(--line-strong)" />
        <text x={axisX(time)} y="94" textAnchor="middle" fill="var(--text)" fontSize="17">{seconds(time)}</text>
      </g>)}
      <path d={`M${axisX(marker)} 18v51`} stroke={color.amber} strokeWidth="3" strokeDasharray="6 4" />
      {model.localEvents.map(time => <circle key={time} cx={axisX(time)} cy="48" r="8"
        fill={marked.includes(time) ? color.teal : 'var(--plot)'} stroke={color.teal} strokeWidth="3" />)}
    </svg>
    <figcaption className="simulation-timeline-key lab-caption">
      <Legend items={[[markerLabel, color.amber], [eventLabel, color.teal]]} />
      <span>Filled dots {optimistic ? 'need replay' : 'are safe to process'}. Open dots {optimistic ? 'keep their local result' : 'wait for a later bound'}.</span>
    </figcaption>
  </figure>;
}

export default function SynchronizationLab({ initialMode = 'conservative' }) {
  const optimisticDefault = initialMode === 'optimistic';
  const [optimistic, setOptimistic] = useState(optimisticDefault);
  const [lookahead, setLookahead] = useState(1);
  const [inputTime, setInputTime] = useState(11);
  const model = synchronizationWindow(lookahead, inputTime);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Sender lookahead" value={lookahead} min={0} max={5} format={seconds}
          onChange={value => {
            setLookahead(value);
            setInputTime(Math.max(inputTime, model.senderSeconds + value));
          }} />
        {optimistic && (
          <Slider name="Late input timestamp" value={model.inputSeconds} min={model.boundSeconds} max={15}
            format={seconds} onChange={setInputTime} />
        )}
        <label>
          <input type="checkbox" checked={optimistic} onChange={event => setOptimistic(event.target.checked)} />
          {' '}Process optimistically
        </label>
      </div>
      <EventTimeline model={model} optimistic={optimistic} />
      <div aria-live="polite">
        <Metrics items={[
          ['Sender simulation time', seconds(model.senderSeconds)],
          ['Earliest allowed incoming time', seconds(model.boundSeconds)],
          ['Receiver events', listTimes(model.localEvents)],
          ...(optimistic ? [
            ['Straggler recovery', !model.replay.length ? 'No rollback required' :
              model.checkpoint === null ? 'Restore initial state' : 'Restore after ' + seconds(model.checkpoint)],
            ['Local events to replay', listTimes(model.replay)],
            ['Input and affected events', listTimes([model.inputSeconds, ...model.replay])],
          ] : [
            ['Safe to process', listTimes(model.safe)],
            ['Waiting at or beyond the bound', listTimes(model.waits)],
          ]),
        ]} />
      </div>
      <p className="lab-caption">One incoming sender and three local events. Any previously sent events below the bound
        are accounted for. At a tie, new input precedes local work. Optimistic mode assumes all three local events
        already ran and counts local replay only.</p>
    </div>
  );
}
