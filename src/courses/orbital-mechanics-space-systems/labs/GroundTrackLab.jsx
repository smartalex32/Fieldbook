import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { EARTH_RADIUS, period, RAD, splitGroundTrack, trackSample, visibilityWindows } from './orbit-model.js';

const degrees = value => value + '°';

export default function GroundTrackLab() {
  const [altitude, setAltitude] = useState(600);
  const [inclination, setInclination] = useState(55);
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [mask, setMask] = useState(10);
  const [progress, setProgress] = useState(0);
  const radius = EARTH_RADIUS + altitude * 1000;
  const duration = 2 * period(radius);
  const { samples, chunks, windows, elements, station } = useMemo(() => {
    const elements = { periapsis: radius, eccentricity: 0, inclination: inclination * RAD };
    const station = { latitude: latitude * RAD, longitude: longitude * RAD };
    const sampleAt = elapsed => trackSample(elements, station, elapsed);
    const samples = Array.from({ length: 481 }, (_, index) => sampleAt(duration * index / 480));
    return {
      elements, station, samples,
      chunks: splitGroundTrack(samples),
      windows: visibilityWindows(samples, elapsed => sampleAt(elapsed).elevation, mask * RAD),
    };
  }, [radius, duration, inclination, latitude, longitude, mask]);
  const current = trackSample(elements, station, progress * duration / 100);
  const minutes = elapsed => fixed(elapsed / 60) + ' min';
  const endMinutes = duration / 60;
  const first = windows[0];

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Circular orbit altitude" value={altitude} min={400} max={2000} step={20} format={value => value + ' km'} onChange={setAltitude} />
      <Slider name="Inclination" value={inclination} min={0} max={180} format={degrees} onChange={setInclination} />
      <Slider name="Station latitude" value={latitude} min={-85} max={85} format={degrees} onChange={setLatitude} />
      <Slider name="Station longitude" value={longitude} min={-180} max={180} format={degrees} onChange={setLongitude} />
      <Slider name="Elevation mask" value={mask} min={0} max={60} format={degrees} onChange={setMask} />
      <Slider name="Elapsed time" value={progress} min={0} max={100} step={0.1} format={value => minutes(duration * value / 100)} onChange={setProgress} />
    </div>
    <Axes label="Two-orbit Earth-fixed ground track with current sub-satellite point and station"
      xLabel="East longitude (°)" yLabel="Latitude (°)" xDomain={[-180, 180]} yDomain={[-90, 90]}
      xTicks={[-180, -90, 0, 90, 180]} yTicks={[-90, -45, 0, 45, 90]}>
      {(x, y) => <>
        {chunks.map(chunk => <polyline key={chunk[0].elapsed} fill="none" stroke={color.lime} strokeWidth="2"
          points={chunk.map(sample => [x(sample.longitude / RAD), y(sample.latitude / RAD)]).join(' ')} />)}
        {current.longitude !== null && <circle cx={x(current.longitude / RAD)} cy={y(current.latitude / RAD)}
          r="5" fill={color.lime} stroke="var(--plot)" strokeWidth="1.5" />}
        <rect x={x(longitude) - 4} y={y(latitude) - 4} width="8" height="8" fill={color.blue} stroke="var(--plot)" />
      </>}
    </Axes>
    <Axes label="Station elevation over time with elevation mask and geometric access windows"
      xLabel="Elapsed time (min)" yLabel="Elevation (°)" xDomain={[0, endMinutes]} yDomain={[-90, 90]}
      xTicks={[0, ...[0.25, 0.5, 0.75, 1].map(fraction => Math.floor(endMinutes * fraction))]}
      yTicks={[-90, -45, 0, 45, 90]}>
      {(x, y, top, bottom) => <>
        {windows.map(([start, end]) => <rect key={start} x={x(start / 60)} y={top}
          width={x(end / 60) - x(start / 60)} height={bottom - top} fill={color.teal} opacity="0.23" />)}
        <line x1={x(0)} x2={x(endMinutes)} y1={y(mask)} y2={y(mask)} stroke={color.amber} strokeDasharray="5 4" />
        <polyline fill="none" stroke={color.lime} strokeWidth="2"
          points={samples.map(sample => [x(sample.elapsed / 60), y(sample.elevation / RAD)]).join(' ')} />
        <circle cx={x(current.elapsed / 60)} cy={y(current.elevation / RAD)} r="5" fill={color.lime} stroke="var(--plot)" strokeWidth="1.5" />
      </>}
    </Axes>
    <Legend items={[
      ['Track and elevation', color.lime], ['Station', color.blue], ['Elevation mask', color.amber], ['Geometric access', color.teal],
    ]} />
    <Metrics items={[
      ['Current elevation', fixed(current.elevation / RAD) + '°'],
      ...(current.longitude === null ? [['Current longitude', 'Undefined at the pole']] : []),
      ['Current access', current.elevation >= mask * RAD ? 'Above mask' : 'Below mask'],
      ['Windows in view', String(windows.length)],
      ['First window', first ? first.map(elapsed => fixed(elapsed, 2) + ' s').join(' to ') : 'None detected'],
    ]} />
  </div>;
}
