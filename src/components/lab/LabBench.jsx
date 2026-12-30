import React, { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

export function LabInstrument({ className, children }) {
  return (
    <div className={'extra-lab lab-instrument' + (className ? ' ' + className : '')}>
      {children}
    </div>
  );
}

export function StagePair({ children }) {
  return <div className="lab-dual-stage lab-stage-pair">{children}</div>;
}

export function PlotStage({
  formula,
  status,
  tone = 'primary',
  captionLeft,
  captionRight,
  grid = false,
  overlay = false,
  statusLive = false,
  className,
  children,
}) {
  const hasHeader = Boolean(formula || status);
  const hasCaption = Boolean(captionLeft || captionRight);
  return (
    <figure className={'lab-stage-figure' + (className ? ' ' + className : '')}>
      <div className={'lab-stage-plot' + (grid ? ' lab-stage-grid' : '')}>
        {hasHeader && (
          <div className={overlay ? 'lab-stage-overlay' : 'lab-stage-bar'}>
            {formula ? <span className="lab-stage-formula">{formula}</span> : <span aria-hidden="true" />}
            {status && (
              <span className="lab-stage-badge" data-tone={tone} role={statusLive ? 'status' : undefined}>
                {status}
              </span>
            )}
          </div>
        )}
        {children}
      </div>
      {hasCaption && (
        <figcaption className="lab-stage-caption">
          <span>{captionLeft}</span>
          {captionRight && <span>{captionRight}</span>}
        </figcaption>
      )}
    </figure>
  );
}

export function StatusBanner({ tone = 'primary', children }) {
  return (
    <p role="status" className={'lab-status-banner' + (children ? '' : ' lab-status-empty')} data-tone={tone}>
      {children}
    </p>
  );
}

export function PlaybackBar({
  playing,
  onTogglePlay,
  onStep,
  onReset,
  disabled = false,
  stepLabel = 'Step',
  readout,
}) {
  return (
    <div className="lab-playback">
      {readout && <span className="lab-playback-readout">{readout}</span>}
      <div className="lab-playback-buttons">
        <button type="button" aria-label="Reset playback" title="Reset playback" onClick={onReset}>
          <RotateCcw size={15} aria-hidden="true" />
        </button>
        {onStep && (
          <button type="button" disabled={disabled} onClick={onStep}>
            {stepLabel} <ChevronRight size={14} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          disabled={disabled}
          aria-label={playing && !disabled ? 'Pause playback' : 'Play playback'}
          title={playing && !disabled ? 'Pause playback' : 'Play playback'}
          onClick={onTogglePlay}
        >
          {playing && !disabled ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export function usePlayback({ playing, onTick }) {
  const tickRef = useRef(onTick);
  tickRef.current = onTick;

  useEffect(() => {
    if (!playing) return;
    let frame = null;
    let previous = null;
    let stopped = false;

    function loop(now) {
      frame = null;
      if (document.hidden) {
        previous = null;
      } else {
        const dt = previous === null ? 0 : Math.min(0.05, Math.max(0, (now - previous) / 1000));
        previous = now;
        // Commit before the next frame, so a tick never starts from an already replaced value.
        if (dt > 0) flushSync(() => tickRef.current(dt));
      }
      if (!stopped) frame = requestAnimationFrame(loop);
    }

    frame = requestAnimationFrame(loop);
    return () => {
      stopped = true;
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [playing]);
}

export function ControlGroup({ title, children }) {
  return (
    <fieldset className="lab-control-group">
      <legend>{title}</legend>
      <div className="lab-control-group-body">{children}</div>
    </fieldset>
  );
}

/** Playback clock that starts paused, so reset and reduced motion stay calm. */
export function usePlayhead({ duration, rate = 1, step, loop = false, startAtEnd = false, initial = startAtEnd ? duration : 0, disabled = false }) {
  const span = Math.max(duration, 1e-9);
  const canAdvance = !disabled && duration > 0 && rate > 0;
  const [time, setTime] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const current = useRef(initial);
  const set = value => {
    current.current = value;
    setTime(value);
  };
  if (playing && !canAdvance) setPlaying(false);
  usePlayback({
    playing: playing && canAdvance,
    onTick: dt => {
      let next = current.current + dt * rate;
      if (next >= span) {
        if (loop) next %= span;
        else {
          next = span;
          setPlaying(false);
        }
      }
      set(next);
    },
  });
  return {
    time: Math.min(time, span),
    disabled: !canAdvance,
    playing,
    toggle: () => {
      if (!playing && !loop && current.current >= span) set(0);
      setPlaying(value => !value);
    },
    step: () => {
      setPlaying(false);
      const next = (current.current >= span ? 0 : current.current) + (step ?? span / 20);
      set(loop ? next % span : Math.min(span, next));
    },
    reset: () => {
      setPlaying(false);
      set(0);
    },
    seek: value => {
      setPlaying(false);
      set(Math.max(0, Math.min(span, value)));
    },
  };
}

export function ChipToggle({ label, checked, onChange, disabled = false }) {
  return (
    <label className="lab-chip-toggle" data-checked={checked || undefined} data-disabled={disabled || undefined}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={event => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

export function Segmented({ label, value, options, onChange }) {
  const prefix = useId();

  function handleKeyDown(event, index) {
    const len = options.length;
    if (!len) return;
    const moves = {
      ArrowRight: (index + 1) % len,
      ArrowDown: (index + 1) % len,
      ArrowLeft: (index - 1 + len) % len,
      ArrowUp: (index - 1 + len) % len,
      Home: 0,
      End: len - 1,
    };
    const next = moves[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    const [nextValue] = options[next];
    onChange(nextValue);
    document.getElementById(`${prefix}-${next}`)?.focus();
  }

  return (
    <div className="lab-segmented-field">
      {label && <span className="lab-segmented-label" id={`${prefix}-label`}>{label}</span>}
      <div className="lab-segmented" role="radiogroup" aria-labelledby={label ? `${prefix}-label` : undefined}
        aria-label={label ? undefined : 'Select option'}>
        {options.map(([optionValue, optionLabel], index) => {
          const selected = optionValue === value;
          return (
            <button
              key={optionValue}
              id={`${prefix}-${index}`}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(optionValue)}
              onKeyDown={event => handleKeyDown(event, index)}
            >
              {optionLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ToneScale({ items, activeId, label }) {
  return (
    <div className="lab-tone-scale" role="group" aria-label={label}>
      {items.map(([id, text, tone]) => {
        const active = id === activeId;
        return (
          <span key={id} className="lab-tone-scale-item" data-active={active || undefined} data-tone={tone}>
            {text}
          </span>
        );
      })}
    </div>
  );
}
