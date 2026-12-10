import React, { useState } from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Controls, DataTable, Lab, Mark, Range, Trace, metres, secondary, warning } from './LabParts.jsx';
import { detailAt, laneChange, quantisation } from './delivery-models.js';

export function TilesLab({ initialMode = 'scale' }) {
  const [mode, setMode] = useState(initialMode);
  const [digits, setDigits] = useState(3);
  const [extent, setExtent] = useState(20);
  const [level, setLevel] = useState(3);
  const [distance, setDistance] = useState(100);
  const [height, setHeight] = useState(800);
  const [field, setField] = useState(60);
  const scale = 10 ** -digits;
  const encoded = quantisation(scale, extent * 1000);
  const levels = Array.from({ length: 9 }, (_, i) => {
    const model = detailAt({ level: i, distanceM: distance, heightPx: height, fieldDeg: field });
    return { level: i, ...model };
  });
  const detail = levels[level];
  const bound = Math.max(4, Math.ceil(levels[0].pixels));
  return <Lab frame="Projected map coordinates in metres · distance from a perspective camera"
    note="LAS offsets start at the lower extent boundary in this example. The tile model uses nominal point spacing as geometric error. Real viewers use tile-specific error, bounds, caching and point budgets.">
    <Controls>
      <Choice label="Delivery model" value={mode} set={setMode} options={{ scale: 'LAS quantisation', detail: 'Octree level of detail' }} />
      {mode === 'scale' ? <>
        <Range label="Decimal digits per metre" value={digits} set={setDigits} min={0} max={7} unit="digits" />
        <Range label="Extent from offset" value={extent} set={setExtent} min={1} max={1000} unit="km" />
      </> : <>
        <Range label="Octree level" value={level} set={setLevel} min={0} max={8} />
        <Range label="Viewing distance" value={distance} set={setDistance} min={20} max={1000} step={20} unit="m" />
        <Range label="Viewport height" value={height} set={setHeight} min={320} max={1200} step={40} unit="px" />
        <Range label="Vertical field of view" value={field} set={setField} min={30} max={100} step={5} unit="°" />
      </>}
    </Controls>
    {mode === 'scale' ? <>
      <Axes responsive label="Required integer span and signed storage limit, in powers of ten"
        xLabel="Decimal digits per metre" yLabel="log₁₀ counts" xDomain={[0, 7]} yDomain={[0, 14]}
        xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} compactXTicks={[0, 2, 4, 7]} yTicks={[0, 3, 6, 9, 12, 14]}>
        {(x, y) => <>
          <Trace values={[[0, Math.log10(extent * 1000)], [7, Math.log10(extent * 1e10)]]} x={x} y={y} />
          <Trace values={[[0, Math.log10(2 ** 31 - 1)], [7, Math.log10(2 ** 31 - 1)]]} x={x} y={y} tone={warning} dash="5 4" />
          <Mark x={x(digits)} y={y(Math.log10(encoded.count))} tone={secondary} shape="diamond" />
        </>}
      </Axes>
      <Metrics items={[
        ['Coordinate scale', scale.toFixed(digits) + ' m'], ['Maximum rounding error', encoded.maxError.toFixed(digits + 1) + ' m'],
        ['Counts required', encoded.count.toLocaleString('en')], ['Storage', encoded.fits ? 'Fits signed 32-bit' : 'Integer overflow'],
      ]} />
      <DataTable title="Inspect integer storage bounds" headers={['Scale (m)', 'Largest positive span (m)', 'Required counts', 'Fits']}
        rows={[digits, Math.max(0, digits - 1), Math.min(7, digits + 1)].map((option, i) => {
          const testScale = 10 ** -option;
          const test = quantisation(testScale, extent * 1000);
          return [testScale.toFixed(option) + (i === 0 ? ' (active)' : ''), test.span.toFixed(option), test.count, test.fits ? 'Yes' : 'No'];
        })} />
    </> : <>
      <Axes responsive label="Projected tile error by octree level with a dashed two-pixel guide"
        xLabel="Octree level" yLabel="Error (px)" xDomain={[0, 8]} yDomain={[0, bound]}
        xTicks={[0, 2, 4, 6, 8]} yTicks={[0, Math.round(bound / 2), bound]}>
        {(x, y) => <>
          <Trace values={levels.map(entry => [entry.level, entry.pixels])} x={x} y={y} />
          <Trace values={[[0, 2], [8, 2]]} x={x} y={y} tone={warning} dash="5 4" />
          <Mark x={x(level)} y={y(detail.pixels)} tone={secondary} shape="diamond" />
        </>}
      </Axes>
      <Metrics items={[
        ['Nominal spacing', metres(detail.spacing)], ['Projected error', detail.pixels.toFixed(2) + ' px'],
        ['At 2 px threshold', detail.pixels <= 2 ? 'Show current level' : 'Request finer detail'],
      ]} />
      <DataTable title="Inspect level spacing and error" headers={['Level', 'Spacing (m)', 'Projected error (px)']}
        rows={levels.map(entry => [entry.level, entry.spacing.toFixed(4), entry.pixels.toFixed(2)])} />
    </>}
  </Lab>;
}

export function ChangeLab() {
  const [sigma1, setSigma1] = useState(5);
  const [sigma2, setSigma2] = useState(8);
  const [factor, setFactor] = useState(1.96);
  const [depth, setDepth] = useState(0.24);
  const result = laneChange({ sigma1M: sigma1 / 100, sigma2M: sigma2 / 100, factor, depthM: depth });
  const bound = Math.max(0.1, Math.ceil(Math.max(result.threshold,
    ...result.cells.flatMap(cell => [Math.abs(cell.observed), Math.abs(cell.truth)])) * 10) / 10);
  return <Lab frame="Lane profile · aligned 1 m² cells with common benchmark height"
    note="Later minus earlier elevation. Seeded, independent, centred noise models two epochs. The shaded threshold is symmetric. The volume sums only detected cells and is neither an unbiased estimate nor a full volume uncertainty.">
    <Controls>
      <Range label="Earlier epoch scatter" value={sigma1} set={setSigma1} min={0} max={20} unit="cm" />
      <Range label="Later epoch scatter" value={sigma2} set={setSigma2} min={0} max={20} unit="cm" />
      <Range label="Standard deviation multiplier" value={factor} set={setFactor} min={0.96} max={2.96} step={0.25} unit="σ" />
      <Range label="True maximum erosion" value={depth} set={setDepth} min={0} max={0.6} step={0.01} unit="m" />
    </Controls>
    <Axes responsive label="Estimated change, dashed synthetic truth, and diamonds outside the detection band"
      xLabel="Distance along lane (m)" yLabel="Height change (m)" xDomain={[0, 40]} yDomain={[-bound, bound]}
      xTicks={[0, 10, 20, 30, 40]} yTicks={[-bound, 0, bound]}>
      {(x, y) => <>
        <rect x={x(0)} y={y(result.threshold)} width={x(40) - x(0)} height={y(-result.threshold) - y(result.threshold)}
          fill={warning} fillOpacity="0.16" />
        <Trace values={result.cells.map(cell => [cell.x, cell.truth])} x={x} y={y} tone={secondary} dash="6 4" />
        <Trace values={result.cells.map(cell => [cell.x, cell.observed])} x={x} y={y} />
        {result.cells.filter(cell => cell.detected).map(cell => <Mark key={cell.x} x={x(cell.x)} y={y(cell.observed)} tone={secondary} shape="diamond" open />)}
      </>}
    </Axes>
    <Metrics items={[
      ['Level of detection', metres(result.threshold)], ['Area flagged', result.detected + ' m²'],
      ['Flagged cells with no true change', result.falseFlags], ['Net detected volume', result.volume.toFixed(3) + ' m³'],
    ]} />
    <DataTable title="Inspect differences by cell" headers={['Distance (m)', 'True change (m)', 'Observed (m)', 'Decision']}
      rows={result.cells.map(cell => [cell.x, cell.truth.toFixed(3), cell.observed.toFixed(3), cell.detected ? 'Above threshold' : 'Below or at threshold'])} />
  </Lab>;
}
