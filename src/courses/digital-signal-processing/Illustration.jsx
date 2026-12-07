import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';
const muted = 'var(--muted)';

function SampleGrid() {
  return <StaticFigure title="Sample times on a temperature trace"
    caption="The curve suggests what the sensor observes between readings. The four stored dots are half a second apart."
    viewBox="0 0 500 245">
    <g fill={muted} fontSize="18" textAnchor="middle">
      <text x="130" y="36">Temperature (°C)</text>
      <text x="250" y="229">Time (s)</text>
      <text x="110" y="203">0</text><text x="200" y="203">0.5</text>
      <text x="290" y="203">1.0</text><text x="380" y="203">1.5</text>
      <text x="61" y="154">18</text><text x="61" y="80">19</text>
    </g>
    <path d="M85 50V180H432 M85 150H432 M85 75H432" stroke="var(--line)" strokeWidth="2" fill="none" />
    <path d="M110 150 Q135 152 200 120 T290 88 T380 75" fill="none" stroke={secondary} strokeWidth="3" />
    {[[110, 150], [200, 120], [290, 88], [380, 75]].map(([x, y]) => <g key={x}>
      <path d={'M' + x + ' ' + y + 'V180'} stroke={muted} strokeDasharray="4 5" />
      <circle cx={x} cy={y} r="6" fill={primary} />
    </g>)}
  </StaticFigure>;
}

function SharedSamples() {
  const x = tick => 44 + tick * 85;
  const y = (tick, turns) => 110 - 42 * Math.sin(2 * Math.PI * turns * tick);
  const trace = turns => Array.from({ length: 201 }, (_, index) => {
    const tick = index / 50;
    return x(tick) + ',' + y(tick, turns);
  }).join(' ');
  return <StaticFigure title="Two different rhythms leave the same five readings"
    viewBox="0 0 430 212" caption="The dashed curve makes one extra whole turn between each pair of clock ticks. The dots coincide at every tick, although the curves differ between them.">
    <g fontSize="16" fill="var(--text)">
      <text x="40" y="33">Height</text><text x="184" y="198">Clock tick</text>
    </g>
    <path d="M44 53V159 M44 110H386" stroke={muted} fill="none" />
    <polyline points={trace(1.25)} fill="none" stroke={secondary} strokeDasharray="5 4" strokeWidth="2" />
    <polyline points={trace(0.25)} fill="none" stroke={primary} strokeWidth="2.5" />
    {[0, 1, 2, 3, 4].map(tick => <g key={tick}>
      <circle cx={x(tick)} cy={y(tick, 0.25)} r="4.5" fill="var(--text)" />
      <text x={x(tick)} y="174" textAnchor="middle" fontSize="16" fill={muted}>{tick}</text>
    </g>)}
  </StaticFigure>;
}

function DelayAndAdd() {
  return <StaticFigure title="Two paths through a moving average"
    caption="The upper branch uses the current reading. The lower branch holds one reading in memory. Both branches contribute half of their value."
    viewBox="0 0 500 200">
    <g fill="none" stroke={primary} strokeWidth="2.5">
      <path d="M30 94H109V54H241 M298 54H368V78 M362 72L368 78L374 72 M385 94H472 M465 88L472 94L465 100" />
      <path d="M109 94V135H151 M145 129L151 135L145 141" />
    </g>
    <g fill="none" stroke={secondary} strokeWidth="2.5">
      <path d="M231 135H241 M298 135H368V111 M362 117L368 111L374 117" />
      <rect x="151" y="114" width="80" height="42" rx="6" />
    </g>
    <g fill="var(--plot)" stroke="var(--line)" strokeWidth="2">
      <rect x="241" y="33" width="57" height="42" rx="6" />
      <rect x="241" y="114" width="57" height="42" rx="6" />
      <circle cx="368" cy="94" r="17" />
    </g>
    <g fill="var(--text)" fontSize="18" textAnchor="middle">
      <text x="65" y="82">x[n]</text><text x="440" y="82">y[n]</text>
      <text x="190" y="142">Delay</text><text x="270" y="60">× ½</text>
      <text x="270" y="141">× ½</text><text x="368" y="100">+</text>
      <text x="190" y="183" fill={muted}>1 sample</text>
    </g>
  </StaticFigure>;
}

function LagAlignment() {
  const x = n => 133 + 59 * n;
  return <StaticFigure title="The template moves two samples right"
    caption="After a lag of +2, both nonzero samples align with the trace. Equal signs give two positive products."
    viewBox="0 0 500 214">
    <g fontSize="18" fill="var(--text)">
      <text x="15" y="57">Trace</text>
      <text x="15" y="136">Template</text>
      <text x="391" y="188">Sample index</text>
    </g>
    <path d="M120 50H400 M120 130H400" fill="none" stroke="var(--line)" strokeWidth="2" />
    <path d={'M' + x(2) + ' 23V160 M' + x(3) + ' 23V160'} fill="none" stroke={muted} strokeDasharray="4 5" />
    {[0, 1, 2, 3, 4].map(n => <text key={n} x={x(n)} y="188" fill={muted} fontSize="18" textAnchor="middle">{n}</text>)}
    {[0, 1, 4].map(n => <circle key={n} cx={x(n)} cy="50" r="4" fill={primary} />)}
    {[[50, primary], [130, secondary]].map(([baseline, tone]) => <g key={baseline} stroke={tone} strokeWidth="3" fill={tone}>
      <line x1={x(2)} x2={x(2)} y1={baseline} y2={baseline - 22} />
      <line x1={x(3)} x2={x(3)} y1={baseline} y2={baseline + 22} />
      <circle cx={x(2)} cy={baseline - 22} r="5" /><circle cx={x(3)} cy={baseline + 22} r="5" />
    </g>)}
  </StaticFigure>;
}

function UnitCircle() {
  return <StaticFigure title="A causal pole and the unit circle"
    caption="The dashed circle has radius 0.5. At z = 0.25 the series terms grow. At z = 1 they shrink. Every point on the solid unit circle is outside the dashed circle, so the frequency response exists."
    viewBox="0 0 500 240">
    <path d="M42 120H270 M155 14V224" stroke={muted} strokeWidth="1.5" />
    <circle cx="155" cy="120" r="86" fill="none" stroke={secondary} strokeWidth="3" />
    <circle cx="155" cy="120" r="43" fill="none" stroke={primary} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M192 114L204 126 M192 126L204 114" stroke={primary} strokeWidth="3" />
    <circle cx="176.5" cy="120" r="4" fill={primary} />
    <circle cx="241" cy="120" r="4" fill={secondary} />
    <g fill={muted} fontSize="18">
      <text x="244" y="146">Re(z)</text><text x="161" y="24">Im(z)</text>
      <text x="295" y="82">Unit circle</text><text x="295" y="162">Pole at 0.5</text>
      <text x="295" y="118">z = 1</text><text x="295" y="204">z = 0.25</text>
    </g>
    <path d="M231 78H284" stroke={secondary} strokeWidth="2" />
    <path d="M198 132L228 157H284" fill="none" stroke={primary} strokeWidth="2" />
    <path d="M248 120L267 113H284" fill="none" stroke={secondary} strokeWidth="2" />
    <path d="M176.5 127V200H284" fill="none" stroke={primary} strokeWidth="2" />
  </StaticFigure>;
}

function FirSymmetry() {
  return <StaticFigure title="A symmetric five-tap impulse response"
    caption="The normalised Hann-windowed taps from the worked example mirror each other about index 2. The group delay is two samples."
    viewBox="0 0 500 215">
    <path d="M42 155H454" stroke={muted} strokeWidth="1.5" />
    <path d="M248 31V160" stroke={secondary} strokeDasharray="5 4" strokeWidth="2.5" />
    {[0, 0.1945, 0.6110, 0.1945, 0].map((tap, n) => {
      const x = 88 + 80 * n;
      const y = 155 - 148 * tap;
      return <g key={n} fill={primary}>
        <path d={'M' + x + ' 155V' + y} stroke={primary} strokeWidth="3" />
        <circle cx={x} cy={y} r="5" />
        <text x={x} y={y - 12} fontSize="18" fill="var(--text)" textAnchor="middle">{tap}</text>
        <text x={x} y="180" fontSize="18" fill={muted} textAnchor="middle">{n}</text>
      </g>;
    })}
    <text x="248" y="206" fill={muted} fontSize="18" textAnchor="middle">Tap index (samples)</text>
  </StaticFigure>;
}

const figures = {
  'what-the-clock-can-miss': SharedSamples,
  'sampled-signals': SampleGrid,
  'discrete-lti-systems': DelayAndAdd,
  'correlation-and-lag': LagAlignment,
  'z-transform-and-stability': UnitCircle,
  'fir-filter-design': FirSymmetry,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
