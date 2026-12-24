import React, { useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { grid, trainGridworld } from './operations-models.js';

const runs = 300;
const recent = 20;

const specials = { [grid.goal]: ['goal', '+1', tone.check], [grid.pit]: ['pit', '−1', tone.error], [grid.wall]: ['wall', '', c.axis] };

function Tile({ index, x, y, side, value, direction }) {
  const special = specials[index];
  const colour = special ? special[2] : value < 0 ? tone.error : tone.model;
  return <rect x={x + 1.5} y={y + 1.5} width={side - 3} height={side - 3} rx="4" fill={colour} fillOpacity={special ? 0.28 : Math.min(0.5, Math.abs(value) * 0.5)} stroke={direction || special ? colour : c.axis} strokeWidth={special ? 2 : 1.2} />;
}

function TileText({ index, x, y, side, value, direction }) {
  const special = specials[index];
  const middle = [x + side / 2, y + side / 2];
  return <g>
    {special ? <>
      <Label x={middle[0]} y={middle[1] + (special[1] ? -3 : 5)} size={13} halo="none">{special[0]}</Label>
      {special[1] && <Label x={middle[0]} y={middle[1] + 15} size={13} mono halo="none">{special[1]}</Label>}
    </> : <>
      <Label x={middle[0]} y={y + 22} size={13} mono halo="none">{direction ? fixed(value) : '0'}</Label>
      {direction && <Arrow x1={middle[0] - direction[1] * 9} y1={y + side * 0.68 - direction[0] * 9} x2={middle[0] + direction[1] * 9} y2={y + side * 0.68 + direction[0] * 9} color={c.ink} />}
    </>}
  </g>;
}

export default function GridLab() {
  const [discount, setDiscount] = useState(0.95);
  const [exploration, setExploration] = useState(0.1);
  const play = usePlayhead({ duration: runs, rate: 15, step: 1, initial: 25 });
  const done = Math.floor(play.time);
  const { history, path, squares, best } = trainGridworld({ discount, exploration, episodes: done });
  const startValue = history.at(-1)?.startValue ?? 0;
  const averages = history.map((_, index) => {
    const window = history.slice(Math.max(0, index - recent + 1), index + 1);
    return [index + 1, window.reduce((sum, run) => sum + run.collected, 0) / window.length];
  });
  const average = averages.at(-1)?.[1] ?? 0;
  const known = squares.filter(square => square.value > 0).length;
  const last = path.at(-1);

  return <MlLab quiet={play.playing}
    message={done === 0 ? 'The agent knows nothing yet. Every action looks equally good.'
      : `Run ${done} ${last === grid.goal ? 'reached the goal' : last === grid.pit ? 'fell into the pit' : 'gave up'} after ${path.length - 1} moves. ${known === 0 ? 'No square looks promising yet.' : `${known} ${known === 1 ? 'square has' : 'squares have'} a value above zero.`}`}
    metrics={[
      ['Learned value of the start', fixed(startValue, 3)],
      ['Best possible from the start', fixed(best, 3)],
      [`Collected, average of last ${recent} runs`, done ? fixed(average, 3) : 'none yet'],
    ]}
    caption={`Each move costs ${grid.moveCost}, and the learning rate is 0.2. All returns are discounted. Every setting starts again from an empty table with the same random numbers.`}>
    <StagePair>
      <PlotStage formula="best value and action" status={`Run ${done}`}>
        <Drawing height={270} maxWidth={440} label={`Four by four grid after ${done} runs. The start is top left and the goal bottom right. The start has a learned value of ${fixed(startValue)}.`}>
          {width => {
            const side = Math.min(63, (width - 8) / 4);
            const left = (width - side * 4) / 2;
            const centre = index => [left + (index % 4 + 0.5) * side, 8 + (Math.floor(index / 4) + 0.5) * side];
            const place = index => ({ x: left + index % 4 * side, y: 8 + Math.floor(index / 4) * side, side });
            return <>
              {squares.map((square, index) => <Tile key={index} index={index} {...place(index)} {...square} />)}
              {done > 0 && <polyline points={path.map(index => centre(index).join(',')).join(' ')} fill="none" stroke={tone.positive} strokeOpacity=".32" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />}
              {squares.map((square, index) => <TileText key={index} index={index} {...place(index)} {...square} />)}
              <circle cx={centre(0)[0]} cy={centre(0)[1]} r="5" fill={tone.positive} stroke={c.plot} strokeWidth="1.5" />
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="value learned and collected" status={`γ ${fixed(discount)}`}>
        <Drawing height={270} maxWidth={440} label={`Learned value of the start and average collected return over ${done} runs. The best possible value is ${fixed(best)}.`}>
          {width => <Chart box={[44, 32, width - 16, 216]} xDomain={[0, runs]} yDomain={[-1, 1]} xTicks={[0, 100, 200, 300]} yTicks={[-1, 0, 1]} xLabel="practice runs" yLabel="return from the start">
            {(x, y) => <>
              <Curve points={[[0, best], [runs, best]]} x={x} y={y} stroke={tone.check} dash="6 4" width={2} />
              {done > 1 && <Curve points={averages} x={x} y={y} stroke={tone.positive} width={2} />}
              {done > 1 && <Curve points={history.map((run, index) => [index + 1, run.startValue])} x={x} y={y} width={2.8} />}
              <circle cx={x(done)} cy={y(startValue)} r="6" fill={tone.model} stroke={c.plot} strokeWidth="2" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Learned value', tone.model], ['Latest run and what runs collect', tone.positive], ['Best possible', tone.check, 'dashed'], ['Value below zero', tone.error, 'band']]} />
    <PlaybackBar playing={play.playing} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next run" />
    <ControlGroup title="Practice">
      <Slider name="Practice runs" value={done} min={0} max={runs} onChange={play.seek} />
      <Slider name="Discount factor γ" value={discount} min={0.5} max={0.99} step={0.01} format={value => fixed(value)} onChange={setDiscount} />
      <Slider name="Exploration rate ε" value={exploration} min={0} max={0.5} step={0.05} format={value => percent(value)} onChange={setExploration} />
    </ControlGroup>
  </MlLab>;
}
