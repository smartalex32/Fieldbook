import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { fixtureMean } from './models.js';

const fixtures = {
  wet: { name: 'Three wet hours', readings: [2, 4, 3] },
  gap: { name: 'One gap', readings: [2, null, 4] },
  zero: { name: 'One zero', readings: [2, 0, 4] },
  both: { name: 'A gap and a zero', readings: [2, null, 0] },
  none: { name: 'Only gaps', readings: [null, null, null] },
};
const versions = { correct: 'Follows the rule', gapAsZero: 'Counts a gap as zero', zeroSkipped: 'Leaves out zeros' };
const show = value => value === null ? 'unavailable' : value.toFixed(2) + ' mm';

function MeanDrawing({ readings, code, expected, result }) {
  return <Drawing height={250} maxWidth={480} label={`Readings ${readings.map(value => value ?? 'gap').join(', ')}. Expected ${show(expected)}, code returns ${show(result)}.`}>
    {width => {
      const py = value => 178 - value * 36;
      const slot = (width - 40) / 3;
      const counted = readings.map(value => value === null ? code === 'gapAsZero' : code !== 'zeroSkipped' || value !== 0);
      const same = expected === result;
      return <>
        <Label x={4} y={14} anchor="start" size={13} tone={c.muted}>mm in each hour</Label>
        {[0, 1, 2, 3, 4].map(value => <g key={value}><path d={`M28 ${py(value)}H${width - 6}`} stroke={value ? c.grid : c.axis} /><Label x={20} y={py(value) + 5} anchor="end" size={13} mono tone={c.muted}>{value}</Label></g>)}
        {readings.map((value, index) => {
          const x = 34 + index * slot;
          return <g key={index}>
            {value === null ? <rect x={x + slot * 0.18} y={py(3.6)} width={slot * 0.6} height={py(0) - py(3.6)} fill="none" stroke={tone.stop} strokeDasharray="4 4" strokeWidth="1.6" />
              : <rect x={x + slot * 0.18} y={py(value) - (value ? 0 : 2)} width={slot * 0.6} height={Math.max(4, py(0) - py(value))} fill={tone.first} fillOpacity={value ? 0.3 : 1} stroke={tone.first} />}
            <Label x={x + slot * 0.48} y={198} size={13} mono>{value ?? 'gap'}</Label>
            <Label x={x + slot * 0.48} y={218} size={13} tone={counted[index] === (value !== null) ? c.muted : tone.stop}>{counted[index] ? value === null ? 'taken as 0' : 'counted' : 'left out'}</Label>
          </g>;
        })}
        {expected !== null && <path d={`M28 ${py(expected)}H${width - 6}`} stroke={tone.proof} strokeWidth="6" strokeOpacity=".45" />}
        {result !== null && <path d={`M28 ${py(result)}H${width - 6}`} stroke={same ? tone.proof : tone.stop} strokeWidth="2.4" strokeDasharray={same ? undefined : '6 4'} />}
        {same ? <Tick x={12} y={236} size={6} /> : <Cross x={12} y={236} size={6} />}
        <Label x={28} y={241} anchor="start" size={13} tone={same ? tone.proof : tone.stop}>{same ? `test passes: ${show(result)}` : `test fails: ${show(result)}`}</Label>
      </>;
    }}
  </Drawing>;
}

export default function FixtureLab() {
  const [fixture, setFixture] = useState('wet');
  const [code, setCode] = useState('gapAsZero');
  const { readings } = fixtures[fixture];
  const expected = fixtureMean({ readings, code: 'correct' });
  const result = fixtureMean({ readings, code });
  const caught = expected !== result;
  const faulty = code !== 'correct';
  return <Bench>
    <PlotStage formula="wide line: expected mean" status={caught ? 'Mistake found' : faulty ? 'Mistake not found' : 'Correct code passes'} tone={caught || !faulty ? 'success' : 'danger'}>
      <MeanDrawing readings={readings} code={code} expected={expected} result={result} />
    </PlotStage>
    <ControlGroup title="The test">
      <Select name="Fixture" value={fixture} onChange={setFixture} options={Object.entries(fixtures).map(([id, { name }]) => [id, name])} />
      <Select name="The code" value={code} onChange={setCode} options={Object.entries(versions)} />
    </ControlGroup>
    <Result items={[['Expected', show(expected)], ['Code returns', show(result)]]}>
      {!faulty ? expected === null ? 'There is nothing to divide by. The code says so and prints no number.' : 'The code follows the rule and passes. That alone does not show that this fixture could catch a mistake.'
        : caught ? 'The two results differ, so the test fails. This fixture catches the mistake.'
          : 'The code is wrong, but the result is right. This fixture contains nothing that would bring out the mistake.'}
    </Result>
    <p className="lab-caption">The rule is the mean over the readings that exist. Results are rounded to two decimals.</p>
  </Bench>;
}
