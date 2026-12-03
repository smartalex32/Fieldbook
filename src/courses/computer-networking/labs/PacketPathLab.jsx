import React, { useEffect, useState } from 'react';
import { Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { packetPath } from './models.js';
import './network-labs.css';

export default function PacketPathLab() {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [animateStep, setAnimateStep] = useState(false);
  const last = packetPath.length - 1;
  const step = packetPath[stepIndex];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const next = stepIndex + 1;
      setAnimateStep(true);
      setStepIndex(next);
      if (next === last) setPlaying(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [playing, stepIndex, last]);

  function jump(index) {
    setPlaying(false);
    setAnimateStep(false);
    setStepIndex(index);
  }

  function togglePlayback() {
    if (stepIndex === last) {
      setAnimateStep(false);
      setStepIndex(0);
    }
    setPlaying(!playing);
  }

  return (
    <div className="extra-lab">
      <svg className="network-path" viewBox="0 0 320 72" role="img" aria-label={'Packet at ' + step.device}>
        <line x1="36" y1="24" x2="282" y2="24" stroke={color.muted} strokeWidth="2" />
        {packetPath.map(({ device }, index) => (
          <g key={device}>
            <circle cx={36 + 82 * index} cy="24" r="10" fill="var(--plot)" stroke={color.muted} strokeWidth="2" />
            <text x={36 + 82 * index} y="54" textAnchor="middle" fill="var(--text)" fontSize="13">{device}</text>
          </g>
        ))}
        <circle className={animateStep ? 'network-packet is-moving' : 'network-packet'}
          cx="36" cy="24" r="7" fill={color.lime} style={{ transform: 'translateX(' + (82 * stepIndex) + 'px)' }} />
      </svg>
      <div className="network-buttons">
        <button type="button" className="button" onClick={() => jump(stepIndex - 1)} disabled={stepIndex === 0}>Previous step</button>
        <button type="button" className="button" onClick={() => jump(stepIndex + 1)} disabled={stepIndex === last}>Next step</button>
        <button type="button" className="button" onClick={togglePlayback}>
          {playing ? 'Pause playback' : stepIndex === last ? 'Replay packet' : 'Play packet'}
        </button>
      </div>
      <div aria-live={playing ? 'off' : 'polite'}>
        <p><strong>{stepIndex + 1} of {last + 1} · {step.device}</strong> {step.event}</p>
        <Metrics items={[
          ['IPv4 source', step.sourceIp], ['IPv4 destination', step.destinationIp],
          ['MAC source', step.sourceMac], ['MAC destination', step.destinationMac],
          ['Time to Live (TTL)', step.ttl],
        ]} />
      </div>
      <p className="lab-caption">One IPv4 packet, populated routes and neighbour caches, and two Ethernet links at the router. Playback shows order. Frame and forwarding times are illustrative.</p>
    </div>
  );
}
