import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { elevationProfile, lidarSpacing, sliceReturns, transects } from './lidar-model.js';

export default function LidarLab() {
  const [row, setRow] = useState(10);
  const [filter, setFilter] = useState('All');
  const [mode, setMode] = useState('DTM');
  const points = sliceReturns(row, filter);
  const profile = elevationProfile(row);
  const probe = profile[32];

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="North–south transect" value={row} min={0} max={transects - 1} onChange={setRow}
        format={value => value * lidarSpacing + ' m south'} />
      <label className="lab-control">Return filter
        <select value={filter} onChange={event => setFilter(event.target.value)}>
          {['All', 'First', 'Last', 'Ground-classified'].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="lab-control">Derived profile
        <select value={mode} onChange={event => setMode(event.target.value)}><option>DTM</option><option>CHM</option></select>
      </label>
    </div>
    <Axes label="Point-cloud cross-section by return class. Circles show ground, squares show vegetation, and diamonds show buildings."
      xLabel="Distance east (m)" yLabel="Elevation (m)" xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 20, 40, 60, 80]}
      xDomain={[0, 100]} yDomain={[0, 80]}>
      {(x, y) => points.map(point => {
        const cx = x(point.x);
        const cy = y(point.z);
        const key = point.pulse + '-' + point.number;
        if (point.classification === 2) return <circle key={key} cx={cx} cy={cy} r="3" fill={color.blue} />;
        if (point.classification === 6) return <path key={key} d={`M${cx} ${cy - 4}l4 4-4 4-4-4z`} fill={color.amber} />;
        return <rect key={key} x={cx - 3} y={cy - 3} width="6" height="6" fill={color.teal} />;
      })}
    </Axes>
    <p>Circle means ground, square means canopy, and diamond means building. The profile below uses all returns regardless of the display filter.</p>
    <Axes label={mode + ' profile for the selected transect'} xLabel="Distance east (m)"
      yLabel={mode === 'CHM' ? 'Height above ground (m)' : 'Ground elevation (m)'}
      xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 20, 40, 60]} xDomain={[0, 100]} yDomain={[0, 60]}>
      {(x, y) => <polyline fill="none" stroke={color.teal} strokeWidth="3"
        points={profile.map(point => [x(point.x), y(point[mode.toLowerCase()])].join(',')).join(' ')} />}
    </Axes>
    <Metrics items={[
      ['Displayed points', points.length],
      ['Ground returns displayed', points.filter(point => point.classification === 2).length],
      ['DTM at 64 m', probe.dtm.toFixed(1) + ' m'],
      ['DSM at 64 m', probe.dsm.toFixed(1) + ' m'],
      ['CHM at 64 m', probe.chm.toFixed(1) + ' m'],
    ]} />
  </div>;
}
