import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { rig, rigValue, spectrogram } from './signal-models.js';

const curve = Array.from({ length: 601 }, (_, index) => [index / 200, rigValue(index / 200)]);
const seconds = value => Number(value.toFixed(3)) + ' s';
const topHz = 10;

function SignalDrawing({ column }) {
  return <Drawing height={150} label={`Rig signal over 3 seconds. The selected window runs from ${seconds(column.fromS)} to ${seconds(column.toS)}.`}>
    {width => <Chart x={42} w={width - 58} h={88} xDomain={[0, 3]} yDomain={[-1.2, 1.2]} yTicks={[-1, 0, 1]} xTicks={[0, 1, 2, 3]} yTitle="rig signal (K)">
      {(px, py, box) => <><rect x={px(column.fromS)} y={box.top} width={px(column.toS) - px(column.fromS)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".22" stroke={tone.limit} strokeWidth="1.6" />
        <path d={`M${px(rig.switchS)} ${box.top - 5}V${box.bottom + 5}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="3 3" /><Line points={curve} px={px} py={py} width={1.8} /></>}
    </Chart>}
  </Drawing>;
}

function HeatDrawing({ columns, column, windowS, hopS }) {
  const half = 0.5 / windowS;
  return <Drawing height={250} label={`Spectrogram with ${columns.length} columns. Frequency rows are ${(1 / windowS).toFixed(1)} hertz apart.`}>
    {width => <Chart x={42} w={width - 58} h={174} xDomain={[0, 3]} yDomain={[0, topHz]} yTicks={[0, 3, 7, 10]} xTicks={[0, 1, 2, 3]} xTitle="centre of the window (s)" yTitle="frequency (Hz)">
      {(px, py, box) => <>
        {columns.map(({ centreS, bins }) => bins.filter(({ hz }) => hz - half < topHz).map(({ hz, magnitudeK }) => {
          const top = py(Math.min(topHz, hz + half));
          return <rect key={centreS + '/' + hz} x={px(centreS - hopS / 2) + 0.4} y={top + 0.4} width={px(hopS) - px(0) - 0.8} height={py(Math.max(0, hz - half)) - top - 0.8} fill={tone.data} fillOpacity={0.04 + 0.96 * Math.min(1, magnitudeK)} />;
        }))}
        <path d={`M${px(rig.switchS)} ${box.top - 5}V${box.bottom + 5}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="3 3" />
        <rect x={px(column.centreS - hopS / 2)} y={box.top} width={px(hopS) - px(0)} height={box.bottom - box.top} fill="none" stroke={tone.limit} strokeWidth="2.4" />
        {windowS >= 1.5 && <Note x={(box.left + px(columns[0].centreS - hopS / 2)) / 2} y={box.top + 90} tone={c.muted}>empty</Note>}
      </>}
    </Chart>}
  </Drawing>;
}

export default function WindowLab() {
  const [windowS, setWindowS] = useState(1);
  const [hopS, setHopS] = useState(0.1);
  const [position, setPosition] = useState(6);
  const columns = spectrogram(windowS, hopS);
  const number = Math.min(position, columns.length);
  const column = columns[number - 1];
  const both = ({ fromS, toS }) => fromS < rig.switchS && toS > rig.switchS;
  const mixed = columns.filter(both).length;
  const rowsHz = (1 / windowS).toFixed(1).replace('.0', '') + ' Hz';
  return <Bench>
    <PlotStage formula="the selected window on the signal" status={both(column) ? '3 Hz and 7 Hz inside' : column.toS <= rig.switchS ? 'only 3 Hz inside' : 'only 7 Hz inside'} tone={both(column) ? 'signal' : 'primary'}>
      <SignalDrawing column={column} />
    </PlotStage>
    <PlotStage formula="one spectrum per window, side by side" status={columns.length + ' columns'}>
      <HeatDrawing columns={columns} column={column} windowS={windowS} hopS={hopS} />
    </PlotStage>
    <Legend items={[['Stronger blue: larger amplitude, full at 1 K', tone.data], ['Selected window and its column', tone.limit], ['Real change at 1.1 s', c.ink, 'dashed']]} />
    <ControlGroup title="Slice the record">
      <Slider name="Window length" min={0.25} max={2} step={0.25} value={windowS} format={seconds} onChange={setWindowS} />
      <Slider name="Hop" min={0.05} max={0.3} step={0.05} value={hopS} format={seconds} onChange={setHopS} />
      <Slider name="Selected column" min={1} max={columns.length} value={number} format={value => `${value} of ${columns.length}`} onChange={setPosition} />
    </ControlGroup>
    <Result items={[['Selected window', `${seconds(column.fromS)} to ${seconds(column.toS)}`], ['Distance between rows', rowsHz], ['Columns containing the change', `${mixed} of ${columns.length}`]]}>
      {windowS <= 0.5 ? `Short windows place the change well in time. The rows are ${rowsHz} apart, so the two tones become broad smears.`
        : windowS >= 1.5 ? `Long windows give thin rows, ${rowsHz} apart. The change is smeared across every window that touches it, because each of them holds both tones.`
          : `Rows are ${rowsHz} apart, so both tones are easy to tell apart. The change is blurred across the windows that contain it.`}
      {' '}{hopS <= 0.05 ? 'The tiny hop adds columns, but each still covers the same length of signal.' : hopS >= 0.25 ? 'The wide hop leaves few columns, so the picture is coarse.' : ''}
    </Result>
  </Bench>;
}
