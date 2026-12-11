import React, { useState } from 'react';
import { Lab, Select } from './LabParts.jsx';
import { CarbonGeometry, StructureSketch } from './StructureSketch.jsx';
import { carbonForms } from './models.js';

const options = Object.entries(carbonForms).map(([id, form]) => [id, form.label]);

export default function CarbonForms() {
  const [form, setForm] = useState('sheet');
  const { label, layers, topology, change } = carbonForms[form];
  return <Lab
    controls={<Select name="Carbon form" value={form} onChange={setForm} options={options} />}
    scope="Structural schematics. Circles mark carbon sites, squares mark illustrative oxygen groups and a dotted circle marks an illustrative defect. Counts describe the displayed model. Tube wrap, sheet separation and group placement are schematic."
    metrics={[[ 'Model arrangement', topology], ['Layers or walls', layers]]}
    headers={['Structure shown', 'Layers or walls', 'Arrangement', 'Engineering implication']}
    rows={[[label, layers, topology, change]]}
  >
    <StructureSketch label={label + ' · ' + topology}><CarbonGeometry form={form} /></StructureSketch>
  </Lab>;
}
