import React, { useState } from 'react';
import { convolutionTable } from './models.js';
import { c, ControlGroup, Drawing, Label, Lab, Legend, Mark, Metrics, num, PlotStage, Segmented, Slider, Stems, tone } from './LabParts.jsx';

const signed = value => value < 0 ? `(${num(value)})` : num(value);

export default function ConvolutionLab() {
  const [index, setIndex] = useState(0);
  const [column, setColumn] = useState(1);
  const [kind, setKind] = useState('smoother');
  const { input, taps, rows, output } = convolutionTable(kind);
  const at = Math.min(column, output.length - 1);
  const terms = rows.map(row => row[at]);
  return <Lab caption="Every input sample starts one copy of the response. The copy is multiplied by that sample and shifted to its index. The bottom row adds each column. The input is 2, −1, 1 m/s².">
    <PlotStage formula={`response: ${taps.map(value => num(value)).join(', ')}`} status={`output ${at} = ${num(output[at])}`}><Drawing height={372} maxWidth={640} label={`Input sample ${index} contributes ${rows[index].map(value => num(value)).join(', ')}. The output is ${output.map(value => num(value)).join(', ')}.`}>
      {width => {
        const left = Math.max(112, width * 0.24);
        const step = (width - left - 22) / (output.length - 0.4);
        const px = n => left + n * step + step * 0.1;
        const row = (y, values, color, strong, name, note) => <g key={y}>{strong && <rect x="4" y={y - 40} width={width - 8} height="78" rx="6" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.8" />}<Mark x={12} y={y - 4} anchor="start" color={color}>{name}</Mark><Mark x={12} y={y + 14} anchor="start" color={c.muted}>{note}</Mark>
          <path d={`M${px(0) - 14} ${y}H${width - 12}`} stroke={c.axis} strokeWidth="1.4" /><Stems points={values.map((value, n) => [n, value])} px={px} py={value => y - value * 14} tone={color} r={5} width={3} />{values.map((value, n) => <Label key={n} x={px(n) + 9} y={y - value * 14 + (value < 0 ? 13 : -4)} anchor="start" size={13} mono>{num(value)}</Label>)}</g>;
        return <>
          <rect x={px(at) - 13} y="8" width={Math.min(46, step - 2)} height="322" rx="6" fill={tone.reference} fillOpacity=".14" stroke={tone.reference} strokeWidth="1.6" strokeDasharray="5 4" />
          {rows.map((values, k) => row(50 + k * 80, values, tone.weights, k === index, `${num(input[k])} × response`, `from index ${k}`))}
          {row(290, output, tone.result, false, 'sum', 'full output')}{output.map((_, n) => <Label key={n} x={px(n)} y={350} size={13} mono tone={c.muted}>{n}</Label>)}<Mark x={12} y={350} anchor="start" color={c.muted}>output index</Mark>
        </>;
      }}
    </Drawing></PlotStage>
    <Legend items={[['Copies of the response', tone.weights, 'marker'], ['Output', tone.result, 'marker'], ['Selected column', tone.reference, 'band']]} />
    <ControlGroup title="Follow one input or one output">
      <Slider name="Selected input index" value={index} min={0} max={2} onChange={setIndex} />
      <Slider name="Output index" value={at} min={0} max={output.length - 1} onChange={setColumn} />
      <Segmented label="Response" value={kind} options={[['smoother', 'smoother'], ['difference', 'difference'], ['echo', 'echo']]} onChange={setKind} />
    </ControlGroup>
    <Metrics items={[['Selected acceleration', `${num(input[index])} m/s²`], ['Selected copy', rows[index].map(value => num(value)).join(', ')], ['Column added up', `${terms.map(signed).join(' + ')} = ${num(output[at])}`], ['Full output length', `${output.length} samples`]]} />
  </Lab>;
}
