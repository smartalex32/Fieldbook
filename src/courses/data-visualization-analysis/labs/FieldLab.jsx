import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, ClearCellText, Line, MissingCell, scaleColour, tone } from '../parts.jsx';
import { Bench, Result, signed } from './bench.jsx';
import { cellTemperature, contourLine, lakeField, pointsAlong, windVector } from './space-models.js';

const { east: eastCentres, north: northCentres, gap } = lakeField;
const cellSize = width => Math.min((width - 60) / 4, 72);

function FieldDrawing({ line, levelC, guess, east, north }) {
  return <Drawing height={width => 3 * cellSize(width) + 70} maxWidth={360} label={`Four by three model cells with a ${levelC} degree contour and wind arrows. The lake cell has no value.`}>
    {width => {
      const cell = cellSize(width);
      const unit = (cell / 2 - 6) / Math.hypot(6, 6);
      return <Chart x={(width - 4 * cell) / 2 + 18} y={28} w={4 * cell} h={3 * cell} xDomain={[-50, 350]} yDomain={[-50, 250]} xTicks={eastCentres} yTicks={northCentres} xTitle="metres east" yTitle="metres north">
        {(px, py) => {
          const cells = eastCentres.flatMap(x => northCentres.map(y => ({ x, y, key: x + '/' + y, empty: x === gap[0] && y === gap[1] })));
          const drawn = [line.supported, ...(guess && line.broken ? [line.guess] : [])].map(points => points.map(([x, y]) => [px(x), y === null ? null : py(y)]));
          const obstacles = pointsAlong([...drawn, ...cells.filter(({ empty }) => !empty).map(({ x, y }) => [[px(x), py(y)], [px(x) + east * unit, py(y) - north * unit]])]);
          return <>
            {cells.map(({ x, y, key, empty }) => empty ? <MissingCell key={key} x={px(x) - cell / 2} y={py(y) - cell / 2} w={cell} h={cell} />
              : <rect key={key} x={px(x) - cell / 2} y={py(y) - cell / 2} width={cell} height={cell} fill={scaleColour((cellTemperature(lakeField, x, y) - 17.5) / 9)} stroke={c.plot} />)}
            <Line points={line.supported} px={px} py={py} tone={tone.limit} width={3.6} />
            {guess && line.broken && <Line points={line.guess} px={px} py={py} tone={tone.stop} width={2.8} dash="6 5" />}
            {cells.filter(({ empty }) => !empty).map(({ x, y, key }) => <g key={key}>
              {east || north ? <Arrow x1={px(x)} y1={py(y)} x2={px(x) + east * unit} y2={py(y) - north * unit} color={c.ink} width={2.2} /> : <circle cx={px(x)} cy={py(y)} r="4" fill="none" stroke={c.ink} strokeWidth="2" />}
              <ClearCellText x={px(x)} y={py(y)} cell={cell} obstacles={obstacles} position={(cellTemperature(lakeField, x, y) - 17.5) / 9}>{cellTemperature(lakeField, x, y)}</ClearCellText>
            </g>)}
          </>;
        }}
      </Chart>;
    }}
  </Drawing>;
}

function ComponentDrawing({ east, north }) {
  const sideFor = width => 3 * cellSize(width);
  return <Drawing height={width => sideFor(width) + 70} maxWidth={360} label={`Wind components ${east} metres per second east and ${north} north.`}>
    {width => {
      const side = sideFor(width);
      return <Chart x={(width - side) / 2 + 18} y={28} w={side} h={side} xDomain={[-7, 7]} yDomain={[-7, 7]} xTicks={[-6, 0, 6]} yTicks={[-6, 0, 6]} xTitle="towards east (m/s)" yTitle="towards north (m/s)">
        {(px, py) => <>
          {[2, 4, 6].map(speed => <circle key={speed} cx={px(0)} cy={py(0)} r={px(speed) - px(0)} fill="none" stroke={c.axis} strokeDasharray="3 4" />)}
          {east !== 0 && <Arrow x1={px(0)} y1={py(0)} x2={px(east)} y2={py(0)} color={tone.model} width={3} />}
          {north !== 0 && <Arrow x1={px(east)} y1={py(0)} x2={px(east)} y2={py(north)} color={tone.model} width={3} />}
          {east || north ? <Arrow x1={px(0)} y1={py(0)} x2={px(east)} y2={py(north)} color={c.ink} width={3.4} /> : <circle cx={px(0)} cy={py(0)} r="5" fill="none" stroke={c.ink} strokeWidth="2.4" />}
        </>}
      </Chart>;
    }}
  </Drawing>;
}

export default function FieldLab() {
  const [levelC, setLevelC] = useState(20.5);
  const [guess, setGuess] = useState(false);
  const [east, setEast] = useState(3);
  const [north, setNorth] = useState(4);
  const { speed, towards } = windVector(east, north);
  const line = contourLine(levelC, lakeField);
  const { broken } = line;
  return <Bench>
    <StagePair>
      <PlotStage formula="temperature (°C) and wind" status={'contour ' + levelC + ' °C'} tone={broken && guess ? 'danger' : 'primary'}><FieldDrawing line={line} levelC={levelC} guess={guess} east={east} north={north} /></PlotStage>
      <PlotStage formula="the wind in parts" status={speed.toFixed(1) + ' m/s'}><ComponentDrawing east={east} north={north} /></PlotStage>
    </StagePair>
    <Legend items={[['Wind', c.ink], ['Its east and north parts', tone.model], ['Contour', tone.limit], ['Hatched: no data', tone.stop, 'dashed']]} />
    <ControlGroup title="Contour">
      <Slider name="Contour level" min={18.5} max={23} step={0.5} value={levelC} format={value => value + ' °C'} onChange={setLevelC} />
      {broken && <ChipToggle label="Guess the missing part" checked={guess} onChange={setGuess} />}
    </ControlGroup>
    <ControlGroup title="Wind">
      <Slider name="East part" min={-6} max={6} value={east} format={value => signed(value, 0) + ' m/s'} onChange={setEast} />
      <Slider name="North part" min={-6} max={6} value={north} format={value => signed(value, 0) + ' m/s'} onChange={setNorth} />
    </ControlGroup>
    <Result items={[['Speed', speed.toFixed(1) + ' m/s'], ['Blows towards', towards ?? 'nowhere'], ['Contour level', levelC + ' °C']]}>
      {!broken ? `The contour runs where the temperature is exactly ${levelC} °C. South of it is cooler and north of it is warmer.` : guess ? 'The dashed red part crosses the lake, where the model has no value. It is a guess and has to look like one.' : 'The contour breaks off where it would need the value of the empty lake cell.'}
      {' '}{speed ? `The arrows show the wind blowing towards the ${towards}. They say nothing about where the contour runs.` : 'There is no wind, so a small ring replaces the arrow.'}
    </Result>
  </Bench>;
}
