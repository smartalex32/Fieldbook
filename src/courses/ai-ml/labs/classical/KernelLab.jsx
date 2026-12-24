import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../../components/lab/SystemFigure.jsx';
import { Case, Chart, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent, StepSlider } from '../parts.jsx';
import { moonClassifier, rbf } from './classical-models.js';

const costs = [0.01, 0.1, 1, 10, 100];
const gammas = [0.1, 0.5, 1, 5, 20];
const xGrid = Array.from({ length: 49 }, (_, index) => -1.6 + index * 4.2 / 48);
const yGrid = Array.from({ length: 37 }, (_, index) => -1.2 + index * 2.9 / 36);

/** Line segments where the score crosses `level`, found square by square on the grid. */
function levelLine(scores, level, x, y) {
  const parts = [];
  for (let j = 1; j < yGrid.length; j++) {
    for (let i = 1; i < xGrid.length; i++) {
      const corners = [[i - 1, j - 1], [i, j - 1], [i, j], [i - 1, j]].map(([col, row]) => [xGrid[col], yGrid[row], scores[row][col]]);
      const crossings = [];
      corners.forEach(([a, b, from], k) => {
        const [d, e, to] = corners[(k + 1) % 4];
        if ((from >= level) === (to >= level)) return;
        const share = (level - from) / (to - from);
        crossings.push(x(a + share * (d - a)).toFixed(1) + ' ' + y(b + share * (e - b)).toFixed(1));
      });
      for (let k = 1; k < crossings.length; k += 2) parts.push(`M${crossings[k - 1]}L${crossings[k]}`);
    }
  }
  return parts.join('');
}

/** The squares on one side of the boundary, joined into a single path so no seams show. */
const sideArea = (scores, positive, x, y) => yGrid.slice(1).flatMap((b, j) => xGrid.slice(1).map((a, i) =>
  ((scores[j][i] + scores[j + 1][i + 1]) >= 0) === positive ? `M${x(xGrid[i]).toFixed(1)} ${y(b).toFixed(1)}H${x(a).toFixed(1)}V${y(yGrid[j]).toFixed(1)}H${x(xGrid[i]).toFixed(1)}Z` : '')).join('');

export default function KernelLab() {
  const [cost, setCost] = useState(1);
  const [gamma, setGamma] = useState(1);
  const [first, setFirst] = useState(0.5);
  const [second, setSecond] = useState(0.4);
  const study = useMemo(() => moonClassifier(cost, gamma), [cost, gamma]);
  const scores = useMemo(() => yGrid.map(b => xGrid.map(a => study.score([a, b]))), [study]);
  const probe = [first, second];
  const score = study.score(probe);
  const pulls = study.supports.map(row => ({ ...row, pull: row.alpha * rbf(row.x, probe, gamma) }));
  const strongest = Math.max(1e-9, ...pulls.map(({ pull }) => pull));
  const total = side => pulls.filter(({ y }) => y === side).reduce((sum, { pull }) => sum + pull, 0);
  const [faulty, healthy] = [total(1), total(-1)];
  // Taken from the rounded parts, so the sentence below adds up as printed.
  const constant = Number(score.toFixed(2)) - Number(faulty.toFixed(2)) + Number(healthy.toFixed(2));
  const felt = pulls.filter(({ pull }) => pull > strongest * 0.05).length;
  return <MlLab
    message={`Reading ? scores ${fixed(score)}: ${fixed(faulty)} pulling towards faulty, ${fixed(healthy)} towards healthy, and a constant of ${fixed(constant)}. It is called ${score >= 0 ? 'faulty' : 'healthy'}.`}
    metrics={[
      ['Support vectors', `${study.supports.length} of ${study.rows.length}`],
      ['Readings with a clear pull here', felt],
      ['Accuracy on training readings', percent(study.trainAccuracy)],
      ['Accuracy on 200 new readings', percent(study.testAccuracy)],
    ]}
    caption="A line joins the reading marked ? to every support vector, and a thicker line is a stronger pull. Lines much weaker than the strongest are left out. The score shows which side of the boundary the reading is on. It is not a probability.">
    <PlotStage formula="who pulls on the new reading?" status={score >= 0 ? 'faulty' : 'healthy'} tone={score >= 0 ? 'signal' : 'primary'}>
      <Drawing height={width => Math.max(260, Math.min(430, width * 0.66))} maxWidth={660} label={`Curved boundary between two classes with ${study.supports.length} support vectors ringed. The new reading at ${fixed(first)}, ${fixed(second)} is called ${score >= 0 ? 'faulty' : 'healthy'}.`}>
        {(width, height) => <Chart box={[34, 32, width - 12, height - 44]} xDomain={[-1.6, 2.6]} yDomain={[-1.2, 1.7]} xTicks={[-1, 0, 1, 2]} yTicks={[-1, 0, 1]} xLabel="temperature (scaled)" yLabel="vibration (scaled)">
          {(x, y) => <>
            {[true, false].map(side => <path key={side} d={sideArea(scores, side, x, y)} fill={side ? tone.positive : tone.data} fillOpacity=".13" />)}
            {[-1, 0, 1].map(level => <path key={level} d={levelLine(scores, level, x, y)} fill="none" stroke={tone.model} strokeWidth={level ? 1.8 : 3.2} strokeDasharray={level ? '5 4' : undefined} />)}
            {pulls.filter(({ pull }) => pull > strongest * 0.05).map(({ index, x: [a, b], y: side, pull }) => <line key={index} x1={x(first)} y1={y(second)} x2={x(a)} y2={y(b)}
              stroke={side === 1 ? tone.positive : tone.data} strokeWidth={0.8 + 5 * pull / strongest} strokeOpacity=".6" />)}
            {study.supports.map(({ index, x: [a, b] }) => <circle key={index} cx={x(a)} cy={y(b)} r="8" fill="none" stroke={c.ink} strokeWidth="1.5" />)}
            {study.rows.map(({ x: [a, b], y: side }, index) => <Case key={index} x={x(a)} y={y(b)} r={4} positive={side === 1} />)}
            <circle cx={x(first)} cy={y(second)} r="11" fill={c.plot} stroke={c.ink} strokeWidth="3" />
            <text x={x(first)} y={y(second) + 5} textAnchor="middle" style={{ fill: c.ink, fontSize: 14, fontWeight: 700 }}>?</text>
          </>}
        </Chart>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Faulty', tone.positive, 'marker'], ['Healthy', tone.data, 'marker'], ['Boundary, score 0', tone.model], ['Edges of the street, scores −1 and 1', tone.model, 'dashed'], ['Support vector (ringed)', c.ink, 'marker']]} />
    <ControlGroup title="Training settings">
      <StepSlider name="Cost of mistakes C" values={costs} value={cost} onChange={setCost} />
      <StepSlider name="Kernel width setting γ" values={gammas} value={gamma} onChange={setGamma} />
    </ControlGroup>
    <ControlGroup title="Move the new reading">
      <Slider name="Temperature" value={first} min={-1.4} max={2.4} step={0.1} format={value => fixed(value, 1)} onChange={setFirst} />
      <Slider name="Vibration" value={second} min={-1} max={1.5} step={0.1} format={value => fixed(value, 1)} onChange={setSecond} />
    </ControlGroup>
  </MlLab>;
}
