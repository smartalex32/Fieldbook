import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Region } from '../../../components/lab/SystemFigure.jsx';
import { Note, tone } from '../drawing.jsx';
import { Bench, Result } from './bench.jsx';
import { makeSplit, related, splitCases } from './splits.js';

const rows = ['R-17', 'I-4', 'T-08'];

/** Two trays. Each family keeps its own row, so a leak is a line that crosses between the trays. */
function Trays({ holdout, leaked }) {
  return <Drawing height={250} maxWidth={620} label={`${holdout.length} held-out cases: ${holdout.map(item => item.id).join(', ')}. ${leaked.length} have a related case in development.`}>
    {width => {
      const compact = width < 420;
      const left = compact ? 4 : 64;
      const gap = compact ? 26 : 60;
      const tray = (width - left - 4 - gap) / 2;
      const trays = [left, left + tray + gap];
      const pitch = (tray - 14) / 3;
      const place = (item, side) => {
        const column = splitCases.filter(other => other.family === item.family && holdout.includes(other) === Boolean(side)).indexOf(item);
        return [trays[side] + 7 + (column % 3) * pitch, 52 + rows.indexOf(item.family) * 66 + Math.floor(column / 3) * 27];
      };
      const size = Math.min(pitch - 4, 44);
      return <>
        <Region x={trays[0]} y={22} w={tray} h={222} label={compact ? 'develop' : 'development'} />
        <Region x={trays[1]} y={22} w={tray} h={222} label="holdout" tone={tone.limit} />
        {!compact && rows.map((family, index) => <Note key={family} x={6} y={83 + index * 66} anchor="start" weight={700}>{family}</Note>)}
        {leaked.map(item => {
          const partner = splitCases.filter(other => !holdout.includes(other) && related(item, other))
            .toSorted((a, b) => Number(b.family === item.family) - Number(a.family === item.family) || place(b, 0)[0] - place(a, 0)[0])[0];
          const [x1, y1] = place(partner, 0);
          const [x2, y2] = place(item, 1);
          return <path key={item.id} d={`M${x1 + size} ${y1 + 11}L${x2} ${y2 + 11}`} stroke={tone.fail} strokeWidth="1.8" strokeDasharray="4 3" />;
        })}
        {splitCases.map(item => {
          const side = Number(holdout.includes(item));
          const bad = leaked.includes(item);
          const [x, y] = place(item, side);
          const colour = bad ? tone.fail : side ? tone.truth : c.muted;
          return <g key={item.id}>
            <rect x={x} y={y} width={size} height="22" rx="4" fill={c.plot} />
            <rect x={x} y={y} width={size} height="22" rx="4" fill={colour} fillOpacity=".18" stroke={colour} strokeWidth={bad ? 2.2 : 1.5} />
            <Note x={x + size / 2} y={y + 16} halo="none" mono>{item.family[0] + item.id.split('/')[1]}</Note>
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function SplitLab() {
  const [rule, setRule] = useState('shuffle');
  const [draw, setDraw] = useState(1);
  const { development, holdout, leaked } = makeSplit(rule, draw);
  const clean = holdout.length - leaked.length;
  return <Bench>
    <PlotStage formula="16 cases from three document families" status={leaked.length ? `${leaked.length} leaked` : 'no leaks'} tone={leaked.length ? 'danger' : 'success'}>
      <Trays holdout={holdout} leaked={leaked} />
    </PlotStage>
    <Legend items={[['Development case', c.muted, 'band'], ['Unseen held-out case', tone.truth, 'band'], ['Leaked case and one of its relatives', tone.fail, 'dashed']]} />
    <ControlGroup title="How to hold cases out">
      <Segmented label="Split rule" value={rule} onChange={setRule} options={[['shuffle', 'By chance'], ['family', 'By family'], ['source', 'By shared source']]} />
      {rule === 'shuffle' && <Slider name="Shuffle number" value={draw} min={1} max={12} onChange={setDraw} />}
    </ControlGroup>
    <Result items={[['Development cases', development.length], ['Held-out cases', holdout.length], ['Leaked held-out cases', leaked.length], ['Held-out cases from an unseen source', clean]]}>
      {rule === 'shuffle' ? 'Every held-out case has a relative in development. A good score may only show that the material was familiar. Another shuffle changes which cases leak, and the problem stays.'
        : rule === 'family' ? 'The I-4 family stays whole, and it still leaks. I-4 and R-17 both rest on the same safety procedure, and R-17 is in development.'
          : 'R-17 and I-4 stay together in development. The six T-08 cases share nothing with them, so they test unseen material.'}
    </Result>
  </Bench>;
}
