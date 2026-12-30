import React, { useState } from 'react';
import { DualStage, Lab, PlaybackBar, PlotStage, Select, useStepper } from './LabParts.jsx';
import { AtomicGeometry, CountLedger, StructureSketch } from './StructureSketch.jsx';
import { atomicStructures } from './models.js';

const options = Object.entries(atomicStructures).map(([id, structure]) => [id, structure.label]);
const carbon = 'var(--chart-secondary)';
const centre = 'var(--chart-blue)';
const corner = { key: 'corner', name: 'Corner sites', count: 8, share: 1 / 8, fill: carbon };

/** Site classes counted for each reference structure, in the order the ledger reveals them. */
const ledgers = {
  water: {
    unit: 'atoms',
    rows: [
      { key: 'h', name: 'Hydrogen atoms', count: 2, share: 1, fill: carbon },
      { key: 'o', name: 'Oxygen atom', count: 1, share: 1, fill: 'var(--chart-rose)' },
    ],
  },
  simple: { unit: 'atoms per cell', rows: [corner] },
  body: {
    unit: 'atoms per cell',
    rows: [corner, { key: 'body', name: 'Body centre', count: 1, share: 1, fill: centre, square: true }],
  },
  face: {
    unit: 'atoms per cell',
    rows: [corner, { key: 'face', name: 'Face centres', count: 6, share: 1 / 2, fill: centre, square: true }],
  },
  graphene: {
    unit: 'atoms per cell',
    rows: [{ key: 'cell', name: 'Sites inside the rhombus', count: 2, share: 1, fill: 'var(--chart-primary)' }],
  },
};

const formula = {
  water: 'H₂O · 2 bonds to one O',
  simple: 'N = 8 × ⅛',
  body: 'N = 8 × ⅛ + 1',
  face: 'N = 8 × ⅛ + 6 × ½',
  graphene: 'N = 2 per primitive cell',
};

export default function AtomicStructures() {
  const [form, setForm] = useState('water');

  const { rows, unit } = ledgers[form];
  const clock = useStepper(rows.length, { interval: 1.1, initial: 0 });
  const lit = new Set(rows.slice(0, clock.shown).map((row) => row.key));
  const counting = rows[Math.max(0, clock.shown - 1)];
  const { label, sites, connection } = atomicStructures[form];
  const done = clock.shown >= rows.length;
  const share = done ? atomicStructures[form].share : 'Counting…';
  const stage = (
    <DualStage>
      <PlotStage
        formula={done ? formula[form] : 'Find the sites'}
        status={label}
        grid
        captionLeft="Highlighted sites are counted"
        captionRight="Site sizes schematic"
      >
        <StructureSketch label={label}>
          <AtomicGeometry form={form} lit={lit} />
        </StructureSketch>
      </PlotStage>
      <PlotStage
        formula={form === 'water' ? 'Whole atoms only' : 'Share inside one cell'}
        status={share}
        tone={done ? 'success' : 'primary'}
      >
        <CountLedger rows={rows} shown={clock.shown} unit={unit} label={'Counting ledger for ' + label} />
        <div className="materials-stage-foot">
          <PlaybackBar
            playing={clock.playing}
            onTogglePlay={clock.toggle}
            onStep={clock.step}
            onReset={clock.reset}
            stepLabel="Count next"
            readout={
              clock.shown === 0
                ? 'Nothing counted yet'
                : done
                  ? 'All site types counted'
                  : 'Counted: ' + counting.name.toLowerCase()
            }
          />
        </div>
      </PlotStage>
    </DualStage>
  );
  return (
    <Lab
      controls={
        <Select
          name="Structure"
          value={form}
          onChange={(v) => {
            clock.reset();
            setForm(v);
          }}
          options={options}
        />
      }
      scope="The water angle is rounded for this teaching model. N counts the atoms belonging to one repeat cell. The smallest repeat cell is called a primitive cell. H means hydrogen and O means oxygen. Molecular bonds join a discrete group. Cubic sites are shown in projection, with circles for corners and squares for centres. A site on a corner or face is shared with neighbouring cells, so each token in the ledger is filled by the part inside one cell. Drawn site sizes are schematic."
      metrics={[
        ['Shown structure', label],
        ['Counting result', share],
      ]}
      headers={['Reference structure', 'Sites', 'Counting result', 'Connections or shares']}
      rows={[[label, done ? sites : label, share, done ? connection : share]]}
    >
      {stage}
    </Lab>
  );
}
