import React, { useCallback, useMemo, useState } from 'react';
import { Colorbar, interpolatePalette, Raster } from '../../../components/lab/PlotKit.jsx';
import { contourSegments, datasets, fieldGrid, gridSize, palettes } from './fields.js';
import { Dot, tone } from '../parts.jsx';
import { Bench, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Legend, PlotStage, Segmented, Select, Slider, StagePair } from './bench.jsx';

const last = gridSize - 1;
const places = [5, 13, 21, 29, 37, 45, 53, 61];
const outline = segments => segments.map(([a, b]) => `M${a[0] + 0.5} ${a[1] + 0.5}L${b[0] + 0.5} ${b[1] + 0.5}`).join('');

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
  const row = grid[probe[1]].map((sample, k) => [k * 10, sample.value]);
  const crossings = row.slice(1).flatMap(([x, b], k) => { const a = row[k][1]; return (a >= level) === (b >= level) ? [] : [row[k][0] + 10 * (level - a) / (b - a)]; });
  const draw = useCallback((x, y) => {
    const sample = grid[y][x];
    const rgb = interpolatePalette(scale, (sample.value - minimum) / (maximum - minimum));
    if (!relief) return rgb;
    const [nx, ny] = sample.gradient.map(part => -35 * part);
    const length = Math.hypot(nx, ny, 1);
    const diffuse = Math.max(0, (nx * -0.55 + ny * -0.4 + 0.733) / length);
    const highlight = 45 * Math.max(0, 2 * diffuse / length - 0.733) ** 16;
    return rgb.map(channel => channel * (0.55 + 0.52 * diffuse) + highlight);
  }, [grid, minimum, maximum, scale, relief]);
  function locate(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const cell = (p, origin, extent) => Math.min(last, Math.max(0, Math.floor((p - origin) * gridSize / extent)));
    setProbe([cell(event.clientX, box.left, box.width), cell(event.clientY, box.top, box.height)]);
  }
  const arrows = places.flatMap(y => places.map(x => {
    const [dx, dy] = grid[y][x].gradient.map(part => part * 105);
    const [ex, ey, angle, arm] = [x + 0.5 + dx, y + 0.5 + dy, Math.atan2(dy, dx), Math.min(1.3, Math.hypot(dx, dy) / 2)];
    return `M${x + 0.5} ${y + 0.5}L${ex} ${ey}` + [-0.5, 0.5].map(side => `M${ex} ${ey}l${-arm * Math.cos(angle + side)} ${-arm * Math.sin(angle + side)}`).join('');
  })).join('');
  const middle = (minimum + maximum) / 2;
  return <Bench caption="An invented field with one high and one low area, sampled every 10 m on a 64 × 64 grid. The arrows point towards higher values and are longer where the field is steeper. They do not show wind direction. The colour bar shows the colours without relief."
    items={[['Probe ' + title.toLowerCase(), value.toFixed(2) + ' ' + unit], ['Probe east, south (m)', probe.map(index => index * 10).join(', ')], [`Probe gradient east, south (${unit}/m)`, gradient.map(part => part.toFixed(3)).join(', ')], ['Extracted contour segments', contours.length]]}
    result={contours.length === 0 ? `No place in the field crosses ${level.toFixed(1)} ${unit}, so there is no line.` : `${relief || palette === 'jet' ? 'The colours changed, but the values and the line did not. ' : ''}${crossings.length ? `Along the probe’s row the field crosses ${level.toFixed(1)} ${unit} at ${crossings.map(x => x.toFixed(0) + ' m').join(' and ')}.` : `The probe’s row never crosses ${level.toFixed(1)} ${unit}.`}`}>
    <StagePair>
      <PlotStage formula={`${title} from above`} status={`${value.toFixed(1)} ${unit}`}>
        <div className="gfx-drag" style={{ touchAction: 'auto' }} onPointerDown={locate} onPointerMove={event => { if (event.pointerType === 'mouse' && event.buttons) locate(event); }}>
          <Raster width={gridSize} height={gridSize} label={title + ' on a 64 by 64 grid. Use the probe sliders for numeric readings.'} draw={draw}>
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path d={`M0 ${probe[1] + 0.5}H64`} stroke="#fff" strokeOpacity=".7" strokeWidth=".35" strokeDasharray="1.2 1" />
              {isolines && <><path d={outline(contours)} fill="none" stroke="#182024" strokeWidth="1.2" /><path d={outline(contours)} fill="none" stroke="#fff" strokeWidth="0.55" /></>}
              {vectors && <><path d={arrows} fill="none" stroke="#20282b" strokeWidth="0.85" /><path d={arrows} fill="none" stroke="#fff" strokeWidth="0.35" /></>}
              <circle cx={probe[0] + 0.5} cy={probe[1] + 0.5} r="1.7" fill="none" stroke="#15191e" strokeWidth="1" /><circle cx={probe[0] + 0.5} cy={probe[1] + 0.5} r="1.7" fill="none" stroke="#fff" strokeWidth="0.45" />
            </svg>
          </Raster>
        </div>
        <Colorbar palette={scale} labels={[minimum + ' ' + unit, maximum + ' ' + unit]} />
      </PlotStage>
      <PlotStage formula="Cut along the probe’s row" status={`${crossings.length} ${crossings.length === 1 ? 'crossing' : 'crossings'}`}>
        <Drawing height={300} maxWidth={420} label={`Values along the row ${probe[1] * 10} m south. They cross ${level.toFixed(1)} ${unit} ${crossings.length} times.`}>
          {width => <FigurePlot x={48} y={34} w={width - 66} h={212} xDomain={[0, 630]} yDomain={[minimum, maximum]} xTicks={[0, 200, 400, 600]} yTicks={[minimum, middle, maximum]} xLabel="East (m)" yLabel={`${title} (${unit})`}>{(px, py) => <>
            <path d={`M${px(0)} ${py(level)}H${px(630)}`} stroke={tone.view} strokeWidth="2" strokeDasharray="6 4" /><Curve points={row} px={px} py={py} tone={tone.shape} width={3} />
            {crossings.map(x => <Dot key={x} x={px(x)} y={py(level)} r={6} tone={tone.view} />)}<Dot x={px(probe[0] * 10)} y={py(value)} r={6} tone={tone.good} open /></>}</FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Field along the row', tone.shape], ['Contour level', tone.view, 'dashed'], ['Place on the contour', tone.view, 'dot'], ['Probe', tone.good, 'open']]} />
    <ControlGroup title="Field and level">
      <Segmented label="Data field" value={dataset} onChange={id => { setDataset(id); setLevel(datasets[id].level); }} options={[['temperature', 'Temperature'], ['wind', 'Wind speed']]} />
      <Slider name={`Contour level (${unit})`} value={level} min={minimum} max={maximum} step={0.1} format={part => part.toFixed(1)} onChange={setLevel} />
      <Slider name="Probe column (grid index)" value={probe[0]} min={0} max={last} onChange={i => setProbe(previous => [i, previous[1]])} />
      <Slider name="Probe row (grid index)" value={probe[1]} min={0} max={last} onChange={j => setProbe(previous => [previous[0], j])} />
    </ControlGroup>
    <ControlGroup title="Appearance only">
      <Select name="Colour scale" value={palette} onChange={setPalette} options={[['viridis', 'Viridis (ordered lightness)'], ['jet', 'Jet (diagnostic comparison)']]} />
      <ChipToggle label="Show isolines" checked={isolines} onChange={setIsolines} />
      <ChipToggle label="Show gradient arrows" checked={vectors} onChange={setVectors} />
      <ChipToggle label="Apply Phong relief" checked={relief} onChange={setRelief} />
    </ControlGroup>
  </Bench>;
}
