import React, { useState } from 'react';
import { calibrationEndpoints, calibrationLine, calibrationPoint, inverseTemperature, fitCalibrationLine } from './models.js';
import { Controls, Curve, ExactValues, Legend, Metrics, ModelNote, Plot, Select, Slider, color, displayUnit } from './views.jsx';

const line = calibrationLine();
const voltageLabel = displayUnit('V', 2);
const residualLabel = displayUnit('mV', 0);
const temperatureLabel = displayUnit('°C', 2);
const temperatures = [15, 20, 25];

const fitPoints = [0.04, 1.03, 2.06, 3.04, 4.08].map((voltage, index) => ({ temperature: index * 25, voltage }));

export default function CalibrationLab() {
  const [mode, setMode] = useState('endpoint');
  return <div className="extra-lab instrumentation-lab">
    <Controls>
      <Select name="Calibration comparison" value={mode} onChange={setMode}
        options={[[ 'endpoint', 'Endpoint fit and holdout' ], [ 'least-squares', 'Five-point least squares' ]]} />
    </Controls>
    {mode === 'endpoint' ? <EndpointFit /> : <MultiPointFit />}
  </div>;
}

function EndpointFit() {
  const [midpointMillivolts, setMidpointMillivolts] = useState(0);
  const [voltage, setVoltage] = useState(1.60);
  const midpointResidual = midpointMillivolts / 1000;
  const temperature = inverseTemperature(voltage, line);
  const checks = temperatures.map(value => ({ temperature: value, ...calibrationPoint(value, midpointResidual, line) }));

  return <>
    <ModelNote>Synthetic reference comparisons. Square points set the endpoint line. Circles show independent teaching checks, with a controlled bend that leaves the endpoints fixed. The dashed line is the model used by the logger over 10–30 °C.</ModelNote>
    <Controls>
      <Slider name="Midpoint residual" value={midpointMillivolts} min={-100} max={100} step={10} format={residualLabel} onChange={setMidpointMillivolts} />
      <Slider name="Indicated voltage" value={voltage} min={1.10} max={2.10} step={0.01} format={voltageLabel} onChange={setVoltage} />
    </Controls>
    <Metrics items={[
      ['Inferred temperature', temperatureLabel(temperature)],
      ['Midpoint error on inverse', temperatureLabel(midpointResidual / line.slope)],
    ]} />
    <Plot label="Voltage against reference temperature. Square points set the dashed fit. Circles show checks and a diamond marks the inferred temperature."
      xLabel="Reference temperature (°C)" yLabel="Voltage (V)"
      xDomain={[9, 31]} yDomain={[1, 2.2]} xTicks={[10, 15, 20, 25, 30]} yTicks={[1, 1.3, 1.6, 1.9, 2.2]}>
      {(x, y, _top, bottom) => <>
        <Curve points={calibrationEndpoints.map(point => [point.temperature, point.voltage])} x={x} y={y} />
        <line x1={x(temperature)} x2={x(temperature)} y1={y(voltage)} y2={bottom} stroke={color.blue} strokeDasharray="2 3" />
        {calibrationEndpoints.map(point => <rect key={point.temperature} x={x(point.temperature) - 4} y={y(point.voltage) - 4} width="8" height="8" fill={color.teal} />)}
        {checks.map(point => <circle key={point.temperature} cx={x(point.temperature)} cy={y(point.indication)} r="5" fill="var(--plot)" stroke={color.teal} strokeWidth="2" />)}
        <rect x={x(temperature) - 4} y={y(voltage) - 4} width="8" height="8" transform={'rotate(45 ' + x(temperature) + ' ' + y(voltage) + ')'} fill="none" stroke={color.blue} strokeWidth="2" />
      </>}
    </Plot>
    <Legend items={[['Endpoint squares and check circles', color.teal], ['Dashed fit', color.lime], ['Inferred temperature diamond', color.blue]]} />
    <ExactValues title="Inspect calibration check values" columns={['Reference (°C)', 'Fit (V)', 'Check (V)', 'Residual (mV)']}
      rows={checks.map(point => [point.temperature, point.prediction.toFixed(3), point.indication.toFixed(3), (point.residual * 1000).toFixed(0)])} />
  </>;
}

function MultiPointFit() {
  const fit = fitCalibrationLine(fitPoints);
  return <>
    <ModelNote>Five synthetic observations are fitted by ordinary least squares. Reference temperatures are treated as fixed. The residuals use the same data that built the line and describe fit scatter. Independent checks are needed before applying it.</ModelNote>
    <Metrics items={[
      ['Fitted slope', displayUnit('V/°C', 5)(fit.slope)],
      ['Fitted intercept', displayUnit('V', 4)(fit.intercept)],
      ['Residual standard deviation', displayUnit('V', 5)(fit.residualSpread)],
    ]} />
    <Plot label="Reference temperatures and five observed voltages, with a dashed least-squares fit."
      xLabel="Reference temperature (°C)" yLabel="Voltage (V)" xDomain={[-4, 104]} yDomain={[-0.15, 4.3]}
      xTicks={[0, 25, 50, 75, 100]} compactXTicks={[0, 50, 100]} yTicks={[0, 1, 2, 3, 4]}>
      {(x, y) => <>
        <Curve points={fitPoints.map(({ temperature }) => [temperature, fit.intercept + fit.slope * temperature])} x={x} y={y} />
        {fitPoints.map(point => <circle key={point.temperature} cx={x(point.temperature)} cy={y(point.voltage)} r="4" fill={color.teal} />)}
      </>}
    </Plot>
    <Plot label="Five observed-minus-fit residuals around the zero line."
      xLabel="Reference temperature (°C)" yLabel="Residual (mV)" xDomain={[-4, 104]} yDomain={[-25, 25]}
      xTicks={[0, 25, 50, 75, 100]} compactXTicks={[0, 50, 100]} yTicks={[-20, -10, 0, 10, 20]}>
      {(x, y) => <>
        <Curve points={[[0, 0], [100, 0]]} x={x} y={y} stroke={color.muted} dash="2 3" />
        {fitPoints.map((point, index) => <circle key={point.temperature} cx={x(point.temperature)} cy={y(fit.residuals[index] * 1000)} r="4" fill={color.teal} />)}
      </>}
    </Plot>
    <Legend items={[['Observation and residual circles', color.teal], ['Dashed fit', color.lime], ['Dotted zero residual', color.muted]]} />
    <ExactValues title="Inspect five-point fit values" columns={['Reference (°C)', 'Observed (V)', 'Fit (V)', 'Residual (mV)']}
      rows={fitPoints.map(({ temperature, voltage }, index) => [
        temperature,
        voltage.toFixed(3),
        (voltage - fit.residuals[index]).toFixed(3),
        (fit.residuals[index] * 1000).toFixed(1),
      ])} />
  </>;
}
