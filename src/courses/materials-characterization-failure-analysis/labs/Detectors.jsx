import React, { useState } from 'react';
import { Arrow, DualStage, Lab, PlotStage, Schematic, Select, Text, tone } from './LabParts.jsx';

const views = {
  optical: { label: 'Reflected light', ridge: 'Visible edge', patch: 'Subtle contrast', signal: 'Reflected light' },
  secondary: { label: 'Secondary electrons', ridge: 'Strong relief contrast', patch: 'Subtle contrast', signal: 'Near-surface shape and edges' },
  backscatter: { label: 'Backscattered electrons', ridge: 'Subtle contrast', patch: 'Bright patch', signal: 'Composition, orientation and slope' },
};

const beam = 'var(--chart-blue)';
const se = 'var(--chart-primary)';
const bse = 'var(--chart-violet)';
const light = 'var(--chart-warning)';

/** Instrument geometry: where each signal starts in the specimen and which detector collects it. */
function Chamber({ view }) {
  const optical = view === 'optical';
  const on = key => view === key;
  return <Schematic width={360} height={300}
    label={optical
      ? 'Reflected-light microscope: light comes down through the objective and reflects from the polished surface.'
      : `Electron microscope chamber. The ${views[view].label.toLowerCase()} detector is active. Secondary electrons escape from the top few nanometres; backscattered electrons return from deeper in the interaction volume.`}>
    {optical ? <g>
      <ellipse cx="180" cy="62" rx="56" ry="12" fill={light} fillOpacity="0.16" stroke={light} strokeWidth="2" />
      <rect x="150" y="16" width="60" height="40" rx="4" fill={tone.card} stroke={tone.axis} strokeWidth="1.6" />
      <Text x={222} y={40} anchor="start" size={13}>objective lens</Text>
      <path d="M140 74L170 172M220 74L190 172" fill="none" stroke={light} strokeWidth="2.2" />
      <Arrow x1={150} y1={92} x2={160} y2={126} color={light} width={2.2} />
      <Arrow x1={200} y1={126} x2={210} y2={92} color={light} width={2.2} />
      <Text x={232} y={116} anchor="start" size={13} fill={tone.signal}>reflected light</Text>
    </g> : <g>
      <path d="M150 14h60v26l-18 18h-24l-18-18z" fill={tone.card} stroke={tone.axis} strokeWidth="1.6" />
      <Text x={222} y={28} anchor="start" size={13}>electron column</Text>
      <line x1="180" y1="58" x2="180" y2="172" stroke={beam} strokeWidth="3" />
      <rect x="132" y="62" width="34" height="9" rx="2" fill={on('backscatter') ? bse : tone.card} fillOpacity={on('backscatter') ? 0.85 : 1} stroke={bse} strokeWidth="1.6" />
      <rect x="194" y="62" width="34" height="9" rx="2" fill={on('backscatter') ? bse : tone.card} fillOpacity={on('backscatter') ? 0.85 : 1} stroke={bse} strokeWidth="1.6" />
      <Text x={126} y={70} anchor="end" size={13} fill={bse}>BSE ring</Text>
      <path d="M176 168Q160 120 150 74M184 168Q200 120 210 74" fill="none" stroke={bse} strokeWidth="1.8" strokeDasharray="5 3" opacity={on('backscatter') ? 1 : 0.45} />
      <rect x="290" y="104" width="44" height="32" rx="4" fill={on('secondary') ? se : tone.card} fillOpacity={on('secondary') ? 0.8 : 1} stroke={se} strokeWidth="1.8" />
      <Text x={312} y={156} size={13} fill={se}>SE detector</Text>
      <path d="M190 170Q238 150 286 122M196 172Q250 168 288 132" fill="none" stroke={se} strokeWidth="1.8" strokeDasharray="3 3" opacity={on('secondary') ? 1 : 0.45} />
      <Arrow x1={276} y1={126} x2={288} y2={120} color={se} width={1.8} head={7} />
    </g>}
    <rect x="40" y="172" width="280" height="110" fill="var(--chart-secondary)" fillOpacity="0.1" stroke={tone.axis} strokeWidth="1.6" />
    <line x1="40" x2="320" y1="172" y2="172" stroke={tone.ink} strokeWidth="2" />
    {optical
      ? <rect x="120" y="172" width="120" height="4" fill={light} fillOpacity="0.8" />
      : <>
        <path d="M180 174C140 182 132 236 180 262C228 236 220 182 180 174Z" fill={bse} fillOpacity={on('backscatter') ? 0.3 : 0.14}
          stroke={bse} strokeWidth="1.6" strokeDasharray="4 3" />
        <rect x="152" y="172" width="56" height="5" fill={se} fillOpacity={on('secondary') ? 0.95 : 0.5} />
      </>}
    <Text x={52} y={196} anchor="start" size={12.5} weight={600} fill={tone.muted}>specimen</Text>
    {optical
      ? <Text x={180} y={212} size={13} fill={tone.signal}>signal from the surface</Text>
      : <>
        <Text x={232} y={192} anchor="start" size={12.5} fill={se}>SE: top few nm</Text>
        <Text x={232} y={232} anchor="start" size={12.5} fill={bse}>BSE: deeper</Text>
        <Text x={52} y={274} anchor="start" size={12} weight={500} fill={tone.muted}>interaction volume, not to scale</Text>
      </>}
  </Schematic>;
}

/** Same synthetic field E-17-A in each view; only the contrast mechanism changes. */
function FieldImage({ view }) {
  const optical = view === 'optical';
  const palette = optical
    ? { bg: '#d6d0c2', base: '#bdb6a6', ink: '#1c2226', edge: '#4a4a44', bright: '#f4efe4' }
    : { bg: '#1f272b', base: '#353f44', ink: '#eef3f2', edge: '#eef3f2', bright: '#f6f8f7' };
  const selected = views[view];
  const ridgeBright = view === 'secondary';
  const patchBright = view === 'backscatter';
  return <Schematic width={360} height={248}
    label={selected.label + ' synthetic section. R1: ' + selected.ridge + '. P1: ' + selected.patch}>
    <rect x="16" y="16" width="328" height="176" rx="6" fill={palette.bg} />
    <rect x="40" y="28" width="280" height="150" fill={palette.base} opacity="0.65" />
    <path d="M64 162l42-112 41 22-44 98z" fill={ridgeBright ? palette.bright : palette.base}
      fillOpacity={ridgeBright ? 0.55 : 0.9} stroke={ridgeBright ? palette.bright : palette.edge}
      strokeWidth={ridgeBright ? 4 : view === 'optical' ? 2.2 : 1} />
    <ellipse cx="242" cy="104" rx="35" ry="27" fill={patchBright ? palette.bright : palette.base}
      fillOpacity={patchBright ? 0.9 : 0.55} stroke={palette.edge} strokeWidth="1" strokeDasharray="5 4" />
    <Text x={118} y={114} size={15} weight={700} fill={palette.ink} halo={palette.bg}>R1</Text>
    <Text x={242} y={109} size={15} weight={700} fill={patchBright ? '#1f272b' : palette.ink} halo={patchBright ? palette.bright : palette.bg}>P1</Text>
    <path d="M40 184h70m-70-5v10m70-10v10" stroke={palette.ink} strokeWidth="2" />
    <Text x={118} y={189} anchor="start" size={13} mono fill={palette.ink} halo={palette.bg}>60 µm</Text>
    <Text x={16} y={216} anchor="start" size={13}>{'R1 ridge: ' + selected.ridge.toLowerCase()}</Text>
    <Text x={16} y={238} anchor="start" size={13}>{'P1 patch: ' + selected.patch.toLowerCase()}</Text>
  </Schematic>;
}

export default function Detectors({ mode = 'optical' }) {
  const [view, setView] = useState(Object.hasOwn(views, mode) ? mode : 'optical');
  const selected = views[view];
  return <Lab controls={<Select label="Detector view" value={view} change={setView}
    choices={Object.entries(views).map(([id, item]) => [id, item.label])} />}
    metrics={[[ 'Field', 'E-17-A, 240 µm wide' ], [ 'Main contrast', selected.signal ]]}
    headers={['Feature', 'Current view', 'Local width', 'What to check']}
    rows={[
      ['R1 ridge', selected.ridge, '36 µm', 'Surface relief and preparation'],
      ['P1 patch', selected.patch, '60 µm', 'Local chemistry, orientation and slope'],
    ]}
    interpretation="All three views share the same schematic field and scale. A side detector collects low-energy secondary electrons from the top few nanometres, so edges and slopes stand out. A detector above the specimen collects backscattered electrons from deeper in the beam’s interaction volume, which respond more to composition and orientation. Compare how features change prominence. Brightness alone gives no unique material identity.">
    <DualStage>
      <PlotStage formula={view === 'optical' ? 'Light microscope' : 'Electron beam + detector'} status={selected.label}
        captionLeft="Instrument geometry, schematic">
        <Chamber view={view} />
      </PlotStage>
      <PlotStage formula="Field E-17-A" status={selected.signal} captionLeft="Same field and scale in every view">
        <FieldImage view={view} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
