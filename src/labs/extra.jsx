import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, AudioLines, Binary, RadioTower, ScanLine, Workflow } from 'lucide-react';
import { gaussianTail, imageField, imagingReflectors, trackBuoy, weatherSample } from './models.js';
import './extra.css';

const fixed = (value, digits = 1) => value.toFixed(digits);
const color = {
  lime: 'var(--chart-primary, var(--accent))',
  teal: 'var(--chart-secondary, var(--green))',
  amber: 'var(--chart-warning, var(--warm))',
  muted: 'var(--muted)',
  blue: 'var(--chart-blue, #6488d1)',
};

function Slider({ name, value, min, max, step = 1, format = String, onChange }) {
  return <label className="lab-control extra-control">
    <span>{name}<output>{format(value)}</output></span>
    <input type="range" aria-label={name} aria-valuetext={format(value)} value={value} min={min} max={max} step={step} onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

function Metrics({ items }) {
  return <dl className="lab-metrics extra-metrics">
    {items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function Legend({ items }) {
  return <div className="extra-legend">
    {items.map(([name, tone]) => <span key={name}><i style={{ background: tone }} />{name}</span>)}
  </div>;
}

function Axes({ label, xLabel, yLabel, xTicks, yTicks, xDomain, yDomain, square = false, children }) {
  const left = 52, right = square ? 260 : 604, top = 22, bottom = 230;
  const x = value => left + (value - xDomain[0]) * (right - left) / (xDomain[1] - xDomain[0]);
  const y = value => bottom - (value - yDomain[0]) * (bottom - top) / (yDomain[1] - yDomain[0]);
  return <figure className={'lab-figure extra-plot' + (square ? ' square-plot' : '')}>
    <svg viewBox={square ? '0 0 282 282' : '0 0 623 282'} role="img" aria-label={label}>
      {yTicks.map(tick => <g key={tick}><line className="gridline" x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
        <text x={left - 7} y={y(tick) + 4} textAnchor="end">{tick}</text></g>)}
      {xTicks.map(tick => <g key={tick}><line className="gridline" x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} />
        <text x={x(tick)} y={bottom + 18} textAnchor="middle">{tick}</text></g>)}
      <path className="axisline" d={`M${left} ${top}V${bottom}H${right}`} />
      <text className="axis-title" x={(left + right) / 2} y={270} textAnchor="middle">{xLabel}</text>
      <text className="axis-title" x={14} y={(top + bottom) / 2} textAnchor="middle"
            transform={`rotate(-90 14 ${(top + bottom) / 2})`}>{yLabel}</text>
      {children(x, y, top, bottom)}
    </svg>
  </figure>;
}

function Detection() {
  const [threshold, setThreshold] = useState(2);
  const [separation, setSeparation] = useState(3);
  const support = Array.from({ length: 321 }, (_, i) => -4 + i * 14 / 320);
  const density = (statistic, mean) => .39894228 * Math.exp(-.5 * (statistic - mean) ** 2);
  const probability = value => fixed(100 * value, 3) + '%';
  return <div className="extra-lab">
    <Axes label="Two normal distributions crossing a moveable threshold. The density to the right of the threshold represents detections."
          xLabel="Detection statistic (standard deviations)" yLabel="Probability density" xDomain={[-4, 10]} yDomain={[0, .45]}
          xTicks={[-4, -2, 0, 2, 4, 6, 8, 10]} yTicks={[0, .1, .2, .3, .4]}>
      {(x, y, top, bottom) => <>
        {[0, separation].map((mean, index) => {
          const tone = index ? color.lime : color.teal;
          const coordinates = statistic => `${x(statistic)} ${y(density(statistic, mean))}`;
          const tail = [threshold, ...support.filter(statistic => statistic > threshold)];
          return <g key={index}><path d={`M${x(threshold)} ${bottom}L${tail.map(coordinates).join('L')}L${x(10)} ${bottom}Z`} fill={tone} opacity=".2" />
            <path d={`M${support.map(coordinates).join('L')}`} fill="none" stroke={tone} strokeWidth="2.2" /></g>;
        })}
        <line x1={x(threshold)} x2={x(threshold)} y1={top} y2={bottom} stroke={color.amber} strokeDasharray="5 4" strokeWidth="2" />
      </>}
    </Axes>
    <Legend items={ [['Noise only', color.teal], ['Echo + noise', color.lime], ['Decision threshold', color.amber]] } />
    <div className="lab-controls">
      <Slider name="Decision threshold" value={threshold} min={-1} max={5} step={.1} format={fixed} onChange={setThreshold} />
      <Slider name="Echo separation (σ)" value={separation} min={.5} max={6} step={.1} format={fixed} onChange={setSeparation} />
    </div>
    <Metrics items={ [['False alarm probability', probability(gaussianTail(threshold))], ['Detection probability', probability(gaussianTail(threshold - separation))]] } />
    <p className="lab-caption">The statistic has equal variance in both cases. Move the threshold right to see the trade-off between false alarms and missed echoes. Other detectors can have different statistic distributions.</p>
  </div>;
}

function Tracking() {
  const [noise, setNoise] = useState(4);
  const [process, setProcess] = useState(.5);
  const data = useMemo(() => trackBuoy(noise, process), [noise, process]);
  const rmse = key => Math.sqrt(data.reduce((sum, point) => sum + (point[key] - point.truth) ** 2, 0) / data.length);
  return <div className="extra-lab">
    <Axes label="Buoy drift with noisy radar measurements, constant-velocity Kalman estimates, and an uncertainty ribbon."
          xLabel="Time (s)" yLabel="Along-channel position (m)" xDomain={[0, 24]} yDomain={[-20, 68]}
          xTicks={[0, 4, 8, 12, 16, 20, 24]} yTicks={[-20, 0, 20, 40, 60]}>
      {(x, y) => {
        const series = (points, select) => points.map(point => `${x(point.time)} ${y(select(point))}`).join('L');
        return <>
          <path d={`M${series(data, p => p.position + 1.96 * p.uncertainty)}L${series([...data].reverse(), p => p.position - 1.96 * p.uncertainty)}Z`} fill={color.lime} opacity=".14" />
          <path d={'M' + series(data, p => p.truth)} fill="none" stroke={color.teal} strokeDasharray="5 4" strokeWidth="1.8" />
          <path d={'M' + series(data, p => p.position)} fill="none" stroke={color.lime} strokeWidth="2.2" />
          {data.map(p => <circle cx={x(p.time)} cy={y(p.measurement)} r="3" fill={color.amber} key={p.time} />)}
        </>;
      }}
    </Axes>
    <Legend items={ [['Simulated truth', color.teal], ['Kalman estimate and nominal 95% interval', color.lime], ['Radar measurement', color.amber]] } />
    <div className="lab-controls">
      <Slider name="Measurement noise σ" min={1} max={10} step={.5} value={noise} format={v => fixed(v) + ' m'} onChange={setNoise} />
      <Slider name="Process acceleration σ" min={.05} max={2.5} step={.05} value={process} format={v => fixed(v, 2) + ' m/s²'} onChange={setProcess} />
    </div>
    <Metrics items={ [['Measurement RMSE', fixed(rmse('measurement'), 2) + ' m'], ['Estimate RMSE', fixed(rmse('position'), 2) + ' m']] } />
    <p className="lab-caption">The buoy accelerates after 11 seconds. A larger process variance lets the filter follow the change sooner, while giving noisy measurements more influence. The uncertainty ribbon uses the filter’s model and can miss the simulated truth.</p>
  </div>;
}

const reflectivityPalette = [[13, 26, 25], [26, 87, 84], [64, 175, 128], [212, 249, 117], [255, 167, 89], [238, 91, 119]];
const velocityPalette = [[72, 123, 224], [130, 202, 246], [23, 38, 40], [246, 164, 133], [221, 68, 116]];
const imagePalette = [[11, 19, 20], [27, 65, 58], [64, 135, 101], [167, 220, 106], [234, 255, 188]];

function interpolatePalette(palette, value) {
  const index = Math.min(1, Math.max(0, value)) * (palette.length - 1);
  const first = Math.floor(index);
  const second = Math.min(first + 1, palette.length - 1);
  return palette[first].map((channel, i) => channel + (palette[second][i] - channel) * (index - first));
}

function Raster({ width, height, label, draw, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const context = ref.current.getContext('2d');
    if (!context) return;
    const frame = context.createImageData(width, height);
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const offset = (row * width + col) * 4;
        const [red, green, blue] = draw(col, row);
        frame.data[offset] = red;
        frame.data[offset + 1] = green;
        frame.data[offset + 2] = blue;
        frame.data[offset + 3] = 255;
      }
    }
    context.putImageData(frame, 0, 0);
  }, [draw, width, height]);
  return <figure className="extra-raster">
    <canvas ref={ref} width={width} height={height} role="img" aria-label={label} />
    {children}
  </figure>;
}

function Colorbar({ palette, labels }) {
  return <div className="extra-scale">
    <span style={{ background: 'linear-gradient(90deg,' + palette.map(rgb => `rgb(${rgb.join(',')})`).join(',') + ')' }} />
    <div>{labels.map(label => <span key={label}>{label}</span>)}</div>
  </div>;
}

function Weather() {
  const [mode, setMode] = useState('Reflectivity');
  const [elevation, setElevation] = useState(.5);
  const [azimuth, setAzimuth] = useState(40);
  const [distance, setDistance] = useState(40);
  const direction = azimuth * Math.PI / 180;
  const east = distance * Math.sin(direction);
  const north = distance * Math.cos(direction);
  const sample = weatherSample(east, north, distance, elevation);
  const project = ([e, n]) => [150 + 1.4 * e, 150 - 1.4 * n];
  const [beamX, beamY] = project([100 * Math.sin(direction), 100 * Math.cos(direction)]);
  const [sampleX, sampleY] = project([east, north]);
  const reflectivity = mode === 'Reflectivity';
  const draw = useCallback((col, row) => {
    const e = (col - 150) / 1.4;
    const n = (150 - row) / 1.4;
    const range = Math.hypot(e, n);
    if (range > 100) return [15, 24, 24];
    const pixel = weatherSample(e, n, range, elevation);
    if (pixel.dbz < 8) return [18, 31, 30];
    return reflectivity ? interpolatePalette(reflectivityPalette, pixel.dbz / 60)
      : interpolatePalette(velocityPalette, .5 + pixel.radial / 30);
  }, [elevation, reflectivity]);
  return <div className="extra-lab">
    <div className="extra-view-switch">{['Reflectivity', 'Radial velocity'].map(view => <button type="button" key={view} className="button"
      aria-pressed={mode === view} onClick={() => setMode(view)}>{view}</button>)}</div>
    <div className="weather-display">
      <Raster width={300} height={300} draw={draw} label={'Synthetic weather plan position indicator showing ' + mode.toLowerCase()}>
        <svg viewBox="0 0 300 300" aria-hidden="true">
          {[25, 50, 75, 100].map(km => <circle key={km} cx="150" cy="150" r={1.4 * km} fill="none" stroke="#bad1c1" opacity=".37" />)}
          <path d="M150 10V290M10 150H290" stroke="#bad1c1" opacity=".28" strokeDasharray="3 3" />
          <line x1="150" y1="150" x2={beamX} y2={beamY} stroke="#e4ffd1" />
          <circle cx={sampleX} cy={sampleY} r="4" fill="none" stroke="white" strokeWidth="1.3" />
          <circle cx="150" cy="150" r="2" fill="white" />
          <text x="150" y="18" textAnchor="middle">N</text>
          <text x="280" y="146" textAnchor="middle">E</text>
          <text x="150" y="288" textAnchor="middle">S</text>
          <text x="19" y="146" textAnchor="middle">W</text>
        </svg>
      </Raster>
      <Colorbar palette={reflectivity ? reflectivityPalette : velocityPalette}
                labels={reflectivity ? ['0', '30', '60 dBZ'] : ['−15', '0', '+15 m/s']} />
    </div>
    <div className="lab-controls">
      <Slider name="Elevation" value={elevation} min={.5} max={6} step={.1} format={v => fixed(v) + '°'} onChange={setElevation} />
      <Slider name="Sample azimuth" value={azimuth} min={0} max={359} format={v => v + '°'} onChange={setAzimuth} />
      <Slider name="Sample range" value={distance} min={1} max={100} format={v => v + ' km'} onChange={setDistance} />
    </div>
    <Metrics items={ [['Beam center height', fixed(sample.height, 2) + ' km'], ['Reflectivity', sample.dbz < 8 ? 'Below display cutoff' : fixed(sample.dbz) + ' dBZ'],
      ['Radial velocity', sample.dbz < 8 ? 'Below display cutoff' : fixed(sample.radial) + ' m/s']] } />
    <p className="lab-caption">Rings mark 25 km intervals. Velocity is positive away from the radar and measures only the line-of-sight component of the synthetic wind field. Beam height uses an effective Earth radius of about 8,495 km.</p>
  </div>;
}

function Imaging() {
  const [aperture, setAperture] = useState(5);
  const [bandwidth, setBandwidth] = useState(100);
  const [reference, setReference] = useState(false);
  const width = 146, height = 108;
  const data = useMemo(() => imageField(width, height, aperture, bandwidth), [aperture, bandwidth]);
  const draw = useCallback((col, row) => {
    const amplitude = data[row * width + col];
    return interpolatePalette(imagePalette, (20 * Math.log10(Math.max(amplitude, .001)) + 37) / 40);
  }, [data, width]);
  return <div className="extra-lab">
    <Raster width={width} height={height} draw={draw} label="Coherent back-projection image of four reference reflectors in ground range and along-track coordinates">
      <svg viewBox="0 0 146 108" aria-hidden="true">
        <text x="5" y="9">60 m</text><text x="5" y="103">38 m</text>
        <text x="72" y="103" textAnchor="middle">along-track −15 to +15 m</text>
        {reference && imagingReflectors.map(([east, north]) => <circle key={east} cx={(east + 15) * 146 / 30}
          cy={(60 - north) * 108 / 22} r="3" fill="none" stroke="white" strokeWidth=".6" />)}
      </svg>
    </Raster>
    <Colorbar palette={imagePalette} labels={['−37 dB', '−17 dB', '+3 dB']} />
    <div className="lab-controls">
      <Slider name="Synthetic aperture" value={aperture} min={.6} max={8} step={.1} format={v => fixed(v) + ' m'} onChange={setAperture} />
      <Slider name="Signal bandwidth" value={bandwidth} min={25} max={150} step={5} format={v => v + ' MHz'} onChange={setBandwidth} />
      <label className="extra-check"><input type="checkbox" checked={reference} onChange={event => setReference(event.target.checked)} /> Show reference reflector locations</label>
    </div>
    <Metrics items={ [['Nominal range resolution', fixed(150 / bandwidth, 2) + ' m'], ['Nominal azimuth scale at 49 m', fixed(.5 * 49 / (2 * aperture), 2) + ' m']] } />
    <p className="lab-caption">This point-reflector model sums complex echoes over 41 positions with a Hann taper. The nominal azimuth scale assumes a small-angle, uniform aperture. The tapered simulation broadens the main lobe.</p>
  </div>;
}

const chain = [
  { title: 'Transmit', icon: RadioTower, text: 'A timing reference starts a known waveform. Its bandwidth and pulse schedule determine which measurements the receiver can separate.' },
  { title: 'Scatter', icon: AudioLines, text: 'An object, surface, or weather volume scatters part of the incident field. Delays, phases, and amplitudes depend on geometry and propagation.' },
  { title: 'Sample', icon: Binary, text: 'The receiver filters, downconverts, and samples the return. Complex I/Q samples preserve amplitude and phase for subsequent processing.' },
  { title: 'Estimate', icon: ScanLine, text: 'The processor estimates observable quantities such as delay or radial velocity. Noise, clutter, and sampling ambiguity contribute uncertainty.' },
  { title: 'Report', icon: Workflow, text: 'Products are expressed in defined units, coordinate frames, and times. Quality flags and calibration metadata support interpretation and replay.' },
];

const beginnerChain = [
  { title: 'Send', text: 'The antenna sends a short burst of radio waves toward the sky.' },
  { title: 'Echo', text: 'When a radio wave reaches raindrops, a small part of it travels back toward the antenna.' },
  { title: 'Record', text: 'The receiver records the returning signal and when it arrived.' },
  { title: 'Measure', text: 'The radar compares the time it sent the burst with the time the echo came back. A longer trip suggests rain farther away.' },
  { title: 'Show', text: 'A display shows the reported echoes. A patch of color can mark where rain was detected.' },
];

function Overview({ introductory }) {
  const [index, setIndex] = useState(0);
  const steps = introductory ? beginnerChain : chain;
  return <div className="extra-lab">
    <div className="chain" aria-label="Measurement chain stages">
      {chain.map(({ icon: Icon }, step) => <button key={steps[step].title} type="button" className="chain-step" aria-pressed={index === step} onClick={() => setIndex(step)}>
        <Icon size={24} /><span>{steps[step].title}</span>
      </button>)}
    </div>
    <div className="chain-description" aria-live="polite"><h3>{steps[index].title}</h3><p>{steps[index].text}</p></div>
    <div className="chain-actions">
      <button type="button" className="button" onClick={() => setIndex(index - 1)} disabled={index === 0}><ArrowLeft size={14} />Previous stage</button>
      <button type="button" className="button" onClick={() => setIndex(index + 1)} disabled={index === chain.length - 1}>Next stage<ArrowRight size={14} /></button>
    </div>
  </div>;
}

function IQ() {
  const [phase, setPhase] = useState(42);
  const [amplitude, setAmplitude] = useState(.8);
  const i = amplitude * Math.cos(phase * Math.PI / 180);
  const q = amplitude * Math.sin(phase * Math.PI / 180);
  const signal = Array.from({ length: 201 }, (_, index) => {
    const t = index / 200;
    return [268 + 302 * t, 110 - 64 * amplitude * Math.cos(4 * Math.PI * t + phase * Math.PI / 180)];
  });
  return <div className="extra-lab">
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 623 225" role="img" aria-label="Complex phasor at left with in-phase and quadrature projections, and a two-cycle cosine at right">
        <circle className="gridline" cx="117" cy="110" r="66" fill="none" />
        <path className="axisline" d="M28 110H207M117 22V198M268 30V177H570M268 110H570" />
        <path d={`M117 110H${117 + 66 * i}V${110 - 66 * q}`} fill="none" stroke={color.teal} strokeDasharray="4 4" />
        <path d={`M117 110L${117 + 66 * i} ${110 - 66 * q}`} fill="none" stroke={color.lime} strokeWidth="2.4" />
        <circle cx={117 + 66 * i} cy={110 - 66 * q} r="4" fill={color.lime} />
        <path d={'M' + signal.map(point => point.join(' ')).join('L')} fill="none" stroke={color.lime} strokeWidth="2.1" />
        <text x="203" y="101">I</text><text x="128" y="30">Q</text>
        <text x="419" y="203" textAnchor="middle">Time · two periods</text>
        <text x="117" y="207" textAnchor="middle">Complex plane</text>
      </svg>
    </figure>
    <div className="lab-controls">
      <Slider name="Phase" value={phase} min={-180} max={180} format={v => v + '°'} onChange={setPhase} />
      <Slider name="Amplitude" value={amplitude} min={0} max={1} step={.01} format={v => fixed(v, 2)} onChange={setAmplitude} />
    </div>
    <Metrics items={ [['In phase (I)', fixed(i, 3)], ['Quadrature (Q)', fixed(q, 3)], ['Normalized power', fixed(amplitude ** 2, 3)]] } />
    <p className="lab-caption">The complex sample is A exp(jφ). The right panel shows the real part of that phasor rotating at a constant frequency. Changing initial phase shifts the waveform in time, while normalized power depends only on amplitude.</p>
  </div>;
}

const sceneReturns = [
  { name: 'Hill', bearing: 30, range: 23, height: 2, level: .83 },
  { name: 'Rain layer', bearing: 33, range: 23, height: 9, level: .63 },
  { name: 'Cloud cell', bearing: 53, range: 38, height: 13, level: .92 },
  { name: 'Low ridge', bearing: 42, range: 13, height: 1, level: .61 },
];

function Scopes() {
  const [view, setView] = useState('PPI');
  const [bearing, setBearing] = useState(32);
  const visible = sceneReturns.filter(echo => Math.abs(echo.bearing - bearing) <= 7);
  const trace = Array.from({ length: 211 }, (_, index) => {
    const range = index / 210 * 50;
    const amplitude = visible.reduce((sum, echo) =>
      sum + echo.level * Math.exp(-.5 * ((range - Math.hypot(echo.range, echo.height)) / .55) ** 2), 0);
    return [range, amplitude];
  });
  return <div className="extra-lab">
    <div className="extra-view-switch">
      {['PPI', 'RHI', 'A-scope', 'B-scope'].map(scope => <button className="button" type="button" key={scope} aria-pressed={scope === view}
        onClick={() => setView(scope)}>{scope}</button>)}
    </div>
    {view === 'PPI' ? <Axes label="Plan view of four echoes with the selected bearing ray" xLabel="East (km)" yLabel="North (km)"
      square xDomain={[0, 50]} yDomain={[0, 50]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[0, 10, 20, 30, 40, 50]}>
      {(x, y) => <>
        <line x1={x(0)} y1={y(0)} x2={x(50 * Math.sin(bearing * Math.PI / 180))}
          y2={y(50 * Math.cos(bearing * Math.PI / 180))} stroke={color.teal} strokeDasharray="5 4" />
        {sceneReturns.map(echo => <circle key={echo.name} cx={x(echo.range * Math.sin(echo.bearing * Math.PI / 180))}
          cy={y(echo.range * Math.cos(echo.bearing * Math.PI / 180))} r="5" fill={visible.includes(echo) ? color.lime : color.muted}><title>{echo.name}</title></circle>)}
      </>}
    </Axes> : view === 'RHI' ? <Axes label="Height versus ground range for echoes intersecting the selected bearing slice" xLabel="Ground range (km)"
      yLabel="Height (km)" xDomain={[0, 50]} yDomain={[0, 15]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[0, 3, 6, 9, 12, 15]}>
      {(x, y) => visible.map(echo => <g key={echo.name}>
        <circle cx={x(echo.range)} cy={y(echo.height)} r="5" fill={color.lime} />
        <text x={x(echo.range) + 9} y={y(echo.height) + 4}>{echo.name}</text>
      </g>)}
    </Axes> : view === 'B-scope' ? <Axes label="Rectangular B-scope showing bearing versus slant range for all four echoes"
      xLabel="Bearing (degrees)" yLabel="Slant range (km)" xDomain={[0, 80]} yDomain={[0, 50]}
      xTicks={[0, 20, 40, 60, 80]} yTicks={[0, 10, 20, 30, 40, 50]}>
      {(x, y, top, bottom) => <>
        <rect x={x(Math.max(0, bearing - 7))} y={top}
          width={x(Math.min(80, bearing + 7)) - x(Math.max(0, bearing - 7))} height={bottom - top}
          fill={color.teal} opacity=".14" />
        {sceneReturns.map(echo => <circle key={echo.name} cx={x(echo.bearing)} cy={y(Math.hypot(echo.range, echo.height))}
          r="5" fill={visible.includes(echo) ? color.lime : color.muted}><title>{echo.name}</title></circle>)}
      </>}
    </Axes> : <Axes label="Combined echo amplitude against slant range for the selected bearing" xLabel="Slant range (km)" yLabel="Relative amplitude"
      xDomain={[0, 50]} yDomain={[0, 1.6]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[0, .4, .8, 1.2, 1.6]}>
      {(x, y) => <path d={'M' + trace.map(([range, amplitude]) => x(range) + ' ' + y(amplitude)).join('L')}
        fill="none" stroke={color.lime} strokeWidth="2.2" />}
    </Axes>}
    <div className="lab-controls"><Slider name="Look bearing" value={bearing} min={0} max={80} format={v => v + '°'} onChange={setBearing} /></div>
    <Metrics items={ [['Echoes in slice', String(visible.length)], ['Slice width', '±7°']] } />
    <p className="lab-caption">The same four synthetic echoes appear in each view. The plan view uses east and north coordinates at equal scale. The A-scope and height view show echoes within ±7° of the selected bearing. The B-scope plots the full scene in bearing and slant range.</p>
  </div>;
}

export const extraLabs = { detection: Detection, tracking: Tracking, weather: Weather, imaging: Imaging, overview: Overview, iq: IQ, scopes: Scopes };

export { Axes, Legend, Metrics, Slider, Raster, Colorbar, color, fixed, interpolatePalette };
