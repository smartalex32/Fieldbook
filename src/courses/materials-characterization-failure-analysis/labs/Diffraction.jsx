import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, DualStage, Lab, PlaybackBar, Plot, PlotStage, Schematic, Select, Tag, Text, number, secondary, muted, tone, usePlayhead,
} from './LabParts.jsx';
import { phasePattern, wavelengthNm } from './models.js';

const offsets = [-0.4, 0.4];
const mixtures = [['A', 'Candidate A'], ['B', 'Candidate B'], ['both', 'A + B']];
const defaults = { widthDeg: 0.4, widthRaman: 8 };
const xray = 'var(--chart-blue)';
const scattered = 'var(--chart-primary)';

/** θ–2θ diffractometer: tube and detector move together around a flat powder specimen. */
function Goniometer({ twoTheta, scanning }) {
  const theta = twoTheta / 2 * Math.PI / 180;
  const cx = 180;
  const cy = 196;
  const r = 128;
  const tube = [cx - r * Math.cos(theta), cy - r * Math.sin(theta)];
  const detector = [cx + r * Math.cos(theta), cy - r * Math.sin(theta)];
  const arc = (radius, from, to) => {
    const a = from * Math.PI / 180;
    const b = to * Math.PI / 180;
    return `M${cx + radius * Math.cos(a)} ${cy - radius * Math.sin(a)}A${radius} ${radius} 0 0 0 ${cx + radius * Math.cos(b)} ${cy - radius * Math.sin(b)}`;
  };
  const deg = twoTheta / 2;
  return <Schematic width={360} height={290}
    label={`Diffractometer at 2θ ${number(twoTheta, 1)} degrees. The tube and detector each sit θ ${number(deg, 1)} degrees above the specimen surface.`}>
    <path d={arc(r, 8, 172)} fill="none" stroke={tone.axis} strokeWidth="1.2" strokeDasharray="3 4" />
    <line x1={cx + 60} x2={cx + 140} y1={cy} y2={cy} stroke={tone.muted} strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1={cx} y1={cy} x2={cx + (cx - tube[0]) * 0.75} y2={cy + (cy - tube[1]) * 0.75} stroke={xray} strokeWidth="1.2" strokeDasharray="4 3" />
    <Arrow x1={tube[0] + 18 * Math.cos(theta)} y1={tube[1] + 18 * Math.sin(theta)} x2={cx - 4} y2={cy - 2} color={xray} width={2.6} />
    <Arrow x1={cx + 4} y1={cy - 2} x2={detector[0] - 18 * Math.cos(theta)} y2={detector[1] + 18 * Math.sin(theta)} color={scattered} width={2.6} />
    <path d={arc(44, 180 - deg, 180)} fill="none" stroke={tone.signal} strokeWidth="1.8" />
    <Text x={cx - 58} y={cy - 8} anchor="end" size={13} mono fill={tone.signal}>θ</Text>
    <path d={arc(62, -deg, deg)} fill="none" stroke={scattered} strokeWidth="1.8" />
    <Text x={cx + 70} y={cy - 4} anchor="start" size={13} mono fill={scattered}>{'2θ ' + number(twoTheta, 1) + '°'}</Text>
    <rect x={cx - 70} y={cy} width="140" height="14" fill="var(--chart-secondary)" fillOpacity="0.3" stroke={tone.axis} strokeWidth="1.4" />
    {[0, 1, 2].map(k => <line key={k} x1={cx - 64} x2={cx + 64} y1={cy + 3 + k * 4} y2={cy + 3 + k * 4} stroke="var(--chart-secondary)" strokeWidth="1" />)}
    <Text x={cx - 64} y={cy + 36} size={13}>powder specimen</Text>
    <Text x={cx - 64} y={cy + 54} size={12} weight={500} fill={tone.muted}>planes of spacing d</Text>
    <g transform={`translate(${tube[0]} ${tube[1]}) rotate(${deg})`}>
      <rect x="-26" y="-11" width="30" height="22" rx="3" fill={tone.card} stroke={xray} strokeWidth="2" />
    </g>
    <g transform={`translate(${detector[0]} ${detector[1]}) rotate(${-deg})`}>
      <rect x="-4" y="-11" width="30" height="22" rx="3" fill={scanning ? scattered : tone.card} fillOpacity={scanning ? 0.7 : 1}
        stroke={scattered} strokeWidth="2" />
    </g>
    <Text x={Math.max(48, tube[0])} y={tube[1] - 22} size={13}>X-ray tube</Text>
    <Text x={Math.min(312, detector[0])} y={detector[1] - 22} size={13}>detector</Text>
    <Text x={16} y={24} anchor="start" size={12.5} weight={500} fill={tone.muted}>{'λ = ' + wavelengthNm + ' nm · nλ = 2d sin θ'}</Text>
  </Schematic>;
}

/** Raman spectrometer: one laser line in, a filter rejects it, a grating spreads the shifted light. */
function Spectrometer({ shift, range }) {
  const fraction = (shift - range[0]) / (range[1] - range[0]);
  const pixel = 92 + fraction * 220;
  return <Schematic width={360} height={290}
    label={`Raman spectrometer. Laser light scatters from the specimen; a filter removes the laser line and a grating spreads the shifted light across the detector, now reading ${shift} inverse centimetres.`}>
    <rect x="16" y="40" width="64" height="30" rx="4" fill={tone.card} stroke="var(--chart-rose)" strokeWidth="2" />
    <Text x={48} y={32} size={13}>laser</Text>
    <Arrow x1={80} y1={55} x2={170} y2={55} color="var(--chart-rose)" width={2.4} />
    <line x1="160" y1="40" x2="196" y2="72" stroke={tone.axis} strokeWidth="3" />
    <Arrow x1={180} y1={60} x2={180} y2={150} color="var(--chart-rose)" width={2.4} />
    <rect x="130" y="152" width="100" height="16" fill="var(--chart-secondary)" fillOpacity="0.3" stroke={tone.axis} strokeWidth="1.4" />
    <Text x={180} y={190} size={13}>specimen</Text>
    <Arrow x1={190} y1={148} x2={190} y2={70} color={scattered} width={2.2} dashed="5 3" />
    <Arrow x1={194} y1={64} x2={270} y2={64} color={scattered} width={2.2} dashed="5 3" />
    <rect x="272" y="44" width="10" height="40" fill={tone.signal} fillOpacity="0.6" />
    <Text x={300} y={36} size={12.5} fill={tone.signal}>filter</Text>
    <path d="M284 64L330 112" stroke={scattered} strokeWidth="2.2" strokeDasharray="5 3" />
    <path d="M314 100l26 26" stroke={tone.ink} strokeWidth="5" />
    <Text x={318} y={146} size={12.5}>grating</Text>
    {[0, 0.5, 1].map(k => <line key={k} x1={326} y1={116} x2={92 + k * 220} y2={232} stroke={scattered} strokeWidth="1" opacity="0.5" />)}
    <rect x="92" y="232" width="220" height="16" fill={tone.card} stroke={tone.axis} strokeWidth="1.4" />
    <rect x={pixel - 3} y="230" width="6" height="20" fill={scattered} />
    <Text x={92} y={270} anchor="start" size={12} mono weight={500} fill={tone.muted}>{range[0]}</Text>
    <Text x={312} y={270} anchor="end" size={12} mono weight={500} fill={tone.muted}>{range[1] + ' cm⁻¹'}</Text>
    <Text x={30} y={244} anchor="start" size={12.5}>detector</Text>
  </Schematic>;
}

export default function Diffraction({ mode = 'diffraction', mixture = 'A', offset = 0, widthDeg = 0.4, widthRaman = 8 }) {
  const [view, setView] = useState(mode === 'raman' ? 'raman' : 'diffraction');
  const [pattern, setPattern] = useState(mixtures.some(([id]) => id === mixture) ? mixture : 'A');
  const [shift, setShift] = useState(Number.isFinite(offset) && offset >= -0.4 && offset <= 0.4 ? offset : 0);
  const [widths, setWidths] = useState({
    widthDeg: [0.2, 0.4, 0.6, 0.8, 1].includes(widthDeg) ? widthDeg : defaults.widthDeg,
    widthRaman: [4, 8, 12, 16, 20, 24].includes(widthRaman) ? widthRaman : defaults.widthRaman,
  });
  const clock = usePlayhead({ duration: 1, rate: 0.12, step: 0.1, startAtEnd: true });
  const raman = view === 'raman';
  const unit = raman ? 'cm⁻¹' : '°';
  const widthKey = raman ? 'widthRaman' : 'widthDeg';
  const model = phasePattern({ mode: view, mixture: pattern, width: widths[widthKey], offset: shift });
  const reference = phasePattern({ mode: view, mixture: 'both' }).lines;
  const xTicks = raman ? [300, 450, 600, 750, 900] : [35, 45, 55, 65, 70];
  const range = [xTicks[0], xTicks.at(-1)];
  const coordinate = value => number(value, 5) + ' ' + unit;
  const scanX = range[0] + clock.time * (range[1] - range[0]);
  const scanning = clock.time < 1;
  const controls = <>
    <Select label="Pattern type" value={view} change={setView} choices={[[ 'diffraction', 'Diffraction' ], [ 'raman', 'Synthetic Raman lines' ]]} />
    <Select label="Candidate mixture" value={pattern} change={setPattern} choices={mixtures} />
    <Slider name="Gaussian component full width at half maximum" value={widths[widthKey]} min={raman ? 4 : 0.2} max={raman ? 24 : 1} step={raman ? 4 : 0.2}
      format={coordinate} onChange={value => setWidths(current => ({ ...current, [widthKey]: value }))} />
    {!raman && <Slider name="Instrument zero offset" value={shift} min={offsets[0]} max={offsets[1]} step={0.1}
      format={coordinate} onChange={setShift} />}
  </>;
  const comparisonX = raman ? 404 : 63;
  const comparisonSignal = model.values.find(([x]) => x === comparisonX)[1];
  const rows = reference.map(line => {
    const used = model.lines.find(candidate => candidate.candidate === line.candidate && candidate.index === line.index);
    return [line.candidate + ' · ' + line.index, coordinate(line.nominal), used ? coordinate(used.centre) : 'Not included',
      used?.height ?? 'Not included'];
  });
  const scanned = model.values.filter(([x]) => x <= scanX);
  return <Lab controls={controls} metrics={[
    ['Gaussian component width at half maximum', coordinate(model.fwhm)],
    [raman ? 'Selected first centre' : 'Shared line centre', coordinate(model.lines[0].centre)],
    ['Pattern evidence', raman ? 'Neighbouring bands can blend' : 'Shared first line is ambiguous'],
    ['Predicted signal at ' + coordinate(comparisonX), number(comparisonSignal, 5)],
  ]} headers={['Assigned reference line', 'Nominal centre', 'Simulated centre', 'Simulated component height']} rows={rows}
    interpretation={raman
      ? 'A wider component can make its neighbour hard to separate on the dashed synthetic curve. Compare additional bands before identifying a compound.'
      : 'Each line appears when the detector reaches the angle at which reflections from one set of planes add in step. A shared line can fit both phases. Compare additional lines before assigning the phase. Inferring composition from height would require a different model.'}>
    <DualStage>
      <PlotStage formula={raman ? 'Raman shift · wavenumber lost' : 'nλ = 2d sin θ'} status={raman ? 'Spectrometer' : 'θ–2θ scan'}
        captionLeft="Instrument geometry, schematic">
        {raman ? <Spectrometer shift={Math.round(scanX)} range={range} /> : <Goniometer twoTheta={scanX} scanning={scanning} />}
        <div className="characterization-stage-foot">
          <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onReset={clock.reset}
            onStep={clock.step} stepLabel="Advance scan"
            readout={scanning ? 'Scan at ' + number(scanX, 1) + ' ' + unit : 'Scan complete'} />
        </div>
      </PlotStage>
      <PlotStage formula={raman ? 'Synthetic Raman lines' : 'Copper X-rays · first order'}
        status={raman ? 'Bands can blend' : 'Shared line is ambiguous'} tone="signal">
        <Plot height={256} axes={{ label: raman ? 'Synthetic Raman pattern with assigned candidate line positions' :
          'Synthetic diffraction pattern with an ambiguous common line at ' + coordinate(model.lines[0].centre),
        xLabel: raman ? 'Raman shift (cm⁻¹)' : 'Scattering angle 2θ (°)', yLabel: 'Relative signal',
        xDomain: range, yDomain: [0, 1.2], xTicks, compactXTicks: raman ? [300, 600, 900] : [35, 45, 55, 65], yTicks: [0, 0.4, 0.8, 1.2] }}
          series={[
            { name: 'Predicted curve', kind: 'predicted', values: scanned.length > 1 ? scanned : model.values.slice(0, 2) },
            ...(scanning ? [{ name: 'Not yet scanned', kind: 'predicted', values: model.values, opacity: 0.22, legend: false }] : []),
          ]}
          legend={[['Predicted curve', 'var(--chart-primary)', 'dashed'], ['Candidate A line', muted, 'solid'], ['Candidate B line', secondary, 'solid']]}
          caption={(raman ? 'Synthetic Raman model.' : 'First-order powder model at 0.15406 nm.') +
            ' The baseline is 0.035 with zero random noise. Reference sticks mark positions. Their heights are assigned for display.'}>
          {(x, y, top, bottom) => <>
            {reference.map(line => {
              if (!raman && line.index === 1 && line.candidate === 'B') return null;
              const label = !raman && line.index === 1 ? 'A/B' : line.candidate;
              const labelHeight = line.index === 1 ? 0.84 : 0.68;
              const labelOffset = line.index === 1 ? (line.candidate === 'A' ? -19 : 16) : 0;
              return <g key={line.candidate + line.index}>
                <line x1={x(line.nominal)} x2={x(line.nominal)} y1={y(0)} y2={y(0.25)}
                  stroke={line.candidate === 'A' ? muted : secondary} strokeWidth="2.4" />
                <Tag x={x(line.nominal) + labelOffset} y={y(labelHeight)} fill={line.candidate === 'A' ? 'var(--text)' : secondary}>{label}</Tag>
              </g>;
            })}
            {scanning && <line x1={x(scanX)} x2={x(scanX)} y1={top} y2={bottom} stroke="var(--text)" strokeOpacity="0.6" strokeDasharray="4 3" />}
          </>}
        </Plot>
      </PlotStage>
    </DualStage>
  </Lab>;
}
