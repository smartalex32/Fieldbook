import React, { useState } from 'react';
import { denserWater, freshwater, panelDefaults, pressurePanel } from './models.js';
import {
  Arrow, Controls, Curve, degrees, ExactValues, fixed, HydroLab, ink, Label, Limits, Metrics, Plot, PlotStage, Scope, Schematic, Select, Slider, Takeaway, unit,
} from './views.jsx';

const liquidOptions = [
  [freshwater, 'Fresh water · 1,000 kg/m³'],
  [denserWater, 'Denser water · 1,025 kg/m³'],
  [1200, 'Model brine · 1,200 kg/m³'],
];

function PressurePrism({ topDepth, height, inclination, result }) {
  const slope = inclination * Math.PI / 180;
  const down = Math.sin(slope);
  const across = Math.cos(slope);
  const prismWidth = 64;
  const hasResultant = result.force > 0;
  // The prism extends downward from an inclined face. Leave space for its longest arrow.
  const faceHeight = hasResultant ? Math.min(126, 138 - prismWidth * across) : 126;
  const scale = faceHeight / Math.max(topDepth + height * down, height, 1);
  const top = [184, 40 + scale * topDepth];
  const along = distance => [top[0] + scale * distance * across, top[1] + scale * distance * down];
  const tip = (length, pressure) => {
    const [x, y] = along(length);
    const width = prismWidth * pressure / result.bottomPressure;
    return [x - width * down, y + width * across];
  };
  const bottom = along(height);
  const centroid = along(height / 2);
  const pressurePoint = along(result.pressureAlongFace ?? 0);
  // Separate the two symbols across the normal, even when the depth gap is tiny.
  const square = [centroid[0] - 17 * down, centroid[1] + 17 * across];
  const arrowLength = 43;
  // Depth ruler at the drawing scale, labelled every 1, 2 or 3 m so labels never crowd.
  const rulerDepths = Array.from({ length: Math.floor(126 / scale) + 1 }, (_, d) => d);
  const labelStep = scale >= 22 ? 1 : scale >= 11 ? 2 : 3;
  return <Schematic label={hasResultant ? 'Flat panel with arrows normal to the face, an open square at its area centroid and a diamond at the centre of pressure' : 'Flat panel with zero length and no resultant force'}>
    <path d="M18 40H322" stroke={ink.water} strokeWidth="2" />
    <path d={'M46 40V182' + rulerDepths.map(d => 'M41 ' + (40 + scale * d) + 'h10').join('')} stroke={ink.hull} strokeWidth="1.2" fill="none" />
    {rulerDepths.filter(d => d > 0 && d % labelStep === 0).map(d => (
      <Label key={d} x="37" y={40 + scale * d + 5} textAnchor="end" style={{ fontSize: 13 }}>{d + ' m'}</Label>
    ))}
    {hasResultant && <polygon points={[top, bottom, tip(height, result.bottomPressure), tip(0, result.topPressure)]
      .map(point => point.join(',')).join(' ')} fill={ink.pressure} fillOpacity=".16" stroke={ink.pressure} strokeDasharray="5 3" />}
    {hasResultant && [0, 0.25, 0.5, 0.75, 1].map(fraction => {
      const pressure = result.topPressure + fraction * (result.bottomPressure - result.topPressure);
      return pressure > 0 && <Arrow key={fraction} from={tip(height * fraction, pressure)} to={along(height * fraction)} tone={ink.pressure} head={4} />;
    })}
    {height > 0 && <line x1={top[0]} y1={top[1]} x2={bottom[0]} y2={bottom[1]} stroke={ink.text} strokeWidth="3" />}
    {height > 0 && <path d={'M' + square.join(' ') + 'L' + centroid.join(' ')} stroke={ink.text} strokeWidth="2" />}
    {height > 0 && <rect x={square[0] - 4} y={square[1] - 4} width="8" height="8" fill="var(--plot)" stroke={ink.text} strokeWidth="2" />}
    {hasResultant && <>
      <Arrow from={pressurePoint} to={[pressurePoint[0] + arrowLength * down, pressurePoint[1] - arrowLength * across]} tone={ink.model} />
      <rect x={pressurePoint[0] - 4} y={pressurePoint[1] - 4} width="8" height="8" rx="1"
        transform={'rotate(45 ' + pressurePoint.join(' ') + ')'} fill={ink.model} stroke="var(--plot)" strokeWidth="1" />
    </>}
    {hasResultant && <>
      <Label x="18" y="199">□ Area centre</Label>
      <Label x="182" y="199">◆ Water force</Label>
    </>}
  </Schematic>;
}

export default function PressureLab() {
  const [density, setDensity] = useState(panelDefaults.density);
  const [topDepth, setTopDepth] = useState(panelDefaults.topDepth);
  const [height, setHeight] = useState(panelDefaults.height);
  const [inclination, setInclination] = useState(panelDefaults.inclination);
  const settings = { density, topDepth, height, inclination };
  const result = pressurePanel(settings);
  const offset = result.pressureDepth === null ? null : result.pressureDepth - result.centroidDepth;
  const offsets = result.force === 0 ? [] : Array.from({ length: 25 }, (_, index) => {
    const depth = index / 4;
    const point = pressurePanel({ ...settings, topDepth: depth });
    return [depth, point.pressureDepth - point.centroidDepth];
  });
  const value = n => n === null ? 'No resultant' : fixed(n, 4);
  const hasForce = result.force > 0;
  return <HydroLab>
    <Scope><strong>Synthetic inputs.</strong> Uniform density and a 1 m wide plate. {hasForce && 'Follow the short line from the square to the midpoint. Compare it with the diamond on the plate.'}</Scope>
    <div className="hydro-visuals">
      <PlotStage formula="Pressure along the face" status={'Force ' + fixed(result.force / 1000, 3) + ' kN'} tone={hasForce ? 'primary' : 'signal'}>
        <PressurePrism {...settings} result={result} />
      </PlotStage>
      {hasForce && <PlotStage formula="Vertical gap between centres" status={'OFFSET ' + fixed(offset, 3) + ' m'}>
        <Plot label="Centre of pressure offset decreases with top-edge depth"
          xLabel="Top-edge depth (m)" yLabel="Pressure centre offset (m)" xDomain={[0, 6]} yDomain={[0, 0.55]}
          xTicks={[0, 1, 2, 3, 4, 5, 6]} compactXTicks={[0, 2, 4, 6]} yTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]}>
          {(x, y, top, bottom) => <>
            <line x1={x(topDepth)} x2={x(topDepth)} y1={top} y2={bottom} stroke={ink.text} strokeOpacity="0.45" strokeDasharray="4 3" />
            <Curve points={offsets} x={x} y={y} stroke={ink.model} dash="6 4" width={2.4} />
            <circle cx={x(topDepth)} cy={y(offset)} r="5" fill={ink.model} stroke="var(--plot)" strokeWidth="2" />
          </>}
        </Plot>
      </PlotStage>}
    </div>
    <Controls>
      <Slider name="Top-edge depth" value={topDepth} onChange={setTopDepth} min={0} max={6} step={0.25} format={unit('m')} />
      <Slider name="Length along panel" value={height} onChange={setHeight} min={0} max={3} step={0.25} format={unit('m')} />
      <Slider name="Tilt from horizontal" value={inclination} onChange={setInclination} min={30} max={90} step={5} format={degrees} />
      <Select name="Model liquid" value={density} onChange={value => setDensity(Number(value))} options={liquidOptions} />
    </Controls>
    <Metrics items={[
      ['Top gauge pressure', fixed(result.topPressure / 1000, 2) + ' kPa'],
      ['Bottom gauge pressure', fixed(result.bottomPressure / 1000, 2) + ' kPa'],
      ['Resultant force', fixed(result.force / 1000, 2) + ' kN'],
      ['Centre of pressure depth', result.pressureDepth === null ? 'No resultant' : fixed(result.pressureDepth, 3) + ' m'],
    ]} />
    <Takeaway>{hasForce
      ? 'Pressure grows in a straight line with depth, so the arrows lengthen down the panel. The force acts at the diamond, farther down the face than the midpoint, because the deep part pushes harder. Lower the whole panel and the pressures become more even, so the diamond moves towards the midpoint.'
      : 'A panel of zero length has no area. The force is zero and there is no centre of pressure.'}</Takeaway>
    <Limits>The face is flat with water on one side and air at surface pressure on the other. The view fits the selected depth. The longest incoming arrow always represents the bottom pressure. The outgoing arrow gives direction only. The ruler gives depth below the surface at the drawing scale. The dashed curve and dot show the predicted offset and the selected result. At zero plate length the force is zero and the model shows no centre of pressure.</Limits>
    <ExactValues title="Inspect pressure and hinge values" columns={['Quantity', 'Value', 'Unit']} rows={[
      ...(result.centroidDepth === null ? [] : [['Area centre depth', fixed(result.centroidDepth, 4), 'm']]),
      ['Pressure centre depth', value(result.pressureDepth), 'm'],
      ['Pressure centre along panel', value(result.pressureAlongFace), 'm'],
      ['Pressure centre offset below area centre', value(offset), 'm'],
      ['Hinge moment about top edge', fixed(result.moment / 1000, 4), 'kN·m'],
    ]} />
  </HydroLab>;
}
