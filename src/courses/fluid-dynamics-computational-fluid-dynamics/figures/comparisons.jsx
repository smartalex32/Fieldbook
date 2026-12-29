import React from 'react';
import { nozzle, balance, dispersion, flap, refinement } from '../labs/comparison-models.js';
import { label, line, box, arrow, dot, repeat, curve, blue, green, axis, amber } from './parts.jsx';

export function Slot({ state: { areaMm2, speed } = nozzle(1000) }) {
  const h = areaMm2 / 40;
  return <>
    {line('M15 55H112L220 ' + (105-h) + 'H384V' + (105+h) + 'H220L112 155H15Z', blue, 2, null, blue)}
    {label(72, 32, '2000 mm²')}{label(304, 32, areaMm2 + ' mm²')}
    {arrow(44, 105, 36)}{arrow(224, 105, 120 * speed, 0, green)}
    {label(72, 186, '0.30 m/s')}{label(304, 186, speed.toFixed(2) + ' m/s', green)}
    {label(200, 221, 'Flow through both: 0.0006 m³/s')}
  </>;
}

export function Outlet({ state: { inlet, outlet, correction } = balance(0.10), trial = false }) {
  const end = 185 + 1150 * outlet;
  return <>
    {box(126, 51, 59, 96, blue)}{box(185, 51, 59, 96, axis)}
    {label(154, 32, 'Cell')}{label(244, 32, 'Neighbour')}
    {arrow(17, 81, 1150 * inlet)}{arrow(185, 119, 1150 * outlet, 0, green)}
    {label(65, 113, '0.12 in', blue)}{label(317, 100, outlet.toFixed(2) + ' out', green)}
    {line('M185 148V174H323V145',axis,1.5,'4 4')}
    {!trial && <>{line('M'+end+' 128V173', green, 1.5, '4 4')}{arrow(end, 174, 1150 * correction, 0, amber)}</>}
    {label(200, 211, (trial ? 'Out minus in: ' : 'Adjust outflow by ') +
      ((trial ? -correction : correction) > 0 ? '+' : '') + (trial ? -correction : correction).toFixed(2) + ' kg/s', trial ? green : amber)}
  </>;
}

export function Plume({ state: { centre, sigma, density } = dispersion(0.01) }) {
  const x = m => 55 + m * 32;
  const path = (a, b) => curve(120, t => {
    const m = a + t * (b - a);
    return [x(m), 177 - 140 * density(m)];
  });
  return <>
    {label(12, 24, 'Density (1/m)', axis, 'start')}{label(383, 24, 'Centre at 5 m', green, 'end')}
    {line('M55 37V177H375')}{label(30, 44, '1')}{label(30, 182, '0')}
    {line(path(centre-sigma, centre+sigma)+'V177H'+x(centre-sigma)+'Z', green, 1.5, null, green)}
    {line(path(0, 10), blue, 3)}{line('M215 42V177', green, 2, '5 5')}
    {arrow(215, 58, 32 * sigma, 0, green, true)}
    {label(260, 48, sigma.toFixed(3)+' m')}
    {label(55, 199, '0')}{label(215, 199, '5')}{label(375, 199, '10')}{label(215, 224, 'Distance (m)')}
  </>;
}

export function Cube({ state: { ratio, megabytes, updates } = refinement(2) }) {
  return <>
    {box(45, 74, 116, 116, blue)}
    {line('M45 74L95 36H211L161 74M211 36V152L161 190', blue)}
    {repeat(ratio-1, i => {
      const t = (i+1)/ratio;
      return <>
        {line('M45 '+(74+116*t)+'h116l50 -38M'+(45+116*t)+' 190v-116l50 -38',blue)}
        {line('M'+(45+50*t)+' '+(74-38*t)+'h116v116',blue)}
      </>;
    })}
    {label(302, 60, ratio ** 3 + ' × cells', blue)}
    {label(302, 104, megabytes+' MB')}
    {label(302, 148, ratio+' × steps')}
    {label(302, 192, updates+' × updates', green)}
    {label(118, 220, ratio+' per side')}
  </>;
}

export function Work({ state: { ratio, updates } = refinement(2) }) {
  // One square represents one original run. Columns count cells, rows count steps.
  const unit = Math.min(32, 320 / ratio ** 3);
  return <>
    {label(200, 26, 'Original run: one square')}
    {box(184, 39, 32, 32, green)}
    {label(200, 103, ratio ** 3+' × cells across, '+ratio+' × steps down')}
    {repeat(updates, i => box(200 - unit*ratio**3/2 + i % (ratio**3)*unit, 119+Math.floor(i/ratio**3)*unit, unit, unit, blue))}
    {label(200, 219, updates + ' × total updates', blue)}
  </>;
}

export function Flap({ state: { travel, clearance } = flap(400) }) {
  const tip = 52 + 7 * travel;
  return <>
    {line('M21 29V192H385',axis,5)}{line('M21 52H250',axis,2,'6 4')}
    {label(110, 32, 'Unloaded flap')}
    {line('M21 52C125 52 146 '+tip+' 250 '+tip,blue,6)}
    {arrow(250, tip-55, 0, 50, amber)}{label(286, tip-24, '2 N',amber)}
    {arrow(324, tip, 0, 192-tip, green,true)}{line('M256 '+tip+'H342',green,1.5,'3 4')}
    {label(232, (192+tip)/2+6, clearance.toFixed(2)+' mm left',green)}
    {label(110, 221, 'Initial gap 20 mm')}{label(298, 221, 'Fixed wall')}
  </>;
}
