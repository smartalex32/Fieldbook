import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { Drawing } from '../../../components/lab/SystemFigure.jsx';
import { observations } from '../study/cedar-basin.js';
import { Bar, Chart, exposureShape, Line, Mark, Note, terrainTone, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { barLengths, groupReadings, mean, meanByWind, readingCounts } from './models.js';

const valid = observations.filter(row => row.quality === 'valid');
const station = valid.filter(row => row.station === 'V1');
const terrains = groupReadings('terrain').rows;
const byWind = meanByWind();
const windMeans = ['Valley', 'Ridge'].map(name => ({ name, value: mean(valid.filter(row => row.terrain === name).map(row => row.windMs)) }));
const windSpeed = { yDomain: [0, 6], yTicks: [0, 2, 4, 6], yTitle: 'wind speed (m/s)', unit: ' m/s' };
const temperature = { yDomain: [16, 27], yTicks: [16, 20, 24], yTitle: 'temperature (°C)' };
const fromZero = { yDomain: [0, 28], yTicks: [0, 10, 20], yTitle: 'temperature (°C)' };
const byTerrain = { xDomain: [0.4, 2.6], xTicks: [[1, 'Valley'], [2, 'Ridge']] };
const byHour = { xDomain: [0.5, 6.5], xTicks: [1, 2, 3, 4, 5, 6], xTitle: 'hour' };
const wind = { xDomain: [0.4, 5.6], xTicks: [1, 2, 3, 4, 5], xTitle: 'wind speed (m/s)' };
const readingMark = (row, x, y) => <Mark key={row.id} x={x} y={y} tone={terrainTone[row.terrain]} shape={exposureShape[row.exposure]} />;

// Every question with every chart: how well it fits, what one mark stands for, how to read it, and the drawing.
const charts = {
  windier: {
    bars: { fit: 'good', mark: 'the mean wind of a terrain', count: 2, frame: { ...byTerrain, ...windSpeed },
      text: `Zero means no wind at all, so the bar lengths can be compared. The Ridge bar is ${(windMeans[1].value / windMeans[0].value).toFixed(1)} times as long.`,
      draw: (px, py) => windMeans.map(({ name, value }, index) => <g key={name}><Bar x={px(index + 1) - 26} w={52} from={py(0)} to={py(value)} tone={terrainTone[name]} /><Note x={px(index + 1)} y={py(value) - 8} mono>{value.toFixed(1)}</Note></g>) },
    line: { fit: 'bad', mark: 'an invented step between names', count: 1, frame: { ...byTerrain, ...windSpeed },
      text: 'The line suggests places between Valley and Ridge. There are none, so its slope means nothing.',
      draw: (px, py) => <Line points={windMeans.map(({ value }, index) => [index + 1, value])} px={px} py={py} tone={tone.stop} width={3} /> },
    dots: { fit: 'good', mark: 'one reading of the wind', count: valid.length, frame: { ...byTerrain, ...windSpeed },
      text: 'You see every reading and how far the groups overlap. For the two means alone, the bars are quicker to read.',
      draw: (px, py) => valid.map(row => readingMark(row, px((row.terrain === 'Valley' ? 1 : 2) + ((row.hour - 3.5) * 0.07) + (row.exposure === 'Open' ? -0.22 : 0.22)), py(row.windMs))) },
  },
  compare: {
    bars: { fit: 'weak', mark: 'the mean of a terrain', count: 2, frame: { ...byTerrain, ...fromZero },
      text: 'The tops show that Ridge is 3.9 K warmer. The lengths mean nothing, because 0 °C is only an agreed point on the scale. Dots fit better.',
      draw: (px, py) => terrains.map(({ name, meanC }, index) => <g key={name}><Bar x={px(index + 1) - 26} w={52} from={py(0)} to={py(meanC)} tone={terrainTone[name]} /><Note x={px(index + 1)} y={py(meanC) - 8} mono>{meanC.toFixed(1)}</Note></g>) },
    line: { fit: 'bad', mark: 'an invented step between names', count: 1, frame: { ...byTerrain, ...temperature },
      text: 'The line suggests places between Valley and Ridge. There are none, so its slope means nothing.',
      draw: (px, py) => <Line points={terrains.map(({ meanC }, index) => [index + 1, meanC])} px={px} py={py} tone={tone.stop} width={3} /> },
    dots: { fit: 'good', mark: 'one reading', count: valid.length, frame: { ...byTerrain, ...temperature },
      text: 'Dots are read by height, so they need no true zero. You see every reading and how far the groups overlap.',
      draw: (px, py) => valid.map(row => readingMark(row, px((row.terrain === 'Valley' ? 1 : 2) + ((row.hour - 3.5) * 0.07) + (row.exposure === 'Open' ? -0.22 : 0.22)), py(row.temperatureC))) },
  },
  time: {
    bars: { fit: 'weak', mark: 'one hour', count: 6, frame: { ...byHour, ...fromZero },
      text: 'The six bars are correct, but the eye compares their full lengths. A change of 3 K almost disappears.',
      draw: (px, py) => station.map(row => <Bar key={row.id} x={px(row.hour) - 13} w={26} from={py(0)} to={py(row.temperatureC)} tone={tone.valley} />) },
    line: { fit: 'good', mark: 'one hour, joined to the next', count: 6, frame: { ...byHour, ...temperature },
      text: 'The line follows the order of the hours. V1 warms from 18 to 21 °C and then cools a little.',
      draw: (px, py) => <><Line points={station.map(row => [row.hour, row.temperatureC])} px={px} py={py} tone={tone.valley} />{station.map(row => readingMark(row, px(row.hour), py(row.temperatureC)))}</> },
    dots: { fit: 'weak', mark: 'one hour', count: 6, frame: { ...byHour, ...temperature },
      text: 'All values are there, but nothing leads the eye from one hour to the next. A line helps.',
      draw: (px, py) => station.map(row => readingMark(row, px(row.hour), py(row.temperatureC))) },
  },
  pair: {
    bars: { fit: 'weak', mark: 'the mean at one wind speed', count: byWind.length, frame: { ...wind, ...fromZero },
      text: 'The means rise with the wind. The bars do not show how much single readings differ, or that three of the bars rest on only 3 readings.',
      draw: (px, py) => byWind.map(({ windMs, meanC }) => <Bar key={windMs} x={px(windMs) - 15} w={30} from={py(0)} to={py(meanC)} />) },
    line: { fit: 'bad', mark: 'the path of one station', count: 4, frame: { ...wind, ...temperature },
      text: 'Joining the readings hour by hour gives four tangled paths. The question was about wind, not about the order in time.',
      draw: (px, py) => ['V1', 'V2', 'R1', 'R2'].map(name => <Line key={name} points={valid.filter(row => row.station === name).map(row => [row.windMs, row.temperatureC])} px={px} py={py} tone={tone.stop} width={2} />) },
    dots: { fit: 'good', mark: 'one reading of wind and temperature', count: valid.length, frame: { ...wind, ...temperature },
      text: 'Readings with more wind are also warmer here. Both rise in the afternoon and on the ridge, so this does not show that wind heats the air.',
      draw: (px, py) => valid.map(row => readingMark(row, px(row.windMs) + (['V1', 'V2', 'R1', 'R2'].indexOf(row.station) - 1.5) * 5, py(row.temperatureC))) },
  },
};
const fits = { good: ['Fits the question', 'success'], weak: ['Correct, but weak', 'signal'], bad: ['Misleading', 'danger'] };

function ChooseChart() {
  const [question, setQuestion] = useState('windier');
  const [kind, setKind] = useState('bars');
  const { fit, mark, count, frame, text, draw } = charts[question][kind];
  const [status, statusTone] = fits[fit];
  return <Bench>
    <PlotStage formula={'one mark: ' + mark} status={status} tone={statusTone}>
      <Drawing height={280} maxWidth={600} label={text}>
        {width => <Chart x={42} w={width - 60} h={194} {...frame}>{draw}</Chart>}
      </Drawing>
    </PlotStage>
    {fit !== 'bad' && !(question === 'pair' && kind === 'bars') && <Legend items={[['Valley', tone.valley, 'marker'], ...(question === 'time' ? [] : [['Ridge', tone.ridge, 'marker']])]} />}
    <ControlGroup title="Match question and chart">
      <Segmented label="Question" value={question} onChange={setQuestion} options={[['windier', 'Which terrain is windier?'], ['compare', 'Which terrain is warmer?'], ['time', 'How did V1 change?'], ['pair', 'Warmer with more wind?']]} />
      <Segmented label="Chart" value={kind} onChange={setKind} options={[['bars', 'Bars'], ['line', 'Line'], ['dots', 'Dots']]} />
    </ControlGroup>
    <Result items={[['One mark stands for', mark], ['Marks drawn', count], ['Vertical axis starts at', frame.yDomain[0] + (frame.unit ?? ' °C')]]}>{text}</Result>
  </Bench>;
}

const fullTicks = [0, 5, 10];

function CutAxis() {
  const [baseline, setBaseline] = useState(0);
  const [dots, setDots] = useState(false);
  const { lengths, ratio } = barLengths(baseline, readingCounts);
  const honest = dots || baseline === 0;
  const ticks = baseline > 6 ? [7, 8, 9, 10, 11].filter(tick => tick >= baseline) : [baseline, ...fullTicks.filter(tick => tick > baseline + 1)];
  return <Bench>
    <PlotStage formula="the same 10 and 11 readings" status={dots ? 'Read by position' : `Valley bar ${ratio.toFixed(1)}× as long`} tone={honest ? 'success' : ratio < 1.5 ? 'signal' : 'danger'}>
      <Drawing height={290} maxWidth={560} label={`Usable readings: Ridge 10 and Valley 11, on an axis from ${baseline} to 12.`}>
        {width => <Chart x={42} w={width - 60} h={212} xDomain={[0.4, 2.6]} yDomain={[baseline, 12]} yTicks={ticks} xTicks={readingCounts.map(({ label }, index) => [index + 1, label])} yTitle="usable readings">
          {(px, py, box) => readingCounts.map(({ label, value }, index) => <g key={label}>
            {dots ? <><path d={`M${box.left} ${py(value)}H${px(index + 1)}`} stroke={terrainTone[label]} strokeDasharray="4 4" strokeWidth="1.6" /><Mark x={px(index + 1)} y={py(value)} r={8} tone={terrainTone[label]} /></>
              : <Bar x={px(index + 1) - 34} w={68} from={box.bottom} to={py(value)} tone={terrainTone[label]} />}
            <Note x={px(index + 1)} y={py(value) - 13} mono weight={700}>{value}</Note>
          </g>)}
        </Chart>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Change the axis">
      <Slider name="Axis starts at" min={0} max={9} value={baseline} onChange={setBaseline} />
      <ChipToggle label="Draw dots instead of bars" checked={dots} onChange={setDots} />
    </ControlGroup>
    <Result items={[['Difference', '1 reading'], ...(dots ? [] : [['Bar length above the axis, Ridge / Valley', lengths.join(' / ')], ['Valley bar ÷ Ridge bar', ratio.toFixed(2) + '×']])]}>
      {dots ? 'Dots have no length to misread. The axis may start anywhere, as long as its numbers are printed.'
        : baseline === 0 ? 'With the full bars in view, Valley has slightly more readings, which is true.'
          : `The axis hides the lowest ${baseline === 1 ? 'reading' : baseline + ' readings'} of each bar. Valley now looks ${ratio.toFixed(1)} times as tall, although the counts have not changed.`}
    </Result>
  </Bench>;
}

export default function ChartLab({ task }) {
  return task === 'axis' ? <CutAxis /> : <ChooseChart />;
}
