import React from 'react';
import { AngleArc, Dimension } from '../../../components/lab/FigureKit.jsx';
import { LARKSPUR } from '../labs/models.js';
import { PIXEL_M, pointingOffset } from '../labs/mission.js';
import { Arrow, c, Label, Line, Satellite } from './parts.jsx';

function LakePasses() {
  return <>
    <Line d="M200 12V244" color={c.grid} />
    {[false, true].map(cloud => <g key={String(cloud)} transform={`translate(${cloud ? 300 : 100} 0)`}>
      <Label x={0} y={23}>{cloud ? 'Return in cloud' : 'Clear pass'}</Label>
      <Satellite x={0} y={54} />
      <path d="M-92 196Q0 165 92 196V217H-92Z" fill={c.secondary} fillOpacity=".13" />
      <path d="M-70 190Q-56 178 -25 182T12 180Q31 174 63 191L45 202Q22 211 3 203T-45 204Z"
        fill={c.primary} fillOpacity=".22" stroke={c.primary} strokeWidth="2" />
      <path d="M0 77L-37 192Q0 203 37 192Z" fill={c.accent} fillOpacity=".12" />
      <Line d="M-37 192L0 77L37 192" color={c.accent} dash={cloud ? '5 4' : undefined} />
      <Line d="M0 77V192" dash="4 4" color={c.ink} />
      <ellipse cy="192" rx="37" ry="8" fill={c.accent} fillOpacity=".18" stroke={c.accent} strokeWidth="2" strokeDasharray={cloud ? '4 3' : undefined} />
      {cloud ? <path d="M-47 148a16 16 0 0 1 0-32a24 24 0 0 1 46-8a20 20 0 0 1 35 10a15 15 0 0 1 0 30Z"
        fill={c.plot} stroke={c.muted} strokeWidth="2.5" /> : <>
        <Arrow x1={-85} y1={78} x2={-85} y2={181} doubleEnded color={c.axis} />
        <Label x={-53} y={135} size={15}>{LARKSPUR.altitudeKm} km</Label>
        <Label x={38} y={108} anchor="start">Nadir</Label>
        <Line d="M34 103H4" color={c.ink} />
        <Line d="M0 200V221" color={c.accent} />
      </>}
      <Label x={0} y={240}>{cloud ? 'No water reading' : 'Lake footprint'}</Label>
    </g>)}
  </>;
}

function ShorePixel() {
  return <>
    <path d="M14 42H386V182H14Z" fill={c.secondary} fillOpacity=".15" />
    <path d="M14 42H120C136 86 250 36 270 95S172 101 235 182H14Z"
      fill={c.primary} fillOpacity=".22" stroke={c.primary} strokeWidth="2" />
    <Label x={53} y={103}>Water</Label><Label x={345} y={103}>Land</Label>
    {[90, 200].map(x => <g key={x}>
      <rect x={x} y="42" width="110" height="110" fill="none" stroke={c.ink} strokeWidth="2" />
      <Label x={x + 55} y={28}>{PIXEL_M} m</Label>
    </g>)}
    <ellipse cx="166" cy="97" rx="27" ry="16" transform="rotate(-23 166 97)" fill={c.accent} fillOpacity=".65" stroke={c.accent} strokeWidth="2" />
    <Line d="M162 114L140 134V154" color={c.ink} />
    <Label x={140} y={173}>Warm patch</Label>
    <Dimension x1={90} x2={310} y1={182} y2={182} offset={31} label="120 m" size={16} color={c.ink} mono={false} />
  </>;
}

// A fixed horizontal scale keeps one pixel the same size even at zero error.
const origin = 96;
const side = 104;
const centre = pixels => origin + pixels * side;

export function AimTriangle({ angleDeg, offset }) {
  const x = centre(offset.pixels);
  const angle = Math.atan2(x - origin, 148) * 180 / Math.PI;
  return <>
    <Satellite x={origin} y={33} />
    <Arrow x1={18} y1={56} x2={18} y2={204} color={c.axis} doubleEnded />
    <Label x={56} y={136}>{LARKSPUR.altitudeKm} km</Label>
    <Line d="M18 204H368" />
    <path d={`M96 56V204H${x}Z`} fill={c.primary} fillOpacity=".1" />
    <Line d={`M96 56L${x} 204`} color={c.primary} width={3} />
    <Line d="M96 56V204" color={c.ink} dash="5 5" />
    {angle > 0 && <AngleArc cx={origin} cy={56} r={58} startDeg={90 - angle} endDeg={90} width={3} color={c.accent} />}
    <Label x={383} y={39} anchor="end">Angle enlarged</Label>
    <Label x={383} y={74} anchor="end" size={20}>{angleDeg.toFixed(3)}°</Label>
    <Label x={383} y={134} anchor="end">Map shift</Label>
    <Label x={383} y={169} anchor="end" size={20}>{offset.metres.toFixed(1)} m</Label>
    <rect x={origin - 5} y="199" width="10" height="10" fill={c.ink} />
    <circle cx={x} cy="204" r="6" fill={c.plot} stroke={c.primary} strokeWidth="3" />
    {x - origin > 16 && <Arrow x1={origin} y1={221} x2={x} y2={221} doubleEnded color={c.primary} />}
    <Dimension x1={origin} y1={233} x2={origin + side} y2={233} label="60 m" size={16} offset={26} mono={false} color={c.ink} />
    <Label x={220} y={256} anchor="start">One pixel</Label>
  </>;
}

export function LakeFootprint({ offset }) {
  const x = centre(offset.pixels);
  return <>
    <rect x="12" y="50" width="376" height="166" fill={c.axis} fillOpacity=".08" />
    <path d="M12 50H211Q159 79 202 99T181 149Q138 156 184 177T203 216H12Z"
      stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity=".26" />
    <Label x={44} y={36} anchor="start">Water</Label>
    <Label x={356} y={36} anchor="end">Land</Label>
    {[0, 1, 2].map(i => <rect key={i} x={centre(i) - side / 2} y="81" width={side} height={side} fill="none" stroke={c.axis} strokeWidth="1.5" />)}
    <rect x={x - side / 2} y="81" width={side} height={side} fill={c.primary} fillOpacity=".20" stroke={c.primary} strokeWidth="3" />
    <rect x={44} y="81" width={side} height={side} fill="none" stroke={c.ink} strokeWidth="2.5" strokeDasharray="7 5" />
    <path d="M87 133H105M96 124V142" stroke={c.ink} strokeWidth="3" />
    <circle cx={x} cy="133" r="6" stroke={c.primary} strokeWidth="3" fill={c.plot} />
    <Line d="M32 246H68" color={c.ink} dash="7 4" width={3} /><Label x={78} y={252} anchor="start">True pixel</Label>
    <Line d="M196 246H232" color={c.primary} width={3} /><Label x={242} y={252} anchor="start">Map estimate</Label>
  </>;
}

export default {
  'mission-architecture-introduction': [256, LakePasses],
  'shore-pixel': [228, ShorePixel],
  'aim-budget': [276, () => <AimTriangle angleDeg={0.006} offset={pointingOffset(0.006)} />],
};
