import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { sensorTimeline, timelineTimes } from './models.js';
import './labs.css';

export default function TimelineLab() {
  const [step, setStep] = useState(5);
  const [delay, setDelay] = useState(5);
  const results = sensorTimeline(timelineTimes.slice(0, step), delay);
  const active = results.at(-1);

  return <div className="sensor-timeline">
    <Slider name="Arrival step" value={step} min={1} max={timelineTimes.length} onChange={setStep} />
    <Slider name="Watermark delay" value={delay} min={0} max={20} format={value => `${value} s`} onChange={setDelay} />
    <Axes square label="Event timestamp by arrival step. Circles are accepted and crosses are routed to correction. The dashed line shows the previous watermark when in range."
      xLabel="Event time (s)" xTicks={[0, 5, 10, 15, 20]} xDomain={[0, 20]}
      yLabel="Arrival step" yTicks={[1, 2, 3, 4, 5, 6]} yDomain={[0.5, 6.5]}>
      {(x, y, top, bottom) => <>
        <rect x={x(0)} y={top} width={x(10) - x(0)} height={bottom - top} fill={color.teal} opacity="0.09" />
        <line x1={x(10)} x2={x(10)} y1={top} y2={bottom} stroke={color.teal} strokeWidth="2" />
        {active.priorWatermark !== null && active.priorWatermark >= 0 &&
          <line x1={x(active.priorWatermark)} x2={x(active.priorWatermark)} y1={top} y2={bottom}
            stroke={color.amber} strokeWidth="2" strokeDasharray="4 4" />}
        {results.map((result, index) => {
          const cx = x(result.eventTime);
          const cy = y(index + 1);
          return result.late
            ? <path key={index} d={`M${cx - 4} ${cy - 4}l8 8m0 -8l-8 8`} stroke={color.amber} strokeWidth="2.5" />
            : <circle key={index} cx={cx} cy={cy} r="4.5" fill={color.lime} />;
        })}
      </>}
    </Axes>
    <div aria-live="polite"><Metrics items={[
      ['Event time', `${active.eventTime} s`],
      ['Window', `[${active.windowStart}, ${active.windowEnd}) s`],
      ['Watermark before', active.priorWatermark === null ? 'None' : `${active.priorWatermark} s`],
      ['Disposition', active.late ? 'Correction' : 'Accepted'],
    ]} /></div>
    <ol className="sensor-lab-trace" aria-label="Arrivals processed">
      {results.map((result, index) => <li key={index}>
        {result.eventTime} s → [{result.windowStart}, {result.windowEnd}) s · {result.late ? 'Correction' : 'Accepted'}
      </li>)}
    </ol>
    <p className="sensor-lab-note">One trace uses ten-second tumbling windows. A window closes if its end is at or before the watermark from earlier arrivals. The dashed line marks that watermark when it lies on the axis. Spark uses its own execution and operator rules.</p>
  </div>;
}
