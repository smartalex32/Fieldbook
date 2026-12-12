import React, { useCallback, useMemo, useState } from 'react';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import { arrowhead, drawVector, graticule, haloLabel } from '../../../components/lab/canvasKit.js';
import {
  DualStage, Lab, PlaybackBar, PlotStage, Slider, Trace, fixed, flagIntervals, format, niceScale, percent, sampleAt, tone,
  usePlayhead,
} from './LabParts.jsx';
import { slewSimulation } from './models.js';

const durationS = 120;
const wheelVisualRate = 2 * Math.PI * 0.15; // rad of drawn wheel rotation per simulated second at the momentum limit

function curvedArrow(ctx, cx, cy, radius, start, sweep, color, width = 2) {
  if (Math.abs(sweep) < 0.05) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, start, start + sweep, sweep < 0);
  ctx.stroke();
  const end = start + sweep;
  const ex = cx + radius * Math.cos(end);
  const ey = cy + radius * Math.sin(end);
  const tangent = end + (sweep > 0 ? Math.PI / 2 : -Math.PI / 2);
  arrowhead(ctx, ex, ey, tangent, 7);
  ctx.restore();
}

function drawSlew({ ctx, width, height, colors }, { angleDeg, targetDeg, rateDeg, wheel, maxMomentum, wheelPhase, saturated, time }) {
  const cx = width * 0.34;
  const cy = height * 0.5;
  const s = Math.min(width * 0.1, height * 0.13);
  const reach = Math.min(width * 0.3, height * 0.4);
  graticule(ctx, colors, width, height, cx, cy, 24);
  const theta = angleDeg * Math.PI / 180;
  const target = targetDeg * Math.PI / 180;

  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + reach * 1.1, cy);
  ctx.stroke();
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + reach * 1.1 * Math.cos(target), cy - reach * 1.1 * Math.sin(target));
  ctx.stroke();
  ctx.restore();
  haloLabel(ctx, colors, '0°', cx + reach * 1.1 + 4, cy + 4, { align: 'left', size: 10 });
  haloLabel(ctx, colors, 'θ_cmd ' + fixed(targetDeg, 0) + '°', cx + reach * 1.12 * Math.cos(target), cy - reach * 1.12 * Math.sin(target) + (target >= 0 ? -6 : 14),
    { color: colors.signalInk, size: 10.5, weight: 600 });

  ctx.save();
  ctx.fillStyle = colors.wave;
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, reach * 0.62, 0, -theta, theta > 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-theta);
  ctx.fillStyle = colors.secondary;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(-s * 0.22, -s * 2.15, s * 0.44, s * 1.25);
  ctx.fillRect(-s * 0.22, s * 0.9, s * 0.44, s * 1.25);
  ctx.globalAlpha = 1;
  ctx.fillStyle = colors.card;
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.rect(-s, -s * 0.8, s * 2, s * 1.6);
  ctx.fill();
  ctx.stroke();
  drawVector(ctx, colors, s, 0, reach, 0, { color: colors.wave, width: 2.6, headSize: 8 });
  ctx.restore();
  const side = targetDeg > angleDeg ? -1 : 1;
  const along = reach * 0.74;
  haloLabel(ctx, colors, 'boresight', cx + along * Math.cos(theta) - side * 13 * Math.sin(theta),
    cy - along * Math.sin(theta) - side * 13 * Math.cos(theta) + 4, { color: colors.wave, size: 10.5, weight: 600 });

  const bodyMomentum = rateDeg * Math.PI / 180;
  if (Math.abs(rateDeg) > 0.02) {
    curvedArrow(ctx, cx, cy, s * 2.5, -theta + Math.PI * 0.62, -Math.sign(bodyMomentum) * 0.9, colors.wave, 2.2);
    haloLabel(ctx, colors, 'Jω', cx + s * 2.5 * Math.cos(-theta + Math.PI * 0.62) - 6, cy + s * 2.5 * Math.sin(-theta + Math.PI * 0.62) - 6,
      { align: 'right', color: colors.wave, size: 10.5, weight: 600 });
  }

  const wx = width * 0.8;
  const wy = height * 0.6;
  const rw = Math.min(width * 0.085, height * 0.13);
  const flash = saturated ? 0.55 + 0.45 * Math.sin(time * 1.4) : 1;
  ctx.save();
  ctx.fillStyle = colors.card;
  ctx.strokeStyle = saturated ? colors.danger : colors.ink;
  ctx.globalAlpha = saturated ? flash : 1;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(wx, wy, rw, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.muted;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i += 1) {
    const a = wheelPhase + i * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + rw * 0.85 * Math.cos(a), wy + rw * 0.85 * Math.sin(a));
    ctx.stroke();
  }
  ctx.fillStyle = colors.ink;
  ctx.beginPath();
  ctx.arc(wx, wy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (Math.abs(wheel) > maxMomentum * 0.01) {
    curvedArrow(ctx, wx, wy, rw + 9, Math.PI * 1.15, -Math.sign(wheel) * 1.1, saturated ? colors.danger : colors.signal, 2.2);
  }
  haloLabel(ctx, colors, 'Reaction wheel', wx, wy + rw + 22, { size: 10.5, color: colors.ink, weight: 600 });

  const x0 = width * 0.56;
  const x1 = width - 12;
  const by = height - 34;
  const mid = (x0 + x1) / 2;
  const fraction = maxMomentum > 0 ? Math.max(-1, Math.min(1, wheel / maxMomentum)) : 0;
  ctx.fillStyle = colors.grid;
  ctx.fillRect(x0, by, x1 - x0, 10);
  ctx.fillStyle = saturated ? colors.danger : colors.signal;
  ctx.globalAlpha = saturated ? flash : 0.9;
  ctx.fillRect(Math.min(mid, mid + fraction * (mid - x0)), by, Math.abs(fraction) * (mid - x0), 10);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.axis;
  ctx.strokeRect(x0 + 0.5, by + 0.5, x1 - x0 - 1, 9);
  ctx.strokeStyle = colors.ink;
  ctx.beginPath();
  ctx.moveTo(mid + 0.5, by - 3);
  ctx.lineTo(mid + 0.5, by + 13);
  ctx.stroke();
  haloLabel(ctx, colors, '−h_max', x0, by + 24, { align: 'left', size: 9.5 });
  haloLabel(ctx, colors, '+h_max', x1, by + 24, { align: 'right', size: 9.5 });
  haloLabel(ctx, colors, (saturated ? 'SATURATED · ' : 'h_w ') + fixed(wheel, 3) + ' N·m·s', mid, by - 7,
    { size: 10, color: saturated ? colors.danger : colors.ink, weight: 600 });

  haloLabel(ctx, colors, 'θ ' + fixed(angleDeg, 1) + '°', 10, 18, { align: 'left', size: 11, color: colors.wave, weight: 600 });
  haloLabel(ctx, colors, 'ω ' + fixed(rateDeg, 2) + ' °/s', 10, 34, { align: 'left', size: 10.5, color: colors.muted });
  haloLabel(ctx, colors, 'Jω + h_w = 0', 10, height - 12, { align: 'left', size: 10, color: colors.muted });
}

function SlewBench({ result, view, angleDeg, maxMomentum }) {
  const playhead = usePlayhead({ duration: durationS, rate: 12, step: 5 });
  const samples = result.samples;
  const phases = useMemo(() => {
    const out = [0];
    for (let i = 1; i < samples.length; i += 1) {
      const dt = samples[i][0] - samples[i - 1][0];
      const h = (samples[i][3] + samples[i - 1][3]) / 2;
      out.push(out[i - 1] - (maxMomentum > 0 ? h / maxMomentum : 0) * wheelVisualRate * dt);
    }
    return out;
  }, [samples, maxMomentum]);
  const time = playhead.time;
  const angle = sampleAt(samples, time, 1);
  const rate = sampleAt(samples, time, 2);
  const wheel = sampleAt(samples, time, 3);
  const index = Math.min(phases.length - 1, Math.floor(time));
  const wheelPhase = phases[index] + (phases[Math.min(phases.length - 1, index + 1)] - phases[index]) * (time - index);
  const saturated = maxMomentum > 0 && Math.abs(wheel) >= maxMomentum * 0.995;
  const draw = useCallback(frame => drawSlew(frame, {
    angleDeg: angle, targetDeg: angleDeg, rateDeg: rate, wheel, maxMomentum, wheelPhase, saturated, time,
  }), [angle, angleDeg, rate, wheel, maxMomentum, wheelPhase, saturated, time]);

  const momentum = view === 'momentum';
  const values = samples.map(([t, a, , h]) => [t, momentum ? h : a]);
  const saturation = flagIntervals(samples, sample => maxMomentum > 0 && Math.abs(sample[3]) >= maxMomentum * 0.999)
    .map(([from, to]) => ({ from, to, tone: tone.danger, name: 'Wheel saturated' }));
  const y = momentum
    ? niceScale(-maxMomentum * 1.15, maxMomentum * 1.15, 6)
    : niceScale(Math.min(0, angleDeg, ...values.map(point => point[1])) - 2, Math.max(0, angleDeg, ...values.map(point => point[1])) + 2, 5);
  const band = Math.abs(angleDeg) * 0.02;
  const settled = result.settlingS !== null;
  return <DualStage>
    <PlotStage formula="τ = −K_p(θ − θ_cmd) − K_d ω" status={saturated ? 'WHEEL SATURATED' : 'h_w ' + percent(maxMomentum > 0 ? Math.abs(wheel) / maxMomentum : 0) + ' OF LIMIT'}
      tone={saturated ? 'danger' : 'primary'}>
      <LabCanvas draw={draw} className="spacecraft-canvas"
        label={`Spacecraft body rotated to ${fixed(angle, 1)} degrees toward a ${angleDeg} degree command, with the reaction wheel storing ${fixed(wheel, 3)} newton metre seconds`} />
      <div className="spacecraft-stage-foot">
        <PlaybackBar playing={playhead.playing} onTogglePlay={playhead.toggle} onStep={playhead.step} onReset={playhead.reset}
          stepLabel="+5 s" readout={'t ' + fixed(time, 1) + ' / ' + durationS + ' s'} />
      </div>
    </PlotStage>
    <PlotStage formula={momentum ? 'h_w = −Jω' : 'θ(t) → θ_cmd ± 2%'}
      status={momentum
        ? (result.momentumLimited ? 'MOMENTUM SATURATED' : 'WITHIN WHEEL LIMIT')
        : (settled ? 'SETTLED · ' + fixed(result.settlingS, 1) + ' s' : 'NOT SETTLED')}
      tone={momentum ? (result.momentumLimited ? 'danger' : 'success') : (settled ? 'success' : 'danger')}
      captionLeft={'Overshoot ' + percent(result.overshootFraction)} captionRight={'Peak torque ' + fixed(result.peakTorque, 3) + ' N·m'}>
      <Trace label={momentum ? 'Wheel momentum and upper and lower wheel limits' : 'Modelled slew angle and target angle'}
        xLabel="Time (s)" yLabel={momentum ? 'Wheel momentum (N·m·s)' : 'Body angle (°)'}
        xRange={[0, durationS]} yRange={y.domain} xTicks={[0, 30, 60, 90, 120]} yTicks={y.ticks}
        lines={[{ name: momentum ? 'Wheel momentum' : 'Body angle', data: values, marker: [time, momentum ? wheel : angle] }]}
        spans={saturation} cursor={time}
        hBands={momentum || band === 0 ? [] : [{ from: angleDeg - band, to: angleDeg + band, tone: tone.success, name: '±2% settling band' }]}
        limits={momentum
          ? [{ name: 'Wheel momentum limits', value: maxMomentum }, { name: 'Lower wheel limit', value: -maxMomentum, legend: false }]
          : [
            { name: 'Target angle', value: angleDeg },
            ...(settled && result.settlingS > 0 ? [{ name: 'Settling time', value: result.settlingS, vertical: true, tone: tone.success, pattern: 'dotted' }] : []),
          ]} />
    </PlotStage>
  </DualStage>;
}

export default function Slew({ view }) {
  const [inertia, setInertia] = useState(15);
  const [angleDeg, setAngle] = useState(30);
  const [naturalFrequency, setFrequency] = useState(0.16);
  const [dampingRatio, setDamping] = useState(0.7);
  const [maxTorque, setTorque] = useState(0.05);
  const [maxMomentum, setMomentum] = useState(view === 'momentum' ? 0.4 : 1);
  const result = useMemo(
    () => slewSimulation({ inertia, angleDeg, naturalFrequency, dampingRatio, maxTorque, maxMomentum, durationS }),
    [inertia, angleDeg, naturalFrequency, dampingRatio, maxTorque, maxMomentum],
  );
  const limited = result.torqueLimited || result.momentumLimited;
  return <Lab scope="Input: inertia, demanded angle and wheel limits. Model: single-axis feedback. Decision: settle within ±2% without exhausting authority."
    controls={<>
      <Slider name="Moment of inertia" min={5} max={30} value={inertia} onChange={setInertia} format={format('kg·m²')} />
      <Slider name="Requested angle" min={-60} max={60} value={angleDeg} onChange={setAngle} format={format('°')} />
      <Slider name="Controller natural frequency" min={0.06} max={0.28} step={0.01} value={naturalFrequency} onChange={setFrequency} format={format('rad/s', 2)} />
      <Slider name="Damping ratio" min={0.2} max={1.4} step={0.1} value={dampingRatio} onChange={setDamping} format={value => fixed(value, 1)} />
      <Slider name="Wheel torque limit" min={0.01} max={0.3} step={0.01} value={maxTorque} onChange={setTorque} format={format('N·m', 2)} />
      <Slider name="Wheel momentum limit" min={0.05} max={3} step={0.05} value={maxMomentum} onChange={setMomentum} format={format('N·m·s', 2)} />
    </>}
    metrics={[
      ['Final angle', fixed(result.finalAngleDeg, 2) + '°'],
      ['Settling time', result.settlingS === null ? 'Outside band at end of run' : fixed(result.settlingS, 1) + ' s', result.settlingS === null ? 'danger' : 'success'],
      ['Overshoot along the target direction', percent(result.overshootFraction)],
      ['Peak applied torque', fixed(result.peakTorque, 3) + ' N·m'],
      ['Actuator limits', [result.torqueLimited && 'Torque clipped', result.momentumLimited && 'Momentum saturated'].filter(Boolean).join(' · ') || 'Neither limit reached', limited ? 'signal' : 'success'],
    ]}
    assumptions="One rigid axis, perfect angle and rate sensing, proportional–derivative control and an initially stationary wheel. No flexible modes, environmental torque or cross-axis coupling."
    headers={['Sample time (s)', 'Angle (°)', 'Rate (°/s)', 'Stored momentum (N·m·s)']}
    rows={result.samples.filter(sample => sample[0] % 20 === 0).map(([time, angle, rate, wheel]) =>
      [time, fixed(angle, 3), fixed(rate, 3), fixed(wheel, 3)])}>
    <SlewBench result={result} view={view} angleDeg={angleDeg} maxMomentum={maxMomentum} />
  </Lab>;
}
