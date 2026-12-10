import React, { useId, useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Line, Select, units } from './LabControls.jsx';
import { profileSummary, rayFan, rayPresets } from './models.js';

const scaleTicks = (start, end) => [start, (start + end) / 2, end];

function SpeedPlot({ speeds, depth }) {
  const values = speeds.map(([, c]) => c);
  const lower = Math.floor((Math.min(...values) - 1) / 10) * 10;
  const upper = Math.ceil((Math.max(...values) + 1) / 10) * 10;
  return <Axes responsive label="Sound speed profile, with depth increasing downward"
    xLabel="Sound speed (m/s)" yLabel="Depth (m ↓)" xDomain={[lower, upper]} yDomain={[depth, 0]}
    xTicks={scaleTicks(lower, upper)} yTicks={scaleTicks(0, depth)}>
    {(x, y) => <Line rows={speeds.map(([z, c]) => [c, z])} x={x} y={y} stroke={color.lime} />}
  </Axes>;
}

export function CastLab() {
  const [surfaceTemperature, setSurfaceTemperature] = useState(16);
  const [bottomTemperature, setBottomTemperature] = useState(9);
  const [thermoclineDepth, setThermoclineDepth] = useState(15);
  const [surfaceSalinity, setSurfaceSalinity] = useState(31);
  const [waterDepth, setWaterDepth] = useState(40);
  const result = profileSummary({ surfaceTemperature, bottomTemperature, thermoclineDepth, surfaceSalinity, waterDepth });
  const { rows, mean, minimum, twoWayTime, nominalError } = result;

  return <div className="extra-lab">
    <div className="sonar-controls">
      <Slider name="Surface temperature" min={4} max={26} value={surfaceTemperature} onChange={setSurfaceTemperature} format={units('°C')} />
      <Slider name="Bottom temperature" min={2} max={26} value={bottomTemperature} onChange={setBottomTemperature} format={units('°C')} />
      <Slider name="Thermocline centre depth" min={3} max={28} value={thermoclineDepth} onChange={setThermoclineDepth} format={units('m')} />
      <Slider name="Surface practical salinity" min={25} max={40} value={surfaceSalinity} onChange={setSurfaceSalinity} />
      <Slider name="Water depth" min={30} max={100} step={5} value={waterDepth} onChange={setWaterDepth} format={units('m')} />
    </div>
    <SpeedPlot speeds={rows.map(({ z, c }) => [z, c])} depth={waterDepth} />
    <Metrics items={[
      ['Effective vertical speed', fixed(mean, 2) + ' m/s'],
      ['Minimum speed', fixed(minimum.c, 2) + ' m/s at ' + minimum.z + ' m'],
      ['Two-way time', fixed(twoWayTime * 1000, 2) + ' ms'],
      ['Bias using 1500 m/s', fixed(nominalError, 3) + ' m'],
    ]} />
    <DataTable title="Inspect cast samples" columns={['Depth (m)', 'Temperature (°C)', 'Salinity', 'Speed (m/s)']}
      rows={rows.filter(({ z }) => z % 5 === 0).map(({ z, T, S, c }) => [z, fixed(T, 2), fixed(S, 2), fixed(c, 2)])} />
    <p className="lab-caption">Mackenzie speed, sampled every metre. A smooth temperature transition and surface plume represent a synthetic cast. Deep salinity is 35. Bias is reconstructed depth minus true depth for the vertical path.</p>
  </div>;
}

export function RayLab({ initialPreset = 'summer' }) {
  const [preset, setPreset] = useState(initialPreset);
  const [sourceDepth, setSourceDepth] = useState(rayPresets[initialPreset].sourceDepth);
  const [surfaceTemperature, setSurfaceTemperature] = useState(16);
  const [spreadDeg, setSpreadDeg] = useState(15);
  const { settings, source, speeds, minimum, sourceSpeed, traced, shadow, shadowFraction } = useMemo(
    () => rayFan({ preset, sourceDepth, spreadDeg, surfaceTemperature }), [preset, sourceDepth, spreadDeg, surfaceTemperature],
  );
  const shadowId = useId();
  const scale = settings.range >= 8000 ? 1000 : 1;
  const range = settings.range / scale;
  const first = Math.min(...traced.map(ray => ray.events.firstTurnOrBottom ?? Infinity));
  return <div className="extra-lab">
    <div className="sonar-controls">
      <Select name="Ocean profile" value={preset} options={Object.entries(rayPresets).map(([key, { label }]) => [key, label])}
        onChange={next => { setPreset(next); setSourceDepth(rayPresets[next].sourceDepth); }} />
      <Slider name="Source depth" min={1} max={settings.depth - 1} value={sourceDepth} onChange={setSourceDepth} format={units('m depth')} />
      {preset !== 'constant' && preset !== 'channel' && <Slider name="Surface temperature" min={9} max={26}
        value={surfaceTemperature} onChange={setSurfaceTemperature} format={units('°C')} />}
      <Slider name="Launch grazing spread" min={5} max={25} step={5} value={spreadDeg} onChange={setSpreadDeg} format={value => '±' + value + '°'} />
    </div>
    <div className="sonar-plot-pair">
      <SpeedPlot speeds={speeds} depth={settings.depth} />
      <Axes responsive label="Ray paths and unvisited far-range cells"
        xLabel={scale === 1 ? 'Range (m)' : 'Range (km)'} yLabel="Depth (m ↓)" xDomain={[0, range]} yDomain={[settings.depth, 0]}
        xTicks={scaleTicks(0, range)} yTicks={scaleTicks(0, settings.depth)}>
        {(x, y) => <>
          <defs><pattern id={shadowId} width="7" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 7L7 0" stroke={color.muted} opacity=".55" />
          </pattern></defs>
          {shadow.map(([r, z, width, height]) => <rect key={r + ',' + z} x={x(r / scale)} y={y(z)}
            width={x(width / scale) - x(0)} height={y(height) - y(0)} fill={'url(#' + shadowId + ')'} />)}
          {traced.map(({ angle, refracted, reflected }) => <g key={angle}>
            <Line rows={refracted} x={value => x(value / scale)} y={y} stroke={color.lime} />
            <Line rows={reflected} x={value => x(value / scale)} y={y} stroke={color.blue} dash="5 4" />
          </g>)}
          <circle cx={x(0)} cy={y(source)} r="4" fill={color.amber} />
        </>}
      </Axes>
    </div>
    <Legend items={[[ 'Before bottom (solid)', color.lime ], [ 'After bottom (dashed)', color.blue ], [ 'Unvisited cells (hatch)', color.muted ]]} />
    <Metrics items={[
      ['Speed at source', fixed(sourceSpeed, 2) + ' m/s'],
      ['Profile minimum', fixed(minimum[1], 2) + ' m/s at ' + fixed(minimum[0], 1) + ' m'],
      ['First turn or bottom contact', Number.isFinite(first) ? fixed(first, 0) + ' m range' : 'None in view'],
      ['Far-range cells unvisited before bottom', fixed(100 * shadowFraction, 0) + '%'],
    ]} />
    <DataTable title="Inspect ray launches" columns={['Grazing (°)', 'Shallowest (m)', 'Deepest (m)', 'Surface contacts', 'Bottom contacts', 'First turn or bottom (m)']}
      rows={traced.map(({ angle, events }) => [fixed(angle, 1), fixed(events.minDepth), fixed(events.maxDepth),
        events.surface, events.bottom, events.firstTurnOrBottom == null ? '—' : fixed(events.firstTurnOrBottom, 0)])} />
    <p className="lab-caption">Rays curve towards slower water as the speed changes smoothly with depth. The integrator advances in small range steps and reflects rays at the surface and seabed. Hatching shows cells missed by the 61-ray sample before a bottom reflection. Diffraction and changes along range are outside this model.</p>
  </div>;
}
