import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { outageTarget, rankReturnOptions } from './models.js';

const tones = { kiosk: color.lime, branch: color.teal };
const atZero = rankReturnOptions(0).results;
const atFull = rankReturnOptions(100).results;

export default function ReturnTradeLab() {
  const [recovery, setRecovery] = useState(50);
  const { results, leaders } = rankReturnOptions(recovery);
  const preference = leaders.map(id => results.find(option => option.id === id).name).join(' and ');

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Recovery weight" value={recovery} min={0} max={100}
          format={value => value + '%'} onChange={setRecovery} />
      </div>
      <Axes label="Weighted scores for eligible return service concepts at recovery weights from zero to 100 percent"
        xLabel="Recovery weight (%)" yLabel="Weighted score" xDomain={[0, 100]} yDomain={[0, 5]}
        xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 1, 2, 3, 4, 5]} square>
        {(x, y) => (
          <>
            <line x1={x(recovery)} x2={x(recovery)} y1={y(0)} y2={y(5)}
              stroke="var(--muted)" strokeDasharray="4 4" />
            {results.map(({ id, score }, index) => score === null ? null : (
              <g key={id} stroke={tones[id]} strokeWidth="2">
                <line x1={x(0)} x2={x(100)} y1={y(atZero[index].score)} y2={y(atFull[index].score)} />
                <circle cx={x(recovery)} cy={y(score)} r="4" fill={tones[id]} />
              </g>
            ))}
          </>
        )}
      </Axes>
      <Legend items={results.filter(({ score }) => score !== null).map(({ id, name }) => [name, tones[id]])} />
      <div aria-live="polite">
        <Metrics items={[
          ['Maintainability weight', (100 - recovery) + '%'],
          ...results.map(({ name, capacity, score }) => [name,
            score === null ? capacity + ' returns · screened out' : capacity + ' returns · ' + score.toFixed(2) + ' points']),
          [leaders.length === 2 ? 'Tie' : 'Higher score', preference],
        ]} />
      </div>
      <p className="lab-caption">Estimated capacity must reach {outageTarget} accepted returns during the specified catalogue outage.
        Ratings stay fixed from 0 to 5. The lab ranks preferences for eligible options. Integrated evidence
        is still needed to establish service performance.</p>
    </div>
  );
}
