import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  DualStage,
  Lab,
  ModelPlot,
  PlotStage,
  Schematic,
  Select,
  Text,
  blue,
  format,
  hash,
  primary,
  secondary,
  tone,
} from './LabParts.jsx';
import { alignments, compositeModulus } from './models.js';

const alignOptions = Object.entries(alignments).map(([id, option]) => [id, option.label]);
const MAX_FIBRE = 60;
const fibreSteps = Array.from({ length: MAX_FIBRE / 5 + 1 }, (_, step) => step * 5);
const percent = (value) => value + '%';
const gpa = format('GPa', 2);
const GATE = 35;

const SIDE = 196;
const ORIGIN = [18, 44];
const PITCH = 19.5;
const RADIUS = 8.6;
const fibreTone = 'var(--chart-secondary)';
const voidTone = 'var(--chart-rose)';

// Hexagonal candidate sites inside the section, taken in a fixed shuffled order.
const sites = [];
for (let row = 0; ; row++) {
  const y = 11 + row * PITCH * 0.866;
  if (y > SIDE - 10) break;
  for (let column = 0; ; column++) {
    const x = 11 + column * PITCH + (row % 2 ? PITCH / 2 : 0);
    if (x > SIDE - 10) break;
    sites.push({ x, y, rank: hash(sites.length, 3), angle: hash(sites.length, 7), tilt: hash(sites.length, 11) });
  }
}
const order = [...sites].sort((a, b) => a.rank - b.rank);
const gaps = sites
  .map((site, index) => ({ x: site.x + PITCH / 2, y: site.y + PITCH * 0.29, rank: hash(index, 17) }))
  .filter((site) => site.x < SIDE - 8 && site.y < SIDE - 8)
  .sort((a, b) => a.rank - b.rank);

/** Section through a synthetic specimen: fibre count follows the fibre fraction, voids the void fraction. */
function FibreSection({ fibre, alignment, transfer, voids }) {
  const count = Math.min(
    order.length,
    Math.round(((fibre / 100) * (1 - voids / 100) * SIDE * SIDE) / (Math.PI * RADIUS * RADIUS)),
  );
  const voidCount = Math.round(voids * 1.6);
  const weak = transfer < 0.95;
  const [ox, oy] = ORIGIN;
  const view = {
    axial: ['Cut across the fibres', 'load runs along the fibres, into the page'],
    planar: ['View of one ply plane', 'fibres point every way in this plane'],
    spatial: ['Cut through a 3D mat', 'fibres tilt in and out of the cut'],
  }[alignment];
  return (
    <Schematic
      width={360}
      height={300}
      label={`${view[0]}: ${count} fibres drawn for ${fibre}% fibre in the solids, ${voidCount} voids for ${voids}% voids, ${weak ? 'weakened' : 'bonded'} interfaces. ${view[1]}.`}
    >
      <Text x={16} y={24} anchor="start" size={13.5}>
        {view[0]}
      </Text>
      <rect
        x={ox}
        y={oy}
        width={SIDE}
        height={SIDE}
        fill={blue}
        fillOpacity={0.1}
        stroke={tone.axis}
        strokeWidth={1.6}
      />
      {order.slice(0, count).map((site) => {
        const cx = ox + site.x;
        const cy = oy + site.y;
        if (alignment === 'axial') {
          return (
            <g key={site.x + ',' + site.y}>
              <circle cx={cx} cy={cy} r={RADIUS} fill={fibreTone} fillOpacity={0.75} />
              <circle
                cx={cx}
                cy={cy}
                r={RADIUS + 1.4}
                fill="none"
                stroke={weak ? 'var(--chart-warning)' : fibreTone}
                strokeWidth={weak ? 1.6 : 1}
                strokeDasharray={weak ? '2 2' : undefined}
              />
            </g>
          );
        }
        const length = alignment === 'planar' ? 19 : 7 + 13 * Math.abs(Math.sin(site.tilt * Math.PI));
        const angle = site.angle * 180;
        return (
          <rect
            key={site.x + ',' + site.y}
            x={cx - length / 2}
            y={cy - 4.5}
            width={length}
            height={9}
            rx={4.5}
            transform={`rotate(${angle.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
            fill={fibreTone}
            fillOpacity={0.75}
            stroke={weak ? 'var(--chart-warning)' : fibreTone}
            strokeWidth={weak ? 1.6 : 1}
            strokeDasharray={weak ? '2 2' : undefined}
          />
        );
      })}
      {gaps.slice(0, voidCount).map((site) => (
        <ellipse
          key={site.x + ',' + site.y}
          cx={ox + site.x}
          cy={oy + site.y}
          rx={5.5}
          ry={4}
          fill={tone.plot}
          stroke={voidTone}
          strokeWidth={1.6}
          strokeDasharray="2 1.5"
        />
      ))}
      <Text x={16} y={oy + SIDE + 24} anchor="start" size={12.5} weight={500} fill={tone.muted}>
        {view[1]}
      </Text>

      <g transform="translate(226 62)">
        <circle cx={8} cy={0} r={7} fill={fibreTone} fillOpacity={0.75} />
        <Text x={22} y={5} anchor="start" size={12.5} weight={600}>
          fibre
        </Text>
        <rect x={1} y={22} width={14} height={14} fill={blue} fillOpacity={0.18} stroke={tone.axis} />
        <Text x={22} y={34} anchor="start" size={12.5} weight={600}>
          3 GPa matrix
        </Text>
        <ellipse
          cx={8}
          cy={58}
          rx={6}
          ry={4.5}
          fill={tone.plot}
          stroke={voidTone}
          strokeWidth={1.6}
          strokeDasharray="2 1.5"
        />
        <Text x={22} y={63} anchor="start" size={12.5} weight={600}>
          {'void · ' + voids + '%'}
        </Text>
        <circle
          cx={8}
          cy={88}
          r={7}
          fill="none"
          stroke="var(--chart-warning)"
          strokeWidth={1.6}
          strokeDasharray="2 2"
        />
        <Text x={22} y={93} anchor="start" size={12.5} weight={600}>
          weak interface
        </Text>
        <Text x={0} y={128} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>
          {'fibre ' + fibre + '%'}
        </Text>
        <Text x={0} y={148} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>
          {'transfer ' + transfer.toFixed(2)}
        </Text>
        <Text x={0} y={168} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>
          {'alignment ×' + alignments[alignment].factor}
        </Text>
      </g>
    </Schematic>
  );
}

// Keep a linear close-up of the requirement alongside the full range of possible fibre moduli.
function ThresholdDetail({ result }) {
  const rows = [
    ['Equal strain', result.equalStrain, secondary],
    ['Equal stress', result.equalStress, blue],
    ['Process estimate', result.porous, primary],
  ];
  return (
    <Schematic
      width={360}
      height={201}
      label={rows.map(([name, v]) => name + ' ' + gpa(v)).join('. ') + '. Minimum 35 GPa.'}
    >
      {rows.map(([name, v, colour], i) => (
        <g key={name} transform={'translate(0 ' + i * 55 + ')'}>
          <Text x={20} y={18} anchor="start">
            {name}
          </Text>
          <Text x={340} y={18} anchor="end" fill={colour}>
            {gpa(v)}
          </Text>
          <rect x={205} y={30} width={125} height={16} fill={secondary} fillOpacity={0.16} />
          <path d="M30 38H330" stroke={tone.axis} strokeWidth={2} />
          <path d="M205 26V50" stroke={tone.signal} strokeWidth={2} strokeDasharray="5 3" />
          {v > 60 ? (
            <path d="M330 30l15 8 -15 8Z" fill={colour} />
          ) : (
            <circle cx={30 + 5 * v} cy={38} r={6} fill={colour} stroke={tone.ink} strokeWidth={1.4} />
          )}
        </g>
      ))}
      <Text x={30} y={188}>
        0
      </Text>
      <Text x={205} y={188} fill={tone.signal}>
        Minimum 35 GPa
      </Text>
      <Text x={330} y={188}>
        60
      </Text>
    </Schematic>
  );
}

export default function Composite() {
  const [fibre, setFibre] = useState(40);
  const [modulus, setModulus] = useState(120);
  const [alignment, setAlignment] = useState('axial');
  const [transfer, setTransfer] = useState(1);
  const [voids, setVoids] = useState(0);
  const calculate = (fraction) => compositeModulus(fraction, modulus, alignments[alignment].factor, transfer, voids);
  const result = calculate(fibre);
  const samples = fibreSteps.map((value) => [value, calculate(value)]);
  const seriesValues = (field) => samples.map(([value, model]) => [value, model[field]]);
  const upper = seriesValues('equalStrain');
  const lower = seriesValues('equalStress');
  const outsideSolidAssumptions = result.adjusted < result.equalStress - 1e-9;
  const max = 625;
  const meets = result.porous >= GATE;
  const axes = {
    label: 'Ideal equal-strain and equal-stress envelope with a separate process sensitivity curve and 35 GPa screen',
    xLabel: 'Fibre in solids (%)',
    yLabel: 'Modulus (GPa)',
    xDomain: [0, MAX_FIBRE],
    yDomain: [0, max],
    xTicks: [0, 15, 30, 45, MAX_FIBRE],
    compactXTicks: [0, 15, 30, 45, MAX_FIBRE],
    yTicks: [0, 200, 400, max],
  };
  const series = [
    { label: 'Ideal equal strain, dotted', tone: secondary, dash: '2 3', values: upper },
    { label: 'Ideal equal stress, dash-dot', tone: blue, dash: '7 3 2 3', values: lower },
    { label: 'Process sensitivity, dashed', tone: primary, dash: '6 4', values: seriesValues('porous') },
  ];
  return (
    <Lab
      controls={
        <>
          <Slider
            name="Fibre volume in the solids"
            value={fibre}
            onChange={setFibre}
            min={0}
            max={MAX_FIBRE}
            step={5}
            format={percent}
          />
          <Slider
            name="Reinforcement modulus"
            value={modulus}
            onChange={setModulus}
            min={50}
            max={1000}
            step={10}
            format={format('GPa')}
          />
          <Select name="Alignment" value={alignment} onChange={setAlignment} options={alignOptions} />
          <Slider
            name="Load-transfer factor"
            value={transfer}
            onChange={setTransfer}
            min={0.2}
            max={1}
            step={0.1}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            name="Void fraction of entire specimen"
            value={voids}
            onChange={setVoids}
            min={0}
            max={10}
            format={percent}
          />
        </>
      }
      scope="Synthetic 3 GPa matrix. Ideal bounds assume small elastic strains and perfectly bonded solid phases. Side-by-side phases share strain, phases in series share stress. The separate teaching estimate scales the fibre contribution by alignment and load transfer, then scales the total by the solid volume fraction. The same fraction uses different markers for different orientations. The graph covers every setting. The strip below magnifies 0 to 60 GPa. An arrow means the estimate exceeds that range. This model predicts no breaking strength."
      metrics={[
        ['Ideal equal-strain modulus', gpa(result.equalStrain)],
        ['Ideal equal-stress modulus', gpa(result.equalStress)],
        ['Process sensitivity estimate', gpa(result.porous)],
        ['Change from equal strain', ((result.porous / result.equalStrain - 1) * 100).toFixed(1) + '%'],
      ]}
      headers={[
        'Fibre in solids (%)',
        'Equal strain (GPa)',
        'Equal stress (GPa)',
        'Adjusted solid (GPa)',
        'After void penalty (GPa)',
      ]}
      rows={samples.map(([value, model]) => [
        value,
        ...['equalStrain', 'equalStress', 'adjusted', 'porous'].map((key) => model[key].toFixed(3)),
      ])}
    >
      <DualStage>
        <PlotStage
          formula="Specimen section"
          status={alignments[alignment].label}
          captionLeft="Fibres and voids are markers. Read the percentages beside the drawing."
        >
          <FibreSection fibre={fibre} alignment={alignment} transfer={transfer} voids={voids} />
        </PlotStage>
        <PlotStage
          formula={'Modulus scale · 0–' + max + ' GPa'}
          status={
            outsideSolidAssumptions
              ? 'Check load transfer'
              : meets
                ? 'Estimate meets the minimum'
                : 'Estimate under the minimum'
          }
          tone={!outsideSolidAssumptions && meets ? 'success' : 'signal'}
        >
          <ModelPlot
            axes={axes}
            series={series}
            height={262}
            band={{ upper, lower, label: 'Ideal envelope' }}
            threshold={{ value: GATE, label: 'Minimum, 35 GPa' }}
            active={[
              {
                label: 'Selected process estimate ' + gpa(result.porous),
                x: fibre,
                y: result.porous,
                legend: 'Selected estimate',
              },
            ]}
          />
          <ThresholdDetail result={result} />
        </PlotStage>
      </DualStage>
      <p className="materials-decision">
        {outsideSolidAssumptions
          ? 'The teaching estimate falls below the perfectly bonded solid comparison even before the void penalty. Ineffective load transfer can behave like a weak interface. Measure the response before using this estimate for a design decision.'
          : (result.porous >= GATE ? 'Meets' : 'Below') + ' 35 GPa.'}
        {fibre === 0 && voids > 0 ? ' The selected point represents a porous matrix.' : ''}
      </p>
    </Lab>
  );
}
