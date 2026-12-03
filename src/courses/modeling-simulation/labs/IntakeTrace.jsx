import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { intakeTrace, simulateIntake } from './models.js';

export default function IntakeTrace() {
  const [bays, setBays] = useState(1);
  const { trucks, maxWait } = simulateIntake(intakeTrace.arrivals, intakeTrace.durations, bays);

  return (
    <>
      <Slider name="Staffed bays" value={bays} min={1} max={2} onChange={setBays} />
      <Axes label={'Waiting and service intervals by vehicle with ' + bays + (bays === 1 ? ' bay' : ' bays')}
        xLabel="Time (s)" yLabel="Vehicle" xDomain={[0, 200]} yDomain={[0.6, 4.4]}
        xTicks={[0, 50, 100, 150, 200]} yTicks={[1, 2, 3, 4]} square>
        {(x, y) => trucks.map(({ arrival, start, finish, bay }, index) => (
          <g key={index} transform={'translate(0 ' + y(index + 1) + ')'}>
            <title>{'Vehicle ' + (index + 1) + ', arrival ' + arrival + ' s, start ' + start +
              ' s, finish ' + finish + ' s, bay ' + bay}</title>
            <line x1={x(arrival)} x2={x(start)} stroke={color.muted} strokeWidth="3" strokeDasharray="3 2" />
            <line x1={x(start)} x2={x(finish)} stroke={bay === 1 ? color.lime : color.teal} strokeWidth="5" />
            <text x={x(start) + 4} y={-7} fill="var(--text)" fontSize="11">{'Bay ' + bay}</text>
            <circle cx={x(arrival)} r="2" fill="var(--text)" />
          </g>
        ))}
      </Axes>
      <Legend items={[
        ['Wait (dashed)', color.muted], ['Service in bay 1', color.lime], ['Service in bay 2', color.teal],
      ]} />
      <Metrics items={[
        ['Longest wait', maxWait + ' s'],
        ...trucks.map(({ wait }, index) => ['Vehicle ' + (index + 1) + ' wait', wait + ' s']),
      ]} />
      <p className="lab-caption">Four scheduled arrivals, an empty start, unlimited waiting room and identical bays.
        The dot is arrival. The first available bay serves the earliest waiting truck through completion.</p>
    </>
  );
}
