import React, { useState } from 'react';
import { Axes, color, Slider } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup, Segmented } from '../../../components/lab/LabBench.jsx';
import { designs, dominates, isSupported, paretoFront, selectDesigns } from './pareto-model.js';
import { Arrow, OptLab, Tag, clipLine, num } from './OptLab.jsx';

const domain = [0, 9];
const ticks = [0, 2, 4, 6, 8];
const efficient = paretoFront(designs);
const front = new Set(efficient.map(design => design.id));
const staircase = [...efficient].sort((left, right) => left.cost - right.cost);
const unsupported = efficient.filter(design => !isSupported(design));
const list = items => items.map(design => design.id).join(' and ');

export default function ParetoFront() {
  const [rule, setRule] = useState('weight');
  const [costWeight, setCostWeight] = useState(0.5);
  const [emissionsCap, setEmissionsCap] = useState(6);
  const { score, selected } = selectDesigns({ rule, costWeight, emissionsCap });
  const tie = selected.length > 1;
  const capped = rule === 'cap';
  const pickedUnsupported = selected.filter(design => unsupported.includes(design));

  let status = selected.length ? `Selected ${list(selected)}${tie ? ' · tie' : ''}` : 'No design meets the cap';
  const tone = !selected.length ? 'danger' : tie || pickedUnsupported.length ? 'signal' : 'success';
  if (capped && selected.length) status += ` · cost ${num(score)}`;

  let finding;
  if (!capped) {
    const base = tie
      ? `At weight ${num(costWeight)}, ${list(selected)} tie with weighted score ${num(score)}, so both are selected.`
      : `At weight ${num(costWeight)}, ${list(selected)} has the lowest weighted score, ${num(score)}.`;
    finding = `${base} ${list(unsupported)} is efficient but lies above the line from A to C, so no weight selects it.`;
  } else if (!selected.length) {
    finding = `No design has emissions at or below ${num(emissionsCap)}. The cap leaves nothing to choose from.`;
  } else {
    const excluded = designs.filter(design => design.emissions > emissionsCap);
    finding = `The cap at ${num(emissionsCap)} excludes ${excluded.length ? list(excluded) : 'no design'}. ${list(selected)} has the lowest cost, ${num(score)}, among the rest.`
      + (pickedUnsupported.length ? ` A cap can select ${list(pickedUnsupported)} even though no weighted sum does.` : '');
  }

  return <OptLab
    formula={capped ? `min cost · emissions ≤ ${num(emissionsCap)}` : `min ${num(costWeight)}·cost + ${num(1 - costWeight)}·emissions`}
    status={status} tone={tone}
    caption="Both scores are normalised; lower is better"
    legend={[
      ['Efficient design (circle)', color.lime, 'marker'],
      ['Dominated design (cross)', color.blue],
      ['Selected (outer ring)', 'var(--text)'],
      ['Region dominated by the front', color.blue, 'band'],
      capped ? ['Emissions cap (dashed)', color.amber, 'dashed'] : ['Weighted-score line (dashed)', color.amber, 'dashed'],
      ['A–C line (dotted)', color.muted, 'dotted'],
    ]}
    finding={finding}
    controls={<ControlGroup title="Selection rule">
      <Segmented label="Rule" value={rule} onChange={setRule} options={[['weight', 'Weighted sum'], ['cap', 'Emissions cap']]} />
      {capped
        ? <Slider name="Emissions cap" min={0} max={9} step={0.5} value={emissionsCap} onChange={setEmissionsCap} />
        : <Slider name="Cost weight" min={0} max={1} step={0.05} value={costWeight} onChange={setCostWeight} />}
    </ControlGroup>}
    metrics={[
      ['Efficient options', [...front].join(', ')],
      ['Unsupported efficient', list(unsupported)],
      ['Selected options', selected.map(design => design.id).join(', ') || 'None meet the cap', tone],
      ['Selection score', score === null ? '—' : score.toFixed(2)],
    ]}>
    <Axes square fitContainer label={`Infrastructure designs by cost and emissions. ${status}.`}
      xLabel="Cost score" yUnit="Emissions score"
      xDomain={domain} yDomain={domain} xTicks={ticks} compactXTicks={ticks} yTicks={ticks}>
      {(x, y) => {
        // Region up and to the right of the staircase: every point there is dominated by a front design.
        const stairs = staircase.flatMap(({ cost, emissions }, i) => {
          const next = staircase[i + 1];
          return next ? [[cost, emissions], [next.cost, emissions]] : [[cost, emissions]];
        });
        const dominatedArea = [[staircase[0].cost, 9], ...stairs, [9, staircase.at(-1).emissions], [9, 9]];
        const pts = values => values.map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
        const [a, , c] = staircase;
        const hull = clipLine(c.emissions - a.emissions, a.cost - c.cost, (c.emissions - a.emissions) * a.cost + (a.cost - c.cost) * a.emissions, domain, domain);
        const iso = !capped && score !== null ? clipLine(costWeight, 1 - costWeight, score, domain, domain) : null;
        const anchor = selected[0];
        const norm = Math.hypot(costWeight, 1 - costWeight);
        return <>
          <polygon points={pts(dominatedArea)} fill={color.blue} fillOpacity="0.1" />
          <polyline points={pts(stairs)} fill="none" stroke={color.blue} strokeOpacity="0.6" strokeWidth="1.5" />
          {hull && <line x1={x(hull[0][0])} y1={y(hull[0][1])} x2={x(hull[1][0])} y2={y(hull[1][1])}
            stroke={color.muted} strokeWidth="1.5" strokeDasharray="2 4" />}
          {capped && <>
            <rect x={x(0)} y={y(9)} width={x(9) - x(0)} height={Math.max(0, y(emissionsCap) - y(9))} fill={color.amber} fillOpacity="0.1" />
            <line x1={x(0)} x2={x(9)} y1={y(emissionsCap)} y2={y(emissionsCap)} stroke={color.amber} strokeWidth="2" strokeDasharray="6 4" />
            <Tag x={x(0) + 4} y={y(emissionsCap) + (emissionsCap > 8 ? 16 : -7)} anchor="start" tone={color.amber} size={11.5}>cap {num(emissionsCap)}</Tag>
          </>}
          {iso && <>
            <line x1={x(iso[0][0])} y1={y(iso[0][1])} x2={x(iso[1][0])} y2={y(iso[1][1])}
              stroke={color.amber} strokeWidth="2" strokeDasharray="6 4" />
            {anchor && norm > 0 && <Arrow x1={x(anchor.cost)} y1={y(anchor.emissions)}
              x2={x(anchor.cost) - 34 * costWeight / norm} y2={y(anchor.emissions) + 34 * (1 - costWeight) / norm}
              color={color.amber} width={1.8} />}
          </>}
          {designs.map(design => {
            const { id, cost, emissions } = design;
            const px = x(cost);
            const py = y(emissions);
            const dominator = designs.find(other => dominates(other, design));
            return <g key={id}>
              <title>{`${id}, cost ${cost}, emissions ${emissions}${dominator ? `, dominated by ${dominator.id}` : ''}`}</title>
              {dominator && <line x1={px} y1={py} x2={x(dominator.cost)} y2={y(dominator.emissions)}
                stroke={color.blue} strokeWidth="1.2" strokeDasharray="3 3" />}
              {selected.includes(design) && <circle cx={px} cy={py} r="11" fill="none" stroke="var(--text)" strokeWidth="2" />}
              {front.has(id)
                ? <circle cx={px} cy={py} r="6" fill={color.lime} stroke="var(--plot)" />
                : <path d={`M${px - 5} ${py - 5}l10 10m-10 0l10 -10`} stroke={color.blue} strokeWidth="2.4" strokeLinecap="round" />}
              <Tag x={px + 13} y={py + 4.5} anchor="start" size={13}>{id}</Tag>
              {unsupported.includes(design) && <Tag x={px} y={py + 26} size={11} weight={550} tone="var(--muted)">unsupported</Tag>}
            </g>;
          })}
        </>;
      }}
    </Axes>
  </OptLab>;
}
