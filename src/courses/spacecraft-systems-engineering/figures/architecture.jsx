import React from 'react';
import { LARKSPUR, LARKSPUR_MASS_ITEMS, LARKSPUR_MODES } from '../labs/models.js';
import { SPARE, missionMass } from '../labs/mission.js';
import { Arrow, Battery, Board, c, Camera, Cutaway, Label, Line, OrbitStrip, TimeCursor } from './parts.jsx';

function PayloadCutaway() {
  const [camera, electronics] = LARKSPUR_MASS_ITEMS;
  return <>
    <Label x={100} y={23}>Instrument</Label>
    <Label x={300} y={23}>Electronics</Label>
    <Camera x={100} y={63} />
    <Board x={268} y={43} />
    <Label x={100} y={110}>{camera.massKg} kg</Label>
    <Label x={300} y={110}>{electronics.massKg} kg</Label>
    <Cutaway x={200} y={205} />
    <Line d="M140 66L175 95V160M260 66L225 95V160" dash="5 4" />
    <Label x={200} y={183}>Payload bay</Label>
    <Line d="M73 239V263M172 251V280" />
    <Label x={73} y={284}>Solar panel</Label>
    <Label x={172} y={301}>Battery</Label>
    <Label x={302} y={284}>Bus</Label><Line d="M305 263L278 245" />
  </>;
}

function LinkedBudget() {
  const spare = missionMass({ spare: true }).rows.at(-1);
  return <>
    <Cutaway x={200} y={90} spare>
      <g transform="translate(-28 -28) scale(.7)"><Camera x={0} y={0} /></g>
      <g transform="translate(6 -42) scale(.7)"><Board x={0} y={0} /></g>
    </Cutaway>
    <Label x={200} y={245}>Spare board</Label>
    <Line d="M200 200V225" color={c.accent} width={2.5} />
    <Line d="M168 180H70V192M232 180H330V192" color={c.accent} dash="5 4" />
    <Label x={70} y={213}>Mass</Label><Label x={70} y={245} size={19}>+{spare.predictedKg.toFixed(2)} kg</Label>
    <Label x={330} y={213}>Power on</Label><Label x={330} y={245} size={19}>+{SPARE.powerW} W</Label>
  </>;
}

function Recorder({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    {[0, 14, 28].map(dy => <g key={dy}>
      <rect y={dy} width="58" height="12" rx="2" stroke={c.primary} fill={c.primary} fillOpacity=".16" strokeWidth="1.6" />
      <path d={`M6 ${dy + 6}h29m9 0h6`} stroke={c.primary} strokeWidth="3" />
    </g>)}
  </g>;
}

function PayloadPorts({ selection }) {
  const style = key => ({ opacity: selection === 'all' || selection === key ? 1 : 0.22 });
  const watts = LARKSPUR.payloadElectronicsW + LARKSPUR.payloadImagingW;
  return <>
    <Label x={200} y={22}>Payload</Label>
    <Camera x={154} y={68} /><Board x={213} y={48} />
    <Line d="M190 64H213M190 73H213" color={c.ink} />
    <Line d="M10 126H390" dash="9 4 2 4" />
    <Label x={14} y={115} anchor="start">Boundary</Label>
    <Label x={14} y={151} anchor="start">Bus</Label>
    <g {...style('power')}>
      <Line d="M68 211V185H119" color={c.accent} width={3} />
      <Arrow x1={119} y1={185} x2={119} y2={74} width={3} head={11} color={c.accent} />
      <Battery x={44} y={211} fraction={0.75} />
      <Label x={68} y={176}>{watts} W in</Label>
      <Label x={70} y={261}>Power</Label>
    </g>
    <g {...style('physical')}>
      <path d="M149 94v13h91v-17M161 107v28h-10m77-28v28h11" fill="none" stroke={c.axis} strokeWidth="4" />
      <Label x={200} y={154}>Mounts</Label>
      <Line d="M253 90V177H199" color={c.secondary} dash="2 4" width={3} />
      <Arrow x1={199} y1={177} x2={199} y2={210} head={10} dashed="2 4" width={3} color={c.secondary} />
      <Label x={166} y={199}>Heat</Label>
      <rect x="161" y="211" width="76" height="24" stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity=".15" />
      {[173, 186, 199, 212, 225].map(x => <Line key={x} d={`M${x} 212v22`} color={c.secondary} />)}
      <Label x={199} y={261}>Radiator</Label>
    </g>
    <g {...style('data')}>
      <Line d="M277 69H329" color={c.primary} dash="7 4" width={3} />
      <Arrow x1={329} x2={329} y1={69} y2={194} color={c.primary} dashed="7 4" width={3} head={11} />
      <Label x={329} y={32}>{LARKSPUR.payloadRateMbps} Mbit/s out</Label>
      <Recorder x={300} y={196} /><Label x={329} y={261}>Recorder</Label>
    </g>
  </>;
}

function PortFlow() {
  const total = 60 * LARKSPUR.payloadRateMbps;
  return <>
    <Label x={17} y={24} anchor="start">Data stored (Mbit)</Label>
    <Label x={378} y={24} anchor="end">20 Mbit/s in</Label>
    <path d="M72 179L364 49V179Z" fill={c.primary} fillOpacity=".14" />
    <Line d="M72 42V179H378" />
    <Line d="M72 179L364 49" color={c.primary} width={3} />
    {[0, 30, 60].map(t => {
      const x = 72 + 292 * t / 60;
      const value = LARKSPUR.payloadRateMbps * t;
      const y = 179 - 130 * value / total;
      return <g key={t}>
        {t > 0 && <Line d={`M72 ${y}H${x}`} dash="4 4" />}
        <Label x={59} y={y + 6} anchor="end">{value.toLocaleString('en-GB')}</Label>
        <Label x={x} y={204}>{t}</Label>
        <TimeCursor x={x} y={y} top={y} bottom={179} />
      </g>;
    })}
    <Label x={218} y={230}>Imaging time (seconds)</Label>
  </>;
}

function FunctionPath() {
  return <>
    <Label x={52} y={25}>Light</Label>
    {[-13, 0, 13].map(dx => <Arrow key={dx} x1={52 + dx} y1={37} x2={52 + dx} y2={75} color={c.accent} />)}
    <path d="M26 78Q52 66 78 78Q52 90 26 78Z" fill={c.accent} fillOpacity=".28" stroke={c.accent} strokeWidth="2" />
    <Line d="M31 80L46 110M52 82V110M73 80L58 110" color={c.accent} />
    <rect x="22" y="110" width="60" height="15" fill={c.primary} fillOpacity=".18" stroke={c.primary} strokeWidth="2" />
    {[32, 42, 52, 62, 72].map(x => <Line key={x} d={`M${x} 110v15`} color={c.primary} />)}
    <Label x={52} y={166}>Detector</Label>
    <Arrow x1={83} y1={118} x2={169} y2={118} color={c.primary} width={3} head={11} />
    <Label x={126} y={99}>1. Save</Label>
    <Recorder x={171} y={98} /><Label x={200} y={166}>Recorder</Label>
    <Arrow x1={231} y1={118} x2={315} y2={118} color={c.primary} width={3} dashed="7 4" head={11} />
    <Label x={273} y={99}>2. Read</Label>
    <Board x={316} y={98} />
    <Line d="M348 98V68M338 68h20" color={c.ink} width={3} />
    {[13, 24, 35].map(r => <Line key={r} d={`M${348 - r} ${68 - r}q${r} ${-r} ${2 * r} 0`} color={c.secondary} width={2.5} />)}
    <Label x={348} y={166}>Radio</Label>
  </>;
}

function ModeSequence() {
  const [standby, picture, radio] = LARKSPUR_MODES;
  const phases = [standby, picture, radio].map((mode, i) => ({
    name: ['Standby', 'Imaging', 'Downlink'][i], powerW: mode.powerW, span: 1,
  }));
  return <>
    <Label x={13} y={24} anchor="start">Launch</Label>
    <Arrow x1={85} y1={18} x2={126} y2={18} />
    <Label x={140} y={24} anchor="start">Slow spin and find Sun</Label>
    <Line d="M330 18H380V43H80" color={c.primary} />
    <Arrow x1={80} y1={43} x2={80} y2={63} />
    <Arrow x1={124} y1={78} x2={160} y2={78} />
    <Arrow x1={249} y1={78} x2={283} y2={78} />
    <OrbitStrip phases={phases} left={25} right={385} bottom={226} scale={1} labelY={83} />
    <Line d="M205 226V247H325V226" color={c.danger} dash="5 4" />
    <Arrow x1={265} y1={247} x2={265} y2={272} color={c.danger} />
    <Label x={282} y={269} anchor="start">Fault</Label>
    <Label x={265} y={294}>Safe mode</Label>
    <Line d="M214 289H10V78" color={c.secondary} dash="4 4" />
    <Arrow x1={10} y1={78} x2={39} y2={78} color={c.secondary} />
    <Label x={114} y={276}>Recovery</Label>
  </>;
}

export default {
  'payload-cutaway': [315, PayloadCutaway],
  'payload-and-bus': [278, PayloadPorts],
  'port-flow': [244, PortFlow],
  'function-path': [185, FunctionPath],
  'functional-architecture-and-modes': [310, ModeSequence],
  'linked-budget': [260, LinkedBudget],
};
