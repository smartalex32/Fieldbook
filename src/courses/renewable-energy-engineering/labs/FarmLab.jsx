import React, { useState } from 'react';
import { farmWakes } from './plant-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const rad = degrees => degrees * Math.PI / 180;

function Layout({ farm, directionDeg, spacing }) {
  return <Drawing height={306} maxWidth={440} label={`Nine turbines seen from above with the wind at ${directionDeg} degrees to the rows. The farm makes ${percent(farm.output)} of what nine lone turbines would.`}>
    {width => {
      const unit = 12; const rotor = unit / 2; const half = spacing * unit; const numbers = spacing >= 4.5; const [cx, cy] = [width / 2, 170];
      const [ax, ay] = [Math.cos(rad(directionDeg)), Math.sin(rad(directionDeg))];
      return <>
        <defs><clipPath id="farm-lab-frame"><rect x="4" y="4" width={width - 8} height="280" rx="6" /></clipPath></defs><rect x="4" y="4" width={width - 8} height="280" rx="6" fill={tone.flow} fillOpacity=".05" stroke={c.grid} />
        <g clipPath="url(#farm-lab-frame)">{farm.turbines.map((t, k) => { const [x, y] = [cx - half + t.x * unit, cy - half + t.y * unit]; const long = 420; const [near, far] = [rotor, rotor + long * 0.05]; return <path key={k} d={`M${x - ay * near} ${y + ax * near}L${x + ax * long - ay * far} ${y + ay * long + ax * far}L${x + ax * long + ay * far} ${y + ay * long - ax * far}L${x + ay * near} ${y - ax * near}Z`} fill={tone.lost} fillOpacity=".1" />; })}</g>
        {farm.turbines.map((t, k) => { const [x, y] = [cx - half + t.x * unit, cy - half + t.y * unit]; return <g key={k}><path d={`M${x - ay * rotor} ${y + ax * rotor}L${x + ay * rotor} ${y - ax * rotor}`} stroke={t.power > 0.9 ? tone.electric : tone.lost} strokeWidth="5" /><circle cx={x} cy={y} r="2" fill={c.ink} />{numbers && <Mark x={x} y={y - 11}>{Math.round(t.power * 100)}</Mark>}</g>; })}
        <Arrow x1={28 - ax * 18} y1={28 - ay * 18} x2={28 + ax * 18} y2={28 + ay * 18} color={tone.flow} width={2.8} /><Note x={width / 2} y={300}>{numbers ? 'numbers: % of a lone turbine' : 'numbers appear from 4.5 rotor widths'}</Note>
      </>;
    }}
  </Drawing>;
}

function AllWinds({ directionDeg, spacing }) {
  const line = samples(direction => 100 * farmWakes({ directionDeg: direction, spacing }).output, 0, 90, 60);
  const now = 100 * farmWakes({ directionDeg, spacing }).output;
  return <Drawing height={280} maxWidth={440} label="Farm output for every wind direction from along the rows to across them.">
    {width => <FigurePlot x={52} y={34} w={width - 70} h={188} xDomain={[0, 90]} yDomain={[0, 100]} xTicks={[[0, '0°'], [45, '45°'], [90, '90°']]} yTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} xLabel="Wind direction" yLabel="Output of the farm">{(px, py) => <><Curve points={line} px={px} py={py} tone={tone.electric} width={3} /><path d={`M${px(directionDeg)} ${py(0)}V${py(100)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="4 3" /><circle cx={px(directionDeg)} cy={py(now)} r="6.5" fill={tone.electric} /></>}</FigurePlot>}
  </Drawing>;
}

export default function FarmLab() {
  const [directionDeg, setDirection] = useState(0);
  const [spacing, setSpacing] = useState(6);
  const farm = farmWakes({ directionDeg, spacing });
  const worst = Math.min(...farm.turbines.map(turbine => turbine.power));
  return <Lab caption="Each short bar is a rotor seen from above, turned to face the wind. The shaded strips are wakes. Rotor sizes and distances are drawn to the same scale, with the rotors slightly thickened.">
    <StagePair>
      <PlotStage formula="seen from above"><Layout {...{ farm, directionDeg, spacing }} /></PlotStage>
      <PlotStage formula="every wind direction"><AllWinds {...{ directionDeg, spacing }} /></PlotStage>
    </StagePair>
    <Legend items={[['Wind', tone.flow], ['Clean air: above 90%', tone.electric], ['In a wake', tone.lost]]} />
    <ControlGroup title="Wind and layout">
      <Slider name="Wind direction" value={directionDeg} min={0} max={90} step={1} format={value => `${value}°`} onChange={setDirection} />
      <Slider name="Spacing" value={spacing} min={3} max={8} step={0.5} format={value => `${count(value, 1)} rotor widths`} onChange={setSpacing} />
    </ControlGroup>
    <Metrics items={[['Farm output', percent(farm.output, 1)], ['Wake loss now', percent(1 - farm.output, 1)], ['Worst turbine', percent(worst, 1)]]} />
  </Lab>;
}
