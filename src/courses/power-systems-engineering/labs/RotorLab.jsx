import React, { useState } from 'react';
import { machineSpeed, turnsText } from './studies.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, Phasor, Playback, PlotStage, Segmented, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const span = 200;
const turns = (rpm, ms) => rpm / 60000 * ms;

function Machine({ speed, poles, time }) {
  const [field, rotor] = [turns(speed.fieldRpm, time), turns(speed.rotorRpm, time)];
  const behind = 360 * (field - rotor);
  return <Drawing height={256} maxWidth={440} label={`The magnetic field and the rotor after ${time} milliseconds. The rotor is ${turnsText(behind)} ${behind < 0 ? 'ahead' : 'behind'}.`}>
    {width => {
      const [x, y] = [width / 2, 116];
      const coils = Array.from({ length: poles * 3 }, (_, k) => k * 360 / (poles * 3));
      return <>
        <circle cx={x} cy={y} r="98" fill={c.axis} fillOpacity=".16" stroke={c.axis} strokeWidth="1.6" /><circle cx={x} cy={y} r="76" fill={c.plot} stroke={c.axis} strokeWidth="1.6" />
        {coils.map(at => <circle key={at} cx={x + 87 * Math.cos(at * Math.PI / 180)} cy={y + 87 * Math.sin(at * Math.PI / 180)} r={poles > 4 ? 5 : 7} fill={tone.voltage} fillOpacity=".25" stroke={tone.voltage} strokeWidth="1.6" />)}
        <circle cx={x} cy={y} r="50" fill={tone.current} fillOpacity=".14" stroke={tone.current} strokeWidth="2.2" />
        <Phasor cx={x} cy={y} r={72} deg={90 + 360 * field} color={tone.voltage} width={3.6} /><Phasor cx={x} cy={y} r={46} deg={90 + 360 * rotor} color={tone.current} width={5} /><circle cx={x} cy={y} r="5" fill={c.ink} />
        <Mark x={x} y={240}>{Math.abs(behind) < 0.5 ? 'field and rotor in line' : `rotor ${turnsText(behind)} ${behind < 0 ? 'ahead' : 'behind'}`}</Mark>
      </>;
    }}
  </Drawing>;
}

function Turns({ speed, time }) {
  const most = Math.max(turns(speed.fieldRpm, span), turns(speed.rotorRpm, span));
  const top = most <= 4 ? 4 : most <= 8 ? 8 : 16;
  return <Drawing height={256} maxWidth={440} label="Turns completed by the field and by the rotor over time.">
    {width => <FigurePlot x={44} y={34} w={width - 62} h={164} xDomain={[0, span]} yDomain={[0, top]} xTicks={[0, 100, 200]} yTicks={[0, top / 2, top]} xLabel="Time (ms)" yLabel="Turns completed">{(px, py) => <>
      <Curve points={[[0, 0], [span, turns(speed.fieldRpm, span)]]} px={px} py={py} tone={tone.voltage} width={3} dash="7 4" /><Curve points={[[0, 0], [span, turns(speed.rotorRpm, span)]]} px={px} py={py} tone={tone.current} width={3} />
      <path d={`M${px(time)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="4 3" /><circle cx={px(time)} cy={py(turns(speed.fieldRpm, time))} r="5" fill={tone.voltage} /><circle cx={px(time)} cy={py(turns(speed.rotorRpm, time))} r="5" fill={tone.current} />
      <Note x={px(span) - 4} y={py(0) - 10} anchor="end">{speed.fieldRpm === speed.rotorRpm ? 'no gap: they turn together' : 'the gap keeps growing'}</Note>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function RotorLab() {
  const [frequencyHz, setFrequency] = useState(60);
  const [poles, setPoles] = useState(4);
  const [slip, setSlip] = useState(3);
  const clock = usePlayhead({ duration: span, rate: 25, step: 10, initial: 100 });
  const speed = machineSpeed({ frequencyHz, poles, slip: slip / 100 });
  return <Lab caption="The small circles are the coils in the fixed stator. Their currents peak one after another, so the magnetic field sweeps round even though the coils stay still. Slip is how far the rotor falls behind, as a share of the field’s speed. The playback is 40 times slower than real life.">
    <StagePair>
      <PlotStage formula="looking along the shaft"><Machine speed={speed} poles={poles} time={clock.time} /></PlotStage>
      <PlotStage formula="turns over time"><Turns speed={speed} time={clock.time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 10 ms" readout={`${clock.time.toFixed(0)} ms`} />
    <Legend items={[['Magnetic field', tone.voltage], ['Rotor', tone.current]]} />
    <ControlGroup title="Machine">
      <Segmented label="Frequency" value={frequencyHz} onChange={setFrequency} options={[[50, '50 Hz'], [60, '60 Hz']]} />
      <Segmented label="Number of poles" value={poles} onChange={setPoles} options={[[2, '2 poles'], [4, '4 poles'], [6, '6 poles']]} />
      <Slider name="Slip" value={slip} min={-5} max={10} format={value => `${signed(value)}%`} onChange={setSlip} />
    </ControlGroup>
    <Metrics items={[['Field speed', `${speed.fieldRpm.toLocaleString('en-GB')} rev/min`], ['Rotor speed', `${Math.round(speed.rotorRpm).toLocaleString('en-GB')} rev/min`], ['The machine acts as', slip > 0 ? 'A motor' : slip < 0 ? 'A generator' : 'Neither: no torque']]} />
  </Lab>;
}
