import React, { useState } from 'react';
import { feedbackResponse } from './models.js';
import SecondOrder from './SecondOrder.jsx';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, Segmented, Slider, StagePair, tone } from './LabParts.jsx';

const decades = [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']];

function Step({ result }) {
  const at = result.closedTimeConstant;
  const there = result.finalSpeed * (1 - Math.exp(-1));
  return <Drawing height={260} maxWidth={620} label="Closed-loop step response to a one metre per second reference">
    {width => <FigurePlot x={44} y={32} w={width - 60} h={176} xDomain={[0, 8]} yDomain={[0, 1.15]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 0.5, 1]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(8)} y1={py(1)} y2={py(1)} stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="6 4" />
      <path d={`M${px(0)} ${py(there)}H${px(at)}V${py(0)}`} fill="none" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="4 3" />
      <Curve points={result.step} px={px} py={py} width={3} />
      <circle cx={px(at)} cy={py(there)} r="5.5" fill={tone.sensed} />
      <Label x={px(at) + 12} y={py(there) + 16} anchor="start" size={13} tone={tone.sensed}>63% of the way</Label>
      <Arrow x1={px(7.4)} y1={py(1)} x2={px(7.4)} y2={py(result.finalSpeed)} color={tone.fault} width={2.2} doubleEnded head={6} />
      <Label x={px(7.4) - 9} y={(py(1) + py(result.finalSpeed)) / 2 + 4} anchor="end" size={13} tone={tone.fault}>error left</Label>
    </>}</FigurePlot>}
  </Drawing>;
}

function Bode({ result, phase }) {
  const mark = result.phaseMargin === null ? null : Math.log10(result.crossover);
  const [label, domain, ticks, yLabel] = phase
    ? ['Bode phase of the open-loop return ratio', [-190, 0], [0, -60, -90, -180], 'Phase (degrees)']
    : ['Bode magnitude of the open-loop return ratio', [-60, 20], [-60, -40, -20, 0, 20], 'Loop size (dB)'];
  return <Drawing height={236} maxWidth={440} label={label}>
    {width => <FigurePlot x={50} y={32} w={width - 68} h={150} xDomain={[-2, 2]} yDomain={domain} xTicks={decades} yTicks={ticks} yLabel={yLabel} xLabel="Frequency (rad/s)">{(px, py) => <>
      <line x1={px(-2)} x2={px(2)} y1={py(phase ? -180 : 0)} y2={py(phase ? -180 : 0)} stroke={phase ? tone.fault : tone.wanted} strokeWidth="2" strokeDasharray="6 4" />
      {mark !== null && <line x1={px(mark)} x2={px(mark)} y1="32" y2="182" stroke={tone.sensed} strokeWidth="1.8" strokeDasharray="4 3" />}
      <Curve points={result.frequency.map(row => [row.decade, phase ? row.phaseDegrees : row.magnitudeDb])} px={px} py={py} width={3} />
      {mark !== null && !phase && <><circle cx={px(mark)} cy={py(0)} r="5.5" fill={tone.sensed} /><Label x={px(mark) + (px(mark) > width - 100 ? -10 : 10)} y={py(0) + (px(mark) > width - 100 ? 20 : -8)} anchor={px(mark) > width - 100 ? 'end' : 'start'} size={13} tone={tone.sensed}>size is 1</Label></>}
      {mark !== null && phase && <>
        <Arrow x1={px(mark)} y1={py(result.phaseMargin - 180) + 4} x2={px(mark)} y2={py(-180)} color={tone.sensed} width={2.8} doubleEnded head={7} />
        <Label x={px(mark) - 9} y={py(-140)} anchor="end" size={13} tone={tone.sensed}>{`margin ${result.phaseMargin.toFixed(0)}°`}</Label>
      </>}
    </>}</FigurePlot>}
  </Drawing>;
}

export default function Feedback({ showBode = true }) {
  const [tau, setTau] = useState(1);
  const [gain, setGain] = useState(2);
  const [order, setOrder] = useState(1);
  const result = feedbackResponse(tau, gain);
  const choice = !showBode && <Segmented label="Kind of system" value={order} onChange={setOrder} options={[[1, 'First-order drive in a loop'], [2, 'Second-order system']]} />;
  if (order === 2) return <Lab caption="Lower the damping ratio and the output passes its final value and swings back. Raise it to 1 and the overshoot is gone. Go well above 1 and the output creeps. The natural frequency only stretches or squeezes the same shape in time.">{choice}<SecondOrder /></Lab>;
  return <Lab caption={showBode
    ? 'First find where the loop size falls to 1, which is 0 dB. Then read the phase at the same frequency. The distance down to −180° is the phase margin. If the loop never starts above 1, there is no crossing and no phase margin to read.'
    : 'More gain does two things at once. The speed gets closer to the wanted 1 m/s, and it gets there sooner. With this controller some error is always left.'}>
    {choice}
    <PlotStage formula="speed after a step to 1 m/s"><Step result={result} /></PlotStage>
    {showBode && <StagePair>
      <PlotStage formula="① size around the loop"><Bode result={result} /></PlotStage>
      <PlotStage formula="② lag around the loop"><Bode result={result} phase /></PlotStage>
    </StagePair>}
    <Legend items={[['Response', tone.body], ['Wanted speed or 0 dB', tone.wanted, 'dashed'], ['Point to read', tone.sensed]].map((item, i) => i === 1 && !showBode ? ['Wanted speed', ...item.slice(1)] : item)} />
    <ControlGroup title="Loop">
      <Slider name="Plant time constant" value={tau} min={0.25} max={3} step={0.25} onChange={setTau} format={inUnit('s')} />
      <Slider name="Proportional loop gain" value={gain} min={0.5} max={6} step={0.25} onChange={setGain} format={value => value.toFixed(2)} />
    </ControlGroup>
    <Metrics items={[
      ['Final output', inUnit('m/s', 3)(result.finalSpeed)],
      ['Closed-loop time constant', inUnit('s', 3)(result.closedTimeConstant)],
      ...(showBode ? [
        ['Gain crossover', result.crossover === null ? 'No crossing' : inUnit('rad/s', 3)(result.crossover)],
        ['Phase margin', result.phaseMargin === null ? 'None: no crossing above zero frequency' : `${result.phaseMargin.toFixed(1)}°`],
        ['Gain margin', 'No limit: the phase never reaches −180°'],
      ] : []),
    ]} />
  </Lab>;
}
