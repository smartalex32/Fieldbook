import React, { useState } from 'react';
import { Lab, Slider, Trace, color, fixed, format, percent, samplesBetween } from './LabParts.jsx';
import { EARTH_RADIUS_KM, batteryCapacity, eclipseCurve, eclipseGeometry, solarArraySizing } from './models.js';

export function OrbitView({ altitudeKm, betaDeg, fraction }) {
  const earth = 60;
  const orbit = earth * (EARTH_RADIUS_KM + altitudeKm) / EARTH_RADIUS_KM;
  const cx = 119;
  const cy = 83;
  const beta = betaDeg * Math.PI / 180;
  const orbitPoint = angle => [cx + orbit * Math.cos(angle), cy - orbit * Math.sin(angle)].join(',');
  const shadowXs = samplesBetween(0, Math.min(107, earth / Math.max(0.0001, Math.sin(beta))), 30);
  const edge = (x, direction) => (cx + x) + ',' + (cy + direction * Math.sqrt(Math.max(0, earth ** 2 - (x * Math.sin(beta)) ** 2)));
  const mask = [...shadowXs.map(x => edge(x, 1)), ...shadowXs.toReversed().map(x => edge(x, -1))].join(' ');
  const eclipseArc = fraction > 0
    ? samplesBetween(-Math.PI * fraction, Math.PI * fraction).map(orbitPoint).join(' ')
    : undefined;
  return <figure className="lab-figure extra-plot">
    <svg viewBox="0 0 350 185" role="img" aria-label={fraction > 0
      ? 'Circular orbit in its plane with a dashed arc inside the ideal Earth shadow'
      : 'Circular orbit in its plane stays outside the ideal Earth shadow'}>
      <polygon points={mask} fill={color.blue} fillOpacity={0.17} stroke={color.blue} strokeDasharray="3 3" />
      <circle cx={cx} cy={cy} r={earth} fill="var(--surface)" stroke={color.blue} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={orbit} fill="none" stroke={color.teal} strokeWidth="2.2" />
      {eclipseArc && <polyline points={eclipseArc} fill="none" stroke={color.amber} strokeWidth="4" strokeDasharray="6 3" />}
      <text x={cx} y={cy + 4} textAnchor="middle">Earth</text>
      <text x="232" y="71">Model shadow</text>
      {fraction > 0 ? <>
        <line x1="232" x2="253" y1="93" y2="93" stroke={color.amber} strokeWidth="3" strokeDasharray="6 3" />
        <text x="260" y="97">Eclipse</text>
      </> : <text x="232" y="97">No eclipse</text>}
      <text x="22" y="176">Sunward ← · Orbit plane · β {betaDeg}°</text>
    </svg>
  </figure>;
}

export default function Eclipse() {
  const [altitudeKm, setAltitude] = useState(550);
  const [betaDeg, setBeta] = useState(0);
  const [eclipseLoadW, setLoad] = useState(48);
  const [allowedPercent, setAllowed] = useState(30);
  const orbit = eclipseGeometry({ altitudeKm, betaDeg });
  const battery = batteryCapacity({ eclipseLoadW, eclipseMin: orbit.eclipseMin, depthOfDischarge: allowedPercent / 100 });
  const { requiredW } = solarArraySizing({ ...orbit, eclipseLoadW, sunLoadW: 53.26 });
  const minutes = format('min', 2);
  return <Lab scope="Input: circular altitude, solar beta and bus load. Model: spherical Earth and parallel sunlight. Decision: eclipse battery provision."
    controls={<>
      <Slider name="Orbit altitude" min={350} max={1200} step={50} value={altitudeKm} onChange={setAltitude} format={format('km')} />
      <Slider name="Solar beta magnitude" min={0} max={90} value={betaDeg} onChange={setBeta} format={format('°')} />
      <Slider name="Eclipse load" min={0} max={60} value={eclipseLoadW} onChange={setLoad} format={format('W')} />
      <Slider name="Allowed depth of discharge" min={15} max={50} value={allowedPercent} onChange={setAllowed} format={value => value + '%'} />
    </>}
    metrics={[
      ['Modelled eclipse', orbit.eclipseMin ? minutes(orbit.eclipseMin) + ' · ' + percent(orbit.eclipseFraction) : 'Full sun (0 min eclipse)'],
      ['Sunlit recharge window', minutes(orbit.sunMin)],
      ['Critical beta angle', fixed(orbit.criticalBetaDeg, 2) + '°'],
      ['Minimum eclipse battery capacity', battery.capacityWh ? fixed(battery.capacityWh, 1) + ' Wh' : 'Standby sizing only'],
      ['Required sunlit array power', fixed(requiredW, 1) + ' W'],
    ]}
    assumptions="Orbit and shadow lie in the displayed orbit plane. The spherical model uses the WGS 84 equatorial radius of 6,378.137 km. Penumbra and atmosphere are omitted. Capacity uses 90% discharge efficiency. Array power uses a constant 53.26 W sunlit load and path efficiencies of 85% direct and 65% stored."
    headers={['Model estimate', 'Value']}
    rows={[
      ['Orbital period', minutes(orbit.periodMin)], ['Eclipse', minutes(orbit.eclipseMin)], ['Sunlit', minutes(orbit.sunMin)],
      ['Eclipse energy at load', fixed(battery.eclipseEnergyWh, 2) + ' Wh'], ['Battery energy drawn', fixed(battery.drawnWh, 2) + ' Wh'],
      ['Required sunlit output', fixed(requiredW, 2) + ' W'],
    ]}>
    <OrbitView altitudeKm={altitudeKm} betaDeg={betaDeg} fraction={orbit.eclipseFraction} />
    <Trace label="Modelled eclipse duration versus solar beta angle" xLabel="Solar beta magnitude (degrees)" yLabel="Eclipse (min)"
      xRange={[0, 90]} yRange={[0, 40]} xTicks={[0, 15, 30, 45, 60, 75, 90]} yTicks={[0, 10, 20, 30, 40]}
      lines={[{ name: 'Dashed · cylindrical shadow estimate', data: eclipseCurve({ altitudeKm }), marker: [betaDeg, orbit.eclipseMin] }]}
      limits={[{ name: 'Dash-dot · full-sun boundary', value: orbit.criticalBetaDeg, vertical: true }]} />
  </Lab>;
}
