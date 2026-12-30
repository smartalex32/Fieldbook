import React, { useId, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Dimension,
  DualStage,
  Lab,
  ModelPlot,
  PlaybackBar,
  PlotStage,
  Schematic,
  Select,
  Text,
  blue,
  primary,
  tone,
  usePlayhead,
} from './LabParts.jsx';
import { wellLevels, wellProfile } from './models.js';

const widths = [1, 1.5, 2, 3, 4, 6, 10, 100, 1000, 10000];
const masses = [
  ['1', 'Free electron'],
  ['0.13', '0.13 × electron mass'],
];
const fmt = (value) => (value < 0.0001 ? value.toExponential(3) : value.toFixed(4));
const short = (value) => (value < 0.001 ? value.toExponential(1) : value.toPrecision(2)) + ' eV';
const period = 2 * Math.PI;

/** Hard-wall well with the first two standing waves. Keep wave shapes legible even when levels nearly coincide. */
function Well({ width, levels, phase, top, reference }) {
  const hatch = useId().replace(/:/g, '');
  const span = width <= 4 ? 42 * width : 168;
  const left = 177 - span / 2;
  const right = 177 + span / 2;
  const floor = 246;
  const y = (energy) => floor - (energy / top) * 180;
  const rows = [
    [1, floor - 40, blue, '2 3', levels.first],
    [2, floor - 160, primary, undefined, levels.second],
  ];
  const wave = (n, base, quantity) =>
    Array.from({ length: 49 }, (_, index) => {
      const s = index / 48;
      return [left + s * span, base - 26 * wellProfile(n, s, phase)[quantity]];
    })
      .map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1))
      .join(' ');
  return (
    <Schematic
      width={360}
      height={300}
      label={`Hard-wall well ${width} nanometres wide with level 1 at ${short(levels.first)} and level 2 at ${short(levels.second)}. Wave shapes are shown separately from the energy scale. Level 2 has four times the energy. The shaded probability density stays fixed as the real part oscillates. Width is schematic.`}
    >
      <defs>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={tone.axis} strokeWidth="2.2" />
        </pattern>
      </defs>
      <rect x={left - 16} y={40} width={16} height={floor - 40} fill={`url(#${hatch})`} />
      <rect x={right} y={40} width={16} height={floor - 40} fill={`url(#${hatch})`} />
      <path d={`M${left} 40V${floor}H${right}V40`} fill="none" stroke={tone.ink} strokeWidth={2.2} />
      <Text x={left - 8} y={32} anchor="middle" size={12.5} weight={500} fill={tone.muted}>
        wall
      </Text>
      {width <= 4 ? (
        <>
          <Text x={40} y={22}>
            Energy
          </Text>
          <Text x={40} y={45}>
            {top + ' eV'}
          </Text>
          <path d="M13 66H67M40 66V246M13 246H67" stroke={tone.axis} fill="none" />
          <Text x={40} y={266}>
            0 eV
          </Text>
          {[reference.first, reference.second].map((v) => (
            <line
              key={v}
              x1={10}
              x2={70}
              y1={y(v)}
              y2={y(v)}
              stroke={tone.muted}
              strokeWidth={2}
              strokeDasharray="4 3"
            />
          ))}
          <line x1={40} x2={40} y1={y(levels.first)} y2={y(levels.second)} stroke={tone.signal} strokeWidth={5} />
          {[levels.first, levels.second].map((v, i) => (
            <line key={v} x1={20} x2={60} y1={y(v)} y2={y(v)} stroke={i ? primary : blue} strokeWidth={4} />
          ))}
        </>
      ) : (
        <Text x={40} y={155}>
          See plot
        </Text>
      )}
      {rows.map(([n, base, stroke, dash, energy]) => (
        <g key={n}>
          <line x1={left} x2={right} y1={base} y2={base} stroke={stroke} strokeWidth={1.4} strokeOpacity={0.55} />
          <polygon points={wave(n, base, 'density')} fill={stroke} fillOpacity={0.24} />
          <polyline
            points={wave(n, base, 'real')}
            fill="none"
            stroke={stroke}
            strokeWidth={2.6}
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          <Text x={right + 18} y={base - 3} anchor="start" size={13.5} weight={700} fill={stroke}>
            {'n = ' + n}
          </Text>
          <Text x={right + 18} y={base + 14} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>
            {short(energy)}
          </Text>
        </g>
      ))}
      <Dimension
        x1={left}
        y1={floor + 6}
        x2={right}
        y2={floor + 6}
        offset={14}
        label={width < 2 ? null : 'L = ' + width + ' nm'}
        size={13}
      />
      {width < 2 && (
        <Text x={right + 10} y={270} anchor="start" mono size={13}>
          {'L = ' + width + ' nm'}
        </Text>
      )}
      <Text x={160} y={292} size={12.5} weight={500} fill={tone.muted}>
        {width > 4 ? 'Width capped above 4 nm' : 'Wave shapes · same width scale'}
      </Text>
    </Schematic>
  );
}

export default function Confinement() {
  const [index, setIndex] = useState(2);
  const [mass, setMass] = useState('1');
  const clock = usePlayhead({ duration: period, rate: 1.6, initial: 0, loop: true, step: period / 16 });
  const width = widths[index];
  const result = wellLevels(width, Number(mass));
  const wide = width > 4;
  const scale = (value) => (wide ? Math.log10(value) : value);
  const samples = Array.from({ length: 81 }, (_, i) => {
    const w = wide ? 10 ** (i / 20) : 1 + (3 * i) / 80;
    return [scale(w), wellLevels(w, Number(mass))];
  });
  const top = mass === '1' ? 1.6 : 12;
  const axes = wide
    ? {
        label: 'Confinement energy against width on logarithmic scales',
        xLabel: 'log₁₀ width (nm)',
        yLabel: 'log₁₀ energy (eV)',
        xDomain: [0, 4],
        yDomain: [-9, 2],
        xTicks: [0, 1, 2, 3, 4],
        yTicks: [-9, -6, -3, 0, 2],
      }
    : {
        label: 'Level energies on a fixed scale for this carrier mass',
        xLabel: 'Width (nm)',
        yLabel: 'Energy (eV)',
        xDomain: [1, 4],
        yDomain: [0, top],
        xTicks: [1, 2, 3, 4],
        yTicks: mass === '1' ? [0, 0.4, 0.8, 1.2, 1.6] : [0, 3, 6, 9, 12],
      };
  const reference = wellLevels(2, Number(mass));
  const series = [
    { label: 'Level 1, dotted', tone: blue, dash: '2 3', values: samples.map(([x, l]) => [x, scale(l.first)]) },
    { label: 'Level 2, dashed', tone: primary, values: samples.map(([x, l]) => [x, scale(l.second)]) },
  ];
  // Thermal energy kT at 300 K is about 0.0259 eV, a common yardstick for resolving levels.
  const large = result.spacing >= 0.0259;
  return (
    <Lab
      controls={
        <>
          <Slider
            name="Well width"
            value={index}
            onChange={setIndex}
            min={0}
            max={widths.length - 1}
            format={(i) => widths[i] + ' nm'}
          />
          <Select name="Carrier mass" value={mass} onChange={setMass} options={masses} />
        </>
      }
      scope="The reference 0.0259 eV is the thermal energy scale at 300 K. In the formula n counts the level, h is Planck’s constant, m is carrier mass and L is width. Eₙ is the level energy. Halving the width multiplies every level by four. The waves are drawn separately from the vertical energy ruler. On the ruler, dashed marks show the levels at 2 nm. The line between the dots shows the gap. Up to 4 nm the graph uses a fixed energy scale for each mass. Faint horizontal lines mark the 2 nm levels. Above 4 nm the graph switches to logarithms, where one unit means a factor of ten. Play the clock to see the real part of each wave oscillate. Level 2 cycles four times as fast. Each shaded shape shows relative probability density, which stays fixed even when the line goes flat. Read the energy and spacing in electronvolts below the plot. Finite barriers and electron–hole interactions are outside this model."
      metrics={[
        ['Ideal level 1', fmt(result.first) + ' eV'],
        ['Ideal level 2', fmt(result.second) + ' eV'],
        ['Ideal level spacing', fmt(result.spacing) + ' eV'],
      ]}
      headers={['Well width (nm)', 'Level 1 (eV)', 'Level 2 (eV)', 'Spacing (eV)']}
      rows={widths.map((value) => {
        const levels = wellLevels(value, Number(mass));
        return [value, fmt(levels.first), fmt(levels.second), fmt(levels.spacing)];
      })}
    >
      <DualStage>
        <PlotStage
          formula="Eₙ = n² h² / (8 m L²)"
          status={large ? 'Gap > 0.0259 eV' : 'Gap < 0.0259 eV'}
          tone={large ? 'success' : 'signal'}
          captionLeft="Line: real part · shading: probability density"
        >
          <Well top={top} reference={reference} width={width} levels={result} phase={clock.time} />
          <div className="materials-stage-foot">
            <PlaybackBar
              playing={clock.playing}
              onTogglePlay={clock.toggle}
              onReset={clock.reset}
              onStep={clock.step}
              stepLabel="Advance phase"
              readout={'Level 1 phase ' + Math.round((clock.time / period) * 360) + '°'}
            />
          </div>
        </PlotStage>
        <PlotStage
          formula={wide ? 'Slope −2 on log axes' : 'Gap at 2 nm and current width'}
          status={'L = ' + width + ' nm'}
        >
          <ModelPlot
            axes={axes}
            series={series}
            height={280}
            overlay={(x, y) => (
              <>
                {!wide &&
                  [reference.first, reference.second].map((v) => (
                    <line
                      key={v}
                      x1={x(1)}
                      x2={x(4)}
                      y1={y(v)}
                      y2={y(v)}
                      stroke={tone.muted}
                      strokeDasharray="5 5"
                      opacity={0.65}
                    />
                  ))}
                <line
                  x1={x(scale(width))}
                  x2={x(scale(width))}
                  y1={y(scale(result.first))}
                  y2={y(scale(result.second))}
                  stroke={tone.signal}
                  strokeWidth={4}
                />
              </>
            )}
            active={[result.first, result.second].map((energy, level) => ({
              label: 'Selected level ' + (level + 1) + ' at ' + fmt(energy) + ' eV',
              x: scale(width),
              y: scale(energy),
              fill: level ? primary : blue,
            }))}
          />
        </PlotStage>
      </DualStage>
    </Lab>
  );
}
