import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Graph, Note, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { constructionState } from './construction-model.js';

function ThreeResults({ pumpType, pumpSubclass, serial, model }) {
  const isPart = model.inferredComponents > 0;
  const rows = [
    ['Query', 'Component written down?', `${model.assertedComponents} rows`, tone.kind],
    ['Reasoner', 'Component follows?', isPart ? 'yes' : 'no', isPart ? tone.derived : tone.stop],
    ['Check', 'serial in the file?', model.violations ? 'fails' : 'conforms', model.violations ? tone.stop : tone.test],
  ];
  return <Drawing height={340} maxWidth={560} label={rows.map(([name, question, answer]) => `${name}: ${question} ${answer}`).join('. ')}>
    {width => {
      const [left, right] = [44, width - 58];
      const nodes = {
        pump: { kind: 'pump', label: 'Pump17', x: left, y: 24, strong: true }, circ: { kind: 'class', label: 'Circ. pump', x: right, y: 24 }, kind: { kind: 'class', label: 'Pump', x: right, y: 82 },
        part: { kind: 'class', label: 'Component', x: right, y: 140, w: 96 }, serial: { kind: 'value', label: serial ? '"P-017"' : 'no serial', x: left, y: 140, w: 78, tone: serial ? tone.thing : tone.stop, dash: serial ? undefined : '4 3' },
      };
      const open = { tone: c.axis, dash: '3 3', width: 1.6 };
      return <>
        <Graph nodes={nodes} links={[
          { from: 'pump', to: 'circ', ...(pumpType ? { tone: c.ink } : open) }, { from: 'circ', to: 'kind', tone: c.ink }, { from: 'kind', to: 'part', ...(pumpSubclass ? { tone: c.ink } : open) },
          { from: 'pump', to: 'serial', ...(serial ? { tone: c.ink } : open) }, ...(isPart ? [{ from: 'pump', to: 'part', tone: tone.derived, dash: '6 4', width: 2.6 }] : []),
        ]} />
        {!pumpType && <Cross x={(left + right) / 2} y={24} />}{!pumpSubclass && <Cross x={right} y={111} />}
        <path d={`M4 172H${width - 4}`} stroke={c.line} />
        {rows.map(([name, question, answer, colour], index) => {
          const y = 184 + index * 52;
          return <g key={name}><Label x={6} y={y + 16} anchor="start" size={14} weight={700}>{name}</Label><Note x={6} y={y + 34} anchor="start">{question}</Note>
            <Cell x={width - 86} y={y + 5} w={82} h={32} tone={colour} strong dash={colour === tone.derived ? '4 3' : undefined}>{answer}</Cell></g>;
        })}
      </>;
    }}
  </Drawing>;
}

function explain({ pumpType, pumpSubclass, serial }) {
  const check = serial ? 'The serial is in the file, so the check conforms.' : 'The check finds no serial, whatever the classes say.';
  if (!pumpType) return `Without a recorded type the reasoner has no start. ${check}`;
  if (!pumpSubclass) return `The only route to Component is gone, so the derived type goes too. ${check}`;
  return `Component is not written down, so the query finds nothing. The reasoner works it out from three facts. ${check}`;
}

export default function ReleaseLab() {
  const [state, setState] = useState({ pumpType: true, pumpSubclass: true, serial: false });
  const set = key => value => setState(previous => ({ ...previous, [key]: value }));
  const model = constructionState(state);
  return <Bench>
    <PlotStage formula="one file, three tools" status={plural(model.derived.length, 'derived type')}><ThreeResults {...state} model={model} /></PlotStage>
    <ControlGroup title="Facts in the file">
      <ChipToggle label="Pump17 is a circulation pump" checked={state.pumpType} onChange={set('pumpType')} />
      <ChipToggle label="Pump is a subclass of Component" checked={state.pumpSubclass} onChange={set('pumpSubclass')} />
      <ChipToggle label={'Pump17 has serial "P-017"'} checked={state.serial} onChange={set('serial')} />
    </ControlGroup>
    <Result items={[['Rows in the stored graph', model.assertedComponents], ['Derived Component type', model.inferredComponents ? 'yes' : 'no'], ['Serial failures', model.violations]]}>{explain(state)}</Result>
  </Bench>;
}
