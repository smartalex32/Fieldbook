import React from 'react';
import { PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace, tone } from '../../../components/lab/Apparatus.jsx';
import { NumericLab, sci } from './Charts.jsx';
import { residual, sample } from './illustrations.js';

export function Halvings({ trace, iterations, setIterations, exact }) {
  const { lower, upper, midpoint } = trace.at(-1);
  const half = (upper - lower) / 2,
    error = Math.abs(midpoint - exact);
  return (
    <NumericLab
      controls={[
        [
          'Bisection budget',
          <Slider name="Iterations" value={iterations} min={2} max={10} onChange={setIterations} />,
        ],
      ]}
      metrics={[
        ['Centre', midpoint.toFixed(7) + ' m'],
        ['Actual miss', error.toFixed(error < 0.001 ? 7 : 4) + ' m'],
        ['Half-width', half.toFixed(half < 0.001 ? 7 : 4) + ' m'],
      ]}
      takeaway={
        'After ' +
        iterations +
        ' halvings the miss is ' +
        ((100 * error) / half).toFixed(1) +
        '% of the guaranteed bound. Only the bound has to halve every time.'
      }
      notes="The residual is continuous over 1 to 2 metres. Here the known root √2 supplies a separate check."
    >
      <PlotStage formula="Flow minus target" status={lower + ' to ' + upper + ' m'}>
        <Trace
          label="Flow miss with surviving bracket"
          xLabel="Depth (m)"
          yLabel="Miss (m³/s)"
          xRange={[1, 2]}
          yRange={[-1, 2]}
          xTicks={[1, 1.25, 1.5, 1.75, 2]}
          yTicks={[-1, 0, 1, 2]}
          lines={[{ data: sample(residual, 1, 2), tone: tone.blue }]}
          limits={[{ value: 0, tone: tone.ink }]}
          overlay={(x, y) => (
            <rect
              x={x(lower)}
              y={y(2)}
              width={x(upper) - x(lower)}
              height={y(-1) - y(2)}
              fill={tone.teal}
              fillOpacity=".2"
              stroke={tone.teal}
            />
          )}
        />
      </PlotStage>
      <PlotStage
        formula="Distance to the root"
        status="Log scale"
        captionLeft="The dashed line shows the bound. The solid line shows the actual miss."
      >
        <Trace
          label="Bound and actual miss at every halving"
          xLabel="Halvings"
          yLabel="log₁₀ distance (m)"
          xRange={[0, 10]}
          yRange={[-6, 0]}
          xTicks={[0, 2, 4, 6, 8, 10]}
          yTicks={[-6, -4, -2, 0]}
          lines={[
            {
              data: trace.map((r) => [r.iteration, Math.log10((r.upper - r.lower) / 2)]),
              tone: tone.teal,
              pattern: 'dashed',
            },
            { data: trace.map((r) => [r.iteration, Math.log10(Math.abs(r.midpoint - exact))]), tone: tone.blue },
          ]}
        />
      </PlotStage>
    </NumericLab>
  );
}

export function StableError({ run, seeded }) {
  return (
    <PlotStage
      formula={seeded ? 'Same start with a stable step' : 'Error of this run, magnified'}
      captionLeft={
        'A millikelvin (mK) is one thousandth of a kelvin. ' +
        (seeded
          ? 'The smaller step keeps the error small even with the short wave present.'
          : 'The starting shape is a smooth sine wave.')
      }
      status={sci(run.error) + ' K'}
    >
      <Trace
        label="Magnified stable solution minus exact temperature"
        xLabel="Position (m)"
        yLabel="Error (mK)"
        xRange={[0, 1]}
        yRange={[-2.5, 0.5]}
        xTicks={[0, 0.25, 0.5, 0.75, 1]}
        yTicks={[-2, -1, 0]}
        lines={[{ data: run.profile.map((r) => [r.x, 1000 * (r.value - r.exact)]), tone: tone.blue }]}
      />
    </PlotStage>
  );
}
