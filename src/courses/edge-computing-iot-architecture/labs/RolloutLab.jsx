import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Note, tone } from '../figures/parts.jsx';
import { useSettings } from './controls.jsx';
import { simulateRollout } from './ota-model.js';

const waveNames = ['10 canary devices', '50 devices', '140 devices'];
const outcomes = { updated: [tone.decision, 'New version'], recovered: [tone.wait, 'Went back'], degraded: [tone.fault, 'Needs a visit'], rejected: [tone.link, 'Package refused'], held: [tone.idle, 'Not asked yet'] };

// Every tenth device that tries a faulty version fails.
const outcomeOf = (row, index) => index >= row.attempted ? 'held' : row.rejected ? 'rejected' : row.failedTrial && index % 10 === 6 ? row.recovered ? 'recovered' : 'degraded' : 'updated';

function FleetDrawing({ result, staged }) {
  const columns = width => Math.floor((width - 28) / 15);
  const rows = width => result.rows.map(row => Math.ceil(row.devices / columns(width)));
  const stop = staged && result.halted ? result.rows.findLastIndex(row => row.attempted > 0) : -1;
  return <Drawing maxWidth={640} height={width => 12 + rows(width).reduce((sum, count) => sum + count * 15 + 38, 0)} label={result.rows.map((row, index) => `${waveNames[index]}: ${Object.entries(outcomes).filter(([id]) => row[id] > 0).map(([id, [, name]]) => `${row[id]} ${name.toLowerCase()}`).join(', ')}`).join('. ')}>
    {width => {
      let top = 6;
      return result.rows.map((row, wave) => {
        const y = top;
        const height = rows(width)[wave] * 15;
        top += height + 38;
        const status = row.attempted === 0 ? stop >= 0 ? 'held' : 'waiting' : row.rejected ? 'refused' : row.failedTrial ? `${row.failedTrial} failed` : 'all fine';
        const color = row.attempted === 0 ? stop >= 0 ? tone.wait : c.muted : row.rejected || row.failedTrial ? tone.fault : tone.decision;
        return <g key={wave}>
          <Note x={14} y={y + 14} anchor="start">{waveNames[wave]}</Note><Note x={width - 14} y={y + 14} anchor="end" tone={color}>{status}</Note>
          {Array.from({ length: row.devices }, (_, index) => {
            const outcome = outcomeOf(row, index);
            const [dot] = outcomes[outcome];
            const cx = 21 + (index % columns(width)) * 15;
            const cy = y + 29 + Math.floor(index / columns(width)) * 15;
            return <g key={index}><circle cx={cx} cy={cy} r="5.2" fill={outcome === 'held' ? c.plot : dot} stroke={dot} strokeWidth="1.5" />{outcome === 'degraded' && <path d={`M${cx - 2.5} ${cy - 2.5}l5 5m0 -5l-5 5`} stroke={c.plot} strokeWidth="1.6" />}</g>;
          })}
          {wave === stop && wave < 2 && <path d={`M14 ${y + height + 31}H${width - 14}`} stroke={tone.wait} strokeWidth="3" strokeDasharray="7 4" />}
        </g>;
      });
    }}
  </Drawing>;
}

export default function RolloutLab(options) {
  const [settings, set] = useSettings({ strategy: 'staged', release: 'cold-boot', rollback: true, stage: 1 }, options);
  const staged = settings.strategy === 'staged';
  const last = staged ? 3 : 1;
  const stage = Math.min(settings.stage, last);
  const result = simulateRollout({ ...settings, stage });
  const asked = result.rows.reduce((sum, row) => sum + row.attempted, 0);
  const stopped = staged && result.halted;
  const failing = settings.release === 'cold-boot';
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="200 test devices, one new version" status={stage === 0 ? 'Not started' : result.halted ? staged ? 'Stopped' : 'Too late to stop' : asked === 200 ? 'Finished' : 'Going well'} tone={stage === 0 ? 'primary' : result.halted ? staged ? 'warning' : 'danger' : 'success'}>
        <FleetDrawing result={result} staged={staged} />
      </PlotStage>
      <Legend items={Object.entries(outcomes).filter(([id]) => id === 'held' || result[id] > 0).map(([, [color, name]]) => [name, color, 'dot'])} />
      <Segmented label="Who gets it first?" value={settings.strategy} onChange={value => set('strategy', value)} options={[['staged', 'Small group first'], ['all', 'Everyone at once']]} />
      <div className="edge-actions">
        <button type="button" className="button" disabled={stage === 0} onClick={() => set('stage', stage - 1)}>Wave back</button>
        <button type="button" className="button" disabled={stage === last || stopped} onClick={() => set('stage', stage + 1)}>Next wave</button>
      </div>
      <ControlGroup title="The new version">
        <Segmented label="What is it like?" value={settings.release} onChange={value => set('release', value)} options={[['healthy', 'Good'], ['cold-boot', '1 in 10 fails'], ['rejected', 'Bad signature']]} />
        {failing && <ChipToggle label="Failed devices go back by themselves" checked={settings.rollback} onChange={value => set('rollback', value)} />}
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{stage === 0 ? 'No device has been asked yet.' : stopped ? `The first group shows the problem. The other ${result.held} devices are not touched.` : result.halted ? 'The problem shows only after every device has been asked.' : asked === 200 ? 'All devices run the new version.' : 'No device failed, so the next group may follow.'}</p>
        <Metrics items={[['Devices asked', asked], ['Failed or refused', result.recovered + result.degraded + result.rejected], ['Need a visit', result.degraded]]} />
      </div>
      <Ledger label="Read each wave as a table" columns={['Wave', 'Asked', 'New version', 'Went back', 'Refused', 'Need a visit', 'Not asked']} rows={result.rows.map((row, index) => [waveNames[index], row.attempted, row.updated, row.recovered, row.rejected, row.degraded, row.held])} />
      <p className="lab-caption">The rollout stops when more than 2 % of a wave fail or when a package is refused. The devices are invented and do not belong to the basin.</p>
    </LabInstrument>
  );
}
