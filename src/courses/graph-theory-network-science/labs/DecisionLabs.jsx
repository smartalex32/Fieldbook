import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Triangle } from '../figures/structure.jsx';
import { Roads } from '../figures/flows.jsx';
import { label, teal } from '../figures/parts.jsx';
import { cableTrees, traffic } from './cases.js';
import { Toggle } from './lab-kit.jsx';

export function Experiment({ title, status, height, children, controls, items, finding, note }) {
  return (
    <LabInstrument className="graph-lab">
      <PlotStage formula={title} status={status}>
        <svg className="graph-view" viewBox={'0 0 400 ' + height} role="img" aria-label={finding}>
          {children}
        </svg>
      </PlotStage>
      <div className="graph-controls">{controls}</div>
      <p aria-live="polite">{finding}</p>
      <Metrics items={items} />
      <p className="lab-model-note">{note}</p>
    </LabInstrument>
  );
}

export function CableLab() {
  const [ac, setAC] = useState(9);
  const { trees, minimum, winners } = cableTrees(ac);
  const finding =
    (winners.length === 1 ? 'Leave out ' : 'Choose either omission, ') +
    winners.map((t) => t.unused).join(' or ') +
    '. The shortest connected length is ' +
    minimum +
    ' m.';
  return (
    <Experiment
      title="Two cables per tree"
      status={winners.length === 1 ? 'One minimum' : 'Two minima'}
      height={489}
      controls={<Slider name="Cable AC (m)" value={ac} min={1} max={10} onChange={setAC} />}
      items={trees.map((t) => ['Without ' + t.unused, t.length + ' m'])}
      finding={finding}
      note="Only three buildings. A dashed cable is omitted. The drawing shows connections. Each full bar spans 16 m. The filled part shows the total length used."
    >
      {trees.map(({ unused, length }, i) => (
        <g key={unused} transform={'translate(' + (i === 2 ? 100 : i * 200) + ' ' + (i === 2 ? 241 : 0) + ')'}>
          <Triangle ac={ac} omit={unused} />
          <rect x="20" y="218" width="160" height="11" rx="3" fill="var(--chart-primary)" opacity="0.14" />
          <rect x="20" y="218" width={length * 10} height="11" rx="3" fill={length === minimum ? teal : 'var(--chart-primary)'} />
          {label(100, 202, (length === minimum ? 'Shortest · ' : '') + length + ' m', length === minimum ? teal : undefined)}
        </g>
      ))}
    </Experiment>
  );
}

export function TrafficLab() {
  const [open, setOpen] = useState(true);
  const { drivers, minutes, fixedRoute } = traffic(open);
  return (
    <Experiment
      title="4,000 drivers"
      status={open ? 'Shortcut open' : 'Shortcut closed'}
      height={277}
      controls={
        <Toggle checked={open} onChange={setOpen}>
          Open the free A to B link
        </Toggle>
      }
      items={[
        ['Drivers on each variable leg', drivers],
        ['Journey time', minutes + ' min'],
        ['Route with a fixed leg', fixedRoute + ' min'],
      ]}
      finding={
        open
          ? 'All drivers use the shortcut. Switching alone would take 85 minutes instead of 80.'
          : 'The two routes split demand evenly. Both take 65 minutes, 15 fewer than with the shortcut.'
      }
      note="Identical travellers choose the quickest route for themselves. SA and BT take one minute per 100 drivers. Only these legs slow down. Dashed roads are unused."
    >
      <Roads open={open} />
    </Experiment>
  );
}
