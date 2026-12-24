import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Case, Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab } from '../parts.jsx';
import { polynomialStudy } from './foundation-models.js';

const degrees = Array.from({ length: 14 }, (_, index) => index + 1);
const ceiling = 0.6;
const show = value => value >= 100 ? Math.round(value).toLocaleString('en-GB') : fixed(value, 3);

export default function PolynomialLab() {
  const [degree, setDegree] = useState(3);
  const [samples, setSamples] = useState(40);
  const studies = useMemo(() => degrees.map(value => polynomialStudy(value, samples)), [samples]);
  const study = studies[degree - 1];
  const totals = studies.map(({ noise, bias, variance }) => noise + bias + variance);
  const best = totals.indexOf(Math.min(...totals)) + 1;
  const steady = study.variance <= 0.05;
  const message = degree === best && !steady ? 'The best balance for so few readings, although each new sample still gives a noticeably different curve.'
    : study.bias > study.variance * 2 && study.bias > 0.02 ? 'Too stiff. The thin curves agree with each other and miss the truth in the same way.'
    : !steady ? 'Too flexible for this many readings. Each new sample gives a noticeably different curve.'
      : 'A good match. The thin curves stay close to the truth and to each other.';
  return <MlLab message={message}
    metrics={[
      ['Bias²', show(study.bias)],
      ['Variance', show(study.variance)],
      ['Training error (MSE)', show(study.trainMse)],
      ['Held-out error (MSE)', show(study.testMse)],
      ['Lowest expected error', 'degree ' + best],
    ]}
    caption="Bias² and variance come from 50 invented samples, of which 12 are drawn. The training and held-out errors belong to the thick curve alone. Polynomials swing hardest near the ends, where a few huge values can dominate the averages.">
    <StagePair>
      <PlotStage formula="fit it again and again" status={`degree ${degree}`}>
        <Drawing height={270} maxWidth={460} label={`Degree ${degree} polynomial fitted to ${samples} noisy readings, with twelve refits on new samples. ${message}`}>
          {width => <Chart box={[34, 32, width - 12, 226]} xDomain={[-1, 1]} yDomain={[-2, 2]} xTicks={[-1, 0, 1]} yTicks={[-2, -1, 0, 1, 2]} xLabel="input x" yLabel="response y">
            {(x, y) => <>
              {study.fits.map((fit, index) => <Curve key={index} points={fit} x={x} y={y} width={1.1} opacity={0.65} />)}
              {study.train.map(([a, b], index) => <Case key={index} x={x(a)} y={y(b)} r={3.6} />)}
              <Curve points={study.fitted} x={x} y={y} width={4} />
              <Curve points={study.truth} x={x} y={y} stroke={tone.check} width={2.6} dash="7 6" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="noise + bias² + variance">
        <Drawing height={270} maxWidth={460} label={`Expected error by degree. At degree ${degree} noise is ${show(study.noise)}, bias squared ${show(study.bias)} and variance ${show(study.variance)}. The lowest total is at degree ${best}.`}>
          {width => <Chart box={[40, 32, width - 10, 226]} xDomain={[0.4, 14.6]} yDomain={[0, ceiling]} xTicks={[1, 4, 7, 10, 13]} yTicks={[0, 0.2, 0.4, 0.6]} xLabel="polynomial degree" yLabel="expected squared error"
            over={(x, y) => totals.map((total, index) => total > ceiling && <Label key={index} x={x(index + 1)} y={y(ceiling) + 12} size={13} tone={tone.model}>↑</Label>)}>
            {(x, y) => <>
              <rect x={x(degree - 0.5)} y={y(ceiling)} width={x(1) - x(0)} height={y(0) - y(ceiling)} fill={c.axis} fillOpacity=".18" />
              {studies.map(({ noise, bias, variance }, index) => {
                let base = 0;
                return <g key={index}>{[[noise, c.axis], [bias, tone.error], [variance, tone.model]].map(([part, fill], at) => {
                  const from = Math.min(base, ceiling);
                  base += part;
                  const to = Math.min(base, ceiling);
                  return <rect key={at} x={x(index + 0.65)} y={y(to)} width={x(0.7) - x(0)} height={y(from) - y(to)} fill={fill} fillOpacity=".55" />;
                })}</g>;
              })}
              <Wire d={`M${x(degree - 0.5)} ${y(0)}H${x(degree + 0.5)}`} tone={c.ink} width={4} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Truth', tone.check, 'dashed'], ['This fit', tone.model], ['Readings', tone.data, 'marker'], ['Noise', c.axis, 'band'], ['Bias²', tone.error, 'band'], ['Variance (↑ goes off the chart)', tone.model, 'band']]} />
    <ControlGroup title="Model and data">
      <Slider name="Polynomial degree" value={degree} min={1} max={14} onChange={setDegree} />
      <Slider name="Training samples" value={samples} min={10} max={150} step={5} onChange={setSamples} />
    </ControlGroup>
  </MlLab>;
}
