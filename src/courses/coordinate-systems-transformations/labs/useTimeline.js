import { useState } from 'react';
import { usePlayback } from '../../../components/lab/LabBench.jsx';

// The same value drives the original lesson slider, diagram and readouts.
// Playback covers the interval in eight seconds and pauses on manual input.
export function useTimeline(initial, end, step, disabled = false) {
  const [time, setTime] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const pause = () => setPlaying(false);
  const seek = value => {
    pause();
    setTime(value);
  };
  usePlayback({
    playing: playing && !disabled,
    onTick: dt => {
      const next = time + dt * end / 8;
      if (next >= end) seek(end);
      else setTime(next);
    },
  });
  return {
    time, seek, playing, disabled, pause,
    reset: () => seek(0),
    step: () => seek(time >= end ? step : Math.min(end, time + step)),
    toggle: () => {
      if (time >= end) setTime(0);
      setPlaying(!playing);
    },
  };
}
