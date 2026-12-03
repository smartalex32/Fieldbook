import React, { useEffect, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { federationTrace } from './models.js';
import './federation.css';

const participants = ['Tram', 'Router', 'Display'];

export default function FederationLab() {
  const [delay, setDelay] = useState(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const trace = federationTrace(delay);
  const step = trace[index];
  const last = trace.length - 1;
  const active = playing && index < last;

  useEffect(() => {
    if (!active) return;
    const next = window.setTimeout(() => setIndex(index + 1), 1100);
    return () => window.clearTimeout(next);
  }, [active, index]);

  function seek(nextIndex) {
    setPlaying(false);
    setIndex(nextIndex);
  }

  function togglePlayback() {
    if (index === last) setIndex(0);
    setPlaying(!active);
  }

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Extra wall delay" value={delay} min={0} max={600} step={20}
          format={value => value + ' ms'} onChange={setDelay} />
      </div>
      <div className="federation-track" aria-hidden="true">
        <span className="federation-marker" style={{ transform: 'translateX(' + step.participant * 100 + '%)' }}>
          <i />
        </span>
        {participants.map(name => <span key={name}>{name}</span>)}
      </div>
      <div className="federation-controls">
        <button type="button" className="button" onClick={togglePlayback}>
          {active ? 'Pause' : index === last ? 'Replay' : 'Play'}
        </button>
        <button type="button" className="button" disabled={index === 0} onClick={() => seek(index - 1)}>Previous step</button>
        <button type="button" className="button" disabled={index === last} onClick={() => seek(index + 1)}>Next step</button>
      </div>
      <div aria-live={active ? 'off' : 'polite'}>
        <Metrics items={[
          ['Step ' + (index + 1) + ' of ' + trace.length, step.label],
          ['Participant', participants[step.participant]],
          ['Elapsed wall time', step.wallMs + ' ms'],
          ['State timestamp', step.simulationSeconds === null ? 'Awaiting publish' : step.simulationSeconds + ' s simulated'],
        ]} />
      </div>
      <p className="lab-caption">One writer, one router and reliable in-order delivery. Playback advances one trace row at a time.
        The shown wall times are synthetic measurements, independent of playback speed.</p>
    </div>
  );
}
