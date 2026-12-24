import React, { useState } from 'react';
import { recursiveStep, stepRange } from './models.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, Label, Lab, Legend, Mark, Metrics, num, PlotStage, roundAxis, Slider, StagePair, tone, Wire } from './LabParts.jsx';

function Loop({ pole, before, after }) {
  return <Drawing height={270} maxWidth={440} label={`The stored ${num(before)} kelvin is multiplied by ${num(pole)} and 0.25 is added, giving ${num(after)} kelvin.`}>
    {width => {
      const [left, sum, right] = [62, width * 0.44, width - 44];
      const box = (x, y, text, color) => <g><rect x={x - 33} y={y - 19} width="66" height="38" rx="5" fill={c.plot} stroke={color} strokeWidth="2" /><Label x={x} y={y + 5}>{text}</Label></g>;
      return <>
        <Mark x={left} y={34} color={tone.signal}>input 1 K</Mark><Arrow x1={left} y1={40} x2={left} y2={58} color={tone.signal} />{box(left, 78, '× 0.25', c.ink)}
        <Arrow x1={left + 33} y1={78} x2={sum - 17} y2={78} color={tone.signal} width={2.6} /><circle cx={sum} cy="78" r="16" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d={`M${sum - 7} 78h14M${sum} 71v14`} stroke={c.ink} strokeWidth="2.4" />
        <Arrow x1={sum + 17} y1={78} x2={right} y2={78} color={tone.result} width={3} /><Mark x={right + 34} y={34} anchor="end" color={tone.result}>new output</Mark><Label x={right + 34} y={58} anchor="end" size={16} tone={tone.result}>{`${num(after)} K`}</Label>
        <circle cx={right - 24} cy="78" r="4" fill={tone.result} /><Wire d={`M${right - 24} 78V158`} tone={tone.weights} width={2.4} dash="5 4" />
        <rect x={right - 68} y="160" width="98" height="46" rx="6" fill={tone.weights} fillOpacity=".14" stroke={tone.weights} strokeWidth="2" /><Label x={right - 19} y={180} size={13}>last output</Label><Label x={right - 19} y={198}>{`${num(before)} K`}</Label>
        <Wire d={`M${right - 68} 183H${sum + 33}`} tone={tone.weights} width={2.6} />{box(sum, 183, `× ${pole.toFixed(2)}`, tone.weights)}<Arrow x1={sum} y1={164} x2={sum} y2={95} color={tone.weights} width={2.6} /><Label x={sum - 8} y={132} anchor="end" tone={tone.weights}>{num(pole * before)}</Label>
        <Mark x={width / 2} y={244}>one update of the filter</Mark>
      </>;
    }}
  </Drawing>;
}

export default function RecursiveStepLab() {
  const [pole, setPole] = useState(0.75);
  const [update, setUpdate] = useState(24);
  const output = [0, ...recursiveStep(pole, 24)];
  const { settled, shown, largest } = stepRange(pole);
  const [top, ticks] = roundAxis(largest);
  const stable = pole < 1;
  return <Lab caption="Each update adds 0.25 of the input to a share of the last output. The share is the pole. Below 1 the output settles, at 1 it climbs in equal steps, and above 1 every step is larger than the last. The scale of the chart follows the output.">
    <StagePair>
      <PlotStage formula={`update ${update}`}><Loop pole={pole} before={output[update - 1]} after={output[update]} /></PlotStage>
      <PlotStage formula="response to a step of 1 K" status={stable ? 'settles' : 'keeps growing'} tone={stable ? 'success' : 'danger'}><Drawing height={270} maxWidth={440} label={`After 24 updates the output is ${num(output[24])} kelvin.`}>
        {width => <FigurePlot x={44} y={34} w={width - 58} h={184} xDomain={[0, 24]} yDomain={[0, top]} xTicks={[0, 6, 12, 18, 24]} yTicks={ticks} yLabel="Temperature change (K)" xLabel="Update">{(px, py) => <><path d={`M${px(0)} ${py(1)}H${px(24)}`} stroke={tone.signal} strokeWidth="2.2" strokeDasharray="7 4" />{shown && <path d={`M${px(0)} ${py(settled)}H${px(24)}`} stroke={tone.reference} strokeWidth="2" strokeDasharray="2 4" />}{stable && !shown && <g><Mark x={px(23.6)} y={py(top * 0.35)} anchor="end" color={tone.reference}>{`final value ${num(settled)} K,`}</Mark><Mark x={px(23.6)} y={py(top * 0.35) + 17} anchor="end" color={tone.reference}>above this chart</Mark></g>}<Curve points={output.map((value, n) => [n, value])} px={px} py={py} tone={tone.result} width={2.6} />{output.map((value, n) => <circle key={n} cx={px(n)} cy={py(value)} r={n === update ? 7 : 3} fill={tone.result} />)}</>}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Output', tone.result], ['Stored output', tone.weights], ['Step input', tone.signal, 'dashed'], ...(shown ? [['Final value', tone.reference, 'dotted']] : [])]} />
    <ControlGroup title="Filter and update">
      <Slider name="Pole coefficient a" value={pole} min={0} max={1.1} step={0.01} format={value => value.toFixed(2)} onChange={setPole} />
      <Slider name="Update shown" value={update} min={1} max={24} onChange={setUpdate} />
    </ControlGroup>
    <Metrics items={[['Output after 24 updates', `${output[24].toFixed(2)} K`], ['Steady-state gain', stable ? settled.toFixed(2) : 'none, no final value'], ['Error left after each update', stable ? `× ${pole.toFixed(2)}` : 'does not shrink']]} />
  </Lab>;
}
