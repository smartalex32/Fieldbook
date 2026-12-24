import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, clock, Result } from './bench.jsx';
import { featureAt, featureVersions } from './models.js';

function KnownDrawing({ decisionAt, lookback, checkAvailability, chosen }) {
  return <Drawing height={252} maxWidth={620} label={chosen ? `The prediction at ${clock(decisionAt)} uses ${chosen.kelvins} K.` : `The prediction at ${clock(decisionAt)} finds no value.`}>
    {width => {
      const px = minute => 20 + (minute - 690) * (width - 40) / 45;
      return <>
        <rect x={px(decisionAt - lookback)} y="42" width={px(decisionAt) - px(decisionAt - lookback)} height="166" fill={tone.good} fillOpacity=".13" stroke={tone.good} strokeDasharray="4 3" />
        <line x1={px(decisionAt)} x2={px(decisionAt)} y1="26" y2="212" stroke={tone.limit} strokeWidth="3" />
        <Label x={Math.max(60, Math.min(width - 60, px(decisionAt)))} y={18} size={13} weight={700} tone={tone.limit}>predict at {clock(decisionAt)}</Label>
        {featureVersions.map((version, index) => {
          const y = 82 + index * 50;
          const used = chosen === version;
          const future = version.availableAt > decisionAt;
          const colour = future ? tone.stop : used ? tone.good : c.muted;
          return <g key={version.kelvins}>
            <Label x={px(version.eventAt) - (used ? 17 : 11)} y={y + 5} anchor="end" size={13} weight={used ? 700 : 600} tone={used ? c.ink : c.muted}>{version.kelvins}</Label>
            <Arrow x1={px(version.eventAt) + 6} y1={y} x2={px(version.availableAt) - 6} y2={y} color={colour} width={used ? 3 : 1.8} dashed={checkAvailability ? undefined : '4 3'} />
            <circle cx={px(version.eventAt)} cy={y} r="6" fill={c.plot} stroke={colour} strokeWidth="2.4" />
            <rect x={px(version.availableAt) - 6} y={y - 6} width="12" height="12" fill={checkAvailability ? colour : c.plot} stroke={colour} strokeWidth="2" />
            {future && <Label x={px(version.availableAt) + 11} y={y + 5} anchor="start" size={13} mono tone={tone.stop}>{clock(version.availableAt)}</Label>}
            {used && <circle cx={px(version.eventAt)} cy={y} r="11" fill="none" stroke={colour} strokeWidth="2" />}
          </g>;
        })}
        {[695, 710, 725].map(minute => <Label key={minute} x={px(minute)} y={228} size={13} mono tone={c.muted}>{clock(minute)}</Label>)}
        <Label x={width / 2} y={247} size={13} tone={c.muted}>○ measured, ■ published</Label>
      </>;
    }}
  </Drawing>;
}

export default function FeatureLab() {
  const [decisionAt, setDecisionAt] = useState(720);
  const [lookback, setLookback] = useState(15);
  const [checkAvailability, setCheckAvailability] = useState(true);
  const chosen = featureAt(decisionAt, lookback, checkAvailability);
  const leaked = chosen && chosen.availableAt > decisionAt;
  return <Bench>
    <PlotStage formula="values in kelvins" status={leaked ? 'Uses the future' : chosen ? chosen.kelvins + ' K' : 'No value'} tone={leaked ? 'danger' : chosen ? 'success' : 'signal'}>
      <KnownDrawing decisionAt={decisionAt} lookback={lookback} checkAvailability={checkAvailability} chosen={chosen} />
    </PlotStage>
    <ControlGroup title="The history table">
      <Slider name="Time of the prediction" min={705} max={730} value={decisionAt} format={clock} onChange={setDecisionAt} />
      <Slider name="Lookback" min={3} max={15} value={lookback} format={value => value + ' min'} onChange={setLookback} />
      <ChipToggle label="Must be published by then" checked={checkAvailability} onChange={setCheckAvailability} />
    </ControlGroup>
    <Result items={[['Value used', chosen ? chosen.kelvins + ' K' : 'none'], ['Measured', chosen ? clock(chosen.eventAt) : '–'], ['Published', chosen ? clock(chosen.availableAt) : '–']]}>
      {leaked ? `The value was only published at ${clock(chosen.availableAt)}. The live model could not have seen it, so training on it would be unfair.`
        : !chosen ? `Nothing was measured ${checkAvailability ? 'and published ' : ''}within the lookback. The system needs an agreed answer for this case.`
          : chosen.revision === 2 ? 'The correction has been published by now, so it may be used.' : 'This is the newest value the live system could really have read.'}
    </Result>
    <p className="lab-caption">The green band is the lookback. A value counts if its circle lies in the band and, with the check on, its square is not to the right of the prediction. Red versions are published later than the prediction.</p>
  </Bench>;
}
