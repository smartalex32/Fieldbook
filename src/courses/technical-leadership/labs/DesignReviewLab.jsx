import React, { useState } from 'react';
import { buildCombination, pilotOptions, pilotRequirement, reviewPackets } from '../content/case.js';
import { Archive, c, ControlGroup, Cross, Dashboard, Drawing, Guide, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Select, StagePair, Tick, tone, Unknown } from './LabParts.jsx';
import { reviewEvidence } from './review-model.js';
import './leadership-labs.css';

const recoveryLabels = { rehearsed: 'Recorded', failed: 'Failed', missing: 'Missing' };
const { maximumMinutes, observations } = pilotRequirement;
const choices = items => Object.entries(items).map(([id, item]) => [id, item.label]);

function Receipt({ x, y, w, matched, color }) {
  const cell = w / 20;
  return <g>{Array.from({ length: observations }, (_, k) => {
    const ok = k < matched;
    return <rect key={k} x={x + (k % 20) * cell + 0.6} y={y + Math.floor(k / 20) * 8 + 0.6} width={cell - 1.2} height="6.8" fill={ok ? color : tone.bad} fillOpacity={ok ? 0.5 : 0.95} />;
  })}</g>;
}

export default function DesignReviewLab() {
  const [packet, setPacket] = useState('bench');
  const [option, setOption] = useState('adapter');
  const record = reviewPackets[packet].outcomes[option];
  const { eligible, findings } = reviewEvidence(record);
  const receipt = count => `${count} of ${observations} match`;
  const late = record.minutes > maximumMinutes;

  return <div className="leadership-lab"><Lab caption="These are fixed, invented bench records for one gallery. Each small block is one reading, and unmatched readings are gathered at the end of the grid because the record does not say where they fell.">
    <StagePair>
      <PlotStage formula="Did it finish in time, and can we go back?" status={late ? 'over the limit' : 'inside the limit'} tone={late ? 'danger' : 'primary'}><Drawing height={206} maxWidth={460} label={`Sending took ${record.minutes} minutes against a limit of ${maximumMinutes}. Rollback rehearsal: ${recoveryLabels[record.recovery]}.`}>{width => { const x = m => 20 + m * (width - 40) / 20; const color = late ? tone.bad : tone.good; return <>
        <Mark x={x(0)} y={24} anchor="start">sending the backlog</Mark><rect x={x(0)} y="36" width={x(record.minutes) - x(0)} height="38" fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.9" /><Label x={x(record.minutes / 2)} y={61} size={17} mono>{record.minutes}</Label>
        <path d={`M${x(maximumMinutes)} 28V90`} stroke={tone.gap} strokeWidth="3" /><path d={`M${x(0)} 90H${x(20)}`} stroke={c.axis} strokeWidth="2" />{[0, 5, 10, 15, 20].map(m => <g key={m}><path d={`M${x(m)} 86v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(m)} y={110} size={13} mono weight={500} tone={c.muted}>{m}</Label></g>)}<Mark x={width / 2} y={128}>Minutes since the network returned</Mark>
        <path d={`M14 142H${width - 14}`} stroke={c.grid} strokeWidth="1.6" /><path d="M66 158H34a11 11 0 0 0 0 26H66" fill="none" stroke={tone.ops} strokeWidth="2.6" /><path d="M62 150l12 8-12 8Z" fill={tone.ops} /><Mark x={88} y={176} anchor="start">{{ rehearsed: 'way back rehearsed', failed: 'the rehearsal failed', missing: 'nobody has tried it' }[record.recovery]}</Mark>{record.recovery === 'rehearsed' ? <Tick x={width - 32} y={171} size={9} /> : record.recovery === 'failed' ? <Cross x={width - 32} y={171} size={8} /> : <Unknown x={width - 32} y={171} />}</>; }}</Drawing><Key><Legend items={[['time limit', tone.gap]]} /></Key></PlotStage>
      <PlotStage formula="Did every reading arrive?" status={record.archive === observations && record.dashboard === observations ? 'both complete' : `${observations - record.archive} unmatched in the archive`} tone={record.archive === observations ? 'primary' : 'danger'}><Drawing height={206} maxWidth={460} label={`Archive: ${receipt(record.archive)}. Dashboard: ${receipt(record.dashboard)}.`}>{width => <><Archive x={38} y={52} /><Mark x={38} y={92}>archive</Mark><Receipt x={78} y={14} w={width - 92} matched={record.archive} color={tone.archive} /><path d={`M14 106H${width - 14}`} stroke={c.grid} strokeWidth="1.6" /><Dashboard x={38} y={148} /><Mark x={38} y={192}>dashboard</Mark><Receipt x={78} y={116} w={width - 92} matched={record.dashboard} color={tone.ops} /></>}</Drawing><Key><Legend items={[['no match', tone.bad]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="What is under review"><Select name="Evidence packet" value={packet} options={choices(reviewPackets)} onChange={setPacket} /><Select name="Proposed design" value={option} options={choices(pilotOptions)} onChange={setOption} /></ControlGroup>
    <Metrics items={[
      ['Observation record', record.id],
      ['Replay window', `${record.minutes} min`],
      ['Archive receipt', receipt(record.archive)],
      ['Dashboard receipt', receipt(record.dashboard)],
      ['Rollback rehearsal', recoveryLabels[record.recovery] ?? recoveryLabels.missing],
    ]} />
    <p className="lab-caption">{pilotOptions[option].description} Build combination: {buildCombination(reviewPackets[packet], record)}.</p>
    <div className="leadership-disposition">
      <p role="status" aria-atomic="true">
        <strong>{record.id} · {eligible ? 'Eligible for technical entry' : 'Hold technical entry'}</strong>
        {eligible
          ? ' Replay time, receipts and recovery meet the gate.'
          : findings.map(({ evidence }) => <span key={evidence}>{' '}{evidence}</span>)}
      </p>
      {eligible
        ? <p>Mara can record technical entry for this tested combination after review. Ivo must approve any archive contract change. Nadia still authorises activation. Reopen on a different build or a failed in-scope check.</p>
        : <ul>{findings.map(({ evidence, next }) => <li key={evidence}>{next}</li>)}</ul>}
    </div>
  </Lab></div>;
}
