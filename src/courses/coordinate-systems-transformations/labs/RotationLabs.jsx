import React, { useMemo, useState } from 'react';
import { Bench, Playback, Trace, tone } from '../../../components/lab/Apparatus.jsx';
import { ChipToggle, PlotStage, Segmented, StagePair, StatusBanner } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { eulerRotation, radians, transpose, yawPaths } from './geometry.js';
import SpatialPlot, { Components, Key, tuple } from './SpatialPlot.jsx';
import { useTimeline } from './useTimeline.js';

const axisColors = [tone.lime, tone.teal, tone.blue];
const patterns = ['solid', 'dashed', 'dotted'];
const axes = ['x', 'y', 'z'];

export function RotationOrderLab() {
  const [sequence, setSequence] = useState('ZYX');
  const [first, setFirst] = useState(40);
  const [middle, setMiddle] = useState(35);
  const [third, setThird] = useState(15);
  const [view, setView] = useState(38);
  const angles = [first, middle, third].map(radians);
  const bases = [
    ['Intrinsic', transpose(eulerRotation(sequence, angles, true))],
    ['Extrinsic', transpose(eulerRotation(sequence, angles, false))],
  ];
  const locked = sequence === 'ZXZ' ? [0, -180, 180].includes(middle) : Math.abs(middle) === 90;
  const lockNote = sequence === 'ZYX' && middle === 90
    ? 'At +90° intrinsic ZYX depends on the difference of the outer angles. Adding 20° to both preserves the intrinsic basis but changes the extrinsic one.'
    : 'At gimbal lock the first and third rotation axes line up or oppose each other. Different angle triples can describe the same basis.';

  return <Bench controls={<>
    <Segmented label="Chronological axes" value={sequence} onChange={setSequence} options={['ZYX', 'XYZ', 'ZXZ'].map(s => [s, s])} />
    <Slider name="First angle (°)" min={-180} max={180} value={first} onChange={setFirst} />
    <Slider name="Middle angle (°)" min={-180} max={180} value={middle} onChange={setMiddle} />
    <Slider name="Third angle (°)" min={-180} max={180} value={third} onChange={setThird} />
    <Slider name="View azimuth (°)" min={-180} max={180} value={view} onChange={setView} />
  </>} metrics={[
    ...bases.flatMap(([mode, basis]) => basis.map((axis, i) => [mode + ' +' + axes[i], tuple(axis)])),
    ['Middle angle', locked ? 'At a gimbal lock' : 'Away from exact gimbal lock'],
  ]} takeaway={`The middle turn is about ${sequence[1]}. In the intrinsic view that axis follows the first turn. In the extrinsic view it stays fixed.`}
    notes="The coloured arrows are unit vectors. Their apparent lengths depend on the camera. The grey axes show the starting frame.">
    <StagePair>
      {bases.map(([mode, basis], index) => <PlotStage key={mode} formula={mode + ' ' + sequence}
        status={index ? 'Fixed axes' : 'Moving axes'}>
        <SpatialPlot label={mode + ' rotation of the basis triad'} extent={1.2} viewDeg={view}
          face={[[0, 0, 0], basis[0], basis[1]]}
          lines={basis.map((to, i) => ({
            name: axes[i], to, color: axisColors[i], vector: true, dash: [undefined, '7 4', '2 4'][i],
          }))} />
      </PlotStage>)}
    </StagePair>
    <Key items={axes.map((axis, i) => ['Rotated +' + axis, axisColors[i], patterns[i]])} />
    <StatusBanner tone={locked ? 'signal' : 'primary'}>{locked ? lockNote
      : `For ${sequence}, lock occurs when the middle angle is ${sequence === 'ZXZ' ? '0° or ±180°' : '±90°'}. The rotation matrix remains valid there.`}</StatusBanner>
  </Bench>;
}

export function InterpolationLab() {
  const [start, setStart] = useState(170);
  const [end, setEnd] = useState(-170);
  const [negative, setNegative] = useState(false);
  const clock = useTimeline(0.5, 1, 0.05, start === end);
  const fraction = Math.round(clock.time * 100) / 100;
  const { paths, endQuaternion } = useMemo(() => yawPaths(start, end, negative), [start, end, negative]);
  const current = paths[Math.round(fraction * 100)];
  const span = Math.abs(end - start);
  const shortSpan = Math.min(span, 360 - span);
  const traces = [
    { key: 'short', name: 'Quaternion SLERP', tone: tone.lime, pattern: 'solid' },
    { key: 'raw', name: 'Raw-angle blend', tone: tone.teal, pattern: 'dashed' },
  ];
  return <Bench controls={<>
    <Slider name="Start yaw (°)" min={-180} max={180} value={start} onChange={v => { clock.pause(); setStart(v); }} />
    <Slider name="End yaw (°)" min={-180} max={180} value={end} onChange={v => { clock.pause(); setEnd(v); }} />
    <Slider name="Elapsed fraction" min={0} max={1} step={0.01} value={fraction} onChange={clock.seek} />
    <ChipToggle label="Flip end quaternion sign" checked={negative} onChange={v => { clock.pause(); setNegative(v); }} />
  </>} metrics={[
    ['End quaternion (w, x, y, z)', tuple(endQuaternion, 3)],
    ['Interpolated quaternion', tuple(current.q, 3)],
    ['SLERP direction (x, y)', tuple(current.short.slice(0, 2))],
    ['Raw blend yaw', current.yaw.toFixed(1) + '°'],
  ]} takeaway={span === 180 ? 'At a half turn two equally short paths tie. The endpoints alone cannot select one.'
    : `SLERP turns through ${shortSpan}° and the raw yaw blend through ${span}°. Reversing the quaternion sign preserves the physical orientation.`}
    notes="Both turns are about fixed +z. The square marks the start and the ring marks the end. Each spoke shows the current heading. The graph tracks its x component.">
    <StagePair>
      <PlotStage formula="Yaw paths" status={shortSpan + '° vs ' + span + '°'}>
        <Axes label="Yaw interpolation comparison using projections of the rotated +x axis" xLabel="x component" yUnit="y component"
          xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xDomain={[-1.15, 1.15]} yDomain={[-1.15, 1.15]} square fitContainer>
          {(x, y) => <>
            <circle cx={x(0)} cy={y(0)} r={x(1) - x(0)} fill="none" stroke={tone.muted} strokeDasharray="2 4" />
            {traces.map(({ key, tone: color }, index) => <g key={key} stroke={color} strokeDasharray={index ? '5 4' : undefined}>
              <polyline points={paths.map(p => x(p[key][0]) + ',' + y(p[key][1])).join(' ')}
                strokeWidth={index ? 3 : 5} fill="none" />
              <line x1={x(0)} y1={y(0)} x2={x(current[key][0])} y2={y(current[key][1])} strokeWidth={index ? 2 : 3} />
              <circle cx={x(current[key][0])} cy={y(current[key][1])} r={index ? 3 : 5} fill={color} stroke="none" />
            </g>)}
            <rect x={x(paths[0].short[0]) - 4} y={y(paths[0].short[1]) - 4} width="8" height="8" fill={tone.ink} />
            <circle cx={x(paths.at(-1).short[0])} cy={y(paths.at(-1).short[1])} r="6" stroke={tone.ink} strokeWidth="2" fill="none" />
          </>}
        </Axes>
      </PlotStage>
      <PlotStage formula="Heading projection" status={Math.round(fraction * 100) + '%'}>
        <Trace label="Rotated x component throughout both turns" xLabel="Elapsed fraction" yLabel="x component"
          xRange={[0, 1]} yRange={[-1.1, 1.1]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[-1, -0.5, 0, 0.5, 1]} cursor={fraction}
          lines={traces.map(line => ({ ...line, data: paths.map(p => [p.t, p[line.key][0]]) }))}
          markers={traces.map(({ key, tone }, i) => ({ at: [fraction, current[key][0]], tone, r: i ? 4 : 7 }))} />
      </PlotStage>
    </StagePair>
    <PlotStage formula="Stored end quaternion" status={negative ? 'Sign flipped' : 'Original sign'}
      captionLeft="A turn about fixed +z leaves the x and y entries zero. The markers show the signed values before interpolation aligns the endpoints.">
      <Components label="Scalar and z components of the stored endpoint before SLERP aligns signs"
        limit={1} unit="Quaternion components" digits={3}
        rows={[[ 'Scalar w', endQuaternion[0], tone.blue ], [ 'Axis z', endQuaternion[3], tone.teal ]]} />
    </PlotStage>
    <Playback playhead={clock} readout={'Fraction ' + fraction.toFixed(2)} />
  </Bench>;
}
