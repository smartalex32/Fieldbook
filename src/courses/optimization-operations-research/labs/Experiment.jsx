import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import experiments from './experiments.jsx';

export default function Experiment({ mode }) {
  const { controls, read } = experiments[mode];
  const [values, setValues] = useState(() => controls.map((control) => control[4]));
  const { title, status, height = 270, view, result } = read(...values);
  return (
    <LabInstrument>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,330px),1fr))',
          gap: '1rem',
          alignItems: 'start',
        }}
      >
        <PlotStage formula={title} status={status} statusLive>
          <svg
            role="img"
            aria-label={title + '. ' + result}
            viewBox={'0 0 400 ' + height}
            style={{ width: '100%', height: 'auto' }}
          >
            {view}
          </svg>
        </PlotStage>
        <div style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
          {controls.map(([name, min, max, step, , format = String], i) =>
            mode === 'court-rests' ? (
              <Segmented
                key={name}
                label={name}
                value={values[i]}
                options={[
                  [0, 'Open'],
                  [1, 'Closed'],
                ]}
                onChange={(v) => setValues([v])}
              />
            ) : (
              <Slider
                key={name}
                {...{ name, min, max, step, format }}
                value={values[i]}
                onChange={(v) => setValues((previous) => previous.map((old, j) => (i === j ? v : old)))}
              />
            ),
          )}
          <p className="lab-caption" role="status">
            {result}
          </p>
        </div>
      </div>
    </LabInstrument>
  );
}
