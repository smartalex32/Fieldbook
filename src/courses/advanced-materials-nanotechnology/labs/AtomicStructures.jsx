import React, { useState } from 'react';
import { Lab, Select } from './LabParts.jsx';
import { AtomicGeometry, StructureSketch } from './StructureSketch.jsx';
import { atomicStructures } from './models.js';

const options = Object.entries(atomicStructures).map(([id, structure]) => [id, structure.label]);

export default function AtomicStructures() {
  const [form, setForm] = useState('water');
  const { label, sites, share, connection } = atomicStructures[form];
  return <Lab
    controls={<Select name="Structure" value={form} onChange={setForm} options={options} />}
    scope="Ideal reference geometry. Molecular bonds join a discrete group. Cubic sites are shown in projection, with circles for corners and squares for centres. Drawn site sizes are schematic."
    metrics={[[ 'Shown sites', sites], ['Counting result', share]]}
    headers={['Reference structure', 'Sites', 'Counting result', 'Connections or shares']}
    rows={[[label, sites, share, connection]]}
  >
    <StructureSketch label={label + ' · ' + sites}><AtomicGeometry form={form} /></StructureSketch>
  </Lab>;
}
