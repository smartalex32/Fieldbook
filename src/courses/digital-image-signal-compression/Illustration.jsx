import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const warning = 'var(--chart-warning)';
const text = 'var(--text)';
const surface = 'var(--surface)';

function PrefixTree() {
  const edges = [[180, 24, 82, 65, '0'], [180, 24, 248, 65, '1'], [248, 65, 164, 108, '0'],
    [248, 65, 313, 108, '1'], [313, 108, 273, 147, '0'], [313, 108, 352, 147, '1']];
  const leaves = [[82, 65, 'A', '0'], [164, 108, 'B', '10'], [273, 147, 'C', '110'], [352, 147, 'D', '111']];
  return <StaticFigure title="A binary tree for the shared codebook" viewBox="0 0 410 191"
    caption="Each branch appends one digit. Stop at the leaf and return to the root. The four routes are A 0, B 10, C 110 and D 111.">
    <g stroke={primary} strokeWidth="2" fill="none">
      {edges.map(([x1, y1, x2, y2]) => <line key={x2} {...{ x1, y1, x2, y2 }} />)}
    </g>
    <g fill={text} fontSize="13" fontWeight="650" textAnchor="middle">
      <text x="180" y="16">Start</text>
      {edges.map(([x1, y1, x2, y2, label]) => <text key={x2} x={(x1 + x2) / 2 + (label === '0' ? -8 : 8)}
        y={(y1 + y2) / 2 - 6} paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3">{label}</text>)}
      {leaves.map(([x, y, label, code]) => <g key={label}>
        <rect x={x - 26} y={y - 9} width="52" height="28" rx="5" fill={surface} stroke={secondary} />
        <text x={x} y={y + 9}>{label} · {code}</text>
      </g>)}
    </g>
  </StaticFigure>;
}

function HaarSplit() {
  return <StaticFigure title="Keep the coarse shape and its differences" viewBox="0 0 420 180"
    caption="Samples 6 and 2 produce a coarse coefficient of 8 / √2 and a detail coefficient of 4 / √2. Retaining both recovers the input. Removing the detail reconstructs 4 and 4.">
    <g fill={text} fontSize="16" fontWeight="650" textAnchor="middle">
      <text x="125" y="29">Sample 6</text><text x="295" y="29">Sample 2</text>
      <path d="M125 44 86 98M295 44 132 98M125 44 285 98" fill="none" stroke={secondary} strokeWidth="2" />
      <path d="M295 44 339 98" fill="none" stroke={warning} strokeWidth="2" strokeDasharray="4 3" />
      <rect x="32" y="98" width="145" height="63" rx="7" fill={surface} stroke={primary} />
      <rect x="243" y="98" width="145" height="63" rx="7" fill={surface} stroke={secondary} />
      <text x="104" y="121">Coarse</text><text x="104" y="148">(6 + 2) / √2</text>
      <text x="316" y="121">Detail</text><text x="316" y="148">(6 − 2) / √2</text>
    </g>
  </StaticFigure>;
}

function CodecPipeline() {
  const boxes = [
    [20, 'Prepared', 'grey samples', primary], [160, 'Block', 'transform', primary],
    [300, 'Quantised', 'indices', warning], [440, 'Lossless', 'bit coding', secondary],
  ];
  return <StaticFigure title="From prepared grey samples to stored bits" viewBox="0 0 580 132"
    caption="The block transform changes representation. Quantisation changes coefficient values. Lossless coding describes those indices exactly. A colour workflow can also discard chroma detail before this greyscale block pipeline.">
    <g fill="none" stroke={primary} strokeWidth="2">
      <path d="M140 55h18m-7-5 7 5-7 5m129-5h18m-7-5 7 5-7 5m129-5h18m-7-5 7 5-7 5" />
    </g>
    <g fill={text} fontSize="16" fontWeight="650" textAnchor="middle">
      {boxes.map(([x, first, second, tone]) => <g key={x}>
        <rect x={x} y="24" width="120" height="62" rx="7" fill={surface} stroke={tone} strokeWidth="2" />
        <text x={x + 60} y="48">{first}</text><text x={x + 60} y="73">{second}</text>
      </g>)}
      <text x="360" y="114">Values change here</text>
    </g>
  </StaticFigure>;
}

function Threshold() {
  return <StaticFigure title="A small numerical error can change an alarm" viewBox="0 0 560 155"
    caption="At an inclusive threshold of 21.6 °C, a 21.5 °C reading does not trigger the alarm. Its reconstruction rounded to 22.0 °C does trigger it.">
    <path d="M35 96H525M110 96v8m60-8v8m240-8v8" stroke={text} strokeWidth="2" fill="none" />
    <path d="M170 30V104" stroke={warning} strokeWidth="2" strokeDasharray="4 4" />
    <circle cx="110" cy="96" r="5" fill={secondary} />
    <rect x="405" y="91" width="10" height="10" fill={primary} />
    <g fill={text} fontSize="15" fontWeight="650" textAnchor="middle">
      <text x="110" y="76">Recorded</text><text x="410" y="76">Decoded</text><text x="170" y="22">Alarm threshold</text>
      <text x="110" y="126">21.5 °C</text><text x="170" y="126">21.6 °C</text><text x="410" y="126">22.0 °C</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'entropy-and-prefix-codes': PrefixTree,
  'cosines-and-wavelets': HaarSplit,
  'jpeg-transform-pipeline': CodecPipeline,
  'scientific-data-compression': Threshold,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
