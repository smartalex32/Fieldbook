import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, Padlock, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { integrationDecision } from './models.js';

const colourOf = { A: tone.first, B: tone.second, practice: tone.code, shared: tone.saved, passed: tone.proof, failed: tone.stop };

function GateDrawing({ rows, revision, target, open }) {
  return <Drawing height={326} maxWidth={520} label={`${rows.map(({ name, wanted, found }) => `${name}: request ${wanted}, record ${found}`).join('. ')}. The gate is ${open ? 'open' : 'shut'}.`}>
    {width => {
      const w = Math.min(88, (width - 60) / 2);
      const right = width - w - 4;
      const mid = width / 2;
      const at = open ? Math.max(mid + 26, right - 18) : 40;
      return <>
        <Label x={4 + w / 2} y={16} size={13} weight={700}>Request</Label><Label x={right + w / 2} y={16} size={13} weight={700}>Record</Label>
        {rows.map(({ name, wanted, found }, index) => {
          const y = 26 + index * 54;
          const same = wanted === found;
          const colour = same ? tone.proof : tone.stop;
          return <g key={name}>
            <Label x={mid} y={y + 10} size={13} tone={c.muted}>{name}</Label>
            <Cell x={4} y={y + 14} w={w} h={30} tone={colourOf[wanted]} strong>{wanted}</Cell><Cell x={right} y={y + 14} w={w} h={30} tone={colourOf[found]} strong>{found}</Cell>
            <path d={`M${8 + w} ${y + 29}H${right - 4}`} stroke={colour} strokeWidth="2" strokeDasharray={same ? undefined : '4 4'} />
            <Disc x={mid} y={y + 29} r={11} tone={colour}>{same ? <Tick x={mid} y={y + 29} size={5} /> : <Cross x={mid} y={y + 29} size={5} />}</Disc>
          </g>;
        })}
        <path d={`M4 250H${width - 4}`} stroke={c.line} />
        <Disc x={at} y={286} r={16} tone={colourOf[revision]}><Label x={at} y={291} size={13} weight={700} halo="none">{revision}</Label></Disc>
        {open ? <><path d={`M${mid} 256v10M${mid} 306v10`} stroke={tone.proof} strokeWidth="6" /><Arrow x1={24} y1={286} x2={at - 20} y2={286} color={tone.proof} width={2.6} /></>
          : <><path d={`M${mid} 260V316`} stroke={tone.limit} strokeWidth="6" /><Padlock x={mid + 18} y={286} /><path d={`M60 286H${mid - 8}`} stroke={c.muted} strokeDasharray="4 4" /></>}
        <Label x={width - 6} y={282} anchor="end" size={13}>{target}</Label><Label x={width - 6} y={298} anchor="end" size={13}>branch</Label>
      </>;
    }}
  </Drawing>;
}

const explanations = {
  'Test this revision': 'The gate looks at the test first. It needs a passing test of the revision that is proposed.',
  'Request approval for this revision': 'The test fits. The approval names another revision, so a person has to decide about this one.',
  'Request approval for this operation': 'The revision is tested and approved, but for the practice branch. The shared branch needs a decision of its own.',
  'Ready for integration': 'Every part of the request matches its record. The gate opens for this revision and this branch.',
};

export default function ReviewLab() {
  const [revision, setRevision] = useState('B');
  const [newTest, setNewTest] = useState(false);
  const [newApproval, setNewApproval] = useState(false);
  const [testsPassed, setTestsPassed] = useState(true);
  const [shared, setShared] = useState(false);
  const verifiedRevision = newTest ? 'B' : 'A';
  const approvedRevision = newApproval ? 'B' : 'A';
  const target = shared ? 'shared' : 'practice';
  const decision = integrationDecision({ revision, approvedRevision, verifiedRevision, testsPassed, target, approvedTarget: 'practice', approvedAction: 'integrate' });
  const open = decision === 'Ready for integration';
  const rows = [
    { name: 'tested', wanted: revision, found: verifiedRevision },
    { name: 'result', wanted: 'passed', found: testsPassed ? 'passed' : 'failed' },
    { name: 'approved', wanted: revision, found: approvedRevision },
    { name: 'place', wanted: target, found: 'practice' },
  ];
  return <Bench>
    <PlotStage formula="every row has to match" status={open ? 'Gate open' : 'Gate shut'} tone={open ? 'success' : 'signal'}>
      <GateDrawing rows={rows} revision={revision} target={target} open={open} />
    </PlotStage>
    <ControlGroup title="Request and records">
      <Segmented label="Proposed revision" value={revision} onChange={setRevision} options={[['A', 'Revision A'], ['B', 'Revision B']]} />
      <ChipToggle label="Use test for revision B" checked={newTest} onChange={setNewTest} />
      <ChipToggle label="Test passed" checked={testsPassed} onChange={setTestsPassed} />
      <ChipToggle label="Use approval for revision B" checked={newApproval} onChange={setNewApproval} />
      <ChipToggle label="Select shared branch" checked={shared} onChange={setShared} />
    </ControlGroup>
    <Result items={[['Rows that match', `${rows.filter(({ wanted, found }) => wanted === found).length} of 4`], ['Next step', open ? 'Integrate' : decision]]}>{explanations[decision]}</Result>
    <p className="lab-caption">The approval in this lab is always for integration into the practice branch. A real one also names the person who gave it.</p>
  </Bench>;
}
