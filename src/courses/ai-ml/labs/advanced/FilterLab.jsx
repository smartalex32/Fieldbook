import React, { useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../../components/lab/SystemFigure.jsx';
import { NumberGrid, tone } from '../../drawing.jsx';
import { fixed, MlLab } from '../parts.jsx';
import { correlate, filters, squarePicture } from './neural-models.js';

const short = value => String(Number(value.toFixed(1))).replace('-', '−').replace('0.', '.');
const shade = (value, scale) => ({ tone: value < 0 ? tone.limit : tone.model, fill: Math.abs(value) / scale * 0.6 });

export default function FilterLab() {
  const [name, setName] = useState('vertical');
  const [padding, setPadding] = useState(1);
  const [stride, setStride] = useState(1);
  const [shift, setShift] = useState(1);
  const { weights, divide } = filters[name];
  const picture = squarePicture(shift);
  const output = correlate(picture, weights, padding, stride).map(row => row.map(value => value / divide));
  const [side, wide] = [output.length, 8 + 2 * padding];
  const stops = side ** 2;
  const play = usePlayhead({ duration: stops - 1, rate: 5, step: 1, initial: 18 });
  const stop = Math.floor(play.time);
  const [row, column] = [Math.floor(stop / side), stop % side];
  const [top, left] = [row * stride, column * stride];
  const pixel = (y, x) => picture[y - padding]?.[x - padding] ?? 0;
  const patch = [0, 1, 2].map(y => [0, 1, 2].map(x => pixel(top + y, left + x)));
  const here = output[row][column];
  const strongest = output.flat().reduce((best, value) => Math.abs(value) > Math.abs(best) ? value : best, 0);
  const lit = patch.flat().filter(Boolean).length;
  const message = name === 'blur' ? `The filter averages nine pixels, counting the middle one most. The result here is ${fixed(here)}.`
    : lit === 0 || lit === 9 ? 'All nine pixels are the same, so the positive and negative weights cancel and the output is 0.'
      : here === 0 ? 'The bright pixels fall on weights that cancel, so this filter does not react here.'
        : `The bright pixels fall mostly on ${here > 0 ? 'positive' : 'negative'} weights, so the output is ${fixed(here, 0)}.`;
  return <MlLab quiet={play.playing} message={message}
    metrics={[
      ['Output size', `${side} × ${side}`],
      ['Output at this stop', fixed(here)],
      ['Strongest output', fixed(strongest)],
      ['Weights to learn', '9 and 1 bias'],
    ]}
    caption="Bright pixels are 1 and dark pixels are 0. Like most deep-learning libraries, the lab does not flip the filter first. The bias is 0. In a trained network the weights would be learned, not chosen from a list.">
    <Segmented label="What it looks for" value={name} onChange={setName} options={[['vertical', 'Upright edge'], ['horizontal', 'Level edge'], ['outline', 'Outline'], ['blur', 'Blur']]} />
    <StagePair>
      <PlotStage formula="picture and filter" status={`Stop ${stop + 1} of ${stops}`}>
        <Drawing height={width => Math.min(width, 380) + 126} maxWidth={380} label={`Filter at row ${top + 1}, column ${left + 1} of the ${padding ? 'padded ' : ''}picture. Output ${fixed(here)}.`}>
          {width => {
            const cell = (width - 12) / wide;
            const base = width + 12;
            const start = (width - 252) / 2;
            return <>
              <NumberGrid x={6} y={4} w={cell} size={cell < 25 ? 11 : 13} rows={Array.from({ length: wide }, (_, y) => Array.from({ length: wide }, (_, x) => pixel(y, x)))}
                look={(y, x, value) => y < padding || x < padding || y >= 8 + padding || x >= 8 + padding ? { tone: c.axis, fill: 0, dash: '3 3' } : { tone: tone.data, fill: value ? 0.5 : 0.05 }} />
              <rect x={6 + left * cell} y={4 + top * cell} width={3 * cell} height={3 * cell} rx="3" fill="none" stroke={tone.check} strokeWidth="3.6" />
              <Label x={start + 37} y={base} size={13} tone={tone.data}>pixels</Label><Label x={start + 133} y={base} size={13}>filter</Label>
              <NumberGrid x={start} y={base + 8} w={25} rows={patch} look={(y, x, value) => ({ tone: tone.data, fill: value ? 0.5 : 0.05 })} />
              <Label x={start + 86} y={base + 51} size={16}>×</Label>
              <NumberGrid x={start + 96} y={base + 8} w={25} rows={weights} look={(y, x, value) => shade(value, 4)} />
              <Label x={start + 182} y={base + 51} size={16}>=</Label>
              <Label x={start + 222} y={base + 51} size={16} mono>{fixed(here, divide > 1 ? 2 : 0)}</Label>
              {divide > 1 && <Label x={start + 133} y={base + 100} size={13} tone={c.muted}>each ÷ 16</Label>}
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="output, one number per stop" status={`${side} × ${side}`}>
        <Drawing height={width => Math.min(width, 380)} maxWidth={380} label={`Output map, ${side} by ${side}. Strongest value ${fixed(strongest)}.`}>
          {width => {
            const cell = (width - 12) / Math.max(8, side);
            const inset = (width - cell * side) / 2;
            return <>
              <NumberGrid x={inset} y={inset} w={cell} size={cell < 25 ? 11 : 13} rows={output} look={(y, x, value) => {
                const done = y * side + x <= stop;
                return { ...(done ? shade(value, Math.max(1, Math.abs(strongest))) : { tone: c.axis, fill: 0, dash: '3 3' }), text: short(value) };
              }} />
              <rect x={inset + column * cell} y={inset + row * cell} width={cell} height={cell} rx="3" fill="none" stroke={tone.check} strokeWidth="3.6" />
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Positive', tone.model, 'band'], ['Negative', tone.limit, 'band'], ['Where the filter is now', tone.check], ['Not reached yet', c.axis, 'dashed']]} />
    <PlaybackBar playing={play.playing} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next stop" />
    <ControlGroup title="How it moves">
      <Slider name="Filter stop" value={stop + 1} min={1} max={stops} onChange={value => play.seek(value - 1)} />
      <Slider name="Zero padding (pixels)" value={padding} min={0} max={2} onChange={setPadding} />
      <Slider name="Stride (pixels)" value={stride} min={1} max={3} onChange={setStride} />
    </ControlGroup>
    <ControlGroup title="Picture">
      <Slider name="Move the square right (pixels)" value={shift} min={0} max={3} onChange={setShift} />
    </ControlGroup>
  </MlLab>;
}
