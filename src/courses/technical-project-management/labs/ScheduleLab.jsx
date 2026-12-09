import React, { useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { baselineFinish } from '../content/case.js';
import EvidenceTable from './EvidenceTable.jsx';
import { birchSchedule } from './schedule-model.js';

const baseline = birchSchedule();

export default function ScheduleLab() {
  const [fixtureDays, setFixtureDays] = useState(3);
  const [requiredFinish, setRequiredFinish] = useState(baselineFinish);
  const { rows, finish, paths } = birchSchedule({ fixtureDays });
  const gap = requiredFinish - finish;
  const deadlineComparison = gap === 0 ? 'At the required day' : Math.abs(gap) + (Math.abs(gap) === 1 ? ' working day ' : ' working days ') + (gap > 0 ? 'before requirement' : 'after requirement');

  return <div className="extra-lab tpm-lab">
    <p>Use the approved Birch baseline as the reference. Change only the fixture build duration. All links are finish-to-start on one working-day calendar and the schedule assumes the resources are available. The required day compares against the scenario finish.</p>
    <div className="tpm-controls">
      <Slider name="Fixture build duration" value={fixtureDays} min={1} max={9} onChange={setFixtureDays}
        format={value => value + ' working days'} />
      <Slider name="Required finish" value={requiredFinish} min={10} max={18} onChange={setRequiredFinish}
        format={value => 'Day ' + value} />
    </div>
    <Metrics items={[
      ['Approved baseline finish', 'Day ' + baselineFinish],
      ['Scenario finish', 'Day ' + finish],
      ['Requirement comparison', deadlineComparison],
      [paths.length > 1 ? 'Tied critical paths' : 'Critical path', <ul key="paths">
        {paths.map(path => <li key={path.join('')}>{path.join(' → ')}</li>)}
      </ul>],
    ]} />
    <Axes responsive xLabel="Elapsed working day" yLabel="Activity"
      label={`Baseline to day ${baselineFinish}. Scenario to day ${finish}. Required finish is day ${requiredFinish}. The activity ledger gives exact dates.`}
      xDomain={[0, 18]} yDomain={[0, 8]} xTicks={[0, 3, 6, 9, 12, 15, 18]} yTicks={[]}>
      {(x, y, top, bottom) => <>
        <path d={`M${x(requiredFinish)} ${top}V${bottom}`} stroke="var(--chart-warning)" strokeWidth="2" strokeDasharray="2 4" />
        {rows.map((row, index) => {
          const approved = baseline.rows[index];
          const middle = y(rows.length - index);
          return <g key={row.id}>
            <text x={x(0) - 8} y={middle + 3} textAnchor="end">{row.id}</text>
            <rect x={x(approved.earlyStart)} y={middle - 9} width={x(approved.days) - x(0)} height="7"
              fill="none" stroke="var(--text)" strokeDasharray="4 2" />
            <rect x={x(row.earlyStart)} y={middle + 2} width={x(row.days) - x(0)} height="8"
              fill={row.totalFloat === 0 ? 'var(--chart-primary)' : 'var(--chart-secondary)'} />
          </g>;
        })}
      </>}
    </Axes>
    <p className="lab-caption">Dashed outlines mark baseline activity intervals. Solid bars mark scenario intervals. The dotted vertical line is the required finish. The table gives all dates and float values in working days.</p>
    <EvidenceTable label="Scenario activity ledger"
      columns={['Activity', 'After', 'Duration', 'Early start', 'Early finish', 'Late start', 'Late finish', 'Total float', 'Free float']}
      rows={rows.map(row => [
        row.id + ' · ' + row.name,
        row.after.join(', ') || 'Start',
        row.days, row.earlyStart, row.earlyFinish, row.lateStart, row.lateFinish, row.totalFloat, row.freeFloat,
      ])} />
  </div>;
}
