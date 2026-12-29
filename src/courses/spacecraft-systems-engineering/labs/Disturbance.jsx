import React, { useState } from 'react';
import {
  Arrow, BudgetBars, ControlGroup, DualStage, HaloLabel, Lab, PlotStage, Schematic, Segmented, Slider, Trace, fixed, format,
  niceScale, samplesBetween, tone,
} from './LabParts.jsx';
import { disturbanceTorques, dumpingDipole, orbitalPeriodMinutes } from './models.js';

const microunit = format('µN·m', 1);
const sourceTones = [tone.violet, tone.blue, tone.amber, tone.teal];

function LeverArmInset({ offVerticalDeg, offset, area, dipole, field, drag }) {
  const cx = 150;
  const cy = 118;
  const half = 26 + area * 10;
  const theta = offVerticalDeg * Math.PI / 180;
  const d = offset / 0.2 * 56;
  const cpX = cx;
  const cpY = cy + d;
  const axisLen = half + 26;
  const zx = cx - axisLen * Math.sin(theta);
  const zy = cy + axisLen * Math.cos(theta);
  const arcR = 68;
  const momentLen = dipole / 0.4 * 44;
  const fieldLen = 20 + field / 65 * 44;
  return <Schematic width={320} height={256}
    label={`Spacecraft tilted ${offVerticalDeg} degrees from the local vertical with a ${fixed(offset, 2)} m lever arm between centre of mass and centre of pressure, solar pressure and drag forces, and a residual dipole in the magnetic field`}>
    <line x1={cx} y1={cy} x2={cx} y2={246} stroke={tone.muted} strokeWidth="1.2" strokeDasharray="4 4" />
    <HaloLabel x={cx + 6} y={244} anchor="start" size={11} weight={600} fill={tone.muted}>nadir</HaloLabel>
    <line x1={cx} y1={cy} x2={zx} y2={zy} stroke={tone.violet} strokeWidth="1.6" />
    {offVerticalDeg > 1 && <>
      <path d={`M${cx} ${cy + arcR} A ${arcR} ${arcR} 0 0 1 ${cx - arcR * Math.sin(theta)} ${cy + arcR * Math.cos(theta)}`}
        fill="none" stroke={tone.violet} strokeWidth="1.4" />
      <HaloLabel x={cx - 22} y={20} size={11.5} mono fill={tone.violet}>
        {'θ ' + fixed(offVerticalDeg, 0) + '°'}
      </HaloLabel>
    </>}

    <g transform={`rotate(${offVerticalDeg} ${cx} ${cy})`}>
      <rect x={cx - half} y={cy - half} width={half * 2} height={half * 2} rx="4" fill={tone.card} stroke={tone.ink} strokeWidth="1.8" />
      <rect x={cx - half - 26} y={cy - 6} width="24" height="12" fill={tone.teal} fillOpacity="0.8" />
      <rect x={cx + half + 2} y={cy - 6} width="24" height="12" fill={tone.teal} fillOpacity="0.8" />
      <Arrow x1={cx - momentLen / 2} y1={cy + half * 0.55} x2={cx + momentLen / 2} y2={cy + half * 0.55} color={tone.violet} width={2.2} head={6.5} />
    </g>

    {[-16, 0, 16].map(dy => <Arrow key={'s' + dy} x1={18} y1={cpY + dy} x2={cx - half - 32} y2={cpY + dy} color={tone.amber} width={1.8} head={6.5} />)}
    <HaloLabel x={16} y={cpY - 26} anchor="start" size={11} weight={600} fill={tone.signal}>Sun pressure</HaloLabel>
    {drag && [-12, 12].map(dy => <Arrow key={'d' + dy} x1={304} y1={cpY + dy} x2={cx + half + 34} y2={cpY + dy} color={tone.cyan} width={1.8} head={6.5} dashed="5 3" />)}
    <HaloLabel x={304} y={cpY - 22} anchor="end" size={11} weight={600} fill={tone.cyan}>{drag ? 'Drag flow' : 'No drag'}</HaloLabel>

    <circle cx={cx} cy={cy} r="5" fill={tone.ink} />
    <circle cx={cpX} cy={cpY} r="5" fill="none" stroke={tone.danger} strokeWidth="2.2" />
    {d > 8 && <line x1={cx} y1={cy} x2={cpX} y2={cpY} stroke={tone.danger} strokeWidth="1.6" />}
    <HaloLabel x={cx - 8} y={cy - 9} anchor="end" size={11} weight={700} fill={tone.ink}>CM</HaloLabel>
    <HaloLabel x={cpX + 11} y={cpY + 4} anchor="start" size={11} weight={700} fill={tone.danger}>CP</HaloLabel>
    <HaloLabel x={cx + 8} y={cy + half + 38} anchor="start" size={11} mono fill={tone.danger}>{'d ' + fixed(offset, 2) + ' m'}</HaloLabel>

    <Arrow x1={232} y1={26} x2={232 + fieldLen} y2={26} color={tone.violet} width={2} dashed="6 3" />
    <HaloLabel x={228} y={30} anchor="end" size={11} mono fill={tone.violet}>{'B ' + field + ' µT'}</HaloLabel>
    <HaloLabel x={12} y={20} anchor="start" size={11} mono fill={tone.muted}>{'m ' + fixed(dipole, 2) + ' A·m²'}</HaloLabel>
  </Schematic>;
}

function TorqueView() {
  const [altitudeKm, setAltitude] = useState(550);
  const [densityUnits, setDensity] = useState(0.42);
  const [field, setField] = useState(30);
  const [dipole, setDipole] = useState(0.1);
  const [offVerticalDeg, setOffVertical] = useState(20);
  const [inertiaDifference, setInertia] = useState(8);
  const [area, setArea] = useState(0.5);
  const [offset, setOffset] = useState(0.08);
  const input = {
    altitudeKm, inertiaDifference, offVerticalDeg, residualDipoleAm2: dipole, magneticFieldT: field * 1e-6,
    sunlitAreaM2: area, reflectance: 0.3, solarOffsetM: offset, dragAreaM2: area, dragOffsetM: offset, density: densityUnits * 1e-12,
  };
  const result = disturbanceTorques(input);
  const doubled = disturbanceTorques({ ...input, density: 2 * input.density });
  const torques = [
    ['Gravity gradient', result.gravityGradient], ['Magnetic', result.magnetic],
    ['Solar pressure', result.solar], ['Aerodynamic', result.aerodynamic],
  ];
  const values = torques.map(([name, value]) => [name, value * 1e6]);
  const peak = Math.max(...values.map(([, value]) => value));
  const allZero = values.every(([, value]) => value === 0);
  const largest = allZero ? 'Zero in this case' : values.reduce((best, row) => row[1] > best[1] ? row : best)[0];
  return <Lab scope="Compare the size of each turning effect. The largest bar shows which one to investigate first."
    controls={<>
      <ControlGroup title="Orbit and gravity gradient">
        <Slider name="Orbit altitude" min={350} max={1200} step={50} value={altitudeKm} onChange={setAltitude} format={format('km')} />
        <Slider name="Off-vertical angle" min={0} max={90} value={offVerticalDeg} onChange={setOffVertical} format={format('°')} />
        <Slider name="Inertia difference" min={0} max={20} value={inertiaDifference} onChange={setInertia} format={format('kg·m²')} />
      </ControlGroup>
      <ControlGroup title="Magnetic">
        <Slider name="Magnetic field magnitude" min={5} max={65} value={field} onChange={setField} format={format('µT')} />
        <Slider name="Residual magnetic dipole" min={0} max={0.4} step={0.01} value={dipole} onChange={setDipole} format={format('A·m²', 2)} />
      </ControlGroup>
      <ControlGroup title="Solar pressure and drag">
        <Slider name="Air density at this altitude" min={0} max={10} step={0.01} value={densityUnits} onChange={setDensity} format={format('× 10⁻¹² kg/m³', 2)} />
        <Slider name="Projected solar and drag area" min={0.1} max={1.6} step={0.1} value={area} onChange={setArea} format={format('m²', 1)} />
        <Slider name="Solar and drag lever arm" min={0} max={0.20} step={0.01} value={offset} onChange={setOffset} format={format('m', 2)} />
      </ControlGroup>
    </>}
    metrics={[
      ['Largest effect', largest, 'primary'],
      ['Sum of magnitudes', microunit(result.total * 1e6)],
      ['Drag torque at twice the density', microunit(doubled.aerodynamic * 1e6), 'signal'],
    ]}
    assumptions="The density starts at an estimate for moderate solar and geomagnetic activity at 550 km. It stays where you set it. Real air thins rapidly with height, so lower the density when you raise the orbit. Each bar assumes the most effective force direction separately. Tilt affects gravity only. The offset is perpendicular to the force. CM marks the centre of mass and CP the point where the force acts. We assume a circular orbit, reflectance of 0.3 and drag coefficient of 2.2."
    headers={['Source', 'Nominal (µN·m)', 'Twice density (µN·m)']}
    rows={torques.map(([label, value], index) => [label, fixed(value * 1e6, 3), fixed((index === 3 ? doubled.aerodynamic : value) * 1e6, 3)])}>
    <DualStage>
      <PlotStage formula="Turning effects" status={allZero ? 'ALL ZERO' : 'LARGEST · ' + largest.toUpperCase()} tone="primary"
        captionLeft={'Sum ' + microunit(result.total * 1e6)}
        captionRight={peak > 30 ? 'Scale expanded above 30 µN·m' : 'Scale fixed up to 30 µN·m'}>
        <BudgetBars label="Four estimated disturbance torque magnitudes on a common scale" unit="µN·m" max={Math.max(30, peak)}
          limit={allZero ? undefined : peak} limitTag="largest" limitLabel={allZero ? undefined : 'Largest displayed estimate'}
          bars={values.map(([name, value], index) => ({
            name, valueTone: name === largest ? tone.ink : tone.muted,
            parts: [{ key: name, value, tone: sourceTones[index], estimate: name !== largest }],
          }))} />
      </PlotStage>
      <PlotStage formula="Force and offset" captionLeft="Offset perpendicular to the flow, drawn out of scale." status={'LEVER ARM ' + fixed(offset, 2) + ' m'} tone={offset > 0 ? 'signal' : 'success'}>
        <LeverArmInset offVerticalDeg={offVerticalDeg} offset={offset} area={area} dipole={dipole} field={field} drag={densityUnits > 0} />
      </PlotStage>
    </DualStage>
  </Lab>;
}

function MomentumView() {
  const [torque, setTorque] = useState(20);
  const [limit, setLimit] = useState(0.15);
  const [field, setField] = useState(30);
  const secondsToSaturation = torque ? limit / (torque * 1e-6) : null;
  const orbitMin = orbitalPeriodMinutes(550);
  const dipole = dumpingDipole({ momentumNms: 0.8 * limit, fieldT: field * 1e-6, timeS: 600 });
  const plotTime = 6;
  const times = samplesBetween(0, plotTime);
  const ramp = times.map(hours => [hours, hours * 3600 * torque * 1e-6]);
  const y = niceScale(0, Math.max(limit * 1.2, ramp.at(-1)[1] * 1.05), 5);
  const saturationH = secondsToSaturation === null ? null : secondsToSaturation / 3600;
  const saturatesInView = saturationH !== null && saturationH <= plotTime;
  return <Lab scope="A steady torque fills the wheel. Check how long the remaining capacity lasts."
    controls={<>
      <ControlGroup title="Secular disturbance and wheel">
        <Slider name="Mean secular torque magnitude" min={0} max={100} step={1} value={torque} onChange={setTorque} format={microunit} />
        <Slider name="Available wheel momentum" min={0.05} max={0.5} step={0.01} value={limit} onChange={setLimit} format={format('N·m·s', 2)} />
      </ControlGroup>
      <ControlGroup title="Magnetic unloading">
        <Slider name="Local magnetic field magnitude" min={5} max={65} value={field} onChange={setField} format={format('µT')} />
      </ControlGroup>
    </>}
    metrics={[
      ['Undumped saturation', secondsToSaturation === null ? 'Never saturates' : fixed(secondsToSaturation / 3600, 2) + ' h', saturatesInView ? 'danger' : 'success'],
      ['Momentum per orbit', fixed(orbitMin * 60 * torque * 1e-6, 3) + ' N·m·s'],
      ['Ideal dipole for a 10 min unload', fixed(dipole, 2) + ' A·m²', 'primary'],
    ]}
    assumptions="The vertical scale adjusts to the torque and limit. The ramp shows the requested storage if no momentum is removed. The dipole estimate unloads 80% of the available momentum at constant perpendicular field in 600 seconds. Real field direction, residual disturbances and pointing reduce practical authority."
    headers={['Time (h)', 'Requested storage (N·m·s)', 'Wheel allowance']}
    rows={ramp.filter((_, index) => index % 10 === 0).map(([time, value]) => [
      fixed(time), fixed(value, 3), value <= limit ? 'Within headroom' : 'Beyond headroom',
    ])}>
    <PlotStage formula="Momentum required"
      status={saturationH === null ? 'NEVER SATURATES' : 'SATURATES · ' + fixed(saturationH, 2) + ' h'}
      tone={saturatesInView ? 'danger' : 'success'} captionLeft={'Orbit ' + fixed(orbitMin, 1) + ' min at 550 km'}>
      <Trace label="Undumped accumulated momentum versus the wheel limit" xLabel="Time (h)" yLabel="Momentum (N·m·s)"
        xRange={[0, plotTime]} yRange={y.domain} xTicks={[0, 1.5, 3, 4.5, 6]} yTicks={y.ticks}
        lines={[{ name: 'Constant disturbance estimate', data: ramp, marker: saturatesInView ? [saturationH, limit] : undefined }]}
        spans={saturatesInView ? [{ from: saturationH, to: plotTime, tone: tone.danger, name: 'Beyond wheel headroom' }] : []}
        limits={[{ name: 'Wheel momentum limit', value: limit }]} />
    </PlotStage>
  </Lab>;
}

export default function Disturbance() {
  const [view, setView] = useState('torques');
  return <div className="extra-lab lab-instrument spacecraft-view-switch">
    <Segmented label="Disturbance view" value={view} onChange={setView} options={[
      ['torques', 'Compare environmental magnitudes'], ['momentum', 'Estimate momentum accumulation'],
    ]} />
    <div hidden={view !== 'torques'}><TorqueView /></div>
    <div hidden={view !== 'momentum'}><MomentumView /></div>
  </div>;
}
