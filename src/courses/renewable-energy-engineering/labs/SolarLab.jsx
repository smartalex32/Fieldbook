import React, { useState } from 'react';
import { solarGeometry, sunDirection } from './models.js';
import { Arrow, c, clock, ControlGroup, count, Curve, dayTicks, Drawing, FigurePlot, Ground, inUnit, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, samples, Slider, SolarPanel, StagePair, tone } from './LabParts.jsx';

const rad = degrees => degrees * Math.PI / 180;

// Side view in the noon plane. The equator side is drawn to the right.
function Scene({ inputs, result }) {
  const up = result.elevationDeg > 0.05;
  return <Drawing height={266} maxWidth={440} label={up ? `The Sun is ${count(result.elevationDeg, 1)} degrees above the horizon. The panel gets ${percent(result.tiltedBeam)} of the full beam.` : 'The Sun is below the horizon.'}>
    {width => {
      const [x, y, r] = [width / 2, 176, Math.min(150, width / 2 - 20)];
      // Before noon the Sun is east of the noon plane. The drawing shows its height, on the equator side.
      const facing = Math.sin(rad(inputs.latitudeDeg - inputs.declinationDeg)) * (inputs.latitudeDeg < 0 ? -1 : 1) >= 0 ? 1 : -1;
      const angle = rad(result.elevationDeg);
      const [sx, sy] = [x + facing * r * Math.cos(angle), y - r * Math.sin(angle)];
      const strength = result.tiltedBeam; const behind = up && strength <= 0.005;
      return <>
        <Ground y={y + 22} x1={6} x2={width - 6} /><path d={`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}`} fill="none" stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.5" />
        {up && <><circle cx={sx} cy={sy} r="12" fill={tone.sun} fillOpacity={behind ? 0.3 : 1} />{!behind && <Arrow x1={sx + (x - sx) * 0.12} y1={sy + (y - sy) * 0.12} x2={sx + (x - sx) * 0.72} y2={sy + (y - sy) * 0.72} color={tone.sun} width={1.2 + 2.8 * strength} />}</>}
        <g transform={`translate(${2 * x} 0) scale(-1 1)`}><SolarPanel x={x} y={y - 8} length={78} tilt={inputs.tiltDeg} ground={y + 22} /></g>
        <Note x={width - 10} y={y + 44} anchor="end">towards the equator</Note><Mark x={x} y={240}>{behind ? 'the Sun is behind the panel,' : up ? `panel gets ${percent(strength)} of the beam` : 'night'}</Mark>{behind && <Mark x={x} y={257}>{`to the ${sunDirection(inputs)}`}</Mark>}
      </>;
    }}
  </Drawing>;
}

function DayView({ inputs }) {
  const at = hour => solarGeometry({ ...inputs, solarHour: hour });
  const now = at(inputs.solarHour);
  return <Drawing height={266} maxWidth={440} label="The share of the direct beam on the ground and on the panel through the day.">
    {width => <FigurePlot x={50} y={34} w={width - 68} h={166} xDomain={[0, 24]} yDomain={[0, 1]} xTicks={dayTicks} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Solar time (h)" yLabel="Share of the full beam">{(px, py) => <>
      <Curve points={samples(hour => at(hour).horizontalBeam, 0, 24, 192)} px={px} py={py} tone={tone.world} width={2.8} dash="7 4" /><Curve points={samples(hour => at(hour).tiltedBeam, 0, 24, 192)} px={px} py={py} tone={tone.flow} width={3.2} />
      <path d={`M${px(inputs.solarHour)} ${py(0)}V${py(1)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="4 3" /><circle cx={px(inputs.solarHour)} cy={py(now.horizontalBeam)} r="5" fill={tone.world} /><circle cx={px(inputs.solarHour)} cy={py(now.tiltedBeam)} r="6" fill={tone.flow} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function SolarLab() {
  const [latitudeDeg, setLatitude] = useState(45);
  const [declinationDeg, setDeclination] = useState(0);
  const [tiltDeg, setTilt] = useState(30);
  const [solarHour, setHour] = useState(12);
  const inputs = { latitudeDeg, declinationDeg, tiltDeg, solarHour };
  const result = solarGeometry(inputs);
  return <Lab caption="The drawing shows the Sun’s height and puts it on the side where it stands at noon. In the morning and afternoon the real Sun is also off to the east or west. The numbers and the chart include this. A thicker ray means a stronger beam on the panel. A faded Sun is behind the panel.">
    <StagePair>
      <PlotStage formula={`Sun height ${inUnit('°', 1)(result.elevationDeg)}`}><Scene {...{ inputs, result }} /></PlotStage>
      <PlotStage formula="through the day"><DayView inputs={inputs} /></PlotStage>
    </StagePair>
    <Legend items={[['Tilted panel', tone.flow], ['Flat ground', tone.world]]} />
    <ControlGroup title="Place, season and panel">
      <Slider name="Panel tilt" value={tiltDeg} min={0} max={90} format={value => `${value}°`} onChange={setTilt} />
      <Slider name="Solar time" value={solarHour} min={0} max={24} step={0.25} format={clock} onChange={setHour} />
      <Slider name="Latitude" value={latitudeDeg} min={-75} max={75} format={value => `${Math.abs(value)}°${value > 0 ? ' N' : value < 0 ? ' S' : ''}`} onChange={setLatitude} />
      <Slider name="Solar declination" value={declinationDeg} min={-23.4} max={23.4} step={0.1} format={inUnit('°', 1)} onChange={setDeclination} />
    </ControlGroup>
    <Metrics items={[['Solar elevation', inUnit('°', 1)(result.elevationDeg)], ['Beam on flat ground', percent(result.horizontalBeam, 1)], ['Beam on the panel', percent(result.tiltedBeam, 1)]]} />
  </Lab>;
}
