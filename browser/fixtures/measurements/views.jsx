import React, { useState } from 'react';
import SourceDocuments from '../../../src/components/SourceDocuments.jsx';
import StaticFigure from '../../../src/components/StaticFigure.jsx';
import { Metrics, Slider } from '../../../src/components/lab/PlotKit.jsx';

export function MeasurementFigure() {
  return (
    <StaticFigure title="Scale marks" caption="The equally spaced marks represent equal increments." viewBox="0 0 200 80">
      <path d="M20 40H180 M20 30V50 M60 30V50 M100 30V50 M140 30V50 M180 30V50"
            fill="none" stroke="var(--text)" />
    </StaticFigure>
  );
}

export function ScaleLab({ initialReading }) {
  const [reading, setReading] = useState(initialReading);
  return (
    <>
      <div className="lab-controls">
        <Slider name="Reading" value={reading} min={1} max={5} onChange={setReading} />
      </div>
      <Metrics items={ [['Converted reading', 2 * reading]] } />
    </>
  );
}

export default function Sources() {
  return <SourceDocuments heading="Measurement sources"
                          documents={ [['Measurement notes', 'Report the unit alongside the number.']] } />;
}
