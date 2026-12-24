import React, { useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Case, Chart, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { calibration } from './foundation-models.js';

function CasesAndCut({ study, threshold }) {
  const rows = [
    ['really faulty', true, 76, study.falseNegative, 'missed', study.truePositive, 'caught'],
    ['really healthy', false, 162, study.trueNegative, 'left alone', study.falsePositive, 'false alarm'],
  ];
  return <Drawing height={266} maxWidth={460} label={`At threshold ${fixed(threshold)}: ${study.truePositive} caught, ${study.falseNegative} missed, ${study.falsePositive} false alarms, ${study.trueNegative} correctly left alone.`}>
    {width => {
      const px = value => 14 + value * (width - 28);
      const wrong = [study.falseNegative, study.falsePositive];
      return <>
        <rect x={px(threshold)} y="30" width={px(1) - px(threshold)} height="172" fill={tone.model} fillOpacity=".1" />
        <Label x={px(0)} y={20} anchor="start" size={13} tone={c.muted}>left alone</Label>
        <Label x={px(1)} y={20} anchor="end" size={13} tone={tone.model}>flagged</Label>
        {rows.map(([name, positive, y, left, leftName, right, rightName], row) => <g key={name}>
          <Label x={px(0)} y={y - 26} anchor="start" size={13} tone={positive ? tone.positive : tone.data}>{name}</Label>
          <Wire d={`M${px(0)} ${y}H${px(1)}`} tone={c.grid} />
          {study.cases.filter(item => item.positive === positive).map((item, index) => <g key={index}>
            <Case x={px(item.probability)} y={y} r={7} positive={positive} />
            {item.flagged !== positive && <circle cx={px(item.probability)} cy={y} r="12" fill="none" stroke={tone.error} strokeWidth="2.2" />}
          </g>)}
          <Label x={px(0)} y={y + 31} anchor="start" size={13} tone={row === 0 && wrong[0] ? tone.error : c.ink}>{`${left} ${leftName}`}</Label>
          <Label x={px(1)} y={y + 31} anchor="end" size={13} tone={row === 1 && wrong[1] ? tone.error : c.ink}>{`${right} ${rightName}${right === 1 || row === 0 ? '' : 's'}`}</Label>
        </g>)}
        <Wire d={`M${px(threshold)} 28V208`} tone={tone.limit} width={3.4} />
        <Wire d={`M${px(0)} 208H${px(1)}`} />
        {[0, 0.5, 1].map(value => <Label key={value} x={px(value)} y={226} size={13} mono tone={c.muted} anchor={value === 0 ? 'start' : value === 1 ? 'end' : 'middle'}>{value}</Label>)}
        <Label x={px(0.5)} y={252} size={13} tone={c.muted}>estimated chance of a fault</Label>
      </>;
    }}
  </Drawing>;
}

function Reliability({ bins }) {
  return <Drawing height={266} maxWidth={420} label={'Reliability in five equal ranges. ' + bins.map((bin, index) => bin
    ? `Range ${index + 1}: ${bin.count} machines, average forecast ${fixed(bin.predicted)}, share faulty ${fixed(bin.observed)}.` : `Range ${index + 1}: no machines.`).join(' ')}>
    {width => <Chart box={[36, 32, width - 14, 222]} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} yTicks={[0, 0.5, 1]} xLabel="average forecast in the range" yLabel="share that were faulty" clip={false}>
      {(x, y) => <>
        <Wire d={`M${x(0)} ${y(0)}L${x(1)} ${y(1)}`} dash="6 4" />
        {bins.map((bin, index) => bin && <g key={index}>
          <Wire d={`M${x(bin.predicted)} ${y(bin.predicted)}V${y(bin.observed)}`} tone={tone.error} width={3.4} />
          <circle cx={x(bin.predicted)} cy={y(bin.observed)} r={3 + bin.count * 1.8} fill={tone.check} fillOpacity=".75" stroke={c.plot} strokeWidth="1.5" />
        </g>)}
      </>}
    </Chart>}
  </Drawing>;
}

export default function ThresholdLab() {
  const [threshold, setThreshold] = useState(0.5);
  const [temperature, setTemperature] = useState(1);
  const study = calibration(threshold, temperature);
  const { truePositive, falsePositive, falseNegative, precision } = study;
  return <MlLab
    message={truePositive + falsePositive === 0 ? 'Nothing is flagged, so every fault is missed.'
      : `${truePositive} of ${truePositive + falsePositive} ${truePositive + falsePositive === 1 ? 'flag is' : 'flags are'} right, and ${falseNegative} of 4 faults ${falseNegative === 1 ? 'slips' : 'slip'} through.`}
    metrics={[
      ['Precision', precision === undefined ? 'no flags' : percent(precision)],
      ['Recall', percent(study.recall)],
      ['F₁', fixed(study.f1)],
      ['ROC AUC', fixed(study.auroc)],
      ['Log loss', fixed(study.bce, 3) + ' nats'],
      ['Calibration error, 5 ranges', fixed(study.ece, 3)],
    ]}
    caption="Ten invented machines are far too few to judge calibration, so read the second drawing as a demonstration of the method. Its circles grow with the number of machines in the range.">
    <StagePair>
      <PlotStage formula="where to cut" status={`threshold ${fixed(threshold)}`} tone="signal"><CasesAndCut study={study} threshold={threshold} /></PlotStage>
      <PlotStage formula="are the chances honest?"><Reliability bins={study.bins} /></PlotStage>
    </StagePair>
    <Legend items={[['Faulty', tone.positive, 'marker'], ['Healthy', tone.data, 'marker'], ['Wrong decision or gap', tone.error], ['Threshold', tone.limit], ['Machines in one range', tone.check, 'marker']]} />
    <ControlGroup title="Decision and confidence">
      <Slider name="Decision threshold" value={threshold} min={0.05} max={0.95} step={0.05} format={value => fixed(value)} onChange={setThreshold} />
      <Slider name="Logit temperature" value={temperature} min={0.5} max={4} step={0.1} format={value => fixed(value, 1)} onChange={setTemperature} />
    </ControlGroup>
  </MlLab>;
}
