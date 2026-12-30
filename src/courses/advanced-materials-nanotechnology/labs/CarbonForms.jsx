import React, { useState } from 'react';
import { DualStage, Lab, PlotStage, Select } from './LabParts.jsx';
import { CarbonEdge, CarbonGeometry, StructureSketch } from './StructureSketch.jsx';
import { carbonForms } from './models.js';

const options = Object.entries(carbonForms).map(([id, form]) => [id, form.label]);
const tones = { sheet: 'success', stack: 'primary', tube: 'primary', oxide: 'signal', reduced: 'primary' };

export default function CarbonForms() {
  const [form, setForm] = useState('sheet');
  const { label, layers, topology, change } = carbonForms[form];
  return (
    <Lab
      controls={<Select name="Carbon form" value={form} onChange={setForm} options={options} />}
      scope="Structural schematics. Circles mark carbon sites, squares mark illustrative oxygen groups and a dotted circle marks an illustrative defect. The second view shows where a conducting path can run in each model. Counts describe the displayed model. Three sheets leave two gaps. Tube wrap, sheet separation and group placement are schematic."
      metrics={[
        ['Model arrangement', topology],
        ['Layers or walls', layers],
      ]}
      headers={['Structure shown', 'Layers or walls', 'Arrangement', 'Engineering implication']}
      rows={[[label, layers, topology, change]]}
    >
      <DualStage>
        <PlotStage
          formula={form === 'stack' ? 'Tilted view' : form === 'tube' ? 'Side view' : 'Top view'}
          status={topology}
          grid
          captionLeft="Circles: carbon · squares: oxygen groups"
        >
          <StructureSketch label={label + ' · ' + topology}>
            <CarbonGeometry form={form} />
          </StructureSketch>
        </PlotStage>
        <PlotStage
          formula={form === 'tube' ? 'Along the tube' : 'Edge-on view'}
          status={change}
          tone={tones[form]}
          captionLeft="Arrows: conducting path, schematic"
        >
          <CarbonEdge form={form} />
        </PlotStage>
      </DualStage>
    </Lab>
  );
}
