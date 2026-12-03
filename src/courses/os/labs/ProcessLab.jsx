import React, { useState } from 'react';
import { initialTree, processStep } from './processModel.js';
import './labs.css';

const stateName = { R: 'R · runnable', S: 'S · sleeping', Z: 'Z · zombie' };
const actions = [
  ['fork', 'Fork child'], ['exec', 'Exec spool-check'], ['sleep', 'Block on input'],
  ['wake', 'Wake'], ['exit', 'Exit'], ['wait', 'Wait and reap'], ['terminate', 'Simulate SIGKILL'],
];

function Branch({ process, processes }) {
  const children = processes.filter(child => child.parent === process.pid);
  return (
    <li>
      <strong>PID {process.pid} · {process.image}</strong> <span>{stateName[process.state]}</span>
      {children.length > 0 && <ul>{children.map(child => <Branch key={child.pid} process={child} processes={processes} />)}</ul>}
    </li>
  );
}

export default function ProcessLab() {
  const [tree, setTree] = useState(initialTree);
  const [pid, setPid] = useState(3);
  const selected = tree.processes.find(process => process.pid === pid);
  return (
    <div className="os-lab">
      <p>Each branch contains the parent and its children. One thread runs per process. PID 1 imitates the init service that adopts children and stays alive for the model.</p>
      <label className="os-field">Selected PID
        <select value={pid} onChange={event => setPid(Number(event.target.value))}>
          {tree.processes.map(process => <option key={process.pid} value={process.pid}>PID {process.pid} · {process.image}</option>)}
        </select>
      </label>
      <div className="os-actions">
        {actions.map(([action, label]) => (
          <button className="button" type="button" key={action} disabled={selected?.state === 'Z' || (pid === 1 && ['exit', 'terminate'].includes(action))}
            onClick={() => setTree(previous => processStep(previous, pid, action))}>{label}</button>
        ))}
      </div>
      <p role="status">{tree.message}</p>
      <ul className="os-tree" aria-label="Process tree"><Branch process={tree.processes[0]} processes={tree.processes} /></ul>
      <p>Wait collects one ready status without blocking. Linux can assign orphans to a nearer subreaper. Actions change only this simulation.</p>
    </div>
  );
}
