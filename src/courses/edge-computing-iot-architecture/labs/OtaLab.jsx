import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Note, tone } from '../figures/parts.jsx';
import { slotState, slotSteps } from './fleet-model.js';
import { useSettings } from './controls.jsx';

const looks = {
  approved: ['approved', tone.decision], old: ['old, not in use', tone.idle], writing: ['being written', tone.link], checked: ['checked, not started yet', tone.link],
  trial: ['on trial', tone.wait], failed: ['failed the trial', tone.fault], refused: ['refused', tone.fault],
};

function SlotDrawing({ state, step, powerCut, release }) {
  return <Drawing height={306} maxWidth={560} label={`Slot A holds ${state.a.version}, ${looks[state.a.state][0]}. Slot B holds ${state.b.version}, ${looks[state.b.state][0]}. The device starts from ${state.starts}.`}>
    {width => {
      const w = (width - 28 - 24) / 2;
      const left = { A: 14, B: 14 + w + 24 };
      const center = slot => left[slot] + w / 2;
      const broken = state.stuck;
      const slot = (name, { version, state: status, filled }) => {
        const [text, color] = looks[status];
        const x = left[name];
        return <g>
          <rect x={x} y="96" width={w} height="86" rx="6" fill={c.plot} /><rect x={x} y="96" width={w} height="86" rx="6" fill={color} fillOpacity=".06" stroke={color} strokeWidth={state.starts === name ? 3.2 : 1.8} strokeDasharray={status === 'writing' ? '5 3' : undefined} />
          <rect x={x + 4} y="150" width={(w - 8) * (filled ?? 1)} height="28" rx="3" fill={color} fillOpacity=".4" />
          <Note x={x + 10} y={116} anchor="start" weight={700}>{'Slot ' + name}</Note><Label x={x + w / 2} y={140} size={18}>{version}</Label><Note x={x + w / 2} y={169} halo="none">{filled < 1 ? '60 % written' : text.split(',')[0]}</Note>
        </g>;
      };
      return <>
        <rect x={center(state.starts) - 58} y="10" width="116" height="34" rx="5" fill={c.plot} stroke={broken ? tone.fault : c.ink} strokeWidth="2.2" /><Note x={center(state.starts)} y={32} halo="none" tone={broken ? tone.fault : c.ink}>{broken ? 'device hangs' : 'device runs'}</Note>
        <Arrow x1={center(state.starts)} y1={48} x2={center(state.starts)} y2={90} color={broken ? tone.fault : c.ink} width={3} /><Note x={center(state.starts) + (state.starts === 'A' ? 10 : -10)} y={73} anchor={state.starts === 'A' ? 'start' : 'end'}>starts from here</Note>
        {slot('A', state.a)}{slot('B', state.b)}
        {step === 1 && powerCut && <path d={`M${left.B + w - 24} 100l-9 20h9l-7 20`} fill="none" stroke={tone.fault} strokeWidth="3" strokeLinejoin="round" />}
        {slotSteps.map((name, index) => {
          const x = 14 + (index + 0.5) * (width - 28) / slotSteps.length;
          const skipped = index > state.last;
          const failed = index === step && (state.b.state === 'failed' || state.b.state === 'refused');
          const color = skipped ? tone.idle : failed ? tone.fault : index <= step ? tone.decision : tone.idle;
          return <g key={name}>{index > 0 && <path d={`M${x - (width - 28) / slotSteps.length + 13} 226H${x - 13}`} stroke={index <= step ? tone.decision : tone.idle} strokeWidth="2" strokeDasharray={skipped ? '3 3' : undefined} />}
            <circle cx={x} cy="226" r="11" fill={index <= step ? color : c.plot} fillOpacity={index <= step ? 0.25 : 1} stroke={index === step ? c.ink : color} strokeWidth={index === step ? 2.6 : 1.6} strokeDasharray={skipped ? '3 2' : undefined} />
            {index <= step && (failed ? <Cross x={x} y={226} size={4} /> : index < step || index === state.last ? <Tick x={x} y={226} size={5} /> : <circle cx={x} cy="226" r="4" fill={tone.wait} />)}
            <Note x={x} y={256} weight={index === step ? 750 : 500} tone={index === step ? c.ink : c.muted}>{name}</Note></g>;
        })}
        <Note x={width / 2} y={288} tone={release === 'rejected' && step >= 2 ? tone.fault : c.muted}>{release === 'rejected' && step >= 2 ? 'the package is never started' : step === state.last ? 'the update is finished' : `next: ${slotSteps[step + 1].toLowerCase()}`}</Note>
      </>;
    }}
  </Drawing>;
}

function story({ step, release, recovery, powerCut }) {
  if (step === 0) return 'The device runs version 2.4 from slot A. Slot B holds an old version that nobody needs.';
  if (step === 1) return powerCut ? 'The power fails while B is being written. The device starts from A as before and then downloads the rest.' : 'The new version goes to slot B. The device keeps working from slot A all the time.';
  if (step === 2) return release === 'rejected' ? 'The signature does not match. The device refuses the package and stays on version 2.4.' : 'Signature, digest, hardware and version are in order. The package may be tried.';
  if (step === 3) return 'The device starts from B for the first time. It now checks its storage, sensors and services.';
  if (release === 'healthy') return 'All checks passed, so B is approved. A keeps version 2.4 as the way back.';
  return recovery ? 'The new version hangs in the cold. The watchdog restarts the device, and it returns to slot A by itself.' : 'The new version hangs in the cold, and nothing brings the device back. Someone has to drive to the ridge.';
}

export default function OtaLab(options) {
  const [settings, set] = useSettings({ release: 'cold-boot', recovery: true, powerCut: false, step: 3 }, options);
  const last = slotState({ ...settings, step: 0 }).last;
  const step = Math.min(settings.step, last);
  const state = slotState({ ...settings, step });
  const bad = state.stuck;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="one device, two slots" status={bad ? 'Needs a visit' : step === 3 ? 'On trial' : 'Works'} tone={bad ? 'danger' : step === 3 ? 'warning' : 'success'}>
        <SlotDrawing state={state} step={step} powerCut={settings.powerCut} release={settings.release} />
      </PlotStage>
      <Legend items={[['Approved', tone.decision, 'band'], ['New, not started', tone.link, 'band'], ['On trial', tone.wait, 'band'], ['Failed or refused', tone.fault, 'band']]} />
      <div className="edge-actions">
        <button type="button" className="button" disabled={step === 0} onClick={() => set('step', step - 1)}>Step back</button>
        <button type="button" className="button" disabled={step === last} onClick={() => set('step', step + 1)}>Next step</button>
      </div>
      <ControlGroup title="The new version">
        <Segmented label="What is it like?" value={settings.release} onChange={value => set('release', value)} options={[['healthy', 'Good'], ['cold-boot', 'Hangs in the cold'], ['rejected', 'Bad signature']]} />
      </ControlGroup>
      <ControlGroup title="The device">
        <ChipToggle label="Watchdog returns to slot A" checked={settings.recovery} onChange={value => set('recovery', value)} />
        <ChipToggle label="Power fails during the write" checked={settings.powerCut} onChange={value => set('powerCut', value)} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{story({ ...settings, step })}</p>
        <Metrics items={[['Starts from', `slot ${state.starts}`], ['Approved versions', state.b.state === 'approved' ? '2.4 and 2.5' : '2.4'], ['Visit to the ridge', bad ? 'needed' : 'not needed']]} />
      </div>
      <p className="lab-caption">The device never overwrites the slot it runs from. The watchdog matters only when a trial fails, and the power cut only during the write.</p>
    </LabInstrument>
  );
}
