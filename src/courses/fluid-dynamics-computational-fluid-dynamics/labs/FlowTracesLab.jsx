import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, CfdLab, Chart, Controls, ExactValues, PlaybackBar, PlotLine, PlotStage, SeriesKey, Takeaway, ink, samples, useStepper,
} from './LabParts.jsx';
import { traceHeights } from './flow-models.js';

const traces = [['Streamline', 'reference'], ['Pathline', 'model'], ['Streakline', 'secondary']];
const releases = samples(0, 3, 13);
const fieldX = [0.5, 1.25, 2, 2.75];


export default function FlowTracesLab() {
  const [time, setTime] = useState(2);
  const [acceleration, setAcceleration] = useState(0.5);
  const clock = useStepper({ value: time, onChange: setTime, min: 0.5, max: 3, rate: 0.5 });
  const ceiling = Math.max(1, Math.ceil(9 * acceleration * 2) / 2);
  const fieldY = [.2, .5, .8].map(f => f * ceiling);
  const positions = samples(0, time, 41);
  const dye = releases.filter(release => release <= time + 1e-9)
    .map(release => [time - release, acceleration * (time ** 2 - release ** 2) / 2]);
  const parcel = [time, acceleration * time ** 2 / 2];
  const slope = acceleration * time;
  return <CfdLab>
    <PlotStage formula="u = 1 m/s · v = a t" status={'t = ' + time.toFixed(2) + ' s'} statusLive={false}>
      <Chart label={'Streamline, pathline and streakline in the prescribed velocity field at ' + time.toFixed(2) +
        ' s, with current velocity arrows, the first parcel and dye released every quarter second'}
        xLabel="Downstream (m)" yLabel="Height (m)" xDomain={[0, 3]} yDomain={[0, ceiling]} xTicks={[0, 1, 2, 3]}
        height={380} yTicks={[0, ceiling / 2, ceiling]}>
        {(x, y) => {
          const dx = x(1) - x(0);
          const dy = y(0) - y(slope);
          const length = Math.hypot(dx, dy) || 1;
          return <>
            {fieldX.flatMap(px => fieldY.map(py => {
              const x1 = x(px);
              const y1 = y(py);
              return <g key={px + ':' + py} opacity="0.45">
                <Arrow x1={x1} y1={y1} x2={x1 + 24 * dx / length} y2={y1 - 24 * dy / length} color={ink.fluid} width={1.6} head={6.5} />
              </g>;
            }))}
            {traces.map(([name, tone], i) => <PlotLine key={name} name={name} tone={tone} x={x} y={y}
              points={positions.map(distance => [distance, traceHeights(time, acceleration, distance)[i]])} />)}
            {dye.map(([dx0, dy0], index) => <circle key={index} cx={x(dx0)} cy={y(dy0)} r="3.6"
              fill="var(--chart-violet)" stroke={ink.plot} strokeWidth="1.2" />)}
            <rect x={x(parcel[0]) - 5.5} y={y(parcel[1]) - 5.5} width="11" height="11"
              fill="var(--chart-primary)" stroke={ink.plot} strokeWidth="1.5" transform={`rotate(45 ${x(parcel[0])} ${y(parcel[1])})`} />
          </>;
        }}
      </Chart>
      <SeriesKey entries={[...traces, ['Dye parcels', 'dye'], ['First parcel', 'diamond']]} />
      <div className="cfd-stage-foot">
        <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle}
          onReset={() => { clock.pause(); setTime(0.5); }}
          readout={'Arrows show the field now · slope ' + slope.toFixed(2)} />
      </div>
    </PlotStage>
    <Controls>
      <Slider name="Observation time (s)" min={0.5} max={3} step={0.25} value={time} onChange={value => { clock.pause(); setTime(value); }}
        format={value => value.toFixed(2) + ' s'} />
      <Slider name="Vertical acceleration (m/s²)" min={0} max={0.75} step={0.05} value={acceleration}
        onChange={setAcceleration} format={value => value.toFixed(2) + ' m/s²'} />
    </Controls>
    <Takeaway>The streamline follows the arrows at the selected time. The diamond marks the first parcel. Its pathline records how it moved as the flow changed. The dots mark dye released at the origin every quarter second. They trace the streakline. {acceleration === 0 ? 'The vertical speed is zero, so the three lines coincide.' : 'The field tilts as time passes, so earlier parcels followed a different slope.'}</Takeaway>
    <p className="lab-caption">Analytical teaching field. Horizontal speed is 1 m/s everywhere. Vertical speed increases uniformly in time. The height scale changes with acceleration and stays fixed during playback. These are prescribed curves with no wall or dye diffusion.</p>
    <ExactValues label="Heights along the three exact traces" columns={['Downstream (m)', ...traces.map(([name]) => name + ' (m)')]}
      rows={[0, time / 2, time].map(distance => [distance.toFixed(3), ...traceHeights(time, acceleration, distance).map(value => value.toFixed(4))])} />
  </CfdLab>;
}
