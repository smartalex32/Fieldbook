import React, { useState } from 'react';
import { Metrics, Slider } from '../../components/lab/PlotKit.jsx';
import { checkPlacement } from './models.js';

export default function PlacementLab() {
  const [cpu, setCpu] = useState(500);
  const [memory, setMemory] = useState(256);
  const [zone, setZone] = useState('');
  const nodes = checkPlacement(cpu, memory, zone);
  const eligible = nodes.filter(node => !node.reasons.length).map(node => node.name);
  const spare = nodes.reduce((total, node) => total + node.cpu, 0);

  return (
    <>
      <Slider name="CPU request" value={cpu} min={250} max={1250} step={250}
        format={value => `${value} m`} onChange={setCpu} />
      <Slider name="Memory request" value={memory} min={128} max={1024} step={128}
        format={value => `${value} MiB`} onChange={setMemory} />
      <label>
        Placement rule{' '}
        <select value={zone} onChange={event => setZone(event.target.value)}>
          <option value="">Any zone</option>
          <option value="East">Zone East only</option>
        </select>
      </label>
      <Metrics items={[
        ['Total spare CPU', `${spare.toLocaleString('en')} m`],
        ['Eligible nodes', eligible.join(', ') || 'None'],
      ]} />
      <ul>
        {nodes.map(node => (
          <li key={node.name}>{node.name} ({node.zone}, {node.cpu} m, {node.memory} MiB) · {node.reasons.length ? `Blocked by ${node.reasons.join(', ')}` : 'Eligible'}</li>
        ))}
      </ul>
      <p>This snapshot filters on CPU, memory and the selected zone. Real scheduling also accounts for other placement rules, changing node state and scoring.</p>
    </>
  );
}
