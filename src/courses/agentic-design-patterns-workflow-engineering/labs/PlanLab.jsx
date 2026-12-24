import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { planCases, planTasks, runPlan } from './models.js';

// The late change happens in this round, so its plan opens there.
const changeRound = 4;
const place = { note: [0, 0], fixture: [1, 0], code: [0, 1], test: [0.5, 2], report: [0.5, 3] };
const colours = { done: tone.proof, ready: tone.first, waiting: tone.code, held: tone.code, fault: tone.stop, stale: tone.limit };
const words = { ready: 'ready', waiting: 'waits', held: 'not started', stale: 'out of date' };

function PlanDrawing({ plan, planCase }) {
  return <Drawing height={306} maxWidth={520} label={planTasks.map(({ id, name }) => `${name}: ${plan.states[id]}`).join(', ')}>
    {width => {
      const w = 116;
      const left = 12;
      const x = id => left + w / 2 + place[id][0] * (width - w - 2 * left);
      const y = id => 8 + place[id][1] * 76;
      return <>
        {planTasks.flatMap(({ id, after }) => after.map(from => {
          const done = plan.states[from] === 'done';
          const shift = (x(from) - x(id)) * 0.3;
          return <Arrow key={from + id} x1={x(from) - shift} y1={y(from) + 50} x2={x(id) + shift} y2={y(id) - 2} color={done ? tone.proof : c.axis} dashed={done ? undefined : '4 3'} />;
        }))}
        {planCase === 'cycle' && <><Wire d={`M${x('test') - w / 2 - 2} ${y('test') + 24}H5V32H${left - 2}`} tone={tone.stop} width={2.4} /><path d={`M${left - 6} 28l5 4l-5 4`} fill="none" stroke={tone.stop} strokeWidth="2.2" /></>}
        {planCase === 'missing' && <><Cell x={width - 80} y={90} w={76} h={36} tone={tone.stop} dash="4 3">sample-9</Cell><Arrow x1={width - 44} y1={128} x2={x('test') + w / 2 - 8} y2={y('test') - 2} color={tone.stop} dashed="4 3" /></>}
        {planTasks.map(({ id, name }) => {
          const state = plan.states[id];
          const now = plan.started.includes(id) && state === 'done';
          return <g key={id}>
            <Cell x={x(id) - w / 2} y={y(id)} w={w} h={48} tone={colours[state]} strong={now || state === 'fault'} dash={['waiting', 'held'].includes(state) ? '4 3' : undefined} />
            <Label x={x(id)} y={y(id) + 19} size={13} halo="none">{name}</Label>
            {state === 'done' ? <Tick x={x(id)} y={y(id) + 34} size={5} /> : state === 'fault' && !(planCase === 'forbidden') ? <Cross x={x(id)} y={y(id) + 34} size={5} />
              : <Label x={x(id)} y={y(id) + 38} size={13} weight={500} halo="none">{state === 'fault' ? 'uses publish' : words[state]}</Label>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

const faults = {
  cycle: 'The note waits for the test, the test for the code, and the code for the note. None of them can ever begin.',
  missing: 'The test needs sample-9, but no task makes it. The check finds this before any work is spent.',
  forbidden: 'Editing the code asks for the publish tool, which is not on the allowed list. The plan goes back.',
};
const names = ids => ids.map(id => planTasks.find(task => task.id === id).name).join(' and ');

function explain(plan, planCase) {
  if (plan.rejected) return faults[planCase];
  if (plan.round === 0) return 'The plan has passed its check. Two tasks wait for nothing, so both can start.';
  if (planCase === 'changed' && plan.round === changeRound) return 'The fixture is written again. The old test result used the old fixture, so it no longer counts. The note and the code are kept.';
  const line = `${names(plan.started)} ${plan.started.length > 1 ? 'run together' : 'runs'} in this round.`;
  return plan.round === plan.rounds ? line + ' Every task is finished.' : line;
}

export default function PlanLab() {
  const [planCase, setPlanCase] = useState('sound');
  const [round, setRound] = useState(1);
  const plan = runPlan(planCase, round);
  const done = Object.values(plan.states).filter(state => state === 'done').length;
  return <Bench>
    <PlotStage formula="arrows: must finish before" status={plan.rejected ? 'Rejected before the start' : done === planTasks.length ? 'Finished' : 'Running'} tone={plan.rejected ? 'danger' : done === planTasks.length ? 'success' : 'primary'}>
      <PlanDrawing plan={plan} planCase={planCase} />
    </PlotStage>
    <ControlGroup title="Plan for ticket W-27">
      <Select name="Plan" value={planCase} onChange={value => { setPlanCase(value); setRound(value === 'changed' ? changeRound : 1); }} options={Object.entries(planCases)} />
      {!plan.rejected && <Slider name="Round" min={0} max={plan.rounds} value={plan.round} onChange={setRound} />}
    </ControlGroup>
    <Result items={[['Finished', `${done} of ${planTasks.length}`], ['Run in this round', plan.started.length ? names(plan.started) : 'nothing'], ['Done a second time', plan.rerun.length ? plural(plan.rerun.length, 'task') : 'none']]}>{explain(plan, planCase)}</Result>
    <p className="lab-caption">Each round starts every task whose inputs are ready. There are enough workers for two tasks at a time.</p>
  </Bench>;
}
