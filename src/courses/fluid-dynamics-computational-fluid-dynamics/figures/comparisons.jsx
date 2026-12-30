import React from 'react';
import { nozzle, balance, dispersion, flap, refinement } from '../labs/comparison-models.js';
import { label, line, box, arrow, dot, repeat, curve, blue, green, axis, ink, amber } from './parts.jsx';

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
    {label(144, 28, 'Cell')}{label(249, 28, 'Neighbour')}
    {!trial && <>
      {line('M140 99H234',axis,1,'3 3')}
      {dot(215,99,amber)}{dot(155,99-Math.sign(correction)*26,amber)}
      {line('M155 '+(99-Math.sign(correction)*26)+'H215V99',amber,1.6,'4 3')}
    </>}
    {arrow(17, 81, 1150 * inlet)}{arrow(185, 119, 1150 * outlet, 0, green)}
    {label(65, 113, '0.12 in', blue)}{label(317, 100, outlet.toFixed(2) + ' out', green)}
    {line('M185 148V174H323V145',axis,1.5,'4 4')}
    {!trial && <>{line('M'+end+' 128V173', green, 1.5, '4 4')}{arrow(end, 174, 1150 * correction, 0, amber)}</>}
    {label(174, 179, '0.12 needed', ink, 'end')}
    {!trial && label(200, 234, 'Pressure change · '+(correction ? (correction>0?'raise':'lower')+' left side' : 'none'),amber)}
    {label(200, 205, (trial ? 'Out minus in: ' : 'Adjust outflow by ') +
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
    {label(12, 24, 'Density (1/m)', ink, 'start')}{label(383, 24, 'Centre at 5 m', green, 'end')}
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

export function Work() {
  return <>
    {label(201,22,'Elapsed time (s)')}
    {line('M67 61H367')}{repeat(5,i=><>
      {line('M'+(67+75*i)+' 56v10')}{label(67+75*i,49,30*i)}
    </>)}
    {label(33,96,'One')}{box(67,76,300,28,blue)}
    {label(213,127,'120 worker-seconds',blue)}
    {repeat(4,i=><>{label(34,166+30*i,i+1)}{box(67,146+30*i,100,28,green)}</>)}
    {line('M142 136V274',amber,3,'5 5')}
    {label(271,176,'Four workers')}
    {label(271,202,'40 s each',green)}
    {label(276,231,'160 worker-seconds',green)}
    {label(151,296,'Ideal time · 30 s',amber)}
  </>;
}

export function Flap({ state: { travel, clearance } = flap(400) }) {
  const tip = 52 + 7 * travel;
  return <>
    {line('M21 29V75M21 192H385',axis,5)}{line('M21 52H250',axis,2,'6 4')}
    {label(110, 32, 'Unloaded flap')}
    {arrow(21,155,92)}{label(67,141,'Flow',blue)}
    {line('M21 52C97.33 52 173.67 '+(52+3.5*travel)+' 250 '+tip,blue,6)}
    {arrow(250, tip-55, 0, 50, amber)}{label(286, tip-24, '2 N',amber)}
    {arrow(324, tip, 0, 192-tip, green,true)}{line('M256 '+tip+'H342',green,1.5,'3 4')}
    {label(232, (192+tip)/2+6, clearance.toFixed(2)+' mm left',green)}
    {label(110, 221, 'Initial gap 20 mm')}{label(298, 221, 'Fixed wall')}
  </>;
}
