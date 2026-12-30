import React, { useState } from 'react';
import { denserWater, freshwater, panelDefaults, pressurePanel } from './models.js';
import {
  Arrow, Controls, Curve, degrees, ExactValues, fixed, HydroLab, ink, Label, Legend, Limits, Metrics, Plot, PlotStage, Scope, Schematic, Select, Slider, Takeaway, unit,
} from './views.jsx';

const liquidOptions = [
  [freshwater, 'Fresh · 1,000 kg/m³'],
  [denserWater, 'Denser · 1,025 kg/m³'],
  [1200, 'Brine · 1,200 kg/m³'],
];

function PressurePrism({ topDepth, height, inclination, result, centre }) {
  const slope = inclination * Math.PI / 180;
  const down = Math.sin(slope);
  const across = Math.cos(slope);
  const hasResultant = result.force > 0;
  const base = centre ? 5 : 3;
  const depthLimit = Math.max(base, Math.ceil(topDepth + height * down));
  const pressureLimit = Math.max(base * 10, Math.ceil(result.bottomPressure / 10000) * 10);
  const scale = 100 / depthLimit;
  const top = [173, 34 + scale * topDepth];
  const along = distance => [top[0] + scale * distance * across, top[1] + scale * distance * down];
  const tip = (length, pressure) => {
    const [x, y] = along(length);
    const width = 52 * pressure / (1000 * pressureLimit);
    return [x - width * down, y + width * across];
  };
  const bottom = along(height);
  const centroid = along(height / 2);
  const pressurePoint = along(result.pressureAlongFace ?? 0);
  // Separate the two symbols across the normal, even when the depth gap is tiny.
  const square = [centroid[0] - 17 * down, centroid[1] + 17 * across];
  const arrowLength = 32;
  const step = depthLimit > 5 ? 2 : 1;
  const shifted = depthLimit !== base || pressureLimit !== base * 10;
  return <>
    <Schematic viewBox="0 0 340 223" label={'Flat panel with water pushing from the left against air on the right. ' +
      (!height ? 'No area or force.' : centre ? 'Square at the area centre and diamond at the centre of pressure.' : 'Arrow length shows gauge pressure.')}>
    <path d={'M14 34H173V' + top[1] + 'L' + bottom.join(' ') + 'V184H14Z'} fill={ink.water} fillOpacity=".11" />
    <path d="M14 34H173" stroke={ink.water} strokeWidth="2" />
    <path d={'M173 12V' + top[1] + 'M' + bottom.join(' ') + 'V184'} stroke={ink.hull} strokeWidth="2" />
    <Label x="118" y="23">Water</Label><Label x="279" y="23">Air</Label>
    {Array.from({ length: Math.floor(depthLimit / step) }, (_, i) => (i + 1) * step).map(d =>
      <Label key={d} x="33" y={38 + scale*d} textAnchor="end" style={{ fontSize: 13 }}>{d + ' m'}</Label>)}
    {hasResultant && [top, bottom].map((_,i) => {
      const v = i ? result.bottomPressure : result.topPressure;
      const [tx,ty] = tip(i*height, v);
      const row = i ? Math.max(ty+6, top[1]+24) : top[1]-4;
      return <g key={i}>
        <path d={'M111 ' + (row-4) + 'L' + tx + ' ' + ty} stroke={ink.hull} strokeDasharray="2 3"/>
        <Label x="109" y={row} textAnchor="end" style={{ fontSize: 13 }}>{fixed(v/1000,2)} kPa</Label>
      </g>;
    })}
    {hasResultant && <polygon points={[top, bottom, tip(height, result.bottomPressure), tip(0, result.topPressure)]
      .map(point => point.join(',')).join(' ')} fill={ink.pressure} fillOpacity=".16" stroke={ink.pressure} strokeDasharray="5 3" />}
    {hasResultant && [0, ...(height * scale > 28 ? [0.25, 0.5, 0.75] : []), 1].map(fraction => {
      const pressure = result.topPressure + fraction * (result.bottomPressure - result.topPressure);
      return pressure > 0 && <Arrow key={fraction} from={tip(height * fraction, pressure)} to={along(height * fraction)} tone={ink.pressure} head={Math.min(4, 26*pressure/(1000*pressureLimit))} />;
    })}
    {height > 0 && <line x1={top[0]} y1={top[1]} x2={bottom[0]} y2={bottom[1]} stroke={ink.text} strokeWidth="3" />}
    {centre && height > 0 && <path d={'M' + square.join(' ') + 'L' + centroid.join(' ')} stroke={ink.text} strokeWidth="2" />}
    {centre && height > 0 && <rect x={square[0] - 4} y={square[1] - 4} width="8" height="8" fill="var(--plot)" stroke={ink.text} strokeWidth="2" />}
    {centre && hasResultant && <>
      <Arrow from={pressurePoint} to={[pressurePoint[0] + arrowLength * down, pressurePoint[1] - arrowLength * across]} tone={ink.model} />
      <rect x={pressurePoint[0] - 4} y={pressurePoint[1] - 4} width="8" height="8" rx="1"
        transform={'rotate(45 ' + pressurePoint.join(' ') + ')'} fill={ink.model} stroke="var(--plot)" strokeWidth="1" />
    </>}
    {centre && hasResultant && <>
      <Label x="18" y="211">□ Area centre</Label>
      <Label x="182" y="211">◆ Water force</Label>
    </>}
    {!centre && <Label x="170" y="211" textAnchor="middle">Panel length · {fixed(height,2)} m</Label>}
    </Schematic>
    <p className="hydro-key">{shifted && 'Scale changed · '}Depth 0–{depthLimit} m · arrows 0–{pressureLimit} kPa</p>
  </>;
}

function PanelGraph({ settings, result, depth }) {
  const { topDepth, height, inclination } = settings;
  const bottomDepth = topDepth + height * Math.sin(inclination * Math.PI / 180);
  const pressure = d => pressurePanel({ ...settings, topDepth: d }).topPressure / 1000;
  const points = Array.from({ length: 31 }, (_, i) => depth ? [i*.3,pressure(i*.3)]
    : [i/10,pressurePanel({ ...settings, height: i/10 }).force/1000]);
  const limit = depth ? 120 : Math.max(50, 50*Math.ceil(points.at(-1)[1]/50));
  return <PlotStage formula={depth ? 'Gauge pressure at each end' : 'Force as the panel grows'}
    status={depth ? 'DIFFERENCE ' + fixed((result.bottomPressure-result.topPressure)/1000,2) + ' kPa' : 'AREA ' + fixed(height,2) + ' m²'}>
    <Plot label={depth ? 'Pressure at both panel edges versus depth' : 'Total water force versus panel length'}
      xLabel={depth ? 'Depth (m)' : 'Panel length (m)'} yLabel={depth ? 'Pressure (kPa)' : 'Force (kN)'}
      xDomain={[0,depth ? 9 : 3]} yDomain={[0,limit]} xTicks={depth ? [0,3,6,9] : [0,1,2,3]} yTicks={[0,limit/2,limit]}>
      {(x,y) => <>
        <Curve points={points} x={x} y={y} stroke={ink.model} />
        {depth && <rect x={x(topDepth)-5} y={y(pressure(topDepth))-5} width="10" height="10" fill={ink.exact}/>}
        <circle cx={x(depth ? bottomDepth : height)} cy={y(depth ? pressure(bottomDepth) : result.force/1000)} r="4" fill={ink.limit}/>
      </>}
    </Plot>
    <Legend items={depth ? [['Top',ink.exact,'square'],['Bottom',ink.limit,'dot']] : [['Selected length',ink.limit,'dot']]} />
    {!depth && limit > 50 && <p className="hydro-key">Scale changed · 0–{limit} kN</p>}
  </PlotStage>;
}

export default function PressureLab({ mode = 'centre' }) {
  const centre = mode === 'centre';
  const depth = mode === 'depth';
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
    <Scope><strong>Synthetic inputs.</strong> Uniform density and a 1 m wide plate. {centre && hasForce && 'Follow the short line from the square to the midpoint. Compare it with the diamond on the plate.'}</Scope>
    <div className="hydro-visuals">
      <PlotStage formula="Pressure along the face" status={'Force ' + fixed(result.force / 1000, 3) + ' kN'} tone={hasForce ? 'primary' : 'signal'}>
        <PressurePrism centre={centre} {...settings} result={result} />
      </PlotStage>
      {!centre ? <PanelGraph settings={settings} result={result} depth={depth}/> : hasForce && <PlotStage formula="Vertical gap between centres" status={'OFFSET ' + fixed(offset, 3) + ' m'}>
        <Plot label="Centre of pressure offset decreases with top-edge depth"
          xLabel="Top-edge depth (m)" yLabel="Pressure centre offset (m)" xDomain={[0, 6]} yDomain={[0, 0.55]}
          xTicks={[0, 1, 2, 3, 4, 5, 6]} compactXTicks={[0, 2, 4, 6]} yTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]}>
          {(x, y, top, bottom) => <>
            <line x1={x(topDepth)} x2={x(topDepth)} y1={top} y2={bottom} stroke={ink.text} strokeOpacity="0.45" strokeDasharray="4 3" />
            <Curve points={offsets} x={x} y={y} stroke={ink.model} dash="6 4" width={2.4} />
            <circle cx={x(topDepth)} cy={y(offset)} r="5" fill={ink.model} stroke="var(--plot)" strokeWidth="2" />
          </>}
        </Plot>
        <Legend items={[['Offset',ink.model,'dashed'],['Selected depth',ink.model,'dot']]} />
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
      ...(centre ? [['Centre of pressure depth', result.pressureDepth === null ? 'No resultant' : fixed(result.pressureDepth, 3) + ' m']] : []),
    ]} />
    <Takeaway>{!hasForce ? 'Zero length leaves no area for pressure to act on, so the force is zero.' :
      depth ? 'Lowering the panel by ' + fixed(topDepth,2) + ' m from the surface adds ' + fixed(result.topPressure/1000,2) + ' kPa at both ends. Their difference depends on the vertical span.' :
      !centre ? (topDepth === 0 ? 'With the top at the surface, halving length halves both area and average pressure. Force falls to a quarter.' : 'The top pressure now acts on the entire area. Shortening the face reduces that contribution in direct proportion to length.') :
      'The lower part pushes harder, so the diamond lies below the midpoint. Lowering the panel reduces this gap without removing it.'}</Takeaway>
    <Limits>Water acts on one side. Air on the other is at surface pressure. Incoming arrows show gauge pressure.{centre && ' The outgoing arrow shows force direction only.'}</Limits>
    {centre &&     <ExactValues title="Inspect pressure and hinge values" columns={['Quantity', 'Value', 'Unit']} rows={[
      ...(result.centroidDepth === null ? [] : [['Area centre depth', fixed(result.centroidDepth, 4), 'm']]),
      ['Pressure centre depth', value(result.pressureDepth), 'm'],
      ['Pressure centre along panel', value(result.pressureAlongFace), 'm'],
      ['Pressure centre offset below area centre', value(offset), 'm'],
      ['Hinge moment about top edge', fixed(result.moment / 1000, 4), 'kN·m'],
    ]} />}
  </HydroLab>;
}
