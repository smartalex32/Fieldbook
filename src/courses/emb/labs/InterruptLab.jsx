import './emb-labs.css';
import React, { useState } from 'react';
import { Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Trace } from './Trace.jsx';
import { defaultArrivals, interruptClockMHz, interruptHorizon, pulseCycles, simulateInterrupts } from './interrupt-model.js';

const states = ['Main', 'Entry 1', 'Service 1', 'Entry 2', 'Service 2'];
const duration = interruptHorizon / interruptClockMHz;
const asMicroseconds = cycles => cycles / interruptClockMHz;

export default function InterruptLab() {
  const [mode, setMode] = useState('interrupt');
  const [priority1, setPriority1] = useState(3);
  const [priority2, setPriority2] = useState(1);
  const [handlerCycles, setHandlerCycles] = useState(28);
  const [pollCycles, setPollCycles] = useState(32);
  const [triggerCount, setTriggerCount] = useState(0);
  const { spans, pulses } = simulateInterrupts({
    mode, priorities: [priority1, priority2], handlerCycles, pollCycles,
    arrivals: triggerCount ? defaultArrivals : [],
  });
  return (
    <>
      <div className="emb-controls">
        <label>Detection mode <select value={mode} onChange={event => setMode(event.target.value)}>
          <option value="interrupt">Interrupt</option><option value="polling">Polling</option>
        </select></label>
        <button type="button" className="button" onClick={() => setTriggerCount(count => count + 1)}>
          Trigger external IRQs
        </button>
      </div>
      {mode === 'interrupt' ? (
        <>
          <Slider name="IRQ1 priority" value={priority1} min={0} max={7} onChange={setPriority1} />
          <Slider name="IRQ2 priority" value={priority2} min={0} max={7} onChange={setPriority2} />
        </>
      ) : (
        <Slider name="Poll interval" value={pollCycles} min={4} max={64}
          format={value => value + ' cycles'} onChange={setPollCycles} />
      )}
      <Slider name="Handler duration" value={handlerCycles} min={4} max={64}
        format={value => value + ' cycles'} onChange={setHandlerCycles} />
      <p>At 48 MHz, a smaller interrupt priority number gives greater urgency. Both input pulses last {pulseCycles} cycles.</p>
      <Trace label="CPU execution by context. The table gives the same trace as cycle intervals."
        duration={duration} ticks={[0, 1, 2, 3, 4]} units="Time (µs)"
        markers={pulses.map(pulse => ({ time: asMicroseconds(pulse.arrival), label: 'IRQ' + (pulse.index + 1) }))}
        rows={states.map(state => ({
          name: state,
          draw: (x, y) => spans.filter(span => span.state === state).map(span => (
            <rect key={span.start} x={x(asMicroseconds(span.start))} y={y - 3}
              width={x(asMicroseconds(span.end)) - x(asMicroseconds(span.start))} height="14"
              fill={state.startsWith('Entry') ? color.amber : color.lime} />
          )),
        }))} />
      <div role="status">
        {triggerCount === 0 ? <p>Trigger the pulses to measure service latency.</p>
          : <Metrics items={pulses.map((pulse, index) => [
            'IRQ' + (index + 1) + ' edge to first service',
            pulse.latency === null ? 'Missed pulse'
              : pulse.latency + ' cycles (' + asMicroseconds(pulse.latency).toFixed(3) + ' µs)',
          ])} />}
      </div>
      {triggerCount > 0 && (
        <details key={triggerCount}>
          <summary>Read CPU intervals</summary>
          <div className="emb-table">
            <table><caption>Execution in CPU cycles</caption>
              <thead><tr><th scope="col">Context</th><th scope="col">Start</th><th scope="col">End</th></tr></thead>
              <tbody>{spans.map(span => <tr key={span.start}>
                <th scope="row">{span.state}</th><td>{span.start}</td><td>{span.end}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
    </>
  );
}
