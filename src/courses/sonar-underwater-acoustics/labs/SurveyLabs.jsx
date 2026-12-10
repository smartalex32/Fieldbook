import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Line, units } from './LabControls.jsx';
import { adcpProfile, tvuBudget } from './models.js';

export function CurrentLab() {
  const [surfaceSpeed, setSurfaceSpeed] = useState(0.8);
  const [nearBedSpeed, setNearBedSpeed] = useState(0);
  const [directionDeg, setDirectionDeg] = useState(60);
  const [beamAngleDeg, setBeamAngleDeg] = useState(20);
  const [shear, setShear] = useState(0);
  const [depth, setDepth] = useState(10);
  const { cells, footprintSeparation } = adcpProfile({ surfaceSpeed, nearBedSpeed, directionDeg, beamAngleDeg, shear });
  const row = cells.find(cell => cell.depth === depth);
  const maxSpeed = Math.max(1, Math.ceil(Math.max(surfaceSpeed, nearBedSpeed)));
  return <div className="extra-lab">
    <div className="sonar-controls">
      <Slider name="Surface current speed" min={0} max={2} step={0.05} value={surfaceSpeed} onChange={setSurfaceSpeed} format={units('m/s')} />
      <Slider name="Near-bed current speed" min={0} max={2} step={0.05} value={nearBedSpeed} onChange={setNearBedSpeed} format={units('m/s')} />
      <Slider name="Flow direction clockwise from north" min={0} max={360} step={5} value={directionDeg} onChange={setDirectionDeg} format={value => value + '°'} />
      <Slider name="Beam tilt from vertical" min={10} max={35} value={beamAngleDeg} onChange={setBeamAngleDeg} format={value => value + '°'} />
      <Slider name="Eastward speed gradient across beams" min={-0.08} max={0.08} step={0.01} value={shear} onChange={setShear} format={units('s⁻¹')} />
      <Slider name="Inspect depth cell" min={2} max={18} value={depth} onChange={setDepth} format={units('m')} />
    </div>
    <Axes responsive label="Resolved eastward and northward velocities against depth below the head"
      xLabel="Velocity component (m/s)" yLabel="Depth below head (m ↓)" xDomain={[-maxSpeed, maxSpeed]} yDomain={[20, 0]}
      xTicks={[-maxSpeed, 0, maxSpeed]} yTicks={[0, 5, 10, 15, 20]}>
      {(x, y) => <>
        <Line rows={cells.map(cell => [cell.eastEstimate, cell.depth])} x={x} y={y} stroke={color.lime} />
        <Line rows={cells.map(cell => [cell.northEstimate, cell.depth])} x={x} y={y} stroke={color.blue} dash="5 4" />
        <line x1={x(-maxSpeed)} x2={x(maxSpeed)} y1={y(depth)} y2={y(depth)} stroke={color.amber} strokeDasharray="2 3" />
      </>}
    </Axes>
    <Legend items={[[ 'East (solid)', color.lime ], [ 'North (dashed)', color.blue ], [ 'Inspected cell (dotted)', color.amber ]]} />
    <Metrics items={[
      ['Eastward velocity', fixed(row.eastEstimate, 3) + ' m/s'],
      ['Northward velocity', fixed(row.northEstimate, 3) + ' m/s'],
      ['Speed and bearing', fixed(row.speedEstimate, 3) + ' m/s · ' + (row.speedEstimate > 0 ? fixed(row.directionEstimate, 0) + '°' : 'No direction')],
      ['Error velocity', fixed(row.errorVelocity, 3) + ' m/s'],
      ['Beam separation at deepest cell', fixed(footprintSeparation, 1) + ' m'],
    ]} />
    <DataTable title="Inspect opposing beams in the selected cell" columns={['Beam direction', 'Away speed (m/s)', 'Doppler shift (Hz)']}
      rows={['East', 'West', 'North', 'South'].map((beam, index) => [beam, fixed(row.beams[index], 3), fixed(row.doppler[index], 1)])} />
    <DataTable title="Inspect resolved profile by depth" columns={['Depth (m)', 'East (m/s)', 'North (m/s)', 'Error (m/s)']}
      rows={cells.map(cell => [cell.depth, fixed(cell.eastEstimate, 3), fixed(cell.northEstimate, 3), fixed(cell.errorVelocity, 3)])} />
    <p className="lab-caption">Fixed level head, 600 kHz, 1500 m/s sound speed and 1 m depth cells. Radial speeds point away, Doppler shift is positive for closing, and flow direction is where the water goes. When the gradient is nonzero the beams sample different water.</p>
  </div>;
}

export function UncertaintyLab() {
  const [depth, setDepth] = useState(20);
  const [soundSpeedSigma, setSoundSpeedSigma] = useState(1);
  const [heaveSigma, setHeaveSigma] = useState(0.05);
  const [waterLevelSigma, setWaterLevelSigma] = useState(0.05);
  const [draftSigma, setDraftSigma] = useState(0.02);
  const [detectionSigmaPercent, setDetectionSigmaPercent] = useState(0.2);
  const budget = tvuBudget({ depth, soundSpeedSigma, heaveSigma, waterLevelSigma, draftSigma, detectionSigmaPercent });
  const special = budget.orders.find(order => order.key === 'special');
  const order1a = budget.orders.find(order => order.key === 'order1a');
  return <div className="extra-lab">
    <div className="sonar-controls">
      <Slider name="Reduced depth" min={5} max={100} value={depth} onChange={setDepth} format={units('m')} />
      <Slider name="Effective sound-speed standard uncertainty" min={0} max={20} step={0.5} value={soundSpeedSigma} onChange={setSoundSpeedSigma} format={units('m/s')} />
      <Slider name="Heave standard uncertainty" min={0} max={0.5} step={0.01} value={heaveSigma} onChange={setHeaveSigma} format={units('m')} />
      <Slider name="Water-level standard uncertainty" min={0} max={0.5} step={0.01} value={waterLevelSigma} onChange={setWaterLevelSigma} format={units('m')} />
      <Slider name="Draft standard uncertainty" min={0} max={0.25} step={0.01} value={draftSigma} onChange={setDraftSigma} format={units('m')} />
      <Slider name="Bottom detection standard uncertainty" min={0} max={2} step={0.05} value={detectionSigmaPercent}
        onChange={setDetectionSigmaPercent} format={units('% of depth')} />
    </div>
    <Metrics items={[
      ['Combined standard uncertainty', fixed(budget.sigma, 3) + ' m'],
      ['Estimated vertical uncertainty (95%)', fixed(budget.tvu95, 3) + ' m'],
      ['Special Order vertical limit', fixed(special.allowed, 3) + ' m · ' + (special.pass ? 'Within limit' : 'Exceeds limit')],
      ['Order 1a vertical limit', fixed(order1a.allowed, 3) + ' m · ' + (order1a.pass ? 'Within limit' : 'Exceeds limit')],
    ]} />
    <DataTable title="Inspect uncertainty inputs" columns={['Source', 'Vertical standard uncertainty (m)']}
      rows={budget.components.map(([name, value]) => [name, fixed(value, 4)])} />
    <DataTable title="Compare S-44 vertical limits" columns={['Order', '95% limit (m)', 'Simplified estimate']}
      rows={budget.orders.map(order => [order.label, fixed(order.allowed, 3), order.pass ? 'Within limit' : 'Exceeds limit'])} />
    <p className="lab-caption">Combine independent approximate normal contributions at one standard deviation and multiply by 1.96. Effective sound speed is 1500 m/s in the relative depth term. IHO S-44 Edition 6.2.0 comparisons here cover the vertical term for one sounding. The model omits beam-angle, correlated and horizontal uncertainties.</p>
  </div>;
}
