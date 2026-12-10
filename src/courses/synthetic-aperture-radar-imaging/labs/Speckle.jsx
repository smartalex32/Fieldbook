import React, { useMemo, useState } from 'react';
import { color, Colorbar, interpolatePalette, Metrics, Raster } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Plot, Range, SEQUENTIAL, Select } from './LabParts.jsx';
import { clamp, fixed, mulberry32, powerToDb } from './models/common.js';
import { multilookDensity, multilookIntensity, speckleScene, speckleStatistics, theoreticalContrast } from './models/speckle.js';

const displayDb = power => powerToDb(power, -30);

export default function Speckle({ initialLooks = 1 }) {
  const [looks, setLooks] = useState(initialLooks);
  const [scatterers, setScatterers] = useState(24);
  const [filter, setFilter] = useState('none');
  const [scale, setScale] = useState('db');
  const scene = useMemo(() => speckleScene({ looks, filter }), [looks, filter]);
  const { width, height, values, byClass } = scene;
  const bins = useMemo(() => {
    const random = mulberry32(145);
    const sample = Array.from({ length: 512 }, () => multilookIntensity(random, looks, scatterers));
    const count = Array(16).fill(0);
    sample.forEach(value => { count[Math.min(count.length - 1, Math.floor(value * 4))]++; });
    return { density: count.map((n, i) => [(i + 0.5) / 4, n * 4 / sample.length]), stats: speckleStatistics(sample) };
  }, [looks, scatterers]);
  const theory = Array.from({ length: 81 }, (_, i) => [i / 20, multilookDensity(i / 20, looks)]);
  const densityLimit = Math.ceil(Math.max(...bins.density.map(([, y]) => y), ...theory.map(([, y]) => y)));
  const inDb = scale === 'db';
  const z = inDb ? displayDb : value => value;
  const trace = Array.from({ length: width }, (_, i) => [i, z(values[Math.floor(height / 2) * width + i])]);
  const traceTop = inDb ? 15 : Math.max(2, Math.ceil(Math.max(...trace.map(([, v]) => v))));
  const traceBottom = inDb ? -30 : 0;
  const field = byClass[1];
  return <Lab frame="Local level scene grid · power relative to ground area · c = 299,792,458 m/s"
    assumptions="The scene uses exponential intensity draws for fully developed independent speckle. The histogram compares a smaller sample of finite phasor sums with that ideal power model. Independent looks in the raster change variance at fixed cell support. The spatial boxcar shows the separate effect of mixing neighbourhoods on resolution.">
    <div className="sar-controls">
      <Range name="Independent looks" min={1} max={16} value={looks} onChange={setLooks} />
      <Range name="Scatterers per cell in histogram" min={1} max={40} value={scatterers} onChange={setScatterers} />
      <Select name="Spatial filter" options={[['none', 'Off'], ['boxcar', '3 × 3 boxcar']]} value={filter} onChange={setFilter} />
      <Select name="Scene and transect scale" options={[['db', 'Decibels'], ['linear', 'Linear power']]} value={scale} onChange={setScale} />
    </div>
    <div className="sar-panels">
      <Raster label="Synthetic speckled scene with open water, field and town from left to right" width={width} height={height}
        draw={(col, row) => interpolatePalette(SEQUENTIAL, inDb ? (displayDb(values[row * width + col]) + 30) / 40 : clamp(values[row * width + col], 0, 1))}>
        <Colorbar palette={SEQUENTIAL} labels={inDb ? ['−30 dB', '−10 dB', '+10 dB'] : ['0', '0.5', '1+ power']} />
      </Raster>
      <Plot label="Finite-scatterer intensity density and full speckle model" xLabel="Unit-mean intensity" yLabel="Density"
        xDomain={[0, 4]} xTicks={[0, 1, 2, 3, 4]} yDomain={[0, densityLimit]} yTicks={[0, densityLimit / 2, densityLimit]}
        series={[{ data: theory, tone: color.muted, dash: '5 3' }, { data: bins.density, tone: color.teal }]} />
    </div>
    <p className="sar-legend">Scene left to right · water, field, town. Histogram solid · finite phasors. Dashed · fully developed model.</p>
    <Plot label="Central row across the scene, including both class edges" xLabel="Column across scene" yLabel={inDb ? 'Power (dB)' : 'Linear power'}
      xDomain={[0, width - 1]} xTicks={[0, 20, 40, 59]}
      yDomain={[traceBottom, traceTop]} yTicks={inDb ? [-30, -15, 0, 15] : [0, traceTop / 2, traceTop]}
      series={[{ data: trace, tone: color.teal }]} />
    <Metrics items={[
      ['Ideal relative contrast', fixed(theoreticalContrast(looks), 3)],
      ['Finite-scatterer contrast', fixed(bins.stats.cv, 3)],
      ['Scene field contrast', fixed(field.cv, 3)],
      ['Scene field equivalent looks', fixed(field.enl, 1)],
    ]} />
    <DataTable name="class statistics" headers={['Class', 'Mean power', 'Relative contrast', 'Equivalent looks']}
      rows={byClass.map(entry => [entry.label, fixed(entry.mean, 4), fixed(entry.cv, 3), fixed(entry.enl, 2)])} />
    <DataTable name="edge samples" headers={['Scene column', inDb ? 'Power (dB)' : 'Linear power']}
      rows={trace.filter(([x]) => [0, 19, 20, 39, 40, 59].includes(x)).map(([x, value]) => [x, fixed(value, 4)])} />
  </Lab>;
}
