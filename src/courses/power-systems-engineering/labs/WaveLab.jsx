import React, { useState } from 'react';
import { waveformCase } from './steady-state.js';
import { angleText, c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, Phasor, Playback, PlotStage, samples, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const shown = { volts: 1, amps: 0.7 };

function Dial({ turned, lag }) {
  return <Drawing height={250} maxWidth={440} label={`Two arrows turn together. The current arrow is ${Math.abs(lag)} degrees ${lag < 0 ? 'ahead of' : 'behind'} the voltage arrow.`}>
    {width => {
      const [x, y, r] = [width / 2, 122, 84];
      const height = deg => y - r * Math.sin(deg * Math.PI / 180);
      const [v, i] = [90 + turned, 90 + turned - lag];
      const tip = (deg, size) => [x + size * r * Math.cos(deg * Math.PI / 180), y + (height(deg) - y) * size];
      const [vx, vy] = tip(v, shown.volts);
      const [ix, iy] = tip(i, shown.amps);
      return <>
        <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.4" /><path d={`M${x - r - 12} ${y}H${width - 10}`} stroke={c.axis} strokeWidth="1.2" />
        <path d={`M${vx} ${vy}H${width - 10}`} stroke={tone.voltage} strokeWidth="1.4" strokeDasharray="4 4" /><path d={`M${ix} ${iy}H${width - 10}`} stroke={tone.current} strokeWidth="1.4" strokeDasharray="4 4" />
        <circle cx={width - 10} cy={vy} r="5" fill={tone.voltage} /><circle cx={width - 10} cy={iy} r="4" fill={tone.current} />
        <Phasor cx={x} cy={y} r={r} deg={v} color={tone.voltage} width={4} /><Phasor cx={x} cy={y} r={r * shown.amps} deg={i} color={tone.current} width={3.4} dash="7 4" />
        <Note x={width / 2} y={238}>both turn counterclockwise</Note>
      </>;
    }}
  </Drawing>;
}

function Waves({ wave, time }) {
  return <Drawing height={250} maxWidth={440} label={`Voltage and current against time. Each voltage peak comes ${Math.abs(wave.lagMs).toFixed(2)} milliseconds ${wave.lagMs < 0 ? 'after' : 'before'} the nearest current peak.`}>
    {width => <FigurePlot x={16} y={38} w={width - 30} h={168} xDomain={[0, 25]} yDomain={[-1, 1]} xTicks={[0, 5, 10, 15, 20, 25]} xLabel="Time (ms)">{(px, py) => <>
      <path d={`M${px(0)} ${py(0)}H${px(25)}`} stroke={c.axis} strokeWidth="1.2" />
      <Curve points={samples(t => shown.volts * wave.sample(t).volts / wave.peakVolts, 0, 25, 160)} px={px} py={py} tone={tone.voltage} width={3} />
      <Curve points={samples(t => shown.amps * wave.sample(t).amps / wave.peakAmps, 0, 25, 160)} px={px} py={py} tone={tone.current} width={3} dash="7 4" />
      <path d={`M${px(time)} ${py(1) - 6}V${py(-1)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="4 3" />
      <circle cx={px(time)} cy={py(wave.sample(time).volts / wave.peakVolts)} r="5" fill={tone.voltage} /><circle cx={px(time)} cy={py(shown.amps * wave.sample(time).amps / wave.peakAmps)} r="4" fill={tone.current} />
      <path d={`M${px(wave.periodMs)} ${py(1) - 8}v8`} stroke={tone.voltage} strokeWidth="2" /><Mark x={Math.min(px(wave.periodMs), width - 40)} y={py(1) - 14}>one cycle</Mark>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function WaveLab() {
  const [frequency, setFrequency] = useState(60);
  const [lag, setLag] = useState(30);
  const clock = usePlayhead({ duration: 25, rate: 4, step: 1, initial: 2 });
  const wave = waveformCase(frequency, lag);
  return <Lab caption="Each arrow is a phasor. Its height at any moment is the value of its wave, so one full turn draws one cycle. The angle between the arrows never changes. The arrows have different lengths only so that you can tell them apart. Real sizes are in the readings.">
    <StagePair>
      <PlotStage formula="height of each tip"><Dial turned={360 * clock.time / wave.periodMs} lag={lag} /></PlotStage>
      <PlotStage formula="the same heights over time"><Waves wave={wave} time={clock.time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 1 ms" readout={`${clock.time.toFixed(1)} ms`} />
    <Legend items={[['Voltage (solid)', tone.voltage], ['Current (dashed)', tone.current]]} />
    <ControlGroup title="Two sine waves">
      <Slider name="Frequency" value={frequency} min={40} max={70} format={value => `${value} Hz`} onChange={setFrequency} />
      <Slider name="Current lag" value={lag} min={-75} max={75} step={5} format={angleText} onChange={setLag} />
    </ControlGroup>
    <Metrics items={[['Period', `${wave.periodMs.toFixed(2)} ms`], ['Time lag', `${signed(wave.lagMs, 2)} ms`], ['Voltage, 120 V RMS', `peak ${wave.peakVolts.toFixed(1)} V`], ['Current, 10 A RMS', `peak ${wave.peakAmps.toFixed(1)} A`]]} />
  </Lab>;
}
