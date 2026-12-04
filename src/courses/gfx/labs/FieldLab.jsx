import React, { useCallback, useMemo, useState } from 'react';
import { Colorbar, Metrics, Raster, Slider, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import { Choice, Toggle } from './controls.jsx';
import { contourSegments, datasets, fieldGrid, gridSize, palettes } from './fields.js';

const last = gridSize - 1;
const samples = [5, 13, 21, 29, 37, 45, 53, 61];
const contoursPath = segments => segments.map(([a, b]) =>
  'M' + (a[0] + 0.5) + ' ' + (a[1] + 0.5) + 'L' + (b[0] + 0.5) + ' ' + (b[1] + 0.5)).join('');

export default function FieldLab() {
  const [dataset, setDataset] = useState('temperature');
  const [palette, setPalette] = useState('viridis');
  const [level, setLevel] = useState(datasets.temperature.level);
  const [isolines, setIsolines] = useState(true);
  const [vectors, setVectors] = useState(false);
  const [relief, setRelief] = useState(false);
  const [probe, setProbe] = useState([19, 25]);
  const grid = useMemo(() => fieldGrid(dataset), [dataset]);
  const contours = useMemo(() => contourSegments(grid, level), [grid, level]);
  const { title, unit, range: [minimum, maximum] } = datasets[dataset];
  const { value, gradient } = grid[probe[1]][probe[0]];
  const scale = palettes[palette];

  const draw = useCallback((x, y) => {
    const sample = grid[y][x];
    const t = (sample.value - minimum) / (maximum - minimum);
    const rgb = interpolatePalette(scale, t);
    if (!relief) return rgb;
    const [nx, ny] = sample.gradient.map(value => -35 * value);
    const length = Math.hypot(nx, ny, 1);
    const diffuse = Math.max(0, (nx * -0.55 + ny * -0.4 + 0.733) / length);
    const reflectedZ = 2 * diffuse / length - 0.733;
    const highlight = 45 * Math.max(0, reflectedZ) ** 16;
    return rgb.map(channel => channel * (0.55 + 0.52 * diffuse) + highlight);
  }, [grid, minimum, maximum, scale, relief]);

  function locateProbe(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const cell = (p, origin, extent) => Math.min(last, Math.max(0, Math.floor((p - origin) * gridSize / extent)));
    setProbe([cell(event.clientX, box.left, box.width), cell(event.clientY, box.top, box.height)]);
  }

  return <div className="extra-lab">
    <div className="gfx-probe-panel" onPointerDown={locateProbe} onPointerMove={event => {
      if (event.pointerType === 'mouse') locateProbe(event);
    }}>
      <Raster width={gridSize} height={gridSize} label={title + ' on a 64 by 64 grid. Use the probe sliders for numeric readings.'} draw={draw}>
        <svg viewBox="0 0 64 64" aria-hidden="true">
          {isolines && <>
            <path d={contoursPath(contours)} fill="none" stroke="#182024" strokeWidth="1.05" />
            <path d={contoursPath(contours)} fill="none" stroke="#fff" strokeWidth="0.42" />
          </>}
          {vectors && samples.flatMap(y => samples.map(x => {
            const [dx, dy] = grid[y][x].gradient.map(value => value * 105);
            const length = Math.hypot(dx, dy);
            const endX = x + 0.5 + dx;
            const endY = y + 0.5 + dy;
            const angle = Math.atan2(dy, dx);
            const arm = Math.min(1.3, length / 2);
            const arrow = 'M' + (x + 0.5) + ' ' + (y + 0.5) + ' L' + endX + ' ' + endY
              + ' l' + (-arm * Math.cos(angle - 0.5)) + ' ' + (-arm * Math.sin(angle - 0.5))
              + 'M' + endX + ' ' + endY + ' l' + (-arm * Math.cos(angle + 0.5)) + ' ' + (-arm * Math.sin(angle + 0.5));
            return <g key={x + '-' + y} fill="none"><path d={arrow} stroke="#20282b" strokeWidth="0.85" />
              <path d={arrow} stroke="#fff" strokeWidth="0.35" /></g>;
          }))}
          <circle cx={probe[0] + 0.5} cy={probe[1] + 0.5} r="1.7" fill="none" stroke="#15191e" strokeWidth="1" />
          <circle cx={probe[0] + 0.5} cy={probe[1] + 0.5} r="1.7" fill="none" stroke="#fff" strokeWidth="0.45" />
        </svg>
      </Raster>
    </div>
    <Colorbar palette={scale} labels={[minimum + ' ' + unit, maximum + ' ' + unit]} />
    <Metrics items={[
      ['Probe ' + title.toLowerCase(), value.toFixed(2) + ' ' + unit],
      ['Probe east, south (m)', probe.map(index => index * 10).join(', ')],
      ['Probe gradient east, south (' + unit + '/m)', gradient.map(component => component.toFixed(3)).join(', ')],
      ['Extracted contour segments', contours.length],
    ]} />
    <div className="gfx-controls">
      <Choice label="Data field" value={dataset} onChange={id => { setDataset(id); setLevel(datasets[id].level); }}
        options={[[ 'temperature', 'Temperature' ], [ 'wind', 'Wind speed (scalar magnitude)' ]]} />
      <Choice label="Colour scale" value={palette} onChange={setPalette}
        options={[[ 'viridis', 'Viridis (ordered lightness)' ], [ 'jet', 'Jet (diagnostic comparison)' ]]} />
      <Slider name={'Contour level (' + unit + ')'} value={level} min={minimum} max={maximum} step={0.1} onChange={setLevel} />
      <Slider name="Probe column (grid index)" value={probe[0]} min={0} max={last} onChange={i => setProbe(previous => [i, previous[1]])} />
      <Slider name="Probe row (grid index)" value={probe[1]} min={0} max={last} onChange={j => setProbe(previous => [previous[0], j])} />
      <Toggle label="Show isolines" value={isolines} onChange={setIsolines} />
      <Toggle label="Show gradient arrows" value={vectors} onChange={setVectors} />
      <Toggle label="Apply Phong relief" value={relief} onChange={setRelief} />
    </div>
    <p className="lab-caption">The two Gaussian lobes are sampled every 10 m on a 64 × 64 synthetic grid. Arrows show the scalar’s gradient toward increasing values, including in the wind-speed dataset. The arrow direction and length encode gradient direction and magnitude. The legend shows unshaded colour. Outlined contours and the probe retain the same values when the palette or simulated relief changes.</p>
  </div>;
}
