import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { Box, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { initialTree, processActionBlock, processStep } from './processModel.js';
import './labs.css';

const states = {
  R: { name: 'runnable', tone: tone.program },
  S: { name: 'sleeping', tone: tone.idle },
  Z: { name: 'zombie', tone: tone.bad, dash: '5 3' },
};
const maxProcesses = 9;
const rowHeight = 50;
const actions = [
  ['fork', 'Fork child'], ['exec', 'Exec spool-check'], ['sleep', 'Block on input'],
  ['wake', 'Wake'], ['exit', 'Exit'], ['wait', 'Wait and reap'], ['terminate', 'Force-stop (SIGKILL)'],
];

function treeRows(processes, parent = null, depth = 0) {
  return processes.filter(process => process.parent === parent)
    .flatMap(process => [{ ...process, depth }, ...treeRows(processes, process.pid, depth + 1)]);
}

function TreeDrawing({ processes, selected }) {
  const rows = treeRows(processes);
  const deepest = Math.max(1, ...rows.map(row => row.depth));
  const label = 'Process tree. ' + rows.map(row => `PID ${row.pid} ${row.image}, ${states[row.state].name}${row.parent ? `, child of PID ${row.parent}` : ''}`).join('. ') + '.';
  return <Drawing height={rows.length * rowHeight + 14} maxWidth={520} label={label}>
    {width => {
      const cardWidth = Math.min(250, width - 40);
      const indent = Math.min(52, (width - cardWidth - 8) / deepest);
      const left = depth => 4 + depth * indent;
      const middle = index => 28 + index * rowHeight;
      return rows.map((row, index) => {
        const state = states[row.state];
        const parent = rows.findIndex(other => other.pid === row.parent);
        return <g key={row.pid}>
          {parent >= 0 && <Wire d={`M${left(row.depth - 1) + indent / 2} ${middle(parent) + 20}V${middle(index)}H${left(row.depth)}`} />}
          <Box x={left(row.depth)} y={middle(index) - 20} w={cardWidth} h={40} tone={state.tone} dash={state.dash} strong={row.pid === selected} />
          <Label x={left(row.depth) + 10} y={middle(index) - 2} anchor="start" size={13.5} halo="none">{`PID ${row.pid} · ${row.image}`}</Label>
          <Label x={left(row.depth) + 10} y={middle(index) + 14} anchor="start" size={13} weight={550} halo="none">{state.name}</Label>
          {row.pid === selected && <circle cx={left(row.depth) + cardWidth - 14} cy={middle(index)} r="5" fill={state.tone} />}
        </g>;
      });
    }}
  </Drawing>;
}

export default function ProcessLab() {
  const [tree, setTree] = useState(initialTree);
  const [pid, setPid] = useState(3);
  const selected = tree.processes.find(process => process.pid === pid);
  const zombies = tree.processes.filter(process => process.state === 'Z').length;
  return (
    <LabInstrument className="os-lab">
      <PlotStage formula="lines join a parent to its children" tone={zombies ? 'danger' : 'success'}
        status={zombies ? `${zombies} not collected` : 'No zombies'}>
        <TreeDrawing processes={tree.processes} selected={pid} />
      </PlotStage>
      <Legend items={[['Runnable', tone.program, 'band'], ['Sleeping', tone.idle, 'band'], ['Zombie', tone.bad, 'dashed'], ['Selected process', tone.idle, 'dot']]} />
      <p role="status" className="os-event">{tree.message}</p>
      <label className="os-field">Selected PID
        <select value={pid} onChange={event => setPid(Number(event.target.value))}>
          {tree.processes.map(process => <option key={process.pid} value={process.pid}>PID {process.pid} · {process.image}</option>)}
        </select>
      </label>
      <div className="os-buttons">
        {actions.map(([action, label]) => (
          <button className="button" type="button" key={action}
            disabled={Boolean(processActionBlock(selected, action)) || (action === 'fork' && tree.processes.length === maxProcesses)}
            onClick={() => setTree(previous => processStep(previous, pid, action))}>{label}</button>
        ))}
      </div>
      <p className="lab-caption">A sleeping process cannot run a command, so wake it first. SIGKILL is an order to the kernel to end a process at once. It comes from outside, so it works on a sleeping process too. PID 1 stays alive to adopt children. The tree holds up to {maxProcesses} processes.</p>
    </LabInstrument>
  );
}
