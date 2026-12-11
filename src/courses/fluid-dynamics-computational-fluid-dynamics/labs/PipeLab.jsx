import React, { useId, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, PlotLine, SeriesKey, samples } from './LabParts.jsx';
import { haalandFactor, laminarSpeed, pipeFlow, pipe } from './flow-models.js';

const exact = 'Laminar · exact relation';
const correlation = 'Turbulent · Haaland estimate';
const gap = 'Transition · no single friction value';

export default function PipeLab() {
  const [meanSpeed, setSpeed] = useState(0.02);
  const [diameterMm, setDiameter] = useState(10);
  const [roughness, setRoughness] = useState(0.001);
  const { regime, reynolds, pressureLoss, friction } = pipeFlow(meanSpeed, roughness, diameterMm / 1000);
  const hatch = useId();
  const laminar = regime === 'Laminar';
  const transition = regime === 'Transition';
  const pressureText = pressureLoss === null ? 'Undetermined in transition' : pressureLoss.toFixed(2) + ' Pa';
  const flowText = friction === null ? 'Undetermined in transition' : friction.toFixed(4);
  const yMax = Math.max(0.10, Number((2 * meanSpeed).toFixed(2)));
  const pressureMax = Math.max(25, Math.ceil(pressureLoss / 25) * 25);
  return <div className="extra-lab cfd-lab">
    <div className="lab-controls">
      <Slider name="Mean pipe speed (m/s)" min={0.01} max={0.8} step={0.01} value={meanSpeed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Bore diameter (mm)" min={5} max={20} step={1} value={diameterMm}
        onChange={setDiameter} format={value => value + ' mm'} />
      <Slider name="Relative roughness (dimensionless)" min={0} max={0.01} step={0.001} value={roughness}
        onChange={setRoughness} format={value => value.toFixed(3)} />
    </div>
    <p className="lab-caption">Water reference: 1000 kg/m³, 0.001 Pa·s and {pipe.tapSpan} m between taps. This model assumes steady, fully developed flow in a straight circular bore. It gives an exact laminar reference or a turbulent friction estimate. Entry and fitting losses require separate evidence.</p>
    <p className="cfd-status" data-warning={transition}>{regime}{transition ? ' · friction and loss undetermined' : ''}</p>
    <Metrics items={[
      ['Reynolds number', reynolds.toFixed(0)],
      ['Darcy friction factor', flowText],
      ['Pressure loss', pressureText],
      ...(laminar ? [['Centre speed', (2 * meanSpeed).toFixed(3) + ' m/s']] : []),
    ]} />
    <Axes label="Darcy friction factor across laminar, transition and turbulent Reynolds numbers"
      xLabel="log₁₀ Reynolds number" yLabel="log₁₀ Darcy factor" xDomain={[1.65, 4.25]} yDomain={[-1.8, 0.2]}
      xTicks={[2, 3, 4]} compactXTicks={[2, 3, 4]} yTicks={[-1.5, -1, -0.5, 0]} responsive>
      {(x, y, top, bottom) => {
        const transitionStart = x(Math.log10(2300));
        const transitionEnd = x(Math.log10(4000));
        return <>
          <defs><pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line y2="7" stroke="var(--chart-warning)" strokeWidth="2" />
          </pattern></defs>
          <rect x={transitionStart} y={top} width={transitionEnd - transitionStart} height={bottom - top} fill={'url(#' + hatch + ')'} opacity="0.65" />
          <PlotLine name="Laminar factor" x={x} y={y} points={samples(1.7, Math.log10(2300), 32).map(log => [log, Math.log10(64) - log])} />
          <PlotLine name="Turbulent factor" tone="model" x={x} y={y} points={samples(Math.log10(4000), 4.25, 32).map(log => [log, Math.log10(haalandFactor(10 ** log, roughness))])} />
          {friction !== null && <circle data-reading="Darcy factor" cx={x(Math.log10(reynolds))} cy={y(Math.log10(friction))} r="5" fill="var(--text)" />}
        </>;
      }}
    </Axes>
    <SeriesKey entries={[[exact, 'reference'], [correlation, 'model'], [gap, 'limit']]} />
    {laminar && <>
      <Axes label="Exact parabolic pipe velocity profile" xLabel="Radius fraction r/R" yLabel="Speed (m/s)"
        xDomain={[0, 1]} yDomain={[0, yMax]} xTicks={[0, 0.5, 1]} compactXTicks={[0, 0.5, 1]} yTicks={[0, yMax]} responsive>
        {(x, y) => <PlotLine name="Poiseuille velocity" x={x} y={y}
          points={samples(0, 1, 41).map(fraction => [fraction, laminarSpeed(meanSpeed, fraction)])} />}
      </Axes>
      <Axes label="Exact pipe pressure relative to the downstream tap" xLabel="Tap span (m)" yLabel="Pressure (Pa)"
        xDomain={[0, pipe.tapSpan]} yDomain={[0, pressureMax]}
        xTicks={[0, 1, 2, 3]} compactXTicks={[0, 1, 2, 3]} yTicks={[0, pressureMax]} responsive>
        {(x, y) => <PlotLine name="Poiseuille pressure" x={x} y={y} points={[[0, pressureLoss], [pipe.tapSpan, 0]]} />}
      </Axes>
    </>}
    <ExactValues label="Pipe loss and laminar profile samples" columns={['Quantity', 'Value', 'Evidence']}
      rows={[
        ['Reynolds number', reynolds.toFixed(2), 'Calculated from inputs'],
        ['Darcy friction factor', flowText, laminar ? exact : transition ? gap : correlation],
        ['Pressure loss', pressureText, laminar ? exact : transition ? gap : correlation],
        ...(laminar ? [
          ['Pressure at 0 m', pressureText, 'Tap pressure relative to outlet'],
          ['Pressure at ' + pipe.tapSpan + ' m', '0 Pa', 'Outlet reference'],
          ...[0, 0.5, 1].map(fraction => ['Speed at r/R = ' + fraction, laminarSpeed(meanSpeed, fraction).toFixed(4) + ' m/s', 'Poiseuille reference']),
        ] : []),
      ]} />
  </div>;
}
