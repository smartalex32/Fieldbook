import React, { useState } from 'react';
import StaticFigure from '../../../components/StaticFigure.jsx';
import { Choice } from './Controls.jsx';
import { describeFlow, flowViews } from './flows.js';

const viewOptions = Object.entries(flowViews).map(([id, { label }]) => ({ id, label }));

function FlowDiagram({ view, selection }) {
  const position = index => 62 + index * 356 / (view.nodes.length - 1);
  const xById = Object.fromEntries(view.nodes.map((node, index) => [node.id, position(index)]));
  return (
    <StaticFigure
      title={view.label + ' data-flow diagram'}
      caption="Boxes label actors, processes and stores. Dashed lines separate trust zones. The thick arrow marks the selected directed flow."
      viewBox="0 0 480 136"
    >
      {view.nodes.map((node, index) => {
        const firstInZone = index === 0 || node.zone !== view.nodes[index - 1].zone;
        const x = xById[node.id];
        return (
          <g key={node.id} textAnchor="middle" fill="var(--text)">
            {firstInZone && index > 0 && (
              <line x1={(x + position(index - 1)) / 2} y1="12" x2={(x + position(index - 1)) / 2}
                y2="126" stroke="var(--quiet)" strokeDasharray="4 5" />
            )}
            {firstInZone && <text x={x} y="31" fontSize="14" fill="var(--muted)">{node.zone}</text>}
            <rect x={x - 48} y="52" width="96" height="54" rx="5" fill="var(--surface)" stroke="var(--line-strong)" />
            <text x={x} y="74" fontSize="13" fontWeight="bold">{node.label}</text>
            <text x={x} y="94" fontSize="12" fill="var(--muted)">{node.type}</text>
          </g>
        );
      })}
      {view.flows.map(flow => {
        const direction = Math.sign(xById[flow.to] - xById[flow.from]);
        const start = xById[flow.from] + 48 * direction;
        const end = xById[flow.to] - 48 * direction;
        const y = 79 + (flow.lane ?? 0) * 11;
        const colour = flow.id === selection ? 'var(--accent)' : 'var(--muted)';
        return (
          <g key={flow.id}>
            <line x1={start} x2={end} y1={y} y2={y} stroke={colour} strokeWidth={flow.id === selection ? 4 : 1.5} />
            <path d={`M ${end} ${y} l ${-7 * direction} -5 v 10 Z`} fill={colour} />
          </g>
        );
      })}
    </StaticFigure>
  );
}

export default function FlowLab() {
  const [viewId, setViewId] = useState('dashboard');
  const [flowId, setFlowId] = useState('request');
  const view = flowViews[viewId];
  const flow = describeFlow(viewId, flowId);

  function changeView(nextViewId) {
    setViewId(nextViewId);
    setFlowId(flowViews[nextViewId].flows[0].id);
  }

  return (
    <div className="cedar-lab">
      <div className="cedar-controls">
        <Choice label="Monitoring view" value={viewId} onChange={changeView} options={viewOptions} />
        <Choice label="Directed flow" value={flowId} onChange={setFlowId} options={view.flows} />
      </div>
      <FlowDiagram view={view} selection={flowId} />
      <p role="status">
        <strong>{flow.origin.label} to {flow.destination.label}.</strong>{' '}
        {flow.crossesBoundary ? 'Crosses a trust boundary.' : 'Stays in the same trust zone.'} {flow.check}
      </p>
      <p className="cedar-note">This diagram shows fixed trust zones and representative flows. An actual deployment can introduce additional boundaries.</p>
    </div>
  );
}
