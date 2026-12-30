import React, { useState } from 'react';
import { StagePair, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Bench, Schematic, Trace, tone } from '../../../components/lab/Apparatus.jsx';
import { Fork, Windings, Clip, Samples, Drive } from '../figures/experiments.jsx';
import { fork, transformer, limiter, sampledTone, switchDrive } from './models.js';

const experiments = {
  fork: {
    initial: 2, min: 1, max: 6, step: 1, name: 'Second resistance', unit: 'kΩ', solve: fork, View: Fork,
    read: s => [['First branch', '6 mA'], ['Second branch', s.second.toFixed(2)+' mA'], ['Source current', s.total.toFixed(2)+' mA']],
    explain: s => 'The first branch stays at 6 mA because it still has 6 V across 1 kΩ. The second takes '+s.second.toFixed(2)+' mA, so the first branch and the source carry different currents.',
    note: 'Thicker arrows show larger currents on the same scale. The source supplies the sum of the two branch currents.',
  },
  turns: {
    initial: 3, min: 1, max: 6, step: 1, name: 'Primary turns per secondary turn', unit: 'to 1', solve: transformer, View: Windings,
    read: s => [['Secondary voltage', s.secondary.toFixed(2)+' V'], ['Load current', s.outputCurrent.toFixed(3)+' A'],
      ['Source current', s.inputCurrent.toFixed(3)+' A'], ['Power on each side', s.power.toFixed(2)+' W']],
    explain: s => 'The secondary gets '+s.secondary.toFixed(2)+' V. Doubling the turns ratio halves its voltage and current, so a fixed resistor receives a quarter of the power.',
    note: 'Count the arcs on each side. Dots give matching voltage polarities. The arrows mark positive reference directions for current.',
  },
  clip: {
    initial: 2, min: 0, max: 3.3, step: .1, name: 'Input voltage', unit: 'V', solve: limiter, View: Clip,
    read: s => [['Output voltage', s.output.toFixed(1)+' V'], ['Resistor drop', (s.input-s.output).toFixed(1)+' V'], ['Diode current', s.milliamps.toFixed(1)+' mA']],
    explain: s => s.milliamps>0 ? 'The diode conducts. The resistor takes the extra '+s.milliamps.toFixed(1)+' V.' : 'The diode carries no current. The output follows the input.',
    note: 'The dot tracks the transfer curve. The bend marks the assumed 0.7 V threshold.',
    Plot: ({state}) => <Trace label="Output of the diode limiter" xLabel="Input (V)" yLabel="Output (V)"
      xRange={[0,3.3]} xTicks={[0,.7,2,3.3]} yRange={[0,1]} yTicks={[0,.7,1]}
      lines={[{name:'Output',data:[0,.7,3.3].map(v=>[v,limiter(v).output]),tone:tone.teal}]}
      markers={[{at:[state.input,state.output],tone:tone.ink}]} />,
  },
  sampling: {
    initial: 80, min: 60, max: 160, step: 5, name: 'Sample rate', unit: 'Hz', solve: sampledTone, View: Samples,
    read: s => [['Sample spacing', (1000/s.rate).toFixed(3)+' ms'], ['Half the rate', s.rate/2+' Hz'], ['Apparent tone', s.apparent+' Hz']],
    explain: s => s.rate<100 ? 'Both curves pass through every sample. The lower frequency '+s.apparent+' Hz can masquerade as the original.' :
      s.rate===100 ? 'The samples alternate between the two extremes. This boundary case depends on phase. A sine starting at zero would give all zero samples.' :
      'The 50 Hz tone is below half the sample rate. Its apparent frequency stays at 50 Hz.',
    note: 'The dots show the first 50 ms. The ring marks the original tone. Below 100 samples per second the arrow reflects it across half the sample rate to the lowest matching frequency. Its height does not estimate signal strength.',
    Plot: ({state}) => <Trace label={`Original tone at 50 Hz, half rate at ${state.rate/2} Hz and apparent tone at ${state.apparent} Hz`} xLabel="Frequency (Hz)" yLabel="Relative height"
      xRange={[0,80]} xTicks={[0,20,40,60,80]} yRange={[0,1.2]} yTicks={[0,1]}
      lines={[{name:'Apparent tone',data:[[state.apparent,0],[state.apparent,1]],tone:tone.teal},
        {name:'Original tone',data:[[50,0],[50,1]],tone:tone.blue,pattern:'dashed'}]}
      overlay={(x,y)=><>
        <circle cx={x(50)} cy={y(1)} r="7" stroke={tone.blue} strokeWidth="2" fill="none" />
        {state.rate<100 && <Arrow x1={x(50)} y1={y(.65)} x2={x(state.apparent)} y2={y(.65)} color={tone.blue} head={7} />}
      </>}
      limits={[{name:'Half the sample rate',vertical:true,value:state.rate/2,tone:tone.amber}]}
      markers={[{at:[state.apparent,1],tone:tone.ink}]} />,
  },
  buck: {
    initial: .66, min: .2, max: .9, step: .01, name: 'On fraction', unit: '', solve: switchDrive, View: Drive,
    read: s => [['On time', Math.round(s.duty*100)+'%'], ['Off time', Math.round(s.off*100)+'%'], ['Mean voltage', s.average.toFixed(2)+' V']],
    explain: s => 'At 5 V for '+Math.round(s.duty*100)+'% of each cycle and zero for the rest, the switch node averages '+s.average.toFixed(2)+' V.',
    note: 'The dashed line shows the mean over a whole cycle. The solid line shows the voltage before smoothing.',
  },
};

export default function Experiments({ experiment }) {
  const { initial, min, max, step, name, unit, solve, View, Plot, read, explain, note } = experiments[experiment];
  const [value, setValue] = useState(initial);
  const state = solve(value);
  const reading = explain(state);
  const scene = <PlotStage><Schematic height={250} label={reading}>
    <View state={state} currents />
  </Schematic></PlotStage>;
  return <Bench metrics={read(state)} takeaway={reading} notes={note}
    controls={<Slider name={name} min={min} max={max} step={step} value={value} onChange={setValue}
      format={n => Number(n.toFixed(2))+' '+unit} />}>
    {Plot ? <StagePair>{scene}<PlotStage><Plot state={state} /></PlotStage></StagePair> : scene}
  </Bench>;
}
