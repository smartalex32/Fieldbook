import React, { useState } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Slider } from '../../components/lab/PlotKit.jsx';
import receiving from './figures/receiving.jsx';
import position from './figures/position.jsx';
import errors from './figures/errors.jsx';
import corrections from './figures/corrections.jsx';
import timing from './figures/timing.jsx';
import assurance from './figures/assurance.jsx';

const drawings = { ...assurance, ...timing, ...corrections, ...errors, ...position, ...receiving };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [height, Drawing, title, caption, controls] = drawings[figure];
  if (controls) return <AdjustableFigure key={figure} {...{ height, Drawing, title, caption, controls }} />;
  return (
    <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
      <Drawing />
    </StaticFigure>
  );
}

// Explanation-only lessons keep the controls next to the geometry they describe.
function AdjustableFigure({ height, Drawing, title, caption, controls }) {
  const defaults = controls.map((control) => control.initial);
  const [values, setValues] = useState(defaults);
  const reading = caption(...values);
  return (
    <section className="navigation-example" aria-label={title} style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
      <StaticFigure fitPhone title={title} caption={reading} viewBox={'0 0 400 ' + height}>
        <Drawing values={values} />
      </StaticFigure>
      <div
        className="lab-controls"
        style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 180px),1fr))', alignItems: 'center' }}
      >
        {controls.map(({ name, initial, unit, ...range }, i) => (
          <Slider
            key={name}
            name={name}
            {...range}
            value={values[i]}
            format={(v) => v + unit}
            onChange={(next) => setValues(values.map((v, j) => (i === j ? next : v)))}
          />
        ))}
        <button className="button" type="button" onClick={() => setValues(defaults)}>
          Reset diagram
        </button>
      </div>
      <span className="visually-hidden" role="status">
        {reading}
      </span>
    </section>
  );
}
