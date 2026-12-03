import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { compareDesigns } from './models.js';

const tones = { joint: color.lime, independent: color.teal };

export default function DesignDecisionLab() {
  const [ceiling, setCeiling] = useState(48);
  const [weight, setWeight] = useState(50);
  const { results, leaders } = compareDesigns(ceiling, weight);
  const eligible = results.filter(({ score }) => score !== null);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Connection ceiling" value={ceiling} min={25} max={55}
          format={value => value + ' connections'} onChange={setCeiling} />
        <Slider name="Isolation weight" value={weight} min={0} max={100}
          format={value => value + '%'} onChange={setWeight} />
      </div>
      <Axes label="Weighted scores for eligible designs across isolation weights"
        xLabel="Isolation weight (%)" yLabel="Preference score"
        xDomain={[0, 100]} yDomain={[0, 5]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 1, 2, 3, 4, 5]} square>
        {(x, y) => (
          <>
            <line x1={x(weight)} x2={x(weight)} y1={y(0)} y2={y(5)} stroke="var(--muted)" strokeDasharray="4 4" />
            {eligible.map(({ id, simplicity, isolation, score }) => (
              <g key={id} stroke={tones[id]} strokeWidth="2" fill={tones[id]}>
                <line x1={x(0)} x2={x(100)} y1={y(simplicity)} y2={y(isolation)}
                  strokeDasharray={id === 'independent' ? '5 3' : undefined} />
                <circle cx={x(weight)} cy={y(score)} r="4" />
              </g>
            ))}
          </>
        )}
      </Axes>
      <Legend items={eligible.map(({ id, name }) => [name + (id === 'independent' ? ' (dashed)' : ''), tones[id]])} />
      <div aria-live="polite">
        <Metrics items={[
          ['Simplicity weight', (100 - weight) + '%'],
          ...results.map(({ name, connections, score }) => [
            name, connections + ' connections · ' + (score === null ? 'screened out' : score.toFixed(2) + ' points'),
          ]),
          ['Decision at these settings', leaders.length > 1 ? 'Tie · ' + leaders.join(' and ') : leaders[0] ?? 'No eligible design'],
        ]} />
      </div>
      <p className="lab-caption">An estimate equal to the ceiling qualifies. Ratings and connection estimates are fixed, synthetic inputs. The score expresses preference among eligible configurations. Confirm the real connection and service outcomes under the stated workload.</p>
    </div>
  );
}
