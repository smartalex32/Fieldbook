import React, { useState } from 'react';
import { PlaybackBar, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import Clock from '../figures/clock.jsx';
import Experiment from './Experiment.jsx';
import { ellipseReading } from './orbit-geometry.js';
import { RAD } from './orbit-model.js';

export default function EllipseClockLab() {
  const [e, setE] = useState(0.25);
  const clock = usePlayhead({ initial: 0.25, duration: 1, rate: 0.08, step: 0.25 });
  const f = Math.round(clock.time * 100) / 100;
  const reading = ellipseReading(f, e);
  const { x, y, E, mean, angle } = reading;
  const both = value => value.toFixed(4)+' rad · '+(value/RAD).toFixed(1)+'°';
  const position = '(' + Math.round(x) + ', ' + Math.round(y) + ') km';
  return <Experiment title="Orbit plane" height={374} status={position}
    description={'Clock, helper circle and craft at ' + position + ' from Earth.'}
    controls={<>
      <Slider name="Eccentricity" min={0} max={0.35} step={0.01} value={e} format={v => v.toFixed(2)} onChange={value => { clock.seek(f); setE(value); }} />
      <Slider name="Fraction of period" min={0} max={1} step={0.01} value={f} format={v => v.toFixed(2)} onChange={clock.seek} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="+¼ period" />
    </>}
    result={(Math.abs(E - mean) < 1e-9 ? 'All three directions agree.' : 'The hollow ring on the circle is ' + (E > mean ? 'ahead of' : 'behind') + ' the clock hand. The craft lies directly above or below the ring.') + ' The circle keeps a radius of 10,000 km.'}
    items={[['Clock angle M', both(mean)], ['Helper angle E', both(E)], ['Angle from Earth', both(angle)]]}>
    <Clock reading={reading} />
  </Experiment>;
}
