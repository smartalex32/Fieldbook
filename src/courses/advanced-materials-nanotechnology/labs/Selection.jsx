import React, { useState } from 'react';
import { IndexMap } from '../figures/index-map.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow,
  DualStage,
  Lab,
  PlotStage,
  Schematic,
  Select,
  Text,
  blue,
  format,
  primary,
  secondary,
  tone,
  warning,
} from './LabParts.jsx';
import { screenEnclosures, stiffnessIndex } from './models.js';

const geometries = [
  ['panel', 'Panel in bending'],
  ['tie', 'Tie in tension'],
];
const massFormat = format('kg', 2);
const indexFormat = (value, geometry) => value.toFixed(3) + (geometry === 'panel' ? ' GPa⅓/(Mg/m³)' : ' GPa/(Mg/m³)');

function Mark({ x, y, pass }) {
  return pass ? (
    <circle cx={x} cy={y} r={6.5} fill="var(--plot)" stroke={secondary} strokeWidth={2.6} />
  ) : (
    <path d={`M${x - 6} ${y - 6}l12 12m0 -12l-12 12`} stroke={blue} strokeWidth={2.6} strokeLinecap="round" />
  );
}

/** Loading sketch for the ideal index and a gate matrix that shows why each candidate passes or fails. */
function GateMatrix({ candidates, geometry, best, limits }) {
  const panel = geometry === 'panel';
  const columns = [
    ['mass', 'mass', '≤ ' + limits.mass.toFixed(2) + ' kg', (candidate) => candidate.mass.toFixed(2)],
    ['stiffness', 'stiffness', '≥ ' + limits.modulus + ' GPa', (candidate) => String(candidate.lower)],
    ['wet retention', 'wet', '≥ ' + limits.retention + '%', (candidate) => candidate.retention + '%'],
  ];
  const colX = [166, 240, 310];
  return (
    <Schematic
      width={360}
      height={290}
      label={`${panel ? 'Panel in bending' : 'Tie in tension'} index. Limits. ${candidates.map((candidate) => candidate.label + (candidate.failures.length ? ' fails ' + candidate.failures.join(', ') : ' passes')).join('. ')}.`}
    >
      {panel ? (
        <g>
          <rect
            x={60}
            y={44}
            width={150}
            height={10}
            rx={2}
            fill={secondary}
            fillOpacity={0.3}
            stroke={secondary}
            strokeWidth={1.6}
          />
          <path d="M60 54l-8 14h16zM210 54l-8 14h16z" fill={tone.axis} />
          <path d="M60 58Q135 76 210 58" fill="none" stroke={blue} strokeWidth={1.8} strokeDasharray="5 3" />
          <Arrow x1={135} y1={14} x2={135} y2={42} color={tone.ink} width={2.2} />
          <Text x={142} y={26} anchor="start" size={12.5} weight={600}>
            load
          </Text>
        </g>
      ) : (
        <g>
          <rect
            x={70}
            y={44}
            width={130}
            height={12}
            rx={2}
            fill={secondary}
            fillOpacity={0.3}
            stroke={secondary}
            strokeWidth={1.6}
          />
          <Arrow x1={70} y1={50} x2={30} y2={50} color={tone.ink} width={2.2} />
          <Arrow x1={200} y1={50} x2={240} y2={50} color={tone.ink} width={2.2} />
          <Text x={135} y={34} size={12.5} weight={600}>
            pulled along its length
          </Text>
        </g>
      )}
      <Text x={344} y={44} anchor="end" size={14} mono weight={700} fill={primary}>
        {panel ? (
          <>
            E
            <tspan dy={-6} fontSize={12}>
              1/3
            </tspan>
            <tspan dy={6}> / ρ</tspan>
          </>
        ) : (
          'E / ρ'
        )}
      </Text>
      <Text x={344} y={62} anchor="end" size={12} weight={500} fill={tone.muted}>
        ideal index
      </Text>
      <Text x={16} y={98} anchor="start" size={12.5} weight={600} fill={tone.muted}>
        Limits
      </Text>
      {columns.map(([key, name, limit], index) => (
        <g key={key}>
          <Text x={colX[index]} y={98} size={13} weight={650}>
            {name}
          </Text>
          <Text x={colX[index]} y={116} size={12} mono weight={500} fill={tone.muted}>
            {limit}
          </Text>
        </g>
      ))}
      <line x1={16} x2={344} y1={126} y2={126} stroke={tone.axis} />
      {candidates.map((candidate, row) => {
        const y = 152 + row * 46;
        const chosen = best?.id === candidate.id;
        return (
          <g key={candidate.id}>
            {chosen && (
              <rect
                x={10}
                y={y - 22}
                width={340}
                height={42}
                rx={6}
                fill={primary}
                fillOpacity={0.1}
                stroke={primary}
                strokeWidth={1.6}
                strokeDasharray="6 4"
              />
            )}
            <Text x={18} y={chosen ? y - 6 : y + 1} anchor="start" size={13.5} weight={chosen ? 750 : 600}>
              {candidate.label}
            </Text>
            {chosen && (
              <Text x={18} y={y + 12} anchor="start" size={12} weight={600} fill={primary}>
                lightest passing
              </Text>
            )}
            {columns.map(([key, , , value], index) => {
              const pass = !candidate.failures.includes(key);
              return (
                <g key={key}>
                  <Mark x={colX[index] - 22} y={y - 4} pass={pass} />
                  <Text
                    x={colX[index] - 10}
                    y={y + 1}
                    anchor="start"
                    size={12}
                    mono
                    weight={500}
                    fill={pass ? tone.ink : blue}
                  >
                    {value(candidate)}
                  </Text>
                </g>
              );
            })}
          </g>
        );
      })}
    </Schematic>
  );
}

function SelectionPlot({ candidates, floor, geometry, best }) {
  const guide = geometry === 'panel' ? 'Panel equal-index guide' : 'Tie equal-index guide';
  const selection = best ? guide + ' through ' + best.label + '.' : 'No candidate passes all gates.';

  return (
    <>
      <Schematic width={400} height={296} label={'Synthetic design indices on logarithmic axes. ' + selection}>
        <IndexMap {...{ best, geometry, floor }}>
          {(x, y) =>
            candidates.map((candidate) => {
              const cx = x(candidate.density),
                cy = y(candidate.lower);
              const pass = candidate.failures.length === 0;
              const polymer = candidate.id === 'polymer';
              const laminate = candidate.id === 'laminate';
              // Place the polymer below the possible guides and between the two lowest floor settings.
              const labelX = polymer ? 114 : laminate ? 106 : 321;
              const labelY = polymer ? 216 : laminate ? 101 : 126;
              const baseline = Math.abs(y(floor) - labelY + 5) < 12 ? labelY - 26 : labelY;
              return (
                <g key={candidate.id} data-candidate-result={candidate.label + (pass ? ' passes' : ' fails')}>
                  <Mark x={cx} y={cy} pass={pass} />
                  {polymer && <path d={`M${cx + 4} ${cy + 9}L112 197`} stroke={tone.muted} strokeWidth={1.5} />}
                  <Text x={labelX} y={baseline} size={15}>
                    {polymer ? 'Polymer' : candidate.label}
                  </Text>
                </g>
              );
            })
          }
        </IndexMap>
      </Schematic>
      <div className="materials-legend">
        <Legend
          items={[
            ['Pass all gates', secondary, 'open'],
            ['Fail a gate', blue, 'cross'],
            ['Stiffness floor ' + floor + ' GPa (dash-dot)', warning, 'dashdot'],
            ...(best ? [['Equal-index guide through lightest passing design (dashed)', primary, 'dashed']] : []),
          ]}
        />
      </div>
    </>
  );
}

export default function Selection() {
  const [mass, setMass] = useState(115);
  const [modulus, setModulus] = useState(35);
  const [retention, setRetention] = useState(85);
  const [geometry, setGeometry] = useState('panel');
  const screened = screenEnclosures(mass / 100, modulus, retention);
  const passing = screened.filter((option) => !option.failures.length).sort((a, b) => a.mass - b.mass);
  const best = passing[0];
  return (
    <Lab
      controls={
        <>
          <Slider
            name="Maximum dry mass"
            value={mass}
            onChange={setMass}
            min={70}
            max={150}
            step={5}
            format={(v) => massFormat(v / 100)}
          />
          <Slider
            name="Minimum conservative dry modulus"
            value={modulus}
            onChange={setModulus}
            min={10}
            max={80}
            step={5}
            format={format('GPa')}
          />
          <Slider
            name="Minimum wet stiffness retention"
            value={retention}
            onChange={setRetention}
            min={75}
            max={100}
            format={(v) => v + '%'}
          />
          <Select name="Ideal index geometry" value={geometry} onChange={setGeometry} options={geometries} />
        </>
      }
      scope={
        'Inputs are synthetic designs. Rings mark passes and crosses mark failures. Dry modulus and wet retention have separate limits. Both axes are logarithmic, so equal distances mean equal multiples. ' +
        (best
          ? 'The dashed guide goes through the lightest passing design. Points above it have a higher index for this shape. The trial ranks passing parts by listed dry mass.'
          : 'No design passes, so no guide is drawn.')
      }
      metrics={[
        ['Candidates passing all gates', passing.length],
        ...(best
          ? [
              ['Lightest passing option', best.label],
              ['Passing dry mass', massFormat(best.mass)],
            ]
          : []),
      ]}
      headers={[
        'Candidate',
        'Mass (kg)',
        'Density (Mg/m³)',
        'Nominal (GPa)',
        'Dry lower (GPa)',
        'Wet retention (%)',
        'Ideal material index',
        'Decision',
      ]}
      rows={screened.map((option) => [
        option.label,
        option.mass.toFixed(2),
        option.density.toFixed(2),
        option.nominal,
        option.lower,
        option.retention,
        indexFormat(stiffnessIndex(option.lower, option.density, geometry), geometry),
        option.failures.length ? 'Fail · ' + option.failures.join(', ') : 'Pass',
      ])}
    >
      <DualStage>
        <PlotStage
          formula="Screen, then rank by mass"
          status={passing.length + ' of 3 pass'}
          tone={passing.length ? 'success' : 'danger'}
          captionLeft="Ring: pass · cross: fail"
        >
          <GateMatrix
            candidates={screened}
            geometry={geometry}
            best={best}
            limits={{ mass: mass / 100, modulus, retention }}
          />
        </PlotStage>
        <PlotStage
          formula={!best ? 'Material indices' : geometry === 'panel' ? 'Panel, slope 3' : 'Tie, slope 1'}
          status={best ? best.label + ' · slope ' + (geometry === 'panel' ? 3 : 1) : 'No feasible option'}
          tone={best ? 'primary' : 'danger'}
        >
          <SelectionPlot candidates={screened} floor={modulus} geometry={geometry} best={best} />
        </PlotStage>
      </DualStage>
      <p className="materials-decision">
        {best ? best.label + ' is the lightest passing option.' : 'No candidate passes all constraints.'}
      </p>
    </Lab>
  );
}
