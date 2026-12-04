import React, { useId, useState } from 'react';
import { Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Choice, Toggle } from './controls.jsx';
import { circles, rayDefaults, rayTree, traceScene } from './rays.js';

const x = value => 20 + 16 * (value + 8);
const y = value => 125 - 16 * value;
const boxes = node => [node.box, ...(node.children?.flatMap(boxes) ?? [])];
const outline = boxes(rayTree);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function firstHit({ points }) {
  const hit = points.find(part => part.kind === 'hit');
  if (!hit) return 'No hit';
  const distance = Math.hypot(hit.to[0] - hit.from[0], hit.to[1] - hit.from[1]);
  return 'Circle ' + hit.id + ' at ' + distance.toFixed(2) + ' m';
}

export default function RayLab({ initialBounds = false }) {
  const [scene, setScene] = useState(rayDefaults);
  const [showBounds, setShowBounds] = useState(initialBounds);
  const [dragTarget, setDragTarget] = useState('camera');
  const area = useId();
  const baseline = traceScene(scene);
  const accelerated = traceScene(scene, rayTree);
  const saving = baseline.primitives ? 100 * (1 - accelerated.primitives / baseline.primitives) : 0;
  const descriptions = accelerated.points.map((part, i) => {
    if (part.kind === 'hit') return 'Hit circle ' + part.id + ' at (' + part.to.map(v => v.toFixed(1)).join(', ') + ') m.';
    if (part.kind === 'shadow') return part.id ? 'Light blocked by circle ' + part.id + '.' : 'Light reachable.';
    return i === 0 ? 'Primary ray missed.' : 'Reflected ray missed.';
  });
  const move = (role, axis, value) => setScene(previous => ({
    ...previous,
    [role]: previous[role].map((position, i) => i === axis ? value : position),
  }));
  function drag(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - box.left) * 420 / box.width;
    const py = (event.clientY - box.top) * 250 / box.height;
    const point = [
      clamp(Math.round(((px - 20) / 16 - 8) * 4) / 4, -8, 16),
      clamp(Math.round(((125 - py) / 16) * 4) / 4, -7, 7),
    ];
    setScene(previous => ({ ...previous, [dragTarget]: point }));
  }
  return <div className="extra-lab">
    <Choice label="Drag on diagram to move" value={dragTarget} onChange={setDragTarget}
      options={[[ 'camera', 'Camera' ], [ 'light', 'Light' ], [ 'aim', 'Aim point' ]]} />
    <figure className="extra-plot">
      <svg viewBox="0 0 420 250" role="img" aria-label="Ray paths through sixteen circles, with camera, aim and light"
        className="gfx-drag-panel"
        onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
        onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event); }}
        onPointerUp={event => { event.currentTarget.releasePointerCapture(event.pointerId); }}>
        <defs><clipPath id={area}><rect x="0" y="0" width="420" height="250" /></clipPath></defs>
        <g clipPath={'url(#' + area + ')'}>
          {showBounds && outline.map(({ min, max }, i) =>
            <rect key={i} x={x(min[0])} y={y(max[1])} width={16 * (max[0] - min[0])} height={16 * (max[1] - min[1])}
              fill="none" stroke={color.muted} strokeOpacity="0.75" strokeDasharray="2 3" />)}
          {circles.map(({ center: [cx, cy], radius, id }) => <g key={id}>
            <circle cx={x(cx)} cy={y(cy)} r={16 * radius} fill="var(--surface-muted)" stroke="var(--text)" />
            <text x={x(cx)} y={y(cy) + 4} textAnchor="middle">{id}</text>
          </g>)}
          {accelerated.points.map(({ kind, from, to }, i) => <line key={i}
            x1={x(from[0])} y1={y(from[1])} x2={x(to[0])} y2={y(to[1])} strokeWidth="2"
            stroke={kind === 'shadow' ? color.amber : color.lime} strokeDasharray={kind === 'shadow' ? '5 4' : undefined} />)}
          <path d={'M' + x(scene.aim[0]) + ' ' + (y(scene.aim[1]) - 6) + 'v12m-6 -6h12'} stroke={color.teal} strokeWidth="1.5" />
          <rect x={x(scene.camera[0]) - 4} y={y(scene.camera[1]) - 4} width="8" height="8" fill={color.lime} />
          <circle cx={x(scene.light[0])} cy={y(scene.light[1])} r="5" fill={color.amber} />
          <text x={x(scene.camera[0])} y={y(scene.camera[1]) + 19} textAnchor="middle">Camera</text>
          <text x={x(scene.light[0])} y={y(scene.light[1]) + 19} textAnchor="middle">Light</text>
        </g>
      </svg>
    </figure>
    <Legend items={[[ 'Primary and reflected (solid)', color.lime ], [ 'Light query (dashed)', color.amber ], [ 'Aim point (cross)', color.teal ]]} />
    <p className="lab-caption">{descriptions.join(' ') || 'Camera and aim coincide. Move either point to give the ray a direction.'}</p>
    <Metrics items={[
      ['Brute-force primary hit', firstHit(baseline)],
      ['Hierarchy primary hit', firstHit(accelerated)],
      ['Brute-force circle tests', baseline.primitives],
      ['Hierarchy circle tests', accelerated.primitives],
      ['Hierarchy box tests', accelerated.boxes],
      ['Fewer circle tests', saving.toFixed(0) + '%'],
    ]} />
    <div className="gfx-controls">
      {[[ 'camera', 'Camera' ], [ 'light', 'Light' ], [ 'aim', 'Aim' ]].map(([role, title]) =>
        <fieldset key={role}><legend>{title} position</legend>
          <Slider name={title + ' X (m)'} value={scene[role][0]} min={-8} max={16} step={0.25} onChange={v => move(role, 0, v)} />
          <Slider name={title + ' Y (m)'} value={scene[role][1]} min={-7} max={7} step={0.25} onChange={v => move(role, 1, v)} />
        </fieldset>)}
      <Slider name="Maximum surface hits" value={scene.bounces} min={1} max={4}
        onChange={bounces => setScene(previous => ({ ...previous, bounces }))} />
      <Toggle label="Show BVH boxes" value={showBounds} onChange={setShowBounds} />
    </div>
    <p className="lab-caption">The camera, point light and circular mirrors share one plane. Dashed light rays end at the first blocker or the light. Bounding boxes are axis-aligned and use a perimeter split cost. Box tests and circle tests have separate counters.</p>
  </div>;
}
