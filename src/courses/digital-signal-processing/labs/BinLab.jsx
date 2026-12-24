import React, { useState } from 'react';
import { cosine, dftMagnitude, runningTransform } from './models.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, complexText, Lab, Legend, Metrics, num, PlotStage, samples, Slider, StagePair, Stems, tone } from './LabParts.jsx';

const count = 16;

export default function BinLab() {
  const [cycles, setCycles] = useState(2);
  const [bin, setBin] = useState(2);
  const record = Array.from({ length: count }, (_, n) => cosine(cycles, n / count));
  const magnitudes = Array.from({ length: count }, (_, k) => dftMagnitude(record, k, count));
  const path = runningTransform(record, 2 * Math.PI * bin / count);
  const [real, imaginary] = path.at(-1);
  const nonzero = magnitudes.filter(value => value > 0.005).length;
  const signed = bin > count / 2 ? bin - count : bin;
  return <Lab caption="Every sample is multiplied by a reference that turns as many times as the bin number says. The products are placed tip to tail. If they keep pointing the same way, the bin is large. If they turn back on themselves, it is small.">
    <PlotStage formula="the record and the reference"><Drawing height={196} label={`Sixteen samples of a tone with ${cycles} cycles, with reference bin ${bin}.`}>
      {width => <FigurePlot x={34} y={34} w={width - 48} h={112} xDomain={[-0.5, 16]} yDomain={[-1.2, 1.2]} xTicks={[0, 4, 8, 12]} yTicks={[-1, 0, 1]} xLabel="Sample index n">{(px, py) => <><Curve points={samples(n => cosine(bin, n / count), 0, 16, 400)} px={px} py={py} tone={tone.weights} width={1.8} dash="5 4" /><Stems points={record.map((value, n) => [n, value])} px={px} py={py} tone={tone.signal} r={5} /></>}</FigurePlot>}
    </Drawing></PlotStage>
    <StagePair>
      <PlotStage formula="products, tip to tail"><Drawing height={270} maxWidth={440} label={`The products add up to a length of ${num(magnitudes[bin])}.`}>
        {width => {
          const xs = path.map(point => point[0]);
          const ys = path.map(point => point[1]);
          const spanX = Math.max(...xs) - Math.min(...xs);
          const spanY = Math.max(...ys) - Math.min(...ys);
          const unit = Math.min(60, (width - 50) / Math.max(spanX, 1), 200 / Math.max(spanY, 1));
          const at = ([a, b]) => [width / 2 + (a - (Math.max(...xs) + Math.min(...xs)) / 2) * unit, 135 - (b - (Math.max(...ys) + Math.min(...ys)) / 2) * unit];
          const [start, end] = [at(path[0]), at(path.at(-1))];
          return <>{path.slice(1).map((point, k) => { const [x1, y1] = at(path[k]); const [x2, y2] = at(point); return <Arrow key={k} x1={x1} y1={y1} x2={x2} y2={y2} color={tone.weights} width={2} head={7} />; })}
            {magnitudes[bin] > 0.2 && <Arrow x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} color={tone.result} width={3.6} head={12} />}<circle cx={start[0]} cy={start[1]} r="6" fill={magnitudes[bin] > 0.2 ? c.ink : tone.result} /></>;
        }}
      </Drawing></PlotStage>
      <PlotStage formula="size of every bin"><Drawing height={270} maxWidth={440} label={`Bin sizes ${magnitudes.map(value => num(value, 1)).join(', ')}.`}>
        {width => <FigurePlot x={34} y={34} w={width - 48} h={184} xDomain={[-0.6, 15.6]} yDomain={[0, 17]} xTicks={[0, 4, 8, 12, 15]} yTicks={[0, 8, 16]} yLabel="Magnitude" xLabel="Bin k">{(px, py) => magnitudes.map((value, k) => <rect key={k} x={px(k - 0.36)} y={py(value)} width={px(0.72) - px(0)} height={py(0) - py(value)} fill={tone.result} fillOpacity={k === bin ? 0.9 : 0.3} stroke={tone.result} strokeWidth={k === bin ? 2.4 : 1.2} />)}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Record', tone.signal, 'marker'], ['Reference rhythm and products', tone.weights, 'dashed'], ['Bin value', tone.result]]} />
    <ControlGroup title="Tone and bin">
      <Slider name="Cycles in the record" value={cycles} min={0} max={8} step={0.5} onChange={setCycles} />
      <Slider name="Bin" value={bin} min={0} max={15} onChange={setBin} />
    </ControlGroup>
    <Metrics items={[['Bin magnitude', num(magnitudes[bin])], ['Bin value', complexText(real, imaginary)], ['Stands for', `${num(signed)} ${Math.abs(signed) === 1 ? 'cycle' : 'cycles'} per record`], ['Bins above zero', String(nonzero)]]} />
  </Lab>;
}
