import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Mark, Note, PlotStage, ProjectLab, Select, Status, tone } from './parts.jsx';
import { configurations, evidenceRuns, reviewEvidence } from './models.js';

const scopes = { bench: 'bench test', simulation: 'simulation' };

export default function EvidenceLab() {
  const [configuration, setConfiguration] = useState('A');
  const [scope, setScope] = useState('bench');
  const [runId, setRunId] = useState('RUN-17A');
  const run = evidenceRuns[runId];
  const [target, tested] = [configurations[configuration], configurations[run.configuration]];
  const review = reviewEvidence(configuration, scope, run);
  const rows = [
    ['station design', target.label.split(' ').at(-1), tested.label.split(' ').at(-1), run.configuration === configuration],
    ['sample period', target.periodSeconds + ' s', tested.periodSeconds + ' s', target.periodSeconds === tested.periodSeconds],
    ['cycle energy', target.cycleJoules + ' J', tested.cycleJoules + ' J', target.cycleJoules === tested.cycleJoules],
    ['software', target.build, tested.build, target.build === tested.build],
    ['method', scopes[scope], scopes[run.scope], run.scope === scope],
  ];
  const fits = !review.mismatch.length;
  return <ProjectLab
    result={fits ? `${runId} was made on this design with this method, so its ${run.elapsedSeconds} s can be compared with the ${review.deadlineSeconds} s limit.` : `${runId} describes something else. Its ${run.elapsedSeconds} s cannot be used for this decision, even though the number may look good.`}
    items={[['Applicability and verdict', review.status], ['Scope check', review.mismatch.join(', ') || 'Configuration and method match'], ['Deadline under review', review.deadlineSeconds + ' s'], ['Elapsed time in fixture', run.elapsedSeconds + ' s']]}
    caption="Invented results with one time each. The lab asks for an exact match. It does not judge how many conditions were tested, how uncertain the timing is or whether to release.">
    <PlotStage formula="Does this result describe this design?" status={fits ? 'it fits' : 'it does not fit'} tone={fits ? undefined : 'danger'}>
      <Drawing height={284} maxWidth={600} label={rows.map(([name, wanted, found, same]) => `${name}: ${wanted} under review, ${found} tested, ${same ? 'same' : 'different'}`).join('. ') + '.'}>{width => {
        const [left, right] = [width * 0.44, width * 0.79];
        const x = seconds => 14 + seconds * (width - 28) / 40;
        return <><Mark x={left} y={20} color={tone.work}>under review</Mark><Mark x={right} y={20} color={tone.proof}>tested</Mark>
          {rows.map(([name, wanted, found, same], index) => { const y = 32 + index * 32; return <g key={name}><path d={`M8 ${y + 30}H${width - 8}`} stroke={c.line} /><Note x={12} y={y + 20} anchor="start">{name.split(' ').at(-1)}</Note><Mark x={left} y={y + 20}>{wanted}</Mark><Mark x={right} y={y + 20}>{found}</Mark><Status x={(left + right) / 2} y={y + 15} r={8} is={same ? 'yes' : 'no'} /></g>; })}
          <rect x={x(0)} y="222" width={x(run.elapsedSeconds) - x(0)} height="20" fill={fits ? tone.proof : tone.frame} fillOpacity=".28" stroke={fits ? tone.proof : tone.frame} strokeWidth="1.8" strokeDasharray={fits ? undefined : '5 4'} /><Mark x={x(0) + 8} y={237} anchor="start" halo="none">{run.elapsedSeconds + ' s'}</Mark>
          <path d={`M${x(review.deadlineSeconds)} 212V250`} stroke={tone.limit} strokeWidth="3" /><Mark x={x(review.deadlineSeconds)} y={268} color={tone.limit}>{`limit ${review.deadlineSeconds} s`}</Mark></>;
      }}</Drawing>
    </PlotStage>
    <ControlGroup title="Choose what to compare">
      <Select name="Configuration under review" value={configuration} onChange={setConfiguration} options={Object.entries(configurations).map(([id, { label }]) => [id, label])} />
      <Select name="Evidence purpose" value={scope} onChange={setScope} options={[['bench', 'Nominal bench verification'], ['simulation', 'Simulation screening']]} />
      <Select name="Available result" value={runId} onChange={setRunId} options={Object.entries(evidenceRuns).map(([id, entry]) => [id, `${id}, ${entry.elapsedSeconds} s ${entry.scope}`])} />
    </ControlGroup>
  </ProjectLab>;
}
