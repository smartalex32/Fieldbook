import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, tone } from '../figures/parts.jsx';
import { energyBudget } from './energy-model.js';
import './emb-labs.css';

const chartYears = 10;
const microamps = value => value.toFixed(value < 100 ? 1 : 0) + ' µA';

function CurrentDrawing({ budget }) {
  const rows = [['Radio', budget.radio, tone.signal], ['Measure', budget.measure, tone.cpu], ['Sleep', budget.sleep, tone.wait]];
  return <Drawing height={204} label={`Average current ${microamps(budget.average)}: radio ${microamps(budget.radio)}, measuring ${microamps(budget.measure)}, sleep ${microamps(budget.sleep)}.`}>
    {width => {
      const x = value => 66 + value * (width - 86) / 700;
      const limit = x(budget.allowance);
      let start = 0;
      return <>
        {rows.map(([name, value, color], index) => {
          const from = start;
          start += value;
          const y = 32 + index * 32;
          return <g key={name}>
            <Label x={58} y={y + 16} anchor="end" size={13}>{name}</Label>
            <rect x={x(from)} y={y} width={Math.max(1.5, x(start) - x(from))} height="22" fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.6" />
            <line x1={x(start)} x2={x(start)} y1={y} y2={y + 54} stroke={c.muted} strokeWidth="1.2" strokeDasharray="3 3" />
          </g>;
        })}
        <Label x={58} y={144} anchor="end" size={13}>Total</Label>
        <rect x={x(0)} y="128" width={x(budget.average) - x(0)} height="22" fill={budget.average > budget.allowance ? tone.fault : tone.hardware} fillOpacity=".4" stroke={budget.average > budget.allowance ? tone.fault : tone.hardware} strokeWidth="2" />
        <line x1={limit} x2={limit} y1="24" y2="154" stroke={c.ink} strokeWidth="2.2" strokeDasharray="6 4" />
        <Label x={limit > width - 90 ? width - 8 : limit < 140 ? 66 : limit} y={16} anchor={limit > width - 90 ? 'end' : limit < 140 ? 'start' : 'middle'} size={13}>five-year limit</Label>
        <Axis x={x} y={156} ticks={[0, 200, 400, 600]} to={700} unit="average current (µA)" />
      </>;
    }}
  </Drawing>;
}

export default function EnergyLab() {
  const [sleepMicroamps, setSleepMicroamps] = useState(10);
  const [interval, setInterval] = useState(60);
  const [radioMs, setRadioMs] = useState(200);
  const [batteryAh, setBatteryAh] = useState(12);
  const budget = energyBudget({ sleepMicroamps, interval, radioSeconds: radioMs / 1000, batteryAh });
  const enough = budget.years >= 5;
  const years = budget.years > chartYears ? `over ${chartYears}` : budget.years.toFixed(1);
  const largest = ['radio', 'measure', 'sleep'].toSorted((a, b) => budget[b] - budget[a])[0];
  const share = Math.round(100 * budget[largest] / budget.average);
  const shownYears = Math.min(chartYears, budget.years);
  const left = batteryAh * (1 - shownYears / budget.years);
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula="where the current goes" status={microamps(budget.average) + ' on average'} tone={enough ? 'success' : 'danger'}>
        <CurrentDrawing budget={budget} />
      </PlotStage>
      <PlotStage formula="battery over the years" status={`${years} years`} tone={enough ? 'success' : 'danger'}>
        <Axes fitContainer height={210} label={`The battery starts with ${batteryAh} ampere-hours and lasts ${years} years.`} xLabel="Time in service (years)" yUnit="Charge left (Ah)"
          xDomain={[0, chartYears]} yDomain={[0, 20]} xTicks={[0, 2, 4, 5, 6, 8, 10]} compactXTicks={[0, 5, 10]} yTicks={[0, 5, 10, 15, 20]}>
          {(x, y, top, bottom) => <g>
            <path d={`M${x(0)} ${y(0)}V${y(batteryAh)}L${x(shownYears)} ${y(left)}V${y(0)}Z`} fill={enough ? tone.hardware : tone.fault} fillOpacity=".2" />
            <path d={`M${x(0)} ${y(batteryAh)}L${x(shownYears)} ${y(left)}`} stroke={enough ? tone.hardware : tone.fault} strokeWidth="3" />
            {budget.years <= chartYears && <circle cx={x(budget.years)} cy={y(0)} r="5" fill={enough ? tone.hardware : tone.fault} />}
            <line x1={x(5)} x2={x(5)} y1={top} y2={bottom} stroke={c.ink} strokeWidth="2.2" strokeDasharray="6 4" />
            <Label x={x(5) + 7} y={top + 12} anchor="start" size={13}>five years</Label>
          </g>}
        </Axes>
      </PlotStage>
      <Legend items={[['Radio', tone.signal, 'band'], ['Measuring', tone.cpu, 'band'], ['Sleep', tone.wait, 'band'], ['Five-year target', c.ink, 'dashed']]} />
      <ControlGroup title="How the node is used">
        <Slider name="Sleep current" value={sleepMicroamps} min={1} max={200} format={value => value + ' µA'} onChange={setSleepMicroamps} />
        <Slider name="Time between reports" value={interval} min={30} max={600} step={30} format={value => value + ' s'} onChange={setInterval} />
        <Slider name="Radio on for each report" value={radioMs} min={50} max={200} step={10} format={value => value + ' ms'} onChange={setRadioMs} />
        <Slider name="Usable battery charge" value={batteryAh} min={5} max={20} format={value => value + ' Ah'} onChange={setBatteryAh} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="emb-event">{`${{ radio: 'The radio', measure: 'Measuring', sleep: 'Sleep' }[largest]} takes ${share}% of the charge. ${enough ? 'The battery lasts the five years.' : 'The battery is flat before the five years are over.'}`}</p>
        <Metrics items={[['Average current', microamps(budget.average)], ['Charge needed for five years', budget.needAh.toFixed(2) + ' Ah'], ['Battery lasts', years + ' years']]} />
      </div>
      <p className="lab-caption">Each report needs the radio at 60 mA and measuring at 12 mA for 0.10 s. Usable charge is less than the figure printed on the battery.</p>
    </LabInstrument>
  );
}
