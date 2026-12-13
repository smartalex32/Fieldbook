import React, { useCallback, useState } from 'react';
import LabCanvas from '../../../components/lab/LabCanvas.jsx';
import { arrowhead, haloLabel, MONO_FONT } from '../../../components/lab/canvasKit.js';
import { CLOCK_RANGE_M_PER_NS, rangeReading } from './models.js';
import {
  ExactValues, Lab, Legend, Metrics, PlaybackBar, Plot, PlotStage, signed, Slider, StatusBanner, unit, usePlayback,
} from './views.jsx';

const STEP = 0.125;
const SPEED = 0.42;

// The canvas exaggerates the clock gap: 30 m beside a 21,000 km path is otherwise invisible.
function layout(width, height, offset) {
  const gapMax = Math.max(24, Math.min(54, width * 0.11));
  const sat = [38, 40];
  const rx = width - gapMax - 46;
  const ry = height - 66;
  const range = Math.hypot(rx - sat[0], ry - sat[1]);
  const angle = Math.atan2(ry - sat[1], rx - sat[0]);
  return { sat, rx, ry, range, angle, gap: offset / 200 * gapMax };
}

function drawSatellite(ctx, colors, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = colors.violet;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(-19, -4, 11, 8);
  ctx.fillRect(8, -4, 11, 8);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-19, -4, 11, 8);
  ctx.strokeRect(8, -4, 11, 8);
  ctx.fillStyle = colors.card;
  ctx.fillRect(-6, -6, 12, 12);
  ctx.strokeRect(-6, -6, 12, 12);
  ctx.restore();
}

function callout(ctx, colors, text, x, y, align, color) {
  ctx.font = '600 10.5px ' + MONO_FONT;
  const boxW = ctx.measureText(text).width + 14;
  const left = Math.round(align === 'right' ? x - boxW : x) + 0.5;
  ctx.save();
  ctx.fillStyle = colors.card;
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(left, y + 0.5, boxW, 22, 5);
  else ctx.rect(left, y + 0.5, boxW, 22);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  haloLabel(ctx, colors, text, left + boxW / 2, y + 15.5, { color, size: 10.5, weight: 600, haloWidth: 2 });
}

function drawReceiver(ctx, colors, x, y) {
  ctx.save();
  ctx.strokeStyle = colors.ink;
  ctx.fillStyle = colors.card;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 9, y + 14);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 9, y + 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = colors.axis;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 14.5);
  ctx.lineTo(x + 20, y + 14.5);
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let hx = x - 16; hx < x + 20; hx += 7) {
    ctx.beginPath();
    ctx.moveTo(hx, y + 15);
    ctx.lineTo(hx - 5, y + 21);
    ctx.stroke();
  }
  ctx.restore();
}

export default function RangeClockLab({ flightMs = 70, offsetNs = 100 }) {
  const initial = rangeReading(flightMs, offsetNs);
  const [flight, setFlight] = useState(initial ? flightMs : 70);
  const [offset, setOffset] = useState(initial ? offsetNs : 100);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(1);
  const reading = rangeReading(flight, offset);
  const xTicks = [-200, -100, 0, 100, 200];
  const truth = value => rangeReading(flight, value).clockM;
  const loopEnd = 1.3;

  usePlayback({
    playing,
    onTick: dt => setProgress(value => {
      const next = value + dt * SPEED;
      return next > loopEnd ? 0 : next;
    }),
  });

  const draw = useCallback(({ ctx, width, height, colors }) => {
    const { sat, rx, ry, range, angle, gap } = layout(width, height, offset);
    const spread = 0.36;
    const pseudo = range + gap;

    // Faint flight path from satellite to receiver.
    ctx.save();
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(sat[0], sat[1]);
    ctx.lineTo(rx, ry);
    ctx.stroke();
    ctx.setLineDash([]);

    // True range arc c·τ.
    ctx.strokeStyle = colors.secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sat[0], sat[1], range, angle - spread, angle + spread);
    ctx.stroke();

    // Clock-shifted pseudorange arc c(τ + δt_r).
    if (Math.abs(gap) > 0.5) {
      ctx.strokeStyle = colors.signal;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(sat[0], sat[1], pseudo, angle - spread, angle + spread);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Wavefront travelling outward from the satellite.
    const radius = progress * range;
    if (radius > 4) {
      for (let trail = 3; trail >= 0; trail -= 1) {
        const r = radius - trail * 7;
        if (r <= 4) continue;
        ctx.globalAlpha = trail === 0 ? 1 : 0.22 / trail;
        ctx.strokeStyle = colors.wave;
        ctx.lineWidth = trail === 0 ? 2.6 : 1.6;
        ctx.beginPath();
        ctx.arc(sat[0], sat[1], r, angle - spread * 0.8, angle + spread * 0.8);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const px = sat[0] + Math.cos(angle) * Math.min(radius, Math.max(range, pseudo));
      const py = sat[1] + Math.sin(angle) * Math.min(radius, Math.max(range, pseudo));
      ctx.fillStyle = colors.wave;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawSatellite(ctx, colors, sat[0], sat[1]);
    drawReceiver(ctx, colors, rx, ry);

    // Receiver flash at arrival.
    if (progress >= 0.97 && progress <= 1.12) {
      ctx.save();
      ctx.strokeStyle = colors.success;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry - 2, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Dimension along the line of sight from the true arc to the clock-shifted arc.
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const ax = sat[0] + ux * range;
    const ay = sat[1] + uy * range;
    const bx = sat[0] + ux * pseudo;
    const by = sat[1] + uy * pseudo;
    if (Math.abs(gap) > 6) {
      ctx.save();
      ctx.strokeStyle = colors.signalInk;
      ctx.fillStyle = colors.signalInk;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      const dir = Math.atan2(by - ay, bx - ax);
      arrowhead(ctx, bx, by, dir, 6);
      arrowhead(ctx, ax, ay, dir + Math.PI, 6);
      ctx.restore();
    }
    if (Math.abs(gap) > 0.5) {
      const lx = Math.min(width - 46, bx + (gap > 0 ? 6 : 10));
      const ly = Math.min(height - 8, by + (gap > 0 ? 18 : -6));
      haloLabel(ctx, colors, 'c·δt_r', lx, ly, { align: 'left', color: colors.signalInk, size: 10.5, weight: 600 });
    }

    // Short arc tags near the upper end of each arc, kept clear of the opposite arc.
    const labelAngle = angle - spread + 0.02;
    const tx = sat[0] + Math.cos(labelAngle) * range;
    const ty = sat[1] + Math.sin(labelAngle) * range;
    const showPseudo = Math.abs(gap) > 0.5;
    const qx = sat[0] + Math.cos(labelAngle) * pseudo;
    const qy = sat[1] + Math.sin(labelAngle) * pseudo;

    if (gap >= 0) {
      haloLabel(ctx, colors, 'cτ', Math.min(width - 8, tx - 7), Math.max(48, ty - 4),
        { align: 'right', color: colors.secondary, size: 11, weight: 700 });
      if (showPseudo) {
        const fitsRight = qx + 74 <= width - 6;
        haloLabel(
          ctx,
          colors,
          'c(τ+δt_r)',
          fitsRight ? qx + 7 : Math.min(width - 6, qx + 8),
          fitsRight ? Math.max(50, qy + 4) : Math.max(40, qy - 11),
          { align: fitsRight ? 'left' : 'right', color: colors.signalInk, size: 10.5, weight: 600 },
        );
      }
    } else {
      const fitsRight = tx + 26 <= width - 6;
      haloLabel(
        ctx,
        colors,
        'cτ',
        fitsRight ? tx + 7 : Math.min(width - 6, tx + 4),
        fitsRight ? Math.max(48, ty - 4) : Math.max(40, ty - 11),
        { align: fitsRight ? 'left' : 'right', color: colors.secondary, size: 11, weight: 700 },
      );
      if (showPseudo) {
        haloLabel(ctx, colors, 'c(τ+δt_r)', Math.min(width - 8, qx - 7), Math.max(50, qy + 4),
          { align: 'right', color: colors.signalInk, size: 10.5, weight: 600 });
      }
    }

    haloLabel(ctx, colors, 'Satellite', sat[0] - 20, sat[1] + 28, { align: 'left', color: colors.ink, size: 10.5, weight: 600 });
    haloLabel(ctx, colors, 'Receiver', rx - 16, ry + 4, { align: 'right', color: colors.ink, size: 10.5, weight: 600 });

    // Value readout (top right) and scale callout (bottom left).
    callout(ctx, colors, 'c·δt_r = ' + signed(offset * CLOCK_RANGE_M_PER_NS, 2) + ' m', width - 8, 8, 'right', colors.signalInk);
    callout(ctx, colors, '100 ns ≈ 30 m', 10, height - 32, 'left', colors.ink);
  }, [offset, progress]);

  const arrived = progress >= 1;
  const readout = arrived
    ? 'Arrival at τ = ' + flight + ' ms · clock ' + signed(offset) + ' ns'
    : 'In flight · ' + (progress * flight).toFixed(1) + ' of ' + flight + ' ms';
  const tone = offset === 0 ? 'success' : 'signal';
  const statusText = offset === 0
    ? 'The receiver clock agrees with system time, so the pseudorange equals the geometric range.'
    : offset > 0
      ? 'The receiver clock runs ahead, so arrival looks late and the pseudorange is longer than the geometric range.'
      : 'The receiver clock runs behind, so arrival looks early and the pseudorange is shorter than the geometric range.';

  return <Lab
    visual={<div className="lab-dual-stage">
      <div className="station-column">
        <PlotStage formula="P = c·τ + c·δt_r" status={signed(offset) + ' ns'} tone={tone}
          captionLeft="Clock gap drawn to an exaggerated scale" captionRight={'τ = ' + flight + ' ms'}>
          <LabCanvas className="lab-canvas station-canvas" draw={draw}
            label={'Signal flight from the satellite to the receiver. The true range arc and the clock-shifted pseudorange arc differ by '
              + signed(reading.clockM, 2) + ' metres.'} />
        </PlotStage>
        <PlaybackBar playing={playing} readout={readout}
          onTogglePlay={() => setPlaying(value => !value)}
          onStep={() => { setPlaying(false); setProgress(value => (value + STEP > loopEnd ? 0 : value + STEP)); }}
          onReset={() => { setPlaying(false); setProgress(0); }} />
      </div>
      <PlotStage formula="added range = c·δt_r" status={signed(reading.clockM, 2) + ' m'} tone={tone}
        captionLeft="Slope c ≈ 0.2998 m per ns">
        <Plot label="Clock contribution in metres by signed receiver offset, with the selected model point"
          xLabel="Receiver clock offset (ns)" yUnit="Added range (m)"
          xDomain={[-200, 200]} yDomain={[-60, 60]} xTicks={xTicks} yTicks={[-60, -30, 0, 30, 60]}>
          {(x, y, top, bottom, left) => <>
            <line className="station-axis" x1={x(0)} x2={x(0)} y1={top} y2={bottom} strokeDasharray="2 3" />
            <line className="station-axis" x1={left} x2={x(200)} y1={y(0)} y2={y(0)} strokeDasharray="2 3" />
            <line className="station-reference" x1={x(-200)} y1={y(truth(-200))} x2={x(200)} y2={y(truth(200))} />
            <path d={`M${x(offset)} ${y(0)}V${y(reading.clockM)}H${left}`} fill="none"
              stroke="var(--chart-warning)" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle className="station-model-point" cx={x(offset)} cy={y(reading.clockM)} r="5.5" />
          </>}
        </Plot>
      </PlotStage>
    </div>}
    controls={<>
      <Slider name="One-way flight time" value={flight} onChange={setFlight}
        min={60} max={90} format={unit('ms')} />
      <Slider name="Receiver clock offset" value={offset} onChange={setOffset}
        min={-200} max={200} format={value => signed(value) + ' ns'} />
    </>}
    status={<StatusBanner tone={tone}>{statusText}</StatusBanner>}
    metrics={<Metrics items={[
      ['Geometric range', reading.geometricM.toFixed(2) + ' m', 'primary'],
      ['Clock contribution', signed(reading.clockM, 4) + ' m', tone],
      ['Synthetic pseudorange', reading.observedM.toFixed(4) + ' m'],
    ]} />}>
    <Legend items={[
      ['Geometric range cτ', 'var(--chart-secondary)'],
      ['Pseudorange c(τ+δt_r)', 'var(--chart-warning)', 'dashed'],
      ['Signal wavefront', 'var(--chart-blue)'],
      ['Selected offset', 'var(--chart-primary)', 'marker'],
    ]} />
    <ExactValues columns={['Term', 'Value']} rows={[
      ['One-way flight', flight + ' ms'],
      ['Receiver offset', signed(offset) + ' ns'],
      ['Geometric range', reading.geometricM.toFixed(6) + ' m'],
      ['Clock contribution', signed(reading.clockM, 7) + ' m'],
      ['Synthetic pseudorange', reading.observedM.toFixed(7) + ' m'],
    ]} />
    <p className="lab-caption">The straight line is the analytical clock contribution at exact vacuum light speed and the hollow circle marks the current reading. In the flight schematic the solid arc is the true range and the dashed arc is where the receiver clock places the signal. The gap is exaggerated for visibility. The controlled flight and offset are synthetic. The satellite clock, atmospheric delay and hardware effects are held at zero.</p>
  </Lab>;
}
