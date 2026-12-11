import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Checkbox, ExactTable, LabGraph, Select } from './views.jsx';
import { constructionState, startingAssertions } from './construction-model.js';

const controls = [
  ['pumpType', 'Add pump type'],
  ['circulationSubclass', 'Add circulation-pump subclass'],
  ['pumpSubclass', 'Add pump subclass'],
  ['serial', 'Add serial literal'],
];

const traceNodes = [
  { id: 'R-17', x: 160, y: 20 },
  { id: 'Pump17', x: 64, y: 90 },
  { id: 'RequirementsV1', label: 'Req. v1', x: 256, y: 90 },
  { id: 'CirculationPump', label: 'Circ. pump', x: 64, y: 163 },
];

const ruleNodes = [
  { id: 'Pump17', x: 65, y: 25 },
  { id: 'CirculationPump', label: 'Circ. pump', x: 255, y: 25 },
  { id: 'Pump', x: 255, y: 95 },
  { id: 'Component', x: 255, y: 165 },
];

const edgeLabels = { 'rdf:type': 'type', 'rdfs:subClassOf': 'subclass', concerns: 'concerns', cites: 'cites' };

export default function ConstructionLab({ stage }) {
  const rules = stage === 'rules' || stage === 'release';
  const release = stage === 'release';
  const [preset, setPreset] = useState('starting');
  const [assertions, setAssertions] = useState(startingAssertions);
  const [view, setView] = useState('asserted');
  const [selected, setSelected] = useState('Pump17');
  const model = constructionState(rules ? assertions : { ...assertions, circulationSubclass: false, pumpSubclass: false });
  const shownDerived = view === 'closure' ? model.derived : [];
  const rows = [
    ...model.asserted.map(triple => [...triple, 'Asserted']),
    ...shownDerived.map(triple => [...triple, 'Derived']),
  ];
  const relatedTriples = rows.filter(([subject, , object]) => subject === selected || object === selected).length;
  const activeIds = new Set(rows.flatMap(([subject, , object]) => [subject, object]));
  const nodes = (rules ? ruleNodes : traceNodes).map(node => ({ ...node, selected: node.id === selected, inactive: !activeIds.has(node.id) }));

  function changePreset(value) {
    setPreset(value);
    setAssertions({ ...startingAssertions, serial: value === 'completed' });
  }

  return <div className="kg-lab">
    <div className="kg-controls">
      {release && <Select label="Graph preset" value={preset} onChange={changePreset}
        choices={[['starting', 'Starting graph'], ['completed', 'Completed record'], ['custom', 'Custom selection', true]]} />}
      {rules && <Select label="Graph view" value={view} onChange={setView}
        choices={[['asserted', 'View asserted triples'], ['closure', 'View with RDFS subclass closure']]} />}
      <Select label="Inspect entity" value={selected} onChange={setSelected}
        choices={nodes.map(({ id }) => [id, id])} />
    </div>
    <fieldset className="kg-checks">
      <legend>Assertions to include</legend>
      {controls.slice(0, release ? 4 : rules ? 3 : 1).map(([key, label]) =>
        <Checkbox key={key} label={label} checked={assertions[key]} onChange={checked => {
          setPreset('custom');
          setAssertions(previous => ({ ...previous, [key]: checked }));
        }} />)}
    </fieldset>
    <Metrics items={rules ? [
      ['Component rows in this view', model.assertedComponents + (view === 'closure' ? model.inferredComponents : 0)],
      ['Derived types shown', shownDerived.length],
      ...(release ? [['Serial violations', model.violations]] : []),
    ] : [['Asserted triples', model.asserted.length]]} />
    <div className="kg-comparison">
      <LabGraph label={rules ? 'Pump17 classification graph' : 'Station statement graph'}
        caption={rules
          ? 'Solid arrows are asserted. Dashed arrows show derived types in the closure view. Dotted boxes have no statement in this view.'
          : 'Solid arrows show recorded claims. The complete assertion ledger includes the measured and simulated branches.'}
        nodes={nodes}
        edges={rows.flatMap(([from, predicate, to, status]) => nodes.some(node => node.id === from) && nodes.some(node => node.id === to)
          ? [{ from, to, text: edgeLabels[predicate], dashed: status === 'Derived' }] : [])}
        height={190} />
      <div className="kg-graph-content">
        <p className="kg-note"><strong>{selected}</strong> occurs in {relatedTriples} {relatedTriples === 1 ? 'triple' : 'triples'} in this view.</p>
        {release && <p className="kg-note" role="status">{model.violations
          ? 'Pump17 · serialNumber · 0 values · minimum 1 · violation.'
          : 'Pump17 · serialNumber · 1 string value · conforms to the serial shape.'}</p>}
      </div>
    </div>
    <ExactTable title="Triple ledger" columns={['Subject', 'Predicate', 'Object', 'Status']}
      rows={rows.map(row => [row.join('|'), ...row])} />
    <p>{rules
      ? 'This fixed replay applies only type propagation through subclass links. ' +
        (release ? 'The explicit serial check always reads the asserted record. Use the Sources fixture to run a full validator.' : 'It starts from the asserted type and follows any supplied superclass links.')
      : 'This fixed fixture shows readable short names. The lesson’s Turtle file declares the namespace used for identifiers.'}</p>
  </div>;
}
