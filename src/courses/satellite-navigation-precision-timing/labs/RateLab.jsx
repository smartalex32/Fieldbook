import React, { useState } from 'react';
import { PlaybackBar, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { RateTrace } from '../figures/timing.jsx';
import { clockOffset } from './observations.js';
import { signed, Slider, unit } from './views.jsx';
import Experiment from './Experiment.jsx';

export default function RateLab({ seconds, rate }) {
  const [gain, setGain] = useState(rate);
  const clock = usePlayhead({ initial: seconds, duration: 120, rate: 12, step: 10 });
  const t = Math.round(clock.time * 2) / 2;
  const offset = clockOffset(t, gain);
  return (
    <Experiment
      title="Clock offset"
      height={284}
      status={signed(offset, 1) + ' ns'}
      description={'After ' + t + ' seconds the clock offset is ' + signed(offset, 1) + ' nanoseconds.'}
      controls={
        <>
          <Slider
            name="Clock rate difference"
            value={gain}
            onChange={setGain}
            min={-5}
            max={5}
            format={(v) => signed(v) + ' ppb'}
          />
          <Slider name="Elapsed time" value={t} onChange={clock.seek} min={0} max={120} step={0.5} format={unit('s')} />
          <PlaybackBar
            playing={clock.playing}
            onTogglePlay={clock.toggle}
            onStep={clock.step}
            onReset={clock.reset}
            stepLabel="+10 s"
          />
        </>
      }
      result={
        gain === 0
          ? 'Matching rates preserve the initial offset.'
          : gain < 0
            ? 'The clock falls further behind as time passes.'
            : 'The clock crosses zero after ' + Number((35 / gain).toFixed(2)) + ' s. It keeps gaining after that.'
      }
      items={[
        ['Start', '−35 ns'],
        ['Change', signed(t * gain, 1) + ' ns'],
        ['Offset', signed(offset, 1) + ' ns'],
      ]}
    >
      <RateTrace rate={gain} time={t} />
    </Experiment>
  );
}
