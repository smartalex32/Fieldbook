import React, { useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, sample, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { alarmReading, bellCurve, decileEdges, driftMetrics } from './operations-models.js';

const trained = driftMetrics({ mean: 0, scale: 1 }).accuracy;

export default function DriftLab() {
  const [mean, setMean] = useState(0.5);
  const [scale, setScale] = useState(1);
  const [turning, setTurning] = useState(alarmReading);
  const play = usePlayhead({ duration: 10, rate: 2, step: 1, startAtEnd: true });
  const counted = Math.floor(play.time);
  const { masses, parts, psi, accuracy } = driftMetrics({ mean, scale, turning });
  const total = parts.slice(0, counted).reduce((sum, part) => sum + part, 0);
  const band = psi >= 0.25 ? 'large' : psi >= 0.1 ? 'moderate' : psi >= 0.0005 ? 'small' : 'no';
  const change = accuracy - trained;
  const effect = change < -0.02 ? 'fewer' : change > 0.02 ? 'more' : 'about as many';

  return <MlLab quiet={play.playing}
    message={`The readings show ${band === 'no' ? 'no change at all' : `a ${band} change`}. The model is right on ${effect === 'about as many' ? 'about as many readings as' : `${effect} readings than`} in training.`}
    metrics={[
      ['PSI, all ten bins', fixed(psi, 3)],
      ['Size of the change', band === 'no' ? 'none' : band],
      ['Right answers in training', percent(trained, 1)],
      ['Right answers now', percent(accuracy, 1)],
    ]}
    caption="Invented readings that follow bell curves, and one feature only. The last figure uses the true outcomes, which a live team would have to wait for. The limits 0.10 and 0.25 are common rules of thumb.">
    <StagePair>
      <PlotStage formula="training and live readings" status={effect === 'fewer' ? 'More mistakes' : 'Mistakes not up'} tone={effect === 'fewer' ? 'danger' : 'success'}>
        <Drawing height={280} maxWidth={440} label={`Live readings have mean ${fixed(mean, 1)} and spread ${fixed(scale, 1)}. The alarm is set at ${alarmReading} and faults become likely at ${fixed(turning, 1)}.`}>
          {width => <Chart box={[14, 52, width - 14, 226]} xDomain={[-4.2, 4.2]} yDomain={[0, 0.84]} xTicks={[-4, -2, 0, 2, 4]} xLabel="sensor reading"
            over={(x, y) => <>
              <Wire d={`M${x(alarmReading)} 48V${y(0)}`} tone={tone.model} width={2.4} dash="5 4" />
              <Wire d={`M${x(turning)} 48V${y(0)}`} tone={tone.check} width={2.4} />
              <Label x={width - 14} y={18} anchor="end" size={13} tone={tone.model}>alarm above 1</Label>
              <Label x={14} y={18} anchor="start" size={13} tone={tone.check}>faults start at {fixed(turning, 1)}</Label>
            </>}>
            {(x, y) => <>
              {decileEdges.slice(1, -1).map(edge => <line key={edge} x1={x(edge)} x2={x(edge)} y1={y(0.08)} y2={y(0)} stroke={c.axis} />)}
              <Curve points={sample(value => bellCurve(value), -4.2, 4.2, 120)} x={x} y={y} stroke={tone.data} width={2.6} />
              <Curve points={sample(value => bellCurve(value, mean, scale), -4.2, 4.2, 120)} x={x} y={y} stroke={tone.positive} width={2.8} dash="7 3" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="add up the ten bins" status={`Total ${fixed(total, 3)}`} tone={total >= 0.25 ? 'danger' : total >= 0.1 ? 'warning' : 'success'}>
        <Drawing height={280} maxWidth={440} label={`Live share of each training bin: ${masses.map(mass => percent(mass)).join(', ')}. The sum after ${counted} bins is ${fixed(total, 3)}.`}>
          {width => {
            const step = (width - 24) / 10;
            const highest = Math.max(0.3, ...masses);
            const top = share => 160 - share / highest * 108;
            const strip = value => 14 + Math.min(0.5, value) / 0.5 * (width - 28);
            return <>
              <Label x={12} y={18} anchor="start" size={13} tone={c.muted}>live share of each training bin</Label>
              {masses.map((mass, index) => <g key={index}>
                <rect x={14 + index * step} y={top(mass)} width={step - 4} height={160 - top(mass)} rx="2" fill={index < counted ? tone.positive : c.axis} fillOpacity={index < counted ? 0.42 : 0.1} stroke={index < counted ? tone.positive : c.axis} strokeDasharray={index < counted ? undefined : '3 3'} />
                <Label x={12 + (index + 0.5) * step} y={178} size={13} mono tone={c.muted}>{index + 1}</Label>
              </g>)}
              <Wire d={`M12 160H${width - 12}`} /><Wire d={`M12 ${top(0.1)}H${width - 12}`} tone={tone.data} dash="6 4" />
              <Label x={width - 12} y={38} anchor="end" size={13} tone={tone.data}>training: 10% in each</Label>
              <Label x={12} y={204} anchor="start" size={13} tone={c.muted}>PSI so far</Label>
              <rect x="14" y="214" width={width - 28} height="22" rx="3" fill={c.axis} fillOpacity=".08" stroke={c.axis} />
              {parts.slice(0, counted).map((part, index) => {
                const before = parts.slice(0, index).reduce((sum, value) => sum + value, 0);
                const [from, to] = [strip(before), strip(before + part)];
                return to - from > 0.3 && <rect key={index} x={from} y="214" width={to - from} height="22" fill={tone.error} fillOpacity=".4" stroke={tone.error} strokeWidth="1" />;
              })}
              {[0.1, 0.25].map(limit => <g key={limit}><Wire d={`M${strip(limit)} 208V242`} tone={tone.limit} width={3} /><Label x={strip(limit)} y={260} size={13} mono tone={tone.limit}>{fixed(limit)}</Label></g>)}
              {total > 0.5 && <Label x={width - 14} y={260} anchor="end" size={13} mono tone={tone.error}>{fixed(total)} →</Label>}
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Training readings', tone.data], ['Live readings', tone.positive, 'dashed'], ['Added to the PSI', tone.error, 'band'], ['Rule-of-thumb limits', tone.limit]]} />
    <PlaybackBar playing={play.playing} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next bin" />
    <ControlGroup title="What has changed?">
      <Slider name="Average live reading" value={mean} min={-2} max={2} step={0.1} format={value => fixed(value, 1)} onChange={setMean} />
      <Slider name="Spread of live readings" value={scale} min={0.5} max={2} step={0.1} format={value => `× ${fixed(value, 1)}`} onChange={setScale} />
      <Slider name="Reading at which faults start" value={turning} min={-1} max={3} step={0.1} format={value => fixed(value, 1)} onChange={setTurning} />
    </ControlGroup>
  </MlLab>;
}
