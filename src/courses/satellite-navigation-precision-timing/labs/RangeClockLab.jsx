import React, { useState } from 'react';
import { usePlayhead } from '../../../components/lab/LabBench.jsx';
import { ClockInset, Trip } from '../figures/receiving.jsx';
import { rangeReading } from './models.js';
import { ExactValues, PlaybackBar, signed, Slider, unit } from './views.jsx';
import Experiment from './Experiment.jsx';

export default function RangeClockLab({ flightMs, offsetNs }) {
  const [flight, setFlight] = useState(flightMs);
  const [offset, setOffset] = useState(offsetNs);
  const reading = rangeReading(flight, offset);
  const clock = usePlayhead({ duration: 1, initial: 1, rate: 0.25, step: 0.1 });
  const effect =
    offset === 0
      ? 'Both clocks agree.'
      : offset > 0
        ? 'The receiver reads late, so the apparent path is longer.'
        : 'The receiver reads early, so the apparent path is shorter.';
  return (
    <>
      <Experiment
        title="Clock contribution"
        status={signed(reading.clockM, 2) + ' m'}
        height={418}
        description={
          'One trip takes ' + flight + ' ms. The enlarged arrival ruler shows an offset of ' + signed(offset) + ' ns.'
        }
        controls={
          <>
            <Slider
              name="Receiver clock offset"
              value={offset}
              onChange={setOffset}
              min={-200}
              max={200}
              format={(v) => signed(v) + ' ns'}
            />
            <Slider name="One-way flight time" value={flight} onChange={setFlight} min={60} max={90} format={unit('ms')} />
            <PlaybackBar
              playing={clock.playing}
              onStep={clock.step}
              onReset={clock.reset}
              onTogglePlay={clock.toggle}
              readout={(clock.time * flight).toFixed(1) + ' of ' + flight + ' ms'}
              stepLabel="10% of trip"
            />
          </>
        }
        result={
          effect + ' The arrival ruler shows the final reading for this trip in a vacuum with an exact satellite clock.'
        }
        items={[
          ['Geometric range', reading.geometricM.toFixed(2) + ' m'],
          ['Clock contribution', signed(reading.clockM, 4) + ' m'],
          ['Pseudorange', reading.observedM.toFixed(4) + ' m'],
        ]}
      >
        <Trip flight={flight} progress={clock.time} />
        <g transform="translate(0 201)">
          <ClockInset offset={offset} />
        </g>
      </Experiment>
      <ExactValues
        columns={['Term', 'Value']}
        rows={[
          ['One-way flight', flight + ' ms'],
          ['Receiver offset', signed(offset) + ' ns'],
          ['Geometric range', reading.geometricM.toFixed(6) + ' m'],
          ['Clock contribution', signed(reading.clockM, 7) + ' m'],
          ['Synthetic pseudorange', reading.observedM.toFixed(7) + ' m'],
        ]}
      />
    </>
  );
}
