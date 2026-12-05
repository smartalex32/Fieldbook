import React, { useId, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { specialistModels } from './specialist-models.js';
import './extra.css';

const tones = [color.lime, color.teal, color.blue];

function tracePath(points, x, y, wrapAt) {
  return points.map(([horizontal, vertical], index) => {
    const move = !index || (wrapAt && Math.abs(vertical - points[index - 1][1]) > wrapAt);
    return (move ? 'M' : 'L') + x(horizontal) + ' ' + y(vertical);
  }).join('');
}

export default function SpecialistLab({ model, definition = specialistModels[model] }) {
  const { controls, x, y, evaluate, note } = definition;
  const [values, setValues] = useState(() => Object.fromEntries(controls.map(({ id, initial }) => [id, initial])));
  const { curves, marker, metrics } = evaluate(values);
  const clipId = useId();

  return (
    <div className="extra-lab">
      <Axes label={y.label + ' versus ' + x.label} xLabel={x.label} yLabel={y.label}
        xDomain={x.domain} xTicks={x.ticks} yDomain={y.domain} yTicks={y.ticks} responsive>
        {(sx, sy, top, bottom) => (
          <>
            <defs>
              <clipPath id={clipId}>
                <rect x={sx(x.domain[0]) - 5} y={top - 5} width={sx(x.domain[1]) - sx(x.domain[0]) + 10} height={bottom - top + 10} />
              </clipPath>
            </defs>
            <g clipPath={'url(#' + clipId + ')'}>
              {[...curves].reverse().map(({ label, points, wrapAt }, reverseIndex) => {
                const index = curves.length - reverseIndex - 1;
                return (
                  <path key={label} d={tracePath(points, sx, sy, wrapAt)}
                    fill="none" stroke={tones[index]} strokeWidth={index ? 2.5 : 3}
                    strokeDasharray={index ? '6 5' : undefined} />
                );
              })}
              {marker && (
                <circle cx={sx(marker[0])} cy={sy(marker[1])} r="5"
                  fill={tones[0]} stroke="var(--plot)" strokeWidth="1.5" />
              )}
            </g>
          </>
        )}
      </Axes>
      <Legend items={curves.map(({ label }, index) => [label, tones[index]])} />
      <div className="lab-controls">
        {controls.map(({ id, name, min, max, step, unit, digits }) => (
          <Slider key={id} name={name} min={min} max={max} step={step} value={values[id]}
            format={value => value.toFixed(digits) + (unit ? ' ' + unit : '')}
            onChange={value => setValues(current => ({ ...current, [id]: value }))} />
        ))}
      </div>
      <Metrics items={metrics} />
      <p className="lab-caption">{note}</p>
    </div>
  );
}
