import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { synchronizationWindow } from './models.js';

const seconds = value => value + ' s';
const listTimes = times => times.length ? times.map(seconds).join(', ') : 'None';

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
