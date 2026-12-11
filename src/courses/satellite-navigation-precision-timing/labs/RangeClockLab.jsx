import React, { useState } from 'react';
import { rangeReading } from './models.js';
import { ExactValues, Lab, Metrics, Plot, signed, Slider, unit } from './views.jsx';

export default function RangeClockLab({ flightMs = 70, offsetNs = 100 }) {
  const initial = rangeReading(flightMs, offsetNs);
  const [flight, setFlight] = useState(initial ? flightMs : 70);
  const [offset, setOffset] = useState(initial ? offsetNs : 100);
  const reading = rangeReading(flight, offset);
  const xTicks = [-200, -100, 0, 100, 200];
  const truth = value => rangeReading(flight, value).clockM;
  return <Lab controls={<>
    <Slider name="One-way flight time" value={flight} onChange={setFlight}
      min={60} max={90} format={unit('ms')} />
    <Slider name="Receiver clock offset" value={offset} onChange={setOffset}
      min={-200} max={200} format={value => signed(value) + ' ns'} />
  </>}>
    <Metrics items={[
      ['Geometric range', reading.geometricM.toFixed(2) + ' m'],
      ['Clock contribution', signed(reading.clockM, 4) + ' m'],
      ['Synthetic pseudorange', reading.observedM.toFixed(4) + ' m'],
    ]} />
    <Plot label="Clock contribution in metres by signed receiver offset, with the selected model point"
      xLabel="Clock offset (ns)" yLabel="Added range (m)"
      xDomain={[-200, 200]} yDomain={[-60, 60]} xTicks={xTicks} yTicks={[-60, -30, 0, 30, 60]}>
      {(x, y) => <>
        <line className="station-reference" x1={x(-200)} y1={y(truth(-200))}
          x2={x(200)} y2={y(truth(200))} />
        <circle className="station-model-point" cx={x(offset)} cy={y(reading.clockM)} r="5" />
      </>}
    </Plot>
    <ExactValues columns={['Term', 'Value']} rows={[
      ['One-way flight', flight + ' ms'],
      ['Receiver offset', signed(offset) + ' ns'],
      ['Geometric range', reading.geometricM.toFixed(6) + ' m'],
      ['Clock contribution', signed(reading.clockM, 7) + ' m'],
      ['Synthetic pseudorange', reading.observedM.toFixed(7) + ' m'],
    ]} />
    <p className="lab-caption">The line is the analytical clock contribution at exact vacuum light speed. The hollow circle marks the current model reading. The controlled flight and offset are synthetic. The satellite clock, atmospheric delay and hardware effects are held at zero.</p>
  </Lab>;
}
