import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, Lines, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { lineage, madeFrom, reachedBy } from './models.js';

const names = {
  M18: ['M18', 'Monday'], M19: ['M19', 'Tuesday'], S12: ['S12', 'station list'], R41: ['R41', 'run'], R42: ['R42', 'run'],
  v41: ['mart 41', 'table'], v42: ['mart 42', 'table'], weekly: ['report', 'weekly'], dashboard: ['dashboard', 'daily'], features: ['features', 'for a model'],
};
const place = { M18: [0, 0], S12: [1, 0], M19: [2, 0], R41: [0, 1], R42: [2, 1], v41: [0, 2], v42: [2, 2], weekly: [0, 3], dashboard: [1, 3], features: [2, 3] };

function LineageDrawing({ item, found, back }) {
  return <Drawing height={318} maxWidth={580} label={`${names[item][0]}: ${[...found].map(id => names[id][0]).join(', ') || 'nothing further'}`}>
    {width => {
      const w = Math.min(150, (width - 16) / 3);
      const x = id => 2 + w / 2 + place[id][0] * (width - w - 4) / 2;
      const y = id => 6 + place[id][1] * 86;
      const marked = id => id === item || found.has(id);
      return <>
        {Object.entries(lineage).flatMap(([id, from]) => from.map(input => {
          const lit = marked(id) && marked(input);
          return <Arrow key={input + id} x1={x(input) + (x(id) - x(input)) * 0.1} y1={y(input) + 48} x2={x(id) - (x(id) - x(input)) * 0.1} y2={y(id) - 3} color={lit ? back ? tone.lookup : tone.stop : c.axis} width={lit ? 3 : 1.4} />;
        }))}
        {Object.entries(names).map(([id, lines]) => {
          const colour = id === item ? back ? tone.good : tone.stop : found.has(id) ? back ? tone.lookup : tone.stop : tone.rest;
          return <g key={id}><Cell x={x(id) - w / 2} y={y(id)} w={w} h={46} tone={colour} strong={id === item} dash={marked(id) ? undefined : '4 3'} />
            <Lines x={x(id)} y={y(id) + 19} gap={17} halo="none" lines={lines} /></g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function LineageLab() {
  const [direction, setDirection] = useState('back');
  const [item, setItem] = useState('dashboard');
  const back = direction === 'back';
  const found = back ? madeFrom(item) : reachedBy(item);
  const turn = value => {
    setDirection(value);
    setItem(value === 'back' ? 'dashboard' : 'M19');
  };
  const options = back ? ['dashboard', 'features', 'weekly', 'v42', 'v41'] : ['M19', 'M18', 'S12', 'R42', 'R41'];
  const list = [...found].map(id => names[id][0]);
  return <Bench>
    <PlotStage formula={back ? 'what was it made from?' : 'what did it reach?'} status={`${found.size} marked`} tone={back ? 'primary' : 'danger'}>
      <LineageDrawing item={item} found={found} back={back} />
    </PlotStage>
    <ControlGroup title="Follow the arrows">
      <Segmented label="Direction" value={direction} onChange={turn} options={[['back', 'Back to the source'], ['forward', 'On to the results']]} />
      <Select name={back ? 'Result with a question' : 'Input that was wrong'} value={item} onChange={setItem} options={options.map(id => [id, names[id].join(', ')])} />
    </ControlGroup>
    <Result items={[[back ? 'Made from' : 'Must be checked', found.size], ['Which', list.join(', ')]]}>
      {back ? 'Everything marked played a part in this result. The rest can be left out of the search.'
        : found.has('v41') && found.has('v42') ? 'Both runs used it, so every result has to be checked.' : 'Only one branch used it. The other results are not affected.'}
    </Result>
    <p className="lab-caption">Arrows run from an input to what was made with it. This only works if each run recorded the exact versions it read.</p>
  </Bench>;
}
