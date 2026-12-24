import React, { useState } from 'react';
import { calibrationEndpoints, calibrationLine, calibrationPoint, fitCalibrationLine, inverseTemperature } from './models.js';
import { Arrow, Bath, ControlGroup, Curve, Diamond, Dots, Drawing, FigurePlot, inUnit, Lab, Ledger, Legend, Mark, Meter, Metrics, PlotStage, Probe, Select, show, Slider, StagePair, tone } from './LabParts.jsx';

const line = calibrationLine();
const checkTemperatures = [15, 20, 25];
const fitPoints = [0.04, 1.03, 2.06, 3.04, 4.08].map((voltage, index) => ({ temperature: index * 25, voltage }));

function UnknownBath({ voltage, temperature }) {
  return <Drawing height={246} maxWidth={420} label={`The probe shows ${show(voltage, 2, 'V')} in a bath. The line gives ${show(temperature, 1, '°C')}.`}>{width => {
    const x = width / 2;
    return <>
      <Meter x={x - 62} y={30} w={96} value={show(voltage, 2, 'V')} name="indication" /><Arrow x1={x - 10} y1={49} x2={x + 12} y2={49} color={tone.model} width={2.6} /><Meter x={x + 66} y={30} w={96} value={show(temperature, 1, '°C')} name="through the line" color={tone.model} />
      <Bath x={x - 110} y={112} w={220} h={96} /><Probe x={x - 62} y={176} cable={68} /><Mark x={x + 36} y={170}>bath of unknown</Mark><Mark x={x + 36} y={187}>temperature</Mark><Mark x={x} y={232}>one new reading</Mark></>;
  }}</Drawing>;
}

function EndpointFit() {
  const [midpointMillivolts, setMidpointMillivolts] = useState(0);
  const [voltage, setVoltage] = useState(1.6);
  const residual = midpointMillivolts / 1000;
  const temperature = inverseTemperature(voltage, line);
  const checks = checkTemperatures.map(value => ({ temperature: value, ...calibrationPoint(value, residual, line) }));
  return <>
    <StagePair>
      <PlotStage formula="use the line"><UnknownBath voltage={voltage} temperature={temperature} /></PlotStage>
      <PlotStage formula="test the line" status={midpointMillivolts === 0 ? 'checks on the line' : 'checks miss the line'} tone={midpointMillivolts === 0 ? 'primary' : 'warning'}>
        <Drawing height={246} maxWidth={460} label={`Voltage against reference temperature. Squares set the dashed line. Circles are checks, and the middle one misses by ${show(midpointMillivolts, 0, 'millivolts')}.`}>{width => <FigurePlot x={46} y={36} w={width - 62} h={156} xDomain={[8, 32]} yDomain={[0.9, 2.3]} xTicks={[10, 15, 20, 25, 30]} yTicks={[[1, '1.0'], [1.5, '1.5'], [2, '2.0']]} xLabel="Reference temperature (°C)" yLabel="Voltage (V)">{(px, py) => <>
          <Curve points={calibrationEndpoints.map(point => [point.temperature, point.voltage])} px={px} py={py} tone={tone.model} dash="6 4" />
          <path d={`M${px(8)} ${py(voltage)}H${px(temperature)}V${py(0.9)}`} fill="none" stroke={tone.reading} strokeWidth="2" strokeDasharray="3 4" />
          {checks.map(point => <path key={point.temperature} d={`M${px(point.temperature)} ${py(point.prediction)}V${py(point.indication)}`} stroke={tone.fault} strokeWidth="3" />)}
          {calibrationEndpoints.map(point => <rect key={point.temperature} x={px(point.temperature) - 5} y={py(point.voltage) - 5} width="10" height="10" fill={tone.truth} />)}
          <Dots points={checks.map(point => [px(point.temperature), py(point.indication)])} open color={tone.truth} /><Diamond x={px(temperature)} y={py(voltage)} /></>}</FigurePlot>}</Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Reference points and checks', tone.truth, 'dot'], ['Line used by the logger', tone.model, 'dashed'], ['New reading', tone.reading, 'dotted'], ['Residual', tone.fault]]} />
    <ControlGroup title="Readings">
      <Slider name="Midpoint residual" value={midpointMillivolts} min={-100} max={100} step={10} format={inUnit('mV')} onChange={setMidpointMillivolts} />
      <Slider name="Indicated voltage" value={voltage} min={1.1} max={2.1} step={0.01} format={inUnit('V', 2)} onChange={setVoltage} />
    </ControlGroup>
    <Metrics items={[['Inferred temperature', show(temperature, 2, '°C')], ['Miss at 20 °C, as a temperature', show(residual / line.slope, 2, '°C')]]} />
    <Ledger label="Inspect calibration check values" columns={['Reference (°C)', 'Fit (V)', 'Check (V)', 'Residual (mV)']} rows={checks.map(point => [point.temperature, point.prediction.toFixed(3), point.indication.toFixed(3), show(point.residual * 1000, 0)])} />
  </>;
}

function MultiPointFit() {
  const [slopeError, setSlopeError] = useState(0);
  const best = fitCalibrationLine(fitPoints);
  const slope = best.slope + slopeError / 1000;
  const intercept = best.intercept - slopeError / 1000 * 50;
  const misses = fitPoints.map(point => point.voltage - intercept - slope * point.temperature);
  const total = misses.reduce((sum, miss) => sum + miss ** 2, 0);
  const smallest = best.residuals.reduce((sum, miss) => sum + miss ** 2, 0);
  const reach = 125; // Fixed, in mV: holds the worst miss that the slider allows, so that growing misses look larger.
  return <>
    <StagePair>
      <PlotStage formula="five points and a line" status={slopeError === 0 ? 'least squares' : 'worse line'} tone={slopeError === 0 ? 'primary' : 'warning'}>
        <Drawing height={246} maxWidth={440} label="Five observed voltages with a dashed line.">{width => <FigurePlot x={34} y={36} w={width - 54} h={156} xDomain={[-8, 108]} yDomain={[-0.4, 4.6]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 1, 2, 3, 4]} xLabel="Reference temperature (°C)" yLabel="Voltage (V)">{(px, py) => <><Curve points={[[0, intercept], [100, intercept + 100 * slope]]} px={px} py={py} tone={tone.model} dash="6 4" /><Dots points={fitPoints.map(point => [px(point.temperature), py(point.voltage)])} /></>}</FigurePlot>}</Drawing>
      </PlotStage>
      <PlotStage formula="how far each point misses">
        <Drawing height={246} maxWidth={440} label={`Five observed-minus-fit residuals around zero, on a scale of plus or minus ${reach} millivolts.`}>{width => <FigurePlot x={52} y={36} w={width - 72} h={156} xDomain={[-8, 108]} yDomain={[-reach, reach]} xTicks={[0, 25, 50, 75, 100]} yTicks={[-0.8, 0, 0.8].map(part => [part * reach, show(part * reach, 0)])} xLabel="Reference temperature (°C)" yLabel="Residual (mV)">{(px, py) => <><path d={`M${px(-8)} ${py(0)}H${px(108)}`} stroke={tone.model} strokeWidth="2.2" strokeDasharray="6 4" />{misses.map((miss, index) => <path key={index} d={`M${px(index * 25)} ${py(0)}V${py(miss * 1000)}`} stroke={tone.fault} strokeWidth="3" />)}<Dots points={misses.map((miss, index) => [px(index * 25), py(miss * 1000)])} /></>}</FigurePlot>}</Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Observed points', tone.reading, 'dot'], ['Line', tone.model, 'dashed'], ['Residual', tone.fault]]} />
    <ControlGroup title="Turn the line about its middle"><Slider name="Change in slope" value={slopeError} min={-2} max={2} step={0.2} format={inUnit('mV/°C', 1)} onChange={setSlopeError} /></ControlGroup>
    <Metrics items={[['Slope', show(slope, 5, 'V/°C')], ['Sum of squared misses', show(total, 5, 'V²')], ['Smallest possible sum', show(smallest, 5, 'V²')], ['Residual standard deviation of the best line', show(best.residualSpread, 5, 'V')]]} />
    <Ledger label="Inspect five-point fit values" columns={['Reference (°C)', 'Observed (V)', 'Line (V)', 'Residual (mV)']} rows={fitPoints.map(({ temperature, voltage }, index) => [temperature, voltage.toFixed(3), (voltage - misses[index]).toFixed(3), show(misses[index] * 1000, 1)])} />
  </>;
}

export default function CalibrationLab() {
  const [mode, setMode] = useState('endpoint');
  return <Lab caption={mode === 'endpoint' ? 'All values are invented. The bend leaves the two reference points alone, so only the checks can reveal it. The tested range is 10 to 30 °C.' : 'The dots built this line, so small residuals here do not prove that it works on new readings. This is a second invented probe, tested from 0 to 100 °C.'}>
    <Select name="Calibration comparison" value={mode} onChange={setMode} options={[['endpoint', 'Two points and separate checks'], ['least-squares', 'Five-point least squares']]} />
    {mode === 'endpoint' ? <EndpointFit /> : <MultiPointFit />}
  </Lab>;
}
