import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow,
  DualStage,
  Lab,
  PlaybackBar,
  Plot,
  PlotStage,
  Schematic,
  Select,
  Tag,
  Text,
  number,
  secondary,
  muted,
  tone,
  usePlayhead,
} from './LabParts.jsx';
import { phasePattern, powderGrains, wavelengthNm } from './models.js';

const offsets = [-0.4, 0.4];
const mixtures = [
  ['A', 'Candidate A'],
  ['B', 'Candidate B'],
  ['both', 'A + B'],
];
const xray = 'var(--chart-blue)';
const scattered = 'var(--chart-primary)';

/** θ–2θ diffractometer: tube and detector move together around a flat powder specimen. */
function Goniometer({ twoTheta, scanning, candidates, peak }) {
  const grains = powderGrains(candidates, peak);
  const contributing = grains.filter(grain => grain.active).map(grain => grain.candidate).join(' and ');
  const theta = ((twoTheta / 2) * Math.PI) / 180;
  const cx = 180;
  const cy = 196;
  const r = 128;
  const tube = [cx - r * Math.cos(theta), cy - r * Math.sin(theta)];
  const detector = [cx + r * Math.cos(theta), cy - r * Math.sin(theta)];
  const arc = (radius, from, to) => {
    const a = (from * Math.PI) / 180;
    const b = (to * Math.PI) / 180;
    return `M${cx + radius * Math.cos(a)} ${cy - radius * Math.sin(a)}A${radius} ${radius} 0 0 0 ${cx + radius * Math.cos(b)} ${cy - radius * Math.sin(b)}`;
  };
  const deg = twoTheta / 2;
  return (
    <Schematic
      width={360}
      height={384}
      label={`Diffractometer at 2θ ${number(twoTheta, 1)} degrees. The tube and detector each sit θ ${number(deg, 1)} degrees above the specimen surface. ${peak ? 'Aligned grains from ' + contributing + ' at ' + peak.spacing.toFixed(4) + ' nm contribute.' : 'No peak selected.'}`}
    >
      <path d={arc(r, 8, 172)} fill="none" stroke={tone.axis} strokeWidth="1.2" strokeDasharray="3 4" />
      <line
        x1={cx}
        y1={cy}
        x2={cx + (cx - tube[0]) * 0.75}
        y2={cy + (cy - tube[1]) * 0.75}
        stroke={xray}
        strokeWidth="1.2"
        strokeDasharray="4 3"
      />
      <Arrow
        x1={tube[0] + 18 * Math.cos(theta)}
        y1={tube[1] + 18 * Math.sin(theta)}
        x2={cx - 4}
        y2={cy - 2}
        color={xray}
        width={2.6}
      />
      <Arrow
        x1={cx + 4}
        y1={cy - 2}
        x2={detector[0] - 18 * Math.cos(theta)}
        y2={detector[1] + 18 * Math.sin(theta)}
        color={scattered}
        width={2.6}
      />
      <path d={arc(44, 180 - deg, 180)} fill="none" stroke={tone.signal} strokeWidth="1.8" />
      <Text x={cx - 68} y={cy - 5} anchor="end" size={13} mono fill={tone.signal}>
        θ
      </Text>
      <path d={arc(62, -deg, deg)} fill="none" stroke={scattered} strokeWidth="1.8" />
      <Text x={cx + 76} y={cy + 4} anchor="start" size={13} mono fill={scattered}>
        {'2θ ' + number(twoTheta, 1) + '°'}
      </Text>
      <path d="M105 196H195V207H105Z" fill={tone.card} stroke={tone.axis} />
      <path d="M105 208L23 226M195 208L337 246" stroke={tone.axis} strokeDasharray="4 4" />
      <Text x={116} y={244}>
        Powder grains · enlarged
      </Text>
      {grains.map(({ id, candidate, tilt, spacing, active }, i) => {
        const x = cx + 36 * (i - (grains.length - 1) / 2);
        return (
          <g key={id} transform={`translate(${x} 273)`}>
            <title>{`Grain ${id} · ${candidate} · ${spacing.toFixed(4)} nm · tilt ${tilt}°`}</title>
            <path
              d="M-17 -13L-7 -23L16 -18L17 15L5 23L-17 18Z"
              fill={active ? scattered : tone.axis}
              fillOpacity={active ? 0.28 : 0.08}
              stroke={active ? scattered : tone.axis}
            />
            <g transform={`rotate(${tilt})`}>
              {[-2, -1, 0, 1, 2].map((j) => (
                <path
                  key={j}
                  d={`M-11 ${32 * spacing * j}h22`}
                  stroke={active ? scattered : tone.muted}
                  strokeWidth={active ? 2.6 : 1.5}
                />
              ))}
            </g>
            <Text x={0} y={40} fill={active ? scattered : tone.muted}>{candidate}</Text>
            {active && <path d="M-8 45h16" stroke={scattered} strokeWidth="3" />}
          </g>
        );
      })}
      <Text x={180} y={342}>
        {peak ? 'Grains in step · ' + contributing : 'Between peaks · no strong reflection'}
      </Text>
      <Text x={180} y={365} fill={tone.muted}>
        {peak
          ? 'Parallel planes · d = ' + peak.spacing.toFixed(4) + ' nm'
          : 'Step to the next line to see its spacing'}
      </Text>
      <g transform={`translate(${tube[0]} ${tube[1]}) rotate(${deg})`}>
        <rect
          x="-26"
          y="-11"
          width="30"
          height="22"
          rx="3"
          fill={tone.card}
          stroke={xray}
          strokeWidth="2"
        />
      </g>
      <g transform={`translate(${detector[0]} ${detector[1]}) rotate(${-deg})`}>
        <rect
          x="-4"
          y="-11"
          width="30"
          height="22"
          rx="3"
          fill={scanning ? scattered : tone.card}
          fillOpacity={scanning ? 0.7 : 1}
          stroke={scattered}
          strokeWidth="2"
        />
      </g>
      <Text x={48} y={72} size={13}>X-ray tube</Text>
      <line x1={48} y1={80} x2={tube[0] - 12} y2={tube[1] - 24} stroke={tone.muted} />
      <Text x={312} y={72} size={13}>detector</Text>
      <line x1={312} y1={80} x2={detector[0] + 12} y2={detector[1] - 24} stroke={tone.muted} />
      <Text x={16} y={24} anchor="start" size={12.5} weight={500} fill={tone.muted}>
        {'λ = ' + wavelengthNm + ' nm · nλ = 2d sin θ'}
      </Text>
    </Schematic>
  );
}

function CloseUp({ model, second = false }) {
  const [lo, hi] = second ? [61, 65] : [43.5, 46];
  const x = (v) => 36 + (300 * (v - lo)) / (hi - lo);
  const y = (v) => 145 - v * (second ? 136 : 68);
  const lines = model.peaks.filter((l) => l.index === (second ? 2 : 1));
  const caption = second ? 'Second lines' : 'Shared line';
  const shift = (model.shift > 0 ? '+' : '') + model.shift.toFixed(1) + '°';
  return (
    <Schematic
      height={196}
      label={
        caption + ' from ' + lo + ' to ' + hi + ' degrees. Peak shift ' + shift + ' from dashed marks.'
      }
    >
      <Text x={18} y={19} anchor="start">
        {caption}
      </Text>
      <Text x={338} y={19} anchor="end" fill={scattered}>
        Shift {shift}
      </Text>
      <path d="M36 61V145H336" stroke={tone.axis} fill="none" />
      {[0, second ? 0.5 : 1].map((v) => (
        <Text key={v} x={30} y={y(v) + 4} anchor="end" size={12}>
          {v}
        </Text>
      ))}
      <polyline
        points={Array.from({ length: 301 }, (_, i) =>
          [36 + i, y(model.intensity(lo + ((hi - lo) * i) / 300))].join(','),
        ).join(' ')}
        stroke={scattered}
        strokeWidth="2.6"
        fill="none"
      />
      {lines.map((l) => (
        <g key={l.candidate}>
          <path d={`M${x(l.nominal)} 47V145`} stroke={tone.ink} strokeDasharray="3 3" strokeWidth="1.6" />
          <path
            d={`M${x(l.centre)} 47V${y(model.intensity(l.centre))} M${x(l.nominal)} 54H${x(l.centre)}`}
            stroke={scattered}
            strokeWidth="2.3"
            fill="none"
          />
          <Text x={x(l.nominal)} y={41}>
            {second ? l.candidate : 'A/B'} {shift}
          </Text>
        </g>
      ))}
      {(second ? [61, 62, 63, 64, 65] : [43.5, 44, 44.5, 45, 45.5, 46]).map((v) => (
        <Text key={v} x={x(v)} y={167} size={12}>
          {v}
        </Text>
      ))}
      <Text x={180} y={190}>
        Relative signal against angle 2θ (°)
      </Text>
    </Schematic>
  );
}

export default function Diffraction({ mixture = 'A', offset = 0, widthDeg = 0.4 }) {
  const [pattern, setPattern] = useState(mixtures.some(([id]) => id === mixture) ? mixture : 'A');
  const [shift, setShift] = useState(
    Number.isFinite(offset) && offset >= -0.4 && offset <= 0.4 ? offset : 0,
  );
  const [width, setWidth] = useState(widthDeg);
  const clock = usePlayhead({ duration: 35, rate: 3, startAtEnd: true });
  const model = phasePattern({ mixture: pattern, width, offset: shift });
  const reference = phasePattern({ mixture: 'both' }).lines;
  const xTicks = [35, 45, 55, 65, 70];
  const range = [35, 70];
  const coordinate = (value) => value.toFixed(3) + ' °';
  const scanX = 35 + clock.time;
  const scanning = scanX < 70;
  const signal = model.intensity(scanX);
  const nextPeak = model.peaks.find((l) => l.centre > scanX + 1e-6) ?? (scanning ? null : model.peaks[0]);
  const peak = model.peaks.find((l) => Math.abs(l.centre - scanX) <= model.fwhm / 2);
  const controls = (
    <>
      <Select label="Candidate mixture" value={pattern} change={setPattern} choices={mixtures} />
      <Slider
        name="Line width at half height"
        value={width}
        min={0.2}
        max={1}
        step={0.2}
        format={coordinate}
        onChange={setWidth}
      />
      <Slider
        name="Instrument zero offset"
        value={shift}
        min={offsets[0]}
        max={offsets[1]}
        step={0.1}
        format={coordinate}
        onChange={setShift}
      />
    </>
  );
  const rows = reference.map((line) => {
    const used = model.lines.find(
      (candidate) => candidate.candidate === line.candidate && candidate.index === line.index,
    );
    return [
      line.candidate + ' · ' + line.index,
      coordinate(line.nominal),
      used ? coordinate(used.centre) : 'Not included',
      used?.height ?? 'Not included',
    ];
  });
  const scanned = model.values.filter(([x]) => x <= scanX);
  return (
    <Lab
      controls={controls}
      metrics={[
        ['Line width at half height', coordinate(model.fwhm)],
        ['Shared line centre', coordinate(model.lines[0].centre)],
        ['Shift from reference', coordinate(model.shift)],
        ['Gap between the A and B second lines', coordinate(reference[3].nominal - reference[1].nominal)],
      ]}
      headers={[
        'Assigned reference line',
        'Nominal centre',
        'Simulated centre',
        'Simulated component height',
      ]}
      rows={rows}
      interpretation="Each grain keeps its phase, plane spacing and tilt as the angle changes. The underlined letters show which grains scatter waves in step. In this scan their planes must be parallel to the surface and have the matching spacing. The letters light up within half a line width of each peak. A and B share the 0.2027 nm spacing. Their second spacings differ. The two close-ups show the full prediction, even during a scan. The diagram shows the physical angle. The instrument adds its zero offset to that angle on the scan. The dashed vertical marks stay at the reference angles. A common offset shifts every peak together. Use the second lines to distinguish A and B."
    >
      <DualStage>
        <PlotStage formula="nλ = 2d sin θ" status="θ–2θ scan" captionLeft="Instrument geometry, schematic">
          <Goniometer twoTheta={scanX - model.shift} scanning={scanning} candidates={model.candidates} peak={peak} />
          <div className="characterization-stage-foot">
            <PlaybackBar
              playing={clock.playing}
              onTogglePlay={clock.toggle}
              onReset={clock.reset}
              onStep={() => clock.seek(nextPeak ? nextPeak.centre - 35 : 35)}
              stepLabel="Advance scan"
              readout={scanning ? 'Scan at ' + number(scanX, 1) + '°' : 'Scan complete'}
            />
          </div>
        </PlotStage>
        <PlotStage formula="X-rays · first order" status="Shared line is ambiguous" tone="signal">
          <Plot
            height={256}
            axes={{
              label:
                'Synthetic diffraction pattern with an ambiguous common line at ' +
                coordinate(model.lines[0].centre),
              xLabel: 'Scattering angle 2θ (°)',
              yLabel: 'Relative signal',
              xDomain: range,
              yDomain: [0, 1.2],
              xTicks,
              compactXTicks: [35, 45, 55, 65],
              yTicks: [0, 0.4, 0.8, 1.2],
            }}
            series={[
              {
                name: 'Predicted curve',
                kind: 'predicted',
                values: scanned.length > 1 ? scanned : model.values.slice(0, 2),
              },
              ...(scanning
                ? [
                    {
                      name: 'Not yet scanned',
                      kind: 'predicted',
                      values: model.values,
                      opacity: 0.22,
                      legend: false,
                    },
                  ]
                : []),
            ]}
            legend={[
              ['Predicted curve', 'var(--chart-primary)', 'dashed'],
              ['Candidate A line', muted, 'solid'],
              ['Candidate B line', secondary, 'solid'],
            ]}
            caption={
              'First-order powder model at 0.15406 nm.' +
              ' The baseline is 0.035 with zero random noise. Reference sticks mark positions. Their heights are assigned for display.'
            }
          >
            {(x, y, _top, bottom) => (
              <>
                {reference.map((line) => {
                  if (line.index === 1 && line.candidate === 'B') return null;
                  const label = line.index === 1 ? 'A/B' : line.candidate;
                  const labelHeight = line.index === 1 ? 0.84 : 0.68;
                  const labelOffset = line.index === 1 ? (line.candidate === 'A' ? -19 : 16) : 0;
                  return (
                    <g key={line.candidate + line.index}>
                      <line
                        x1={x(line.nominal)}
                        x2={x(line.nominal)}
                        y1={y(0)}
                        y2={y(0.25)}
                        stroke={line.candidate === 'A' ? muted : secondary}
                        strokeWidth="2.4"
                      />
                      <Tag
                        x={x(line.nominal) + labelOffset}
                        y={y(labelHeight)}
                        fill={line.candidate === 'A' ? 'var(--text)' : secondary}
                      >
                        {label}
                      </Tag>
                    </g>
                  );
                })}
                {scanning && (
                  <g>
                    <line x1={x(scanX)} x2={x(scanX)} y1={y(Math.max(0.4, signal))} y2={bottom}
                      stroke="var(--text)" strokeOpacity="0.6" strokeDasharray="4 3" />
                    <circle cx={x(scanX)} cy={y(signal)} r="3.5" fill={tone.ink} />
                  </g>
                )}
              </>
            )}
          </Plot>
          <CloseUp model={model} />
          <CloseUp model={model} second />
        </PlotStage>
      </DualStage>
    </Lab>
  );
}
