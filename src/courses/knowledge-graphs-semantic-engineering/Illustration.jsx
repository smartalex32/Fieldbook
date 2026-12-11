import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { GraphDrawing } from './Graph.jsx';
import { ExactTable } from './labs/views.jsx';

const station = {
  title: 'Station evidence paths',
  caption: 'R-17 concerns Pump17. The measured branch reaches Report17 through Test17. The prediction reaches Model17 through Sim17. Procedure1 points to Guide4 for technical background.',
  viewBox: '0 0 320 310',
  nodes: [
    { id: 'R-17', x: 160, y: 23 },
    { id: 'Pump17', x: 160, y: 81 },
    { id: 'Test17', x: 55, y: 143 },
    { id: 'Sim17', x: 265, y: 143 },
    { id: 'Report17', x: 55, y: 210 },
    { id: 'Model17', x: 265, y: 210 },
    { id: 'Procedure1', x: 160, y: 229 },
    { id: 'Guide4', x: 160, y: 286 },
  ],
  edges: [
    ['R-17', 'Pump17', 'concerns'],
    ['Pump17', 'Test17', 'hasTest'],
    ['Pump17', 'Sim17', 'hasSimulation'],
    ['Test17', 'Report17', 'hasReport'],
    ['Sim17', 'Model17', 'hasModel'],
    ['Test17', 'Procedure1', 'uses'],
    ['Procedure1', 'Guide4', 'references'],
  ],
};

const modelComparison = {
  title: 'One link in two graph models',
  caption: 'The property-graph link carries a source property. In Resource Description Framework (RDF) 1.1, A17 identifies a separate assertion record. In the list, rdf:Statement marks it as a record about a statement. The next three relationships say who the statement is about, what relationship it names and what it points to. prov:wasDerivedFrom links A17 to its source, RequirementsV1. Include the original R-17 concerns Pump17 statement to assert it in the graph.',
  viewBox: '0 0 320 250',
  nodes: [
    { id: 'R-17', x: 60, y: 28 }, { id: 'Pump17', x: 252, y: 28 },
    { id: 'A17', label: 'Assertion A17', x: 160, y: 112 },
    { id: 'Requirement identifier', label: 'R-17', x: 55, y: 188 },
    { id: 'Predicate identifier', label: 'concerns', x: 160, y: 224 },
    { id: 'Pump identifier', label: 'Pump17', x: 265, y: 188 },
  ],
  edges: [
    ['R-17', 'Pump17', 'CONCERNS'],
    ['A17', 'Requirement identifier', 'subject'],
    ['A17', 'Predicate identifier', 'predicate'],
    ['A17', 'Pump identifier', 'object'],
  ],
  rows: [
    ['Property graph', 'R-17', 'CONCERNS', 'Pump17', 'source = RequirementsV1'],
    ['RDF domain triple', 'R-17', 'concerns', 'Pump17', ''],
    ['RDF assertion type', 'A17', 'rdf:type', 'rdf:Statement', ''],
    ['RDF assertion subject', 'A17', 'rdf:subject', 'R-17', ''],
    ['RDF assertion predicate', 'A17', 'rdf:predicate', 'concerns', ''],
    ['RDF assertion object', 'A17', 'rdf:object', 'Pump17', ''],
    ['RDF assertion source', 'A17', 'prov:wasDerivedFrom', 'RequirementsV1', ''],
  ],
};

const vocabulary = {
  title: 'Class inclusion and vocabulary browsing',
  caption: 'The top relation makes all circulation pumps members of the Pump class. The dashed browsing relation connects concepts. It supplies a broader place to search without making claims about individual pumps.',
  viewBox: '0 0 320 132',
  nodes: [
    { id: 'circulation class', label: 'Circ. pump class', x: 55, y: 31 },
    { id: 'pump class', label: 'Pump class', x: 265, y: 31 },
    { id: 'circulation term', label: 'Circ. pump term', x: 55, y: 98 },
    { id: 'equipment term', label: 'Equipment term', x: 265, y: 98 },
  ],
  edges: [
    ['circulation class', 'pump class', 'subClassOf'],
    ['circulation term', 'equipment term', 'broader', 0, true],
  ],
};

const provenance = {
  title: 'One test, two recorded versions',
  caption: 'Both report versions describe the test of 3 May. The 4 May registry entry supports the 6 May answer. The correction entered on 10 May and reports 0.43 litres per second.',
  viewBox: '0 0 320 179',
  nodes: [
    { id: 'Test17', label: 'Test · 3 May', x: 160, y: 24 },
    { id: 'Report17-v1', label: 'Initial · 4 May', x: 55, y: 92 },
    { id: 'Report17', label: 'Corr. · 10 May', x: 265, y: 92 },
    { id: '0.41 L/s', x: 55, y: 154 }, { id: '0.43 L/s', x: 265, y: 154 },
  ],
  edges: [
    ['Report17-v1', 'Test17', 'describes'],
    ['Report17', 'Test17', 'describes'],
    ['Report17-v1', '0.41 L/s', 'records'],
    ['Report17', '0.43 L/s', 'records'],
    ['Report17', 'Report17-v1', 'revises'],
  ],
};

const reasoning = {
  title: 'Two subclass steps and a separate serial check',
  caption: 'The asserted type and both subclass links support a Component type for Pump17, shown as a dashed arrow. The serial shape separately selects Pump17 and reports a violation at the serialNumber path when the count is zero.',
  viewBox: '0 0 320 224',
  nodes: [
    { id: 'Pump17', x: 64, y: 28 },
    { id: 'CirculationPump', label: 'Circ. pump', x: 252, y: 28 },
    { id: 'Pump', x: 252, y: 103 },
    { id: 'Component', x: 252, y: 186 },
    { id: 'serialNumber', label: 'Serial count 0', x: 64, y: 186 },
  ],
  edges: [
    ['Pump17', 'CirculationPump', 'type'],
    ['CirculationPump', 'Pump', 'subclass'],
    ['Pump', 'Component', 'subclass'],
    ['Pump17', 'Component', 'derived type', 0, true],
    ['Pump17', 'serialNumber', 'shape checks'],
  ],
};

const retrieval = {
  title: 'Follow a question to a supported claim',
  caption: 'Resolve the question’s scope and retrieve the current requirement and measured report. The answer cites passages from those versions. Verify claim support against those passages after retrieval.',
  viewBox: '0 0 320 298',
  nodes: [
    { id: 'Question', x: 160, y: 22 },
    { id: 'Resolve R-17', x: 160, y: 83 },
    { id: 'Requirement', x: 65, y: 147 },
    { id: 'Report17', x: 255, y: 147 },
    { id: 'Draft claim', x: 160, y: 211 },
    { id: 'Audit support', x: 160, y: 275 },
  ],
  edges: [
    ['Question', 'Resolve R-17', 'identify'],
    ['Resolve R-17', 'Requirement', 'look up limit'],
    ['Resolve R-17', 'Report17', 'follow test'],
    ['Requirement', 'Draft claim', 'cite revision'],
    ['Report17', 'Draft claim', 'cite revision'],
    ['Draft claim', 'Audit support', 'check'],
  ],
};

const visuals = {
  'station-evidence': station,
  'graph-data-models': modelComparison,
  'open-world-assumptions': vocabulary,
  'provenance-time': provenance,
  'compare-three-views': reasoning,
  'graphrag-architectures': retrieval,
};

export default function Illustration({ lesson }) {
  const figure = visuals[lesson.id];
  if (!figure) return null;
  const { title, caption, viewBox, nodes, edges, rows } = figure;
  const relationships = rows ?? edges.map(([from, to, text]) => ['', from, text, to, '']);
  return <div className="kg-graph-content kg-illustration">
    <StaticFigure title={title} caption={caption} viewBox={viewBox}>
      <GraphDrawing nodes={nodes} edges={edges.map(([from, to, text, bend, dashed]) => ({ from, to, text, bend, dashed }))} />
    </StaticFigure>
    <ExactTable title={rows ? 'Statements and source property' : 'Diagram relationships'}
      columns={rows ? ['Representation', 'Subject', 'Relationship', 'Object', 'Edge property'] : ['From', 'Relationship', 'To']}
      rows={rows ? rows.map(row => [row[0], ...row])
        : edges.map(([from, to, text]) => [from + to + text, from, text, to])} />
    <ul className="kg-narrow-relationships" aria-label={rows ? 'Statements and source property' : 'Diagram relationships'}>
      {relationships.map(([kind, subject, relation, object, property]) =>
        <li key={subject + relation + object}>
          {kind && <strong>{kind}<br /></strong>}
          {subject} → {relation} → {object}{property && <> ({property})</>}
        </li>)}
    </ul>
  </div>;
}
