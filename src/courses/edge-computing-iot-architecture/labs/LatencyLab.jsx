import React from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Device, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Camera, Note, tone } from '../figures/parts.jsx';
import { niceMax, polyline, quantity, useSettings } from './controls.jsx';
import { latencyComparison, latencyCurve, latencyPhases } from './models.js';

const phaseTone = { wait: tone.wait, send: tone.link, travel: tone.link, compute: tone.compute, return: tone.decision };
const phaseText = {
  wait: 'The image waits behind other traffic.', send: 'The image is being sent, bit by bit.', travel: 'The last bits travel to the cloud.',
  compute: 'The cloud looks for smoke.', return: 'The answer travels back.',
};
const seconds = value => quantity(value, 's');

function Race({ settings, comparison, phases, now }) {
  const max = niceMax(Math.max(comparison.remote, comparison.local));
  const phase = phases.find(([, from, to]) => now >= from && now < to)?.[0];
  const sent = phases.find(([name]) => name === 'send');
  const share = Math.min(1, Math.max(0, (now - sent[1]) / (sent[2] - sent[1])));
  const gatewayDone = now >= comparison.local;
  const cloudDone = now >= comparison.remote;
  return <Drawing height={286} label={`After ${seconds(now)}: the gateway ${gatewayDone ? 'has answered' : 'is still working'}. ${cloudDone ? 'The cloud has answered.' : phaseText[phase]}`}>
    {width => {
      const x = second => 14 + second * (width - 34) / max;
      const [left, right] = [92, width - 74];
      const pipe = right - left;
      const waiting = phase === 'wait';
      return <>
        <Camera x={24} y={44} /><Device kind="gateway" x={62} y={46} tone={gatewayDone ? tone.decision : tone.compute} label="Gateway" size={13} labelY={30} />
        <Device kind="cloud" x={width - 40} y={46} tone={cloudDone || phase === 'return' ? tone.decision : phase === 'compute' ? tone.compute : tone.idle} label="Cloud" size={13} labelY={30} />
        <rect x={left} y="34" width={pipe} height="24" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.6" />
        {waiting && [0, 1, 2, 3].map(index => <rect key={index} x={left + 6 + index * (pipe - 6) / 4} y="38" width={(pipe - 6) / 4 - 6} height="16" fill={tone.idle} fillOpacity=".4" />)}
        <rect x={left} y="34" width={pipe * share} height="24" rx="4" fill={tone.link} fillOpacity={share === 1 ? 0.18 : 0.45} />
        {phase === 'return' && <Arrow x1={right - 6} y1={46} x2={left + 6} y2={46} color={tone.decision} width={3} />}
        <Note x={(left + right) / 2} y={24} tone={waiting ? tone.wait : cloudDone || phase === 'return' ? tone.decision : tone.link}>
          {waiting ? 'other traffic first' : cloudDone ? 'answered' : phase === 'return' ? 'answer' : `${Math.round(share * 100)} % sent`}</Note>
        <Note x={14} y={112} anchor="start">{`Gateway: ${seconds(comparison.local)}`}</Note>
        <Bar x={x(0)} y={120} w={x(comparison.local) - x(0)} h={28} color={tone.compute} />
        <Note x={14} y={174} anchor="start">{`Cloud: ${seconds(comparison.remote)}`}</Note>
        {phases.map(([name, from, to]) => to > from && <rect key={name} x={x(from)} y="182" width={Math.max(1.5, x(to) - x(from))} height="28" fill={phaseTone[name]} fillOpacity={name === 'travel' || name === 'return' ? 0.75 : 0.3} stroke={phaseTone[name]} strokeWidth="1.5" />)}
        <path d={`M${x(now)} 118V228`} stroke={c.ink} strokeWidth="2.2" /><path d={`M${x(now) - 6} 113h12l-6 8Z`} fill={c.ink} />
        <Axis x={x} y={230} ticks={[0, 0.25, 0.5, 0.75, 1].map(part => part * max)} format={value => String(Number(value.toFixed(3)))} unit="time since the picture was taken (s)" />
      </>;
    }}
  </Drawing>;
}

function RatePlot({ settings, comparison }) {
  const top = niceMax(1.4 * Math.max(comparison.local, comparison.remote));
  const points = latencyCurve(settings).filter(point => point.remote !== null && point.remote <= top);
  const crossover = comparison.crossoverKbps;
  return <Axes fitContainer height={236} label="Time to an answer on the gateway and in the cloud at each link rate" xLabel="Backhaul rate (kbit/s)" yUnit="Time to an answer (s)"
    xDomain={[0, 5000]} yDomain={[0, top]} xTicks={[0, 1000, 2000, 3000, 4000, 5000]} compactXTicks={[0, 2500, 5000]} yTicks={[0, top / 2, top]}>
    {(x, y) => <g>
      <polyline points={polyline(points.map(point => [point.linkKbps, point.remote]), x, y)} fill="none" stroke={tone.link} strokeWidth="2.8" />
      <line x1={x(0)} x2={x(5000)} y1={y(comparison.local)} y2={y(comparison.local)} stroke={tone.compute} strokeWidth="2.8" />
      {crossover !== null && crossover <= 5000 && <line x1={x(crossover)} x2={x(crossover)} y1={y(comparison.local)} y2={y(0)} stroke={c.ink} strokeWidth="1.8" strokeDasharray="4 4" />}
      <circle cx={x(settings.linkKbps)} cy={y(comparison.remote)} r="6.5" fill={tone.link} stroke={c.plot} strokeWidth="2" />
    </g>}
  </Axes>;
}

export default function LatencyLab({ showQueue = false, ...options }) {
  const [settings, set] = useSettings({ payloadKb: 120, linkKbps: 1000, rttMs: 120, background: 0, localMs: 800, cloudMs: 50 }, options);
  const comparison = latencyComparison(settings);
  const phases = latencyPhases(settings);
  const duration = Math.max(comparison.local, comparison.remote);
  // The clock runs from 0 to 1 so that a changed input keeps the same part of the trip in view.
  const clock = usePlayhead({ duration: 1, rate: 0.16, step: 0.05, initial: 0.5 });
  const now = clock.time * duration;
  const longest = phases.toSorted((a, b) => (b[2] - b[1]) - (a[2] - a[1]))[0];
  const slider = (name, key, min, max, step, unit) => <Slider name={name} value={settings[key]} min={min} max={max} step={step} format={value => `${value} ${unit}`} onChange={value => set(key, value)} />;
  const margin = Math.abs(comparison.remote - comparison.local);
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="one image, two ways to an answer" status={comparison.faster === 'local' ? 'Gateway is faster' : 'Cloud is faster'} tone="primary">
        <Race settings={settings} comparison={comparison} phases={phases} now={now} />
      </PlotStage>
      <Legend items={[...(showQueue ? [['Waiting in the queue', tone.wait, 'band']] : []), ['Sending and travelling', tone.link, 'band'], ['Computing', tone.compute, 'band'], ['Answer', tone.decision, 'band']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next step" readout={seconds(now)} />
      <PlotStage formula="what a faster link would change" status={comparison.crossoverKbps === null ? 'No crossover' : `Equal at ${Math.round(comparison.crossoverKbps).toLocaleString('en')} kbit/s`}>
        <RatePlot settings={settings} comparison={comparison} />
      </PlotStage>
      <ControlGroup title="Image and link">
        {slider('Image payload', 'payloadKb', 10, 300, 10, 'kB')}
        {slider('Backhaul rate', 'linkKbps', 100, 5000, 100, 'kbit/s')}
        {slider('Round-trip time', 'rttMs', 0, 800, 20, 'ms')}
        {showQueue && <Slider name="Background utilisation" value={settings.background} min={0} max={0.9} step={0.05} format={value => value.toFixed(2)} onChange={value => set('background', value)} />}
      </ControlGroup>
      <ControlGroup title="Computers">
        {slider('Gateway inference', 'localMs', 10, 2000, 10, 'ms')}
        {slider('Cloud inference', 'cloudMs', 10, 500, 10, 'ms')}
      </ControlGroup>
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="edge-event">{margin < 0.005 ? 'Both answers come at the same time.' : `The ${comparison.faster === 'local' ? 'gateway' : 'cloud'} answers ${seconds(margin)} earlier.`} {`The longest part of the cloud path is ${{ wait: 'waiting', send: 'sending the image', travel: 'travel', compute: 'computing', return: 'travel' }[longest[0]]}, ${seconds(longest[2] - longest[1])}.`}</p>
        <Metrics items={[['Gateway answer', seconds(comparison.local)], ['Cloud answer', seconds(comparison.remote)], ['Crossover rate', comparison.crossoverKbps === null ? 'None at any rate' : quantity(comparison.crossoverKbps, 'kbit/s', 0)]]} />
      </div>
      <p className="lab-caption">{showQueue ? 'Background utilisation is the share of the time that other traffic keeps the link busy. The image waits only on the cloud path.' : 'Half of the round-trip time is spent in each direction.'}</p>
    </LabInstrument>
  );
}
