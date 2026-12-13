import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { HaloLabel, svgColors } from '../../components/lab/FigureKit.jsx';

const { ink, muted, axis: grid, primary, secondary, warning } = svgColors;

function Label({ x, y, children, fill = ink, anchor = 'middle' }) {
  return <HaloLabel x={x} y={y} fill={fill} anchor={anchor} size={16}>{children}</HaloLabel>;
}

function Samples() {
  return <StaticFigure fitPhone viewBox="0 0 360 201" title="Two ways to sample grouped units"
    caption="In this illustration each column is a station. Stratification selects two visits at every station. One-stage cluster sampling picks two stations and measures every visit there. Filled dots indicate selected visits.">
    {['Stratified', 'Cluster'].map((name, panel) => (
      <g key={name} transform={'translate(' + (panel * 180) + ' 0)'}>
        <Label x={90} y={28}>{name}</Label>
        <Label x={90} y={187}>{panel ? '2 stations × 4' : '4 stations × 2'}</Label>
        {Array.from({ length: 4 }, (_, station) => {
          const x = 27 + 42 * station;
          return <g key={station}>
            <rect x={x - 13} y={44} width="26" height="95" rx="10" fill={panel === 0 ? primary : secondary}
              fillOpacity={panel === 1 && station % 2 === 1 ? 0.18 : 0.04} stroke={grid} strokeWidth="1.6" />
            {Array.from({ length: 4 }, (_, visit) => {
              const selected = panel === 0 ? (station + visit) % 2 === 0 : station === 1 || station === 3;
              return <circle key={visit} cx={x} cy={56 + 23 * visit} r="6"
                fill={selected ? (panel ? secondary : primary) : 'none'} stroke={selected ? (panel ? secondary : primary) : muted} strokeWidth="1.5" />;
            })}
            <Label x={x} y={159} fill={muted}>{station + 1}</Label>
          </g>;
        })}
      </g>
    ))}
  </StaticFigure>;
}

function DotPlots() {
  const x = seconds => 90 + 29 * (seconds - 8);
  const ticks = [8, 10, 12, 14, 16];
  return <StaticFigure fitPhone viewBox="0 0 360 184" title="Same mean, different service times"
    caption="Pump A runs at 10, 11, 11 and 12 s. Pump B runs at 8, 9, 11 and 16 s. Both average 11 s. Only Pump B exceeds 12 s.">
    <rect x={x(12)} width={x(16) - x(12) + 10} y="26" height="100" fill={warning} fillOpacity=".11" />
    <path d={'M' + x(12) + ' 26V127'} stroke={warning} strokeDasharray="2 3" strokeWidth="2" />
    <Label x={280} y={18} fill={warning}>Over 12 s</Label>
    <line x1={x(11)} y1="20" x2={x(11)} y2="121" stroke={muted} strokeDasharray="5 4" />
    <Label x={x(11)} y={18} fill={muted}>Mean</Label>
    {[[10, 11, 11, 12], [8, 9, 11, 16]].map((series, row) => {
      const y = 62 + row * 56;
      const color = row === 0 ? primary : secondary;
      return <g key={row}>
        <Label x={12} y={y + 3} anchor="start">Pump {row === 0 ? 'A' : 'B'}</Label>
        <line x1={x(8)} y1={y + 8} x2={x(16)} y2={y + 8} stroke={grid} />
        {series.map((seconds, index) => <circle key={index} cx={x(seconds)}
          cy={y - 13 * series.slice(0, index).filter(value => value === seconds).length} r="5" fill={color} />)}
      </g>;
    })}
    {ticks.map(tick => <Label key={tick} x={x(tick)} y={148} fill={muted}>{tick}</Label>)}
    <Label x={175} y={170}>Time (s)</Label>
  </StaticFigure>;
}

function NormalTail() {
  const x = z => 182 + 42 * z;
  const points = Array.from({ length: 141 }, (_, i) => {
    const z = -3.5 + i / 20;
    return [x(z), 115 - 88 * Math.exp(-(z ** 2) / 2)];
  });
  const tail = points.slice(110);
  return <StaticFigure fitPhone viewBox="0 0 360 166" title="An upper tail on the standard normal scale"
    caption="The shaded area to the right of z = 2 is about 2.28% of the normal probability. The plotted scale ends at z = 3.5, and the mathematical tail continues beyond it.">
    <polygon points={[[x(2), 115], ...tail, [x(3.5), 115]].map(point => point.join(',')).join(' ')}
      fill={primary} fillOpacity="0.6" />
    <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke={ink} strokeWidth="2.5" />
    <line x1={x(-3.5)} y1="115" x2={x(3.5)} y2="115" stroke={muted} />
    <path d="M280 61V88L271 109" fill="none" stroke={primary} strokeWidth="2" />
    <Label x={279} y={51} fill={primary}>2.28% tail</Label>
    <line x1={x(2)} y1="102" x2={x(2)} y2="115" stroke={primary} strokeWidth="2" />
    {[-3, -2, -1, 0, 1, 2, 3].map(tick => <Label key={tick} x={x(tick)} y={135}
      fill={tick === 2 ? primary : muted}>{tick}</Label>)}
    <Label x={182} y={156}>Standard score</Label>
  </StaticFigure>;
}

function Coverage() {
  const intervals = [[67, 231], [108, 282], [160, 319], [74, 224], [194, 324], [90, 262]];
  const target = 180;
  return <StaticFigure fitPhone viewBox="0 0 360 208" title="Fixed mean, changing intervals"
    caption="Each horizontal interval comes from a different sample. The vertical line is the same population mean throughout. Five intervals cross it. The dashed horizontal interval misses. This small diagram illustrates coverage without estimating its long-run rate.">
    <Label x={target} y={22}>Population mean</Label>
    <line x1={target} y1="32" x2={target} y2="166" stroke={muted} strokeDasharray="4 4" />
    <Label x={158} y={140} anchor="end" fill={warning}>Misses mean</Label>
    <Label x={180} y={194}>5 of 6 intervals cover the mean</Label>
    {intervals.map(([left, right], index) => {
      const y = 47 + 22 * index;
      const stroke = left < target ? primary : warning;
      return <g key={index} stroke={stroke} strokeWidth="2.5" strokeDasharray={left < target ? undefined : "4 3"}>
        <path d={'M' + left + ' ' + (y - 5) + 'v10 M' + right + ' ' + (y - 5) + 'v10 M' + left + ' ' + y + 'H' + right} />
        <circle cx={(left + right) / 2} cy={y} r="4" fill={stroke} />
      </g>;
    })}
  </StaticFigure>;
}

function Interaction() {
  const y = temperature => 143 - (temperature - 36) * 6;
  return <StaticFigure fitPhone viewBox="0 0 360 220" title="The fan effect depends on the enclosure"
    caption="The mean temperature falls from 52 to 46 °C with the enclosure open, and from 48 to 38 °C with it closed. The unequal slopes represent a −4 °C difference of differences.">
    <Label x={46} y={19} fill={muted} anchor="start">Mean temperature (°C)</Label>
    {[36, 40, 44, 48, 52].map(value => <g key={value}>
      <line x1="51" y1={y(value)} x2="267" y2={y(value)} stroke={grid} />
      <Label x={43} y={y(value) + 5} fill={muted} anchor="end">{value}</Label>
    </g>)}
    {[['Open', 52, 46, primary], ['Closed', 48, 38, secondary]].map(([name, low, high, color]) => (
      <g key={name}>
        <Label x={170} y={name === 'Open' ? 49 : 135} fill={color}>{name === 'Open' ? '−6 °C' : '−10 °C'}</Label>
        <line x1="92" y1={y(low)} x2="243" y2={y(high)} stroke={color} strokeWidth="3"
          strokeDasharray={name === 'Closed' ? '5 4' : undefined} />
        <circle cx="92" cy={y(low)} r="5" fill={color} />
        <circle cx="243" cy={y(high)} r="5" fill={color} />
        <Label x={254} y={y(high) + 4} fill={color} anchor="start">{name}</Label>
      </g>
    ))}
    <Label x={180} y={205}>Difference in effects = −4 °C</Label>
    <Label x={92} y={174}>Low fan</Label>
    <Label x={243} y={174}>High fan</Label>
  </StaticFigure>;
}

const figures = {
  'sampling-designs': Samples,
  'describing-data': DotPlots,
  'continuous-models': NormalTail,
  'confidence-intervals': Coverage,
  'factorial-experiments': Interaction,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
