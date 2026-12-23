import React, { useEffect, useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { c, Device, Drawing, Label, Region } from '../../../components/lab/SystemFigure.jsx';
import { packetPath } from './models.js';
import './network-labs.css';

const kinds = ['sensor', 'switch', 'router', 'server'];
const short = mac => '…' + mac.slice(-5);

/** One wrapper of the opened packet: what it says, and whether this step changed it. */
function Wrapper({ x, y, w, h, name, tone, fields, changed, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="6" fill={tone} fillOpacity={changed ? 0.16 : 0.06} stroke={tone} strokeWidth={changed ? 2.8 : 1.6} />
    <Label x={x + 10} y={y + 19} anchor="start" size={13} weight={700} tone={tone}>{name}</Label>
    {changed && <Label x={x + w - 10} y={y + 19} anchor="end" size={13} weight={700} tone={tone}>changed</Label>}
    {fields.map((text, index) => <Label key={text} x={x + 10} y={y + 38 + index * 17} anchor="start" size={13} mono>{text}</Label>)}
    {children}
  </g>;
}

// Lesson 1 opens the same packet before addresses have been taught.
const plainEvents = [
  'The sensor wraps the reading and labels it for the next stop, the router.',
  'The switch passes it along inside the field network. Nothing on the labels changes.',
  'The router puts on a new label for the next stop. The final destination stays the same.',
  'The collector is the final destination, so it opens the packet and reads the level.',
];

function PathDrawing({ stepIndex, animate, plain }) {
  const step = packetPath[stepIndex];
  const atRouter = stepIndex === 2;
  return <Drawing height={386} label={'Packet at ' + step.device}>
    {width => {
      const gap = (width - 76) / 3;
      const x = index => 38 + index * gap;
      const right = width - 8;
      return <>
        <Region x={6} y={14} w={x(2) - 12} h={104} label="Field network" tone={c.primary} />
        <Region x={x(2) + 6} y={14} w={right - x(2) - 4} h={104} label="Office" tone={c.secondary} />
        <line x1={x(0)} x2={x(3)} y1="66" y2="66" stroke={c.axis} strokeWidth="3" />
        {packetPath.map(({ device }, index) => <Device key={device} kind={kinds[index]} x={x(index)} y={66} label={device}
          size={width < 340 ? 13 : 14} tone={index === stepIndex ? c.accent : c.axis} />)}
        <g className={animate ? 'network-packet is-moving' : 'network-packet'} style={{ transform: `translateX(${x(stepIndex)}px)` }}>
          <rect x="-15" y="28" width="30" height="18" rx="3" fill={c.accent} stroke={c.plot} strokeWidth="2" />
          <path d="M-15 30L0 39L15 30" fill="none" stroke={c.plot} strokeWidth="1.8" />
        </g>
        <path d={`M${x(stepIndex)} 122V134`} stroke={c.accent} strokeWidth="2" strokeDasharray="3 3" />
        <Wrapper x={8} y={136} w={right - 8} h={242} name={plain ? 'Next-stop label' : 'Link frame · this hop'} tone={c.primary} changed={atRouter}
          fields={plain ? [stepIndex < 2 ? 'to   router' : 'to   collector', stepIndex < 2 ? 'from sensor' : 'from router']
            : ['to   ' + short(step.destinationMac), 'from ' + short(step.sourceMac)]}>
          <Wrapper x={20} y={200} w={right - 32} h={168} name={plain ? 'Final destination' : 'IP packet · end to end'} tone={c.violet}
            fields={plain ? ['to   collector', 'from sensor'] : ['to   ' + step.destinationIp, 'from ' + step.sourceIp]}>
            {!plain && <>
              <rect x="28" y="265" width={Math.min(190, right - 50)} height="24" rx="12" fill={c.warning} fillOpacity={atRouter ? 0.35 : 0.1}
                stroke={c.warning} strokeWidth={atRouter ? 2.6 : 1.4} />
              <Label x={40} y={282} anchor="start" size={13} mono halo="none">{atRouter ? 'hops left 64 → 63' : 'hops left ' + step.ttl}</Label>
            </>}
            <Wrapper x={32} y={302} w={right - 56} h={52} name="Reading" tone={c.accent} fields={['1.42 m']} />
          </Wrapper>
        </Wrapper>
      </>;
    }}
  </Drawing>;
}

export default function PacketPathLab({ initialStep = 0, plain = false }) {
  const [stepIndex, setStepIndex] = useState(initialStep);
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
    <LabInstrument className="network-lab network-path-lab">
      <PlotStage formula="open the packet at each stop" status={`${stepIndex + 1} of ${last + 1} · ${step.device}`}>
        <PathDrawing stepIndex={stepIndex} animate={animateStep} plain={plain} />
        <div className="network-buttons">
          <button type="button" className="button" onClick={() => jump(stepIndex - 1)} disabled={stepIndex === 0}>Previous step</button>
          <button type="button" className="button" onClick={() => jump(stepIndex + 1)} disabled={stepIndex === last}>Next step</button>
          <button type="button" className="button" onClick={togglePlayback}>
            {playing ? 'Pause playback' : stepIndex === last ? 'Replay packet' : 'Play packet'}
          </button>
        </div>
      </PlotStage>
      <div aria-live={playing ? 'off' : 'polite'}>
        <p className="network-event">{plain ? plainEvents[stepIndex] : step.event}</p>
        <Metrics items={plain ? [
          ['Next stop', stepIndex < 2 ? 'Router' : 'Collector'], ['Final destination', 'Collector'],
        ] : [
          ['IPv4 source', step.sourceIp], ['IPv4 destination', step.destinationIp],
          ['MAC source', step.sourceMac], ['MAC destination', step.destinationMac],
          ['Time to Live (TTL)', step.ttl],
        ]} />
      </div>
      <p className="lab-caption">{plain ? 'One reading on a path that is already set up.' : 'One IPv4 packet with routes and local addresses already known. Transport information is left out of the drawing.'} Playback shows order, not real timing.</p>
    </LabInstrument>
  );
}
