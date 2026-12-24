import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab, StepSlider } from '../parts.jsx';
import { ridgePath, ridgePenalties, ridgeResamples } from './foundation-models.js';
import { covarianceEigenvalues } from './numeric.js';

const truth = [2, -1.5];

/** Points where the fitting objective is `rise` above its lowest value. */
function contour({ w1, w2, curvature }, rise) {
  const [a, b, d] = curvature;
  const [steep, shallow] = covarianceEigenvalues(curvature);
  const turn = Math.atan2(2 * b, a - d) / 2;
  const [long, short] = [Math.sqrt(rise / shallow), Math.sqrt(rise / steep)];
  return Array.from({ length: 73 }, (_, index) => {
    const angle = index * Math.PI / 36;
    const [u, v] = [short * Math.cos(angle), long * Math.sin(angle)];
    return [w1 + u * Math.cos(turn) - v * Math.sin(turn), w2 + u * Math.sin(turn) + v * Math.cos(turn)];
  });
}

export default function RidgeLab() {
  const [correlation, setCorrelation] = useState(0.98);
  const [penalty, setPenalty] = useState(0);
  const path = useMemo(() => ridgePath(correlation), [correlation]);
  const refits = useMemo(() => ridgeResamples(correlation, penalty), [correlation, penalty]);
  const index = ridgePenalties.indexOf(penalty);
  const fit = path[index];
  const highest = Math.max(...path.flatMap(entry => [entry.train, entry.test]));
  const top = highest > 2 ? 5 : 2;
  const spread = Math.max(...refits.map(([w]) => w)) - Math.min(...refits.map(([w]) => w));
  return <MlLab
    message={`Across 30 fresh samples, the first weight ranges over ${fixed(spread, 1)} units. ${spread > 1.2 ? 'The data cannot tell the two inputs apart.' : 'The fits agree fairly well.'}`}
    metrics={[
      ['Weights in this fit', `${fixed(fit.w1)} and ${fixed(fit.w2)}`],
      ['Condition number', fixed(fit.condition, 1)],
      ['Training error (MSE)', fixed(fit.train, 3)],
      ['Held-out error (MSE)', fixed(fit.test, 3)],
    ]}
    caption="Each fit uses 40 invented readings. The held-out error uses 200 others. Contours and errors belong to one fixed sample, and the small dots repeat the fit on 30 more. A penalty steadies the weights by pulling them towards zero, so they can settle away from the true values.">
    <StagePair>
      <PlotStage formula="which weights fit?" status={`penalty ${penalty}`} tone={penalty ? 'signal' : 'primary'}>
        <Drawing height={width => Math.min(width, 380) - 46 + 74} maxWidth={380} label={`Weight plane. This fit is at ${fixed(fit.w1)}, ${fixed(fit.w2)} and the true weights are 2, −1.5. Thirty refits spread over ${fixed(spread, 1)} units of the first weight.`}>
          {(width, height) => <Chart box={[34, 32, width - 12, height - 42]} xDomain={[-2, 7]} yDomain={[-6.5, 2.5]} xTicks={[-2, 0, 2, 4, 6]} yTicks={[-6, -4, -2, 0, 2]} xLabel="weight 1" yLabel="weight 2">
            {(x, y) => <>
              {[0.03, 0.15, 0.5, 1.2, 2.4].map(rise => <Curve key={rise} points={contour(fit, rise)} x={x} y={y} stroke={tone.error} width={1.3} opacity={0.75} />)}
              {refits.map(([a, b], sample) => <circle key={sample} cx={x(a)} cy={y(b)} r="3.4" fill={tone.model} fillOpacity=".55" />)}
              <circle cx={x(fit.w1)} cy={y(fit.w2)} r="7" fill={tone.model} stroke={c.plot} strokeWidth="2" />
              <Wire d={`M${x(truth[0]) - 8} ${y(truth[1])}h16M${x(truth[0])} ${y(truth[1]) - 8}v16`} tone={tone.check} width={3.6} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="does the penalty help?">
        <Drawing height={300} maxWidth={420} label={`Mean squared error for eight penalties. At ${penalty}, training error is ${fixed(fit.train, 3)} and held-out error is ${fixed(fit.test, 3)}.`}>
          {(width, height) => <Chart box={[40, 32, width - 14, height - 42]} xDomain={[-0.3, 7.3]} yDomain={[0, top]} xTicks={[[0, '0'], [2, '.01'], [4, '.1'], [6, '1']]} yTicks={[0, top / 2, top]} xLabel="ridge penalty (uneven steps)" yLabel="mean squared error">
            {(x, y) => <>
              <Wire d={`M${x(index)} ${y(0)}V${y(top)}`} tone={tone.limit} width={2.4} dash="5 4" />
              {[['train', tone.data], ['test', tone.check]].map(([key, stroke]) => <g key={key}>
                <Curve points={path.map((entry, at) => [at, entry[key]])} x={x} y={y} stroke={stroke} dash={key === 'test' ? '7 4' : undefined} />
                {path.map((entry, at) => <circle key={at} cx={x(at)} cy={y(entry[key])} r={at === index ? 6.5 : 3.5} fill={stroke} stroke={c.plot} />)}
              </g>)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Refit on a new sample', tone.model, 'marker'], ['True weights', tone.check], ['Equal loss with penalty', tone.error], ['Training error', tone.data], ['Held-out error', tone.check, 'dashed']]} />
    <ControlGroup title="Inputs and penalty">
      <Slider name="Predictor correlation" value={correlation} min={0} max={0.995} step={0.005} format={value => fixed(value, 3)} onChange={setCorrelation} />
      <StepSlider name="Ridge penalty" values={ridgePenalties} value={penalty} onChange={setPenalty} />
    </ControlGroup>
  </MlLab>;
}
