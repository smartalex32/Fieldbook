import React, { useState } from 'react';
import { PlaybackBar, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Drift } from '../figures/assurance.jsx';
import { inertialGap } from './assurance.js';
import { signed, Slider, unit } from './views.jsx';
import Experiment from './Experiment.jsx';

export default function MotionLab({ seconds, bias }) {
  const [error, setError] = useState(bias);
  const clock = usePlayhead({ initial: seconds, duration: 30, rate: 3, step: 5 });
  const t = Math.round(clock.time);
  const { velocity, drift } = inertialGap(t, error);
  return (
    <Experiment
      title="Position drift"
      status={signed(drift, 3) + ' m'}
      height={423}
      description={
        'The signed area under the velocity error for ' + t + ' seconds gives ' + signed(drift, 3) + ' m of drift.'
      }
      controls={
        <>
          <Slider name="Time without a fix" min={0} max={30} value={t} onChange={clock.seek} format={unit('s')} />
          <Slider
            name="Acceleration bias"
            min={-0.05}
            max={0.05}
            step={0.01}
            value={error}
            onChange={setError}
            format={(v) => signed(v, 2) + ' m/s²'}
          />
          <PlaybackBar
            playing={clock.playing}
            onStep={clock.step}
            onTogglePlay={clock.toggle}
            onReset={clock.reset}
            stepLabel="+5 s"
          />
        </>
      }
      result={
        (drift === 0
          ? 'There is no accumulated error.'
          : drift < 0
            ? 'Area below zero gives westward drift.'
            : 'Area above zero gives eastward drift.') +
        ' The velocity scale stays fixed from −1.5 to +1.5 m/s. The position ruler widens beyond 5 m of drift.'
      }
      items={[
        ['Velocity error', signed(velocity, 2) + ' m/s'],
        ['Position error', signed(drift, 3) + ' m'],
      ]}
    >
      <Drift live area bias={error} time={t} />
    </Experiment>
  );
}
