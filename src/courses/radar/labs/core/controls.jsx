import React, { useEffect, useId, useState } from 'react';
import { LessonText } from '../../../../components/lesson/LessonText.jsx';
import { COLOR } from './palette.js';
import { sig } from './numeric.js';

function useDebounced(value, ms = 450) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

const LOG_STEPS = 240;

export function Slider({ label, value, min, max, step = 1, onChange, format = (v) => sig(v, 3), unit = '', hint, log = false }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const pos = log ? Math.round((LOG_STEPS * Math.log(value / min)) / Math.log(max / min)) : value;
  const lo = log ? 0 : min;
  const hi = log ? LOG_STEPS : max;
  const pct = (100 * (pos - lo)) / (hi - lo);
  const text = `${format(value)}${unit ? ` ${unit}` : ''}`;
  const handle = (e) => {
    const raw = parseFloat(e.target.value);
    onChange(log ? Number((min * Math.pow(max / min, raw / LOG_STEPS)).toPrecision(3)) : raw);
  };
  return (
    <div className="lab-control lab-slider">
      <div className="lab-control-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{text}</output>
      </div>
      <input
        id={id}
        type="range"
        min={lo}
        max={hi}
        step={log ? 1 : step}
        value={pos}
        onChange={handle}
        style={{ '--lab-fill': `${pct}%` }}
        aria-valuetext={text}
        aria-describedby={hint ? hintId : undefined}
      />
      {hint ? (
        <p id={hintId} className="lab-hint">
          <LessonText>{hint}</LessonText>
        </p>
      ) : null}
    </div>
  );
}

export function Choice({ label, value, options, onChange, hint }) {
  const name = useId();
  return (
    <fieldset className="lab-control lab-choice">
      <legend>{label}</legend>
      <div className="lab-choice-row">
        {options.map((o) => (
          <label key={o.value} className="lab-chip" data-checked={o.value === value}>
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {hint ? <p className="lab-hint"><LessonText>{hint}</LessonText></p> : null}
    </fieldset>
  );
}

export function Toggle({ label, checked, onChange, hint }) {
  const id = useId();
  return (
    <div className="lab-control lab-toggle">
      <label htmlFor={id} className="lab-toggle-label">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
      {hint ? <p className="lab-hint"><LessonText>{hint}</LessonText></p> : null}
    </div>
  );
}

export function Metric({ label, value, unit, note, tone }) {
  return (
    <div className="lab-metric" data-tone={tone}>
      <dt><LessonText>{label}</LessonText></dt>
      <dd>
        <span className="lab-metric-value">{value}</span>
        {unit ? <span className="lab-metric-unit">{unit}</span> : null}
      </dd>
      {note ? <dd className="lab-metric-note"><LessonText>{note}</LessonText></dd> : null}
    </div>
  );
}

function Legend({ items, label = 'Legend' }) {
  return (
    <ul className="lab-legend" aria-label={label}>
      {items.map((it) => (
        <li key={it.label}>
          <svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true" focusable="false">
            {it.kind === 'area' ? (
              <rect x="3" y="1" width="24" height="10" rx="2" fill={it.color} fillOpacity={it.opacity ?? 0.3} stroke={it.color} strokeOpacity="0.7" />
            ) : it.kind === 'dot' ? (
              <circle cx="15" cy="6" r="4.2" fill={it.color} stroke={COLOR.halo} strokeWidth="1" />
            ) : (
              <line x1="2" y1="6" x2="28" y2="6" stroke={it.color} strokeWidth={it.width ?? 2.4} strokeDasharray={it.dash} strokeLinecap="round" />
            )}
          </svg>
          <span>{it.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function Figure({ title, caption, legend, className = '', children }) {
  return (
    <figure className={`lab-figure ${className}`.trim()}>
      <figcaption className="lab-figure-title">{title}</figcaption>
      {children}
      {legend ? <Legend items={legend} /> : null}
      {caption ? <p className="lab-caption"><LessonText>{caption}</LessonText></p> : null}
    </figure>
  );
}

export function LabFrame({ id, label, controls, children, metrics, status }) {
  const spoken = useDebounced(status, 600);
  const [lead, ...additionalFigures] = React.Children.toArray(children);
  return (
    <section className="core-lab" data-lab={id} data-secondary={additionalFigures.length > 0} aria-label={label}>
      <div className="lab-lead">{lead}</div>
      <div className="lab-controls" role="group" aria-label={`${label} controls`}>
        {controls}
      </div>
      {additionalFigures.length > 0 && <div className="lab-stage">{additionalFigures}</div>}
      <dl className="lab-metrics" aria-label={`${label} measurements`}>
        {metrics}
      </dl>
      <p className="lab-sr-only" role="status" aria-live="polite">
        {spoken}
      </p>
    </section>
  );
}
