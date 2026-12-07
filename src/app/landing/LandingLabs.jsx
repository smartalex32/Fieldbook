import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpRight, ChevronRight, Pause, Play, Radar, RotateCcw } from 'lucide-react';
import { courseHref } from '../../catalog.js';
import { quadraticDescent } from '../../courses/ai-ml/labs/foundations/quadratic-model.js';
import { pulseTiming } from '../../courses/radar/labs/core/physics.js';
import LabCanvas from './LabCanvas.jsx';
import { detectionThresholdDb, drawDescent, drawRadar } from './labPlots.js';

const labTabs = [
  { id: 'radar', title: 'Radar pulse-echo', Icon: Radar, course: 'radar', lessonId: 'pulse-echo' },
  { id: 'descent', title: 'Gradient descent', Icon: Activity, course: 'ai', lab: 'lab-optimizer-ravine' },
];

// Names the course unit behind the visible simulation, from the real curriculum.
function labContext(tab, courses) {
  const course = courses[tab.course];
  const lesson = tab.lessonId ? course?.lessonsById.get(tab.lessonId) : course?.lessons.find(lesson => lesson.lab === tab.lab);
  return course && lesson ? course.title + ' — ' + lesson.unit.title : null;
}

function RangeControl({ label, value, unit, min, max, step, format = String, onChange }) {
  return (
    <label className="landing-lab-range">
      <span><span>{label}</span><b aria-hidden="true">{format(value)}{unit && ' ' + unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value}
        aria-label={label} aria-valuetext={format(value) + (unit ? ' ' + unit : '')}
        onChange={event => onChange(event.target.valueAsNumber)} />
    </label>
  );
}

function Telemetry({ values }) {
  return (
    <dl className="landing-telemetry">
      {values.map(([label, value, tone]) => <div key={label}>
        <dt>{label}</dt><dd data-tone={tone}>{value}</dd>
      </div>)}
    </dl>
  );
}

function PlotOverlay({ formula, status, tone }) {
  return (
    <div className="landing-lab-overlay">
      <span className="landing-lab-formula">{formula}</span>
      <span className="landing-lab-badge" data-tone={tone}>{status}</span>
    </div>
  );
}

function RadarDemo({ active, radar }) {
  const [range, setRange] = useState(2.7);
  const [snr, setSnr] = useState(16);
  const [pulseWidth, setPulseWidth] = useState(1.6);
  const { delaySeconds, rangeResolutionMeters } = pulseTiming(pulseWidth, range);
  const delay = delaySeconds * 1e6;
  const detected = snr > detectionThresholdDb;
  const draw = useCallback(frame => drawRadar(frame, { delay, pulseWidth, snr }), [delay, pulseWidth, snr]);
  const lesson = radar?.lessonsById.get('pulse-echo');

  return (
    <>
      <figure className="landing-lab-figure">
        <div className="landing-lab-plot landing-lab-radar-plot">
          <LabCanvas active={active} draw={draw} animate
            label={`Received amplitude over a 36 microsecond window: transmit pulse, then an echo after ${delay.toFixed(2)} microseconds, `
              + `with noise ${snr} decibels below the echo peak and a detection threshold ${detectionThresholdDb} decibels above the noise`} />
          <PlotOverlay formula="t = 2R / c" tone={detected ? 'success' : 'signal'}
            status={detected ? 'Echo above threshold' : 'Echo below threshold'} />
        </div>
        <figcaption>
          <span>Detected amplitude vs time · 3 µs per division</span>
          <span>c ≈ 3 × 10<sup>8</sup> m/s</span>
        </figcaption>
      </figure>
      <div className="landing-lab-controls">
        <RangeControl label="Target range" value={range} unit="km" min={0.75} max={4.5} step={0.05}
          format={value => value.toFixed(2)} onChange={setRange} />
        <RangeControl label="Noise floor (SNR)" value={snr} unit="dB" min={8} max={32} step={1} onChange={setSnr} />
        <RangeControl label="Pulse width" value={pulseWidth} unit="µs" min={0.4} max={3.4} step={0.1}
          format={value => value.toFixed(1)} onChange={setPulseWidth} />
      </div>
      <Telemetry values={[
        ['Round-trip delay', delay.toFixed(2) + ' µs'],
        ['Echo SNR', snr + ' dB', detected ? 'success' : 'signal'],
        ['Threshold', detectionThresholdDb + ' dB', 'signal'],
        ['Range resolution', rangeResolutionMeters.toFixed(0) + ' m'],
      ]} />
      <div className="landing-lab-caption">
        <span>One reflector · fixed echo amplitude</span>
        {lesson && <a href={courseHref(radar, lesson)}>Open radar lesson <ArrowUpRight size={14} aria-hidden="true" /></a>}
      </div>
    </>
  );
}

const curvature = 6;
const maxStep = 45;
const convergenceLoss = 0.0001;
const stepDuration = 240;

function DescentDemo({ active, ai }) {
  const [rate, setRate] = useState(0.16);
  const [momentum, setMomentum] = useState(0.35);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const lastStepAt = useRef(null);
  const { points, losses } = useMemo(() => quadraticDescent(curvature, rate, momentum, maxStep), [rate, momentum]);
  // Heavy-ball stability for the steepest eigenvalue of this positive quadratic.
  const margin = 2 * (1 + momentum) - rate * curvature;
  const loss = losses[step];
  const converged = loss < convergenceLoss;
  const diverged = margin < -1e-8 && Math.abs(points[step][1]) > 2;
  const done = converged || diverged || step === maxStep;
  const status = converged ? 'Converged' : margin < -1e-8 ? 'Diverging' : margin > 1e-8 ? 'Converging' : 'Marginal';
  const rateLimit = (2 * (1 + momentum) / curvature).toFixed(3);
  const badge = converged ? ['Within tolerance', 'success']
    : margin < -1e-8 ? [`Unstable · α > ${rateLimit}`, 'signal']
      : margin > 1e-8 ? [`Stable · α < ${rateLimit}`, 'primary'] : [`Marginal · α = ${rateLimit}`, 'signal'];
  const lesson = ai?.lessons.find(lesson => lesson.lab === 'lab-optimizer-ravine');

  function reset() {
    setPlaying(false);
    setStep(0);
    lastStepAt.current = null;
  }

  function advance() {
    setPlaying(false);
    setStep(step + 1);
    lastStepAt.current = null;
  }

  const draw = useCallback(frame => {
    if (!playing || done) {
      drawDescent(frame, { points, step, kappa: curvature });
      return;
    }
    const { elapsed, reducedMotion } = frame;
    lastStepAt.current ??= elapsed;
    const fraction = Math.min(1, (elapsed - lastStepAt.current) / stepDuration);
    drawDescent(frame, { points, step, kappa: curvature, fraction: reducedMotion ? 0 : fraction });
    if (fraction === 1) {
      lastStepAt.current = elapsed;
      setStep(step + 1);
    }
  }, [done, playing, points, step]);

  return (
    <>
      <figure className="landing-lab-figure">
        <div className="landing-lab-plot">
          <LabCanvas active={active} draw={draw} animate={playing && !done} animateWithReducedMotion
            label={`Contours of a quadratic loss with curvature ratio ${curvature} and the momentum path from θ₀ at step ${step}, loss ${loss.toPrecision(3)}`} />
          <PlotOverlay formula="θ ← θ − α v" status={badge[0]} tone={badge[1]} />
        </div>
        <figcaption>
          <span>L(θ) = ½(θ₁² + {curvature}θ₂²) · 1 unit per division</span>
          <span>v ← βv + ∇L</span>
        </figcaption>
      </figure>
      <div className="landing-lab-controls">
        <RangeControl label="Learning rate (α)" value={rate} min={0.01} max={0.6} step={0.01}
          format={value => value.toFixed(2)} onChange={value => { setRate(value); reset(); }} />
        <RangeControl label="Momentum" value={momentum} min={0} max={0.95} step={0.05}
          format={value => value.toFixed(2)} onChange={value => { setMomentum(value); reset(); }} />
        <div className="landing-lab-buttons">
          <button type="button" aria-label="Reset" title="Reset" onClick={reset}><RotateCcw size={15} aria-hidden="true" /></button>
          <button type="button" disabled={done} onClick={advance}>Step <ChevronRight size={14} aria-hidden="true" /></button>
          <button type="button" disabled={done} aria-label={playing && !done ? 'Pause' : 'Play'}
            title={playing && !done ? 'Pause' : 'Play'} onClick={() => {
              lastStepAt.current = null;
              setPlaying(!playing);
            }}>{playing && !done ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}</button>
        </div>
      </div>
      <Telemetry values={[
        ['Step', String(step).padStart(2, '0')], ['Loss', loss.toPrecision(4)], ['State', status, margin < -1e-8 ? 'signal' : 'success'],
        ['Stability limit', 'α < ' + rateLimit],
      ]} />
      <div className="landing-lab-caption">
        <span>Exact gradient · quadratic objective</span>
        {lesson && <a href={courseHref(ai, lesson)}>Open optimization lesson <ArrowUpRight size={14} aria-hidden="true" /></a>}
      </div>
    </>
  );
}

export default function LandingLabs({ radar, ai }) {
  const prefix = useId();
  const [mode, setMode] = useState(0);
  const context = labContext(labTabs[mode], { radar, ai });

  function navigateTab(event, index) {
    const moves = { ArrowLeft: (index + 1) % 2, ArrowRight: (index + 1) % 2, Home: 0, End: 1 };
    const next = moves[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    setMode(next);
    document.getElementById(prefix + '-' + labTabs[next].id)?.focus();
  }

  return (
    <section id="interactive-labs" className="landing-lab" tabIndex={-1} aria-labelledby={prefix + '-heading'}>
      <header className="landing-lab-heading">
        <div className="landing-lab-status">
          <i aria-hidden="true" />
          <h2 id={prefix + '-heading'} className="visually-hidden">Interactive labs</h2>
          <span>Live preview{context && ' · ' + context}</span>
        </div>
        <div className="landing-lab-tabs" role="tablist" aria-label="Choose a simulation">
          {labTabs.map(({ id, title, Icon }, index) => (
            <button key={id} id={prefix + '-' + id} type="button" role="tab" tabIndex={mode === index ? 0 : -1}
              aria-selected={mode === index} aria-controls={prefix + '-panel-' + id}
              onClick={() => setMode(index)} onKeyDown={event => navigateTab(event, index)}>
              <Icon size={15} aria-hidden="true" />{title}
            </button>
          ))}
        </div>
      </header>
      <div className="landing-lab-body">
        {labTabs.map(({ id }, index) => (
          <div key={id} role="tabpanel" id={prefix + '-panel-' + id} aria-labelledby={prefix + '-' + id} hidden={mode !== index}>
            {id === 'radar' ? <RadarDemo active={mode === index} radar={radar} /> : <DescentDemo active={mode === index} ai={ai} />}
          </div>
        ))}
      </div>
    </section>
  );
}
