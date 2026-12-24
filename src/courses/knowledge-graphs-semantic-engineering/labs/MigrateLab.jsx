import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Head, Node, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { migrateEvidence, oldEvidence } from './integration-models.js';

const kinds = { Test17: 'test', Sim17: 'sim', Run9: 'value' };
const linkTone = { hasTest: tone.test, hasSimulation: tone.sim, hasEvidence: tone.kind };

function MigrationDrawing({ linkFor, broad, measured, checks }) {
  return <Drawing height={330} maxWidth={560} label={`Broad view: ${broad.join(', ')}. Measured only: ${measured.join(', ')}.`}>
    {width => {
      const link = Math.max(98, width * 0.26);
      const [first, second] = [width - 76, width - 24];
      const linkX = 72 + Math.max(0, (first - 20 - 72 - link) / 2);
      return <>
        <Head x={30} y={34} anchor="middle">Record</Head><Head x={linkX + link / 2} y={34} anchor="middle">New link</Head>
        <Head x={first} y={18} anchor="middle">Any</Head><Head x={first} y={34} anchor="middle">evid.</Head><Head x={second} y={18} anchor="middle">Only</Head><Head x={second - 2} y={34} anchor="middle">meas.</Head>
        {oldEvidence.map(({ id, method }, index) => {
          const y = 64 + index * 56;
          const relation = linkFor[id];
          const wrong = relation === 'hasTest' && id !== 'Test17' || id === 'Test17' && relation !== 'hasTest' || !relation;
          return <g key={id}>
            <Node kind={kinds[id]} x={30} y={y} label={id} icon={false} w={56} /><Note x={4} y={y + 30} anchor="start">{method}</Note>
            <Arrow x1={60} y1={y} x2={linkX - 2} y2={y} color={relation ? c.muted : tone.stop} dashed={relation ? undefined : '3 3'} />
            <Cell x={linkX} y={y - 15} w={link} h={30} tone={wrong ? tone.stop : linkTone[relation]} dash={relation ? undefined : '4 3'}>{relation ?? 'dropped'}</Cell>
            {[[broad, first], [measured, second]].map(([view, x]) => view.includes(id) ? <Tick key={x} x={x} y={y} size={7} /> : <path key={x} d={`M${x - 6} ${y}H${x + 6}`} stroke={c.axis} strokeWidth="2" />)}
          </g>;
        })}
        <path d={`M4 222H${width - 4}`} stroke={c.line} />
        {[[checks.broad, `Any evidence: ${broad.length} of 3 kept`], [checks.count, `Measured count: ${measured.length}, expected 1`], [checks.names, 'Measured names: exactly Test17']].map(([ok, text], index) => <g key={index}>
          {ok ? <Tick x={16} y={246 + index * 30} /> : <Cross x={16} y={246 + index * 30} />}<Label x={34} y={251 + index * 30} anchor="start" size={13} tone={ok ? c.ink : tone.stop}>{text}</Label></g>)}
      </>;
    }}
  </Drawing>;
}

function explain({ unclear, swapped, checks }) {
  if (swapped && unclear === 'drop') return 'The count passes with the wrong record: it is Sim17, a simulation. The check on names notices that, and the check on all evidence notices that Run9 is lost.';
  if (swapped && checks.count) return 'One measured record was expected and one came back, so the count passes. But it is Sim17, a simulation. Only the check on names notices.';
  if (swapped) return 'Sim17 and Run9 now pass as measured, and Test17 does not. Both checks on the measured view fail.';
  if (unclear === 'measured') return 'Nobody knows how Run9 was made. Calling it measured creates evidence that may not exist.';
  if (unclear === 'drop') return 'The measured view is right, but an old record has disappeared. Only the check on all evidence notices.';
  return 'Run9 keeps the broad link until somebody finds out how it was made. All three checks pass.';
}

export default function MigrateLab() {
  const [unclear, setUnclear] = useState('measured');
  const [swapped, setSwapped] = useState(false);
  const result = migrateEvidence({ unclear, swapped });
  const passed = Object.values(result.checks).filter(Boolean).length;
  return <Bench>
    <PlotStage formula="three old hasEvidence links" status={`${passed} of 3 checks pass`} tone={passed === 3 ? 'success' : 'danger'}><MigrationDrawing {...result} /></PlotStage>
    <ControlGroup title="The migration">
      <Segmented label="Run9, method not recorded" value={unclear} onChange={setUnclear} options={[['broad', 'Keep broad'], ['measured', 'Call it measured'], ['drop', 'Drop it']]} />
      <ChipToggle label="Mix up Test17 and Sim17" checked={swapped} onChange={setSwapped} />
    </ControlGroup>
    <Result items={[['Any evidence', result.broad.join(', ')], ['Measured only', result.measured.join(', ')]]}>{explain({ unclear, swapped, ...result })}</Result>
  </Bench>;
}
