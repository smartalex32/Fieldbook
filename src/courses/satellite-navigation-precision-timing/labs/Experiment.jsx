import React from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';

export default function Experiment({ title, status, description, height, children, controls, result, items }) {
  return (
    <LabInstrument>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          alignItems: 'start',
          gap: '1rem',
        }}
      >
        <PlotStage formula={title} status={status} statusLive>
          <svg
            role="img"
            aria-label={description}
            viewBox={'0 0 400 ' + height}
            style={{ width: '100%', maxWidth: 510, alignSelf: 'center' }}
          >
            {children}
          </svg>
        </PlotStage>
        <div style={{ minWidth: 0, display: 'grid', gap: '0.85rem' }}>
          {controls}
          <p className="lab-caption" role="status">
            {result}
          </p>
        </div>
      </div>
      <Metrics items={items} />
    </LabInstrument>
  );
}
