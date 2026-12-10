import React, { useState } from 'react';
import { color, Colorbar, interpolatePalette, Metrics, Raster } from '../../../components/lab/PlotKit.jsx';
import { CYCLIC, DataTable, Lab, Plot, Range, Select } from './LabParts.jsx';
import { BANDS, fixed } from './models/common.js';
import { phaseScene } from './models/phase.js';

const bandOptions = Object.entries(BANDS).map(([id, entry]) => [id, entry.label]);

export default function Interferogram({ initialMotion = -6, initialBaseline = 0, initialHeightError = 0 }) {
  const [band, setBand] = useState('c');
  const [motion, setMotion] = useState(initialMotion);
  const [baseline, setBaseline] = useState(initialBaseline);
  const [error, setError] = useState(initialHeightError);
  const [reference, setReference] = useState('edge');
  const { wavelength } = BANDS[band];
  const scene = phaseScene({ wavelength, displacement: motion / 100, baseline, heightError: error, reference });
  const { width, height, values, row, referenceCol, transect } = scene;
  const range = Math.PI * Math.ceil(Math.max(Math.PI, ...transect.map(point => Math.abs(point.phase))) / Math.PI);
  const peak = values.reduce((largest, point) => Math.max(largest, Math.abs(point.phase)), 0);
  const draw = (col, r) => {
    const index = r * width + col;
    const point = values[index];
    if (col === referenceCol && Math.abs(r - row) <= 2 || row === r && Math.abs(col - referenceCol) <= 2) return [252, 246, 157];
    const seams = [col > 0 ? values[index - 1] : point, r > 0 ? values[index - width] : point];
    if (seams.some(other => Math.abs(point.wrapped - other.wrapped) > Math.PI)) return [240, 231, 202];
    return interpolatePalette(CYCLIC, (point.wrapped + Math.PI) / (2 * Math.PI));
  };
  return <Lab frame="Local map km · motion relative to a selected ground reference · c = 299,792,458 m/s"
    assumptions="Illustrative Gaussian deformation and elevation-error patches in a repeat-pass setup with an 800 km slant range and 35° incidence. Positive motion is toward the sensor, and the earlier-times-conjugate-later convention gives negative phase for that motion. Baseline sign is defined by the height term shown. Atmosphere, noise and loss of coherence are excluded.">
    <div className="sar-controls">
      <Select name="Radar band" value={band} onChange={setBand} options={bandOptions} />
      <Select name="Phase reference point" value={reference} onChange={setReference} options={[['edge', 'Transect edge'], ['centre', 'Centre of deformation']]} />
      <Range name="Bowl centre motion before referencing (toward positive)" min={-15} max={15} value={motion} unit="cm" onChange={setMotion} />
      <Range name="Signed perpendicular baseline" min={-400} max={400} step={10} unit="m" value={baseline} onChange={setBaseline} />
      <Range name="Peak elevation error before referencing" min={-40} max={40} value={error} unit="m" onChange={setError} />
    </div>
    <Raster width={width} height={height} label="Wrapped phase map. Light contours mark wraps and a cross marks the reference. The transect runs horizontally through the middle." draw={draw}>
      <Colorbar palette={CYCLIC} labels={['−π', '−π/2', '0', '+π/2', '+π']} />
    </Raster>
    <Plot label="Middle transect through the unwrapped model and wrapped phase data" xLabel="Transect distance (km)" yLabel="Phase (rad)"
      xDomain={[-5, 5]} xTicks={[-5, -2.5, 0, 2.5, 5]}
      yDomain={[-range, range]} yTicks={[-Number(range.toFixed(1)), 0, Number(range.toFixed(1))]}
      series={[{ data: transect.map(point => [point.x, point.phase]), tone: color.teal }]}
      points={transect.map(point => ({ x: point.x, y: point.wrapped, tone: color.blue, hollow: true }))} />
    <p className="sar-legend">Map cross · reference. Map contours · wrap jumps. Transect solid · unwrapped model. Open points · wrapped samples.</p>
    <Metrics items={[
      ['Line-of-sight distance per cycle', fixed(wavelength * 50, 3) + ' cm'],
      ['Height per cycle', scene.ambiguity === null ? 'No height sensitivity' : fixed(scene.ambiguity, 2) + ' m'],
      ['Peak relative phase in cycles', fixed(peak / (2 * Math.PI), 2)],
      ['Phase at reference', fixed(transect[referenceCol].phase, 2) + ' rad'],
    ]} />
    <DataTable name="referenced phase transect" headers={['Station (km)', 'Relative motion (cm)', 'Relative elevation error (m)', 'Phase (rad)', 'Wrapped (rad)']}
      rows={transect.filter((_, i) => i % 4 === 0).map(point => [
        fixed(point.x, 2), fixed(point.displacement * 100, 3), fixed(point.height, 3), fixed(point.phase, 3), fixed(point.wrapped, 3),
      ])} />
  </Lab>;
}
