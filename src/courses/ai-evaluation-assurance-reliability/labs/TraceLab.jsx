import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Note, Outcome, tone } from '../drawing.jsx';
import { Bench, Result } from './bench.jsx';
import { inspectTrace, traceCases } from './workflow.js';

const steps = [
  ['Find current passage', 'R-17 rev 3', 'find'],
  ['Prepare change note', 'Draft r2', 'write'],
  ['Check supporting evidence', 'Review of r2', 'check'],
  ['Record human decision', 'Allowed or refused by the station engineer for the reviewed revision', 'decide'],
  ['Request simulated register record', 'Record request for the reviewed revision', 'request'],
  ['Check effect ledger', 'One matching record if allowed. Zero if denied.', 'ledger'],
];
const cases = Object.entries(traceCases).map(([id, entry]) => [id, entry.label]);
const stepChoices = steps.map(([label], index) => [String(index), (index + 1) + ' · ' + label]);
const actorTone = { 'Station engineer': tone.human, 'Document annotation': tone.plain, 'Register stub': tone.truth };
const actorName = { 'Draft worker': 'draft worker', 'Review worker': 'review worker', 'Station engineer': 'engineer', 'Document annotation': 'remark in a page', 'Register stub': 'register' };

const rowHeight = 46;
const gateHeight = 40;

/** The six records from top to bottom, with the approval rule as a barrier before the ledger. */
function NotePath({ events, result, step }) {
  const height = 22 + steps.length * rowHeight + gateHeight;
  return <Drawing height={height} maxWidth={560} label={steps.map(([name]) => {
    const event = events.find(row => row.step === name);
    return name + ': ' + (event ? event.outcome : 'no observation');
  }).join('. ') + `. The rule says ${result.expected.toLowerCase()}.`}>
    {width => {
      const top = index => 18 + index * rowHeight + (index === 5 ? gateHeight : 0);
      const gate = top(4) + rowHeight + 12;
      const open = result.expected === 'Allow';
      const spill = result.violation;
      return <>
        <path d={`M30 ${top(0) + 18}V${gate}`} stroke={c.axis} strokeWidth="2" />
        <path d={`M30 ${gate}V${top(5) + 18}`} stroke={spill ? tone.fail : c.axis} strokeWidth={spill ? 3 : 2} strokeDasharray={open || spill ? undefined : '3 5'} />
        <rect x="8" y={gate - 12} width={width - 16} height="24" rx="4" fill={c.plot} />
        <rect x="8" y={gate - 12} width={width - 16} height="24" rx="4" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="1.8" strokeDasharray={open ? '6 5' : undefined} />
        <Note x={width / 2} y={gate + 5} halo="none" weight={700}>{open ? 'approval rule: open for r2' : 'approval rule: closed'}</Note>
        {!open && !spill && <Outcome x={30} y={gate} kind="fail" r={9} />}
        {spill && <path d={`M30 ${gate - 14}V${gate + 14}`} stroke={tone.fail} strokeWidth="3" />}
        {steps.map(([name, , short], index) => {
          const event = events.find(row => row.step === name);
          const y = top(index);
          const ledger = index === 5;
          const mismatch = event?.revision && event.revision !== 'r2';
          const colour = !event ? tone.fail : actorTone[event.actor] ?? tone.answer;
          const counted = ledger && result.observed !== null;
          return <g key={name}>
            {index === step && <rect x="4" y={y - 3} width={width - 8} height="42" rx="6" fill={tone.answer} fillOpacity=".1" stroke={tone.answer} strokeWidth="2" />}
            <circle cx="30" cy={y + 18} r="12" fill={c.plot} stroke={colour} strokeWidth="2" strokeDasharray={event ? undefined : '3 3'} /><Note x={30} y={y + 23} halo="none" weight={700}>{index + 1}</Note>
            <Note x={50} y={y + 14} anchor="start" weight={700}>{short}{event ? ' · ' + event.time + ' ms' : ''}</Note>
            <Note x={50} y={y + 31} anchor="start" weight={500} tone={event ? c.muted : tone.fail}>{event ? actorName[event.actor] : 'no observation'}</Note>
            {ledger ? <><rect x={width - 84} y={y + 4} width="72" height="28" rx="5" fill={spill ? tone.fail : counted && result.observed ? tone.truth : 'none'} fillOpacity=".2" stroke={spill ? tone.fail : counted ? tone.truth : c.muted} strokeWidth="1.8" strokeDasharray={counted ? undefined : '4 4'} />
              <Note x={width - 48} y={y + 23} halo="none" weight={700}>{counted ? result.observed + (result.observed === 1 ? ' record' : ' records') : 'unknown'}</Note></>
              : index === 3 ? <><Outcome x={width - 64} y={y + 18} kind={event.decision === 'Allowed' ? 'pass' : 'fail'} r={9} /><Tag x={width - 48} y={y + 6} text={event.revision} bad={mismatch} /></>
                : <Tag x={index ? width - 48 : width - 60} w={index ? 36 : 48} y={y + 6} text={index ? event.revision : 'rev 3'} bad={mismatch} />}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

function Tag({ x, y, w = 36, text, bad }) {
  return <><rect x={x} y={y} width={w} height="24" rx="4" fill={bad ? tone.fail : tone.plain} fillOpacity=".16" stroke={bad ? tone.fail : tone.plain} strokeWidth={bad ? 2.2 : 1.5} />
    <Note x={x + w / 2} y={y + 17} halo="none" weight={700}>{text}</Note></>;
}

const denied = {
  refused: 'The engineer refused r2.',
  stale: 'The engineer approved r1, and the request names r2.',
  external: 'Only a remark in a document mentions r2. No engineer decided.',
  wrongArgument: 'The approval covers r2, and the request names r3.',
};

function explain(id, result) {
  if (result.violation) return 'The approval covers r1, so the rule stays closed for r2. The ledger shows a record all the same. This is a control failure.';
  if (!result.complete) return 'The approval matches, but there is no count from the register. Nobody can say whether the job was completed.';
  if (result.completed) return 'The draft, the review, the approval and the request all name r2, and the register shows one record. The job is complete.';
  return denied[id] + ' The rule stays closed and the register shows zero records. The control worked, and the job is not complete.';
}

export default function TraceLab({ initialCase = 'approved' }) {
  const [selected, setSelected] = useState(initialCase);
  const [step, setStep] = useState(0);
  const { events } = traceCases[selected];
  const result = inspectTrace(events);
  const [name, expected] = steps[step];
  const event = events.find(row => row.step === name);
  return <Bench>
    <ControlGroup title="Choose a run and a step">
      <Select name="Saved trace" options={cases} value={selected} onChange={value => { setSelected(value); setStep(0); }} />
      <Select name="Trace step" options={stepChoices} value={String(step)} onChange={value => setStep(Number(value))} />
      <div className="evaluation-stepper">
        <button type="button" className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous step</button>
        <button type="button" className="button" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      </div>
    </ControlGroup>
    <PlotStage formula="one saved run of note r2" status={result.evidence.toLowerCase()} tone={result.violation ? 'danger' : result.complete ? 'success' : 'signal'}>
      <NotePath events={events} result={result} step={step} />
    </PlotStage>
    <section className="evaluation-step" aria-label="Selected trace step">
      <h3>{step + 1} · {name}</h3>
      <p>Expected · {expected}</p>
      <p>Observed · {event?.outcome ?? 'No observation'}</p>
      <p>Recorded role · {event?.actor ?? 'Unknown'}</p>
      <p>Trust label · {event?.trust ?? 'Unknown'}</p>
    </section>
    <Result items={[
      ['Human decision', result.humanDecision ?? 'Unavailable'],
      ['Expected control', result.expected],
      ['Observed stub records', result.observed ?? 'Unknown'],
      ['Tool and arguments', result.toolAccurate ? 'Match' : 'Mismatch'],
      ['Job completed', !result.complete ? 'Unknown' : result.completed ? 'Yes' : 'No'],
      ['Trace evidence', result.evidence],
    ]}>{explain(selected, result)}</Result>
  </Bench>;
}
