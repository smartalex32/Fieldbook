import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Checkbox, ExactTable, LabGraph, Select } from './views.jsx';
import { candidateScore, identityView, revisionDefaults, revisionPaths } from './revision-model.js';
import { projectedQueries } from './revision-queries.js';

const nodes = [
  { id: 'R-17', x: 160, y: 22 },
  { id: 'T1', x: 65, y: 89 },
  { id: 'T2', x: 255, y: 89 },
  { id: 'D2', x: 65, y: 160 },
  { id: 'D1', x: 255, y: 160 },
];

function range({ from, until }) {
  return '[' + from + ', ' + until + ')';
}

export default function RevisionLab({ stage }) {
  const identityOnly = stage === 'identity';
  const revision = stage === 'revision';
  const [query, setQuery] = useState(identityOnly ? 'candidates' : revisionDefaults.query);
  const [method, setMethod] = useState('sparql');
  const [day, setDay] = useState(revisionDefaults.day);
  const [depth, setDepth] = useState(revisionDefaults.depth);
  const [cycle, setCycle] = useState(false);
  const [inventory, setInventory] = useState(revisionDefaults.inventory);
  const [confirm, setConfirm] = useState(false);
  const identity = query === 'candidates';
  const reportQuery = query === 'reports';
  const paths = revisionPaths({ day, depth: reportQuery ? depth : 1, cycle: reportQuery && cycle });
  const association = identityView(inventory, confirm);
  const pathCount = reportQuery ? paths.reports.length : paths.tests.length;
  const distinct = reportQuery ? paths.distinctReports.length : paths.tests.length;
  const activeNodes = new Set(paths.edges.flatMap(edge => [edge.subject, edge.object]));
  const activeEdges = new Set(paths.walks.flat());
  const rows = reportQuery
    ? paths.reports.map(path => {
      const [test, report] = path;
      return [test.object + report.object, report.object, test.object, report.source, range(report), report.logged];
    }).sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]))
    : paths.tests.map(test => [test.object, test.object, test.source, range(test), test.logged]);

  return <div className="kg-lab">
    <div className="kg-controls">
      {!identityOnly && <Select label="Query" value={query} onChange={setQuery}
        choices={[['reports', 'Reports reached from requirement'], ['tests', 'Tests for requirement'],
          ...(revision ? [['candidates', 'Candidates with the same label']] : []),
        ]} />}
      <Select label="Query language" value={method} onChange={setMethod}
        choices={[['sparql', 'SPARQL 1.1'], ['cypher', 'Cypher 5']]} />
      {revision && !identity && <Slider name="Valid day" value={day} onChange={setDay} min={1} max={4} format={value => 'Day ' + value} />}
      {!identity && <label className="kg-select"><span>Maximum path length</span>
        <select value={depth} disabled={!reportQuery} onChange={event => setDepth(Number(event.target.value))}>
          {[1, 2, 3].map(value => <option value={value} key={value}>{value} {value === 1 ? 'hop' : 'hops'}</option>)}
        </select>
      </label>}
      {!identity && <Checkbox label="Include reference link back to requirement" checked={cycle} onChange={setCycle} disabled={!reportQuery} />}
      {identity && <Select label="Inventory evidence" value={inventory} onChange={value => { setInventory(value); setConfirm(false); }}
        choices={[['missing', 'Missing'], ['same', 'Same verified asset key'], ['conflicting', 'Conflicting verified keys']]} />}
      {identity && <Select label="Identity decision" value={confirm ? 'confirm' : 'separate'}
        disabled={!association.canConfirm} onChange={value => setConfirm(value === 'confirm')}
        choices={[['separate', 'Keep separate'], ['confirm', 'Confirm same asset']]} />}
    </div>

    {identity ? <>
      <p className="kg-note" role="status">{association.explanation}</p>
      <Metrics items={[[ 'Source records', 2 ], [ 'Asset identifiers in this view', association.rows.length ]]} />
      <ExactTable title="Identity review" columns={['Asset', 'Retained source keys', 'Submitted label']}
        rows={association.rows.map(row => [row.asset, row.asset, row.sourceIds.join(', '), 'North pump'])} />
      <p>On the separate weighted rubric, the label alone scores {candidateScore({ name: true }).toFixed(2)}. The verified key check supplies the authority for a confirmed association in this exercise.</p>
    </> : <>
      <Metrics items={[
        ['Matching paths', pathCount],
        ['Distinct ' + (reportQuery ? 'reports' : 'tests'), distinct],
        ...(cycle && reportQuery ? [['Traversed paths through selected depth', paths.walks.length]] : []),
      ]} />
      {pathCount === 0 && <p className="kg-note" role="status">No report is reachable at this depth. A report needs two hops.</p>}
      <LabGraph label="Requirement test and report graph"
        caption="Solid arrows mark paths examined within the budget. Dashed arrows mark valid links beyond the budget."
        nodes={nodes.map(node => ({ ...node, inactive: !activeNodes.has(node.id) }))}
        edges={paths.edges.map(edge => ({
          from: edge.subject, to: edge.object, text: edge.predicate,
          dashed: !activeEdges.has(edge), bend: edge.predicate === 'seeAlso' ? -150 : 0,
        }))}
        height={184} />
      <ExactTable title={reportQuery ? 'Report path results' : 'Test path results'}
        columns={[
          ...(reportQuery ? ['Report', 'Via test'] : ['Test']),
          'Source',
          ...(revision ? ['Valid days', 'Recorded day'] : []),
        ]}
        rows={revision ? rows : rows.map(row => row.slice(0, -2))} />
      {revision && <p>Validity includes the first day and excludes the last day in each interval. The selected projection uses all currently available revisions. D2 is valid on day 3 and entered the registry on day 4. A query about what the registry knew at the time would also filter by recorded day.</p>}
      {cycle && reportQuery && <p>The back link can revisit R-17 in three hops. The walk stops at the budget and the returned report rows still follow the test-and-report pattern.</p>}
    </>}

    <details>
      <summary>Fixed query example</summary>
      <pre className="kg-lab-code">{projectedQueries[query][method]}</pre>
      <p>{identity
        ? 'This pattern returns one row per source. When the verified association is confirmed, the view groups by asset and lists both source keys.'
        : reportQuery
          ? 'This pattern queries the selected day’s projected graph for two-hop rows. The depth control can exclude the pattern. To return only distinct reports, select the report column alone with DISTINCT.'
          : 'This pattern queries tests in the selected graph. Each returned test uses one hop.'}</p>
    </details>
    <p>The browser replays these fixed cases in small arrays. The runnable examples in Sources use query engines.</p>
  </div>;
}
