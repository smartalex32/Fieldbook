import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { dailyTasks, runDailyTasks } from './models.js';

const place = { stations: [0, 0], uploadA: [1, 0], uploadB: [2, 0], map: [0, 1], stage: [1, 1], archive: [2, 1], check: [1, 2], publish: [1, 3] };
const colours = { done: tone.good, failed: tone.stop, held: tone.limit, rerun: tone.reading };

function GraphDrawing({ states }) {
  return <Drawing height={300} maxWidth={560} label={dailyTasks.map(({ id, name }) => `${name}: ${states[id]}`).join(', ')}>
    {width => {
      const w = Math.min(140, (width - 20) / 3);
      const x = id => 2 + w / 2 + place[id][0] * (width - w - 4) / 2;
      const y = id => 8 + place[id][1] * 78;
      return <>
        {dailyTasks.flatMap(({ id, after }) => after.map(from => {
          const shift = (x(from) - x(id)) * 0.12;
          const colour = states[from] === 'done' ? tone.good : states[from] === 'rerun' ? tone.reading : c.axis;
          const dash = ['failed', 'held'].includes(states[from]) ? '4 3' : undefined;
          if (place[id][1] - place[from][1] < 2) return <Arrow key={from + id} x1={x(from) - shift} y1={y(from) + 50} x2={x(id) + shift} y2={y(id) - 2} color={colour} dashed={dash} />;
          // A link that skips a row runs through the gap between two boxes.
          const gap = (x(from) + x(id)) / 2;
          return <g key={from + id}><Wire d={`M${x(from) + w * 0.3} ${y(from) + 50}L${gap} ${y(from) + 74}V${y(id) - 26}`} tone={colour} dash={dash} />
            <Arrow x1={gap} y1={y(id) - 26} x2={x(id) - w * 0.22} y2={y(id) - 2} color={colour} dashed={dash} /></g>;
        }))}
        {dailyTasks.map(({ id, name }) => {
          const state = states[id];
          const colour = colours[state];
          const left = x(id) - w / 2;
          return <g key={id}>
            <Cell x={left} y={y(id)} w={w} h={48} tone={colour} strong={state === 'failed' || state === 'rerun'} dash={state === 'held' ? '4 3' : undefined} />
            <Label x={x(id)} y={y(id) + 19} size={13} halo="none">{name}</Label>
            {state === 'done' ? <Tick x={x(id)} y={y(id) + 34} size={5} /> : state === 'failed' ? <Cross x={x(id)} y={y(id) + 34} size={5} />
              : <Label x={x(id)} y={y(id) + 38} size={13} weight={500} halo="none">{state === 'held' ? 'waits' : 'runs again'}</Label>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function TaskLab() {
  const [failed, setFailed] = useState('stage');
  const [retried, setRetried] = useState(false);
  const states = runDailyTasks(failed, retried);
  const count = state => Object.values(states).filter(value => value === state).length;
  const { name } = dailyTasks.find(({ id }) => id === failed);
  return <Bench>
    <PlotStage formula="arrows: must finish before" status={retried ? 'All finished' : `${count('held')} waiting`} tone={retried ? 'success' : 'danger'}>
      <GraphDrawing states={states} />
    </PlotStage>
    <Legend items={[['Finished', tone.good, 'band'], ['Failed', tone.stop, 'band'], ['Waiting', tone.limit, 'band'], ['Runs again', tone.reading, 'band']]} />
    <ControlGroup title="One task fails">
      <Select name="Task that fails" value={failed} onChange={setFailed} options={dailyTasks.map(task => [task.id, task.name])} />
      <ChipToggle label="Fixed: retry it" checked={retried} onChange={setRetried} />
    </ControlGroup>
    <Result items={[['Finished the first time', count('done')], [retried ? 'Run again' : 'Not finished', dailyTasks.length - count('done')], ['Published today', states.publish === 'held' || states.publish === 'failed' ? 'No' : 'Yes']]}>
      {retried ? `${name} runs again${count('rerun') > 1 ? ', followed by the tasks that were waiting for it' : ''}. The finished tasks are left alone.`
        : count('held') ? `${name} failed. Only the tasks that depend on it have to wait. The others finish as usual.` : `${name} failed, and nothing else depends on it.`}
    </Result>
    <p className="lab-caption">Follow the arrows downwards from the failed task to find everything it holds back.</p>
  </Bench>;
}
