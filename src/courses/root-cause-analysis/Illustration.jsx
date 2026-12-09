import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const line = 'var(--chart-axis)';
const observed = 'var(--chart-primary)';
const candidate = 'var(--chart-warning)';

function Label({ x, y, children, align = 'middle' }) {
  return <text x={x} y={y} textAnchor={align} fontSize="16" fill="var(--text)">{children}</text>;
}

function Box({ x, y, width, top, bottom }) {
  return <g>
    <rect x={x} y={y} width={width} height="57" rx="6" fill="var(--surface)" stroke={line} />
    <Label x={x + width / 2} y={y + 23}>{top}</Label>
    <Label x={x + width / 2} y={y + 45}>{bottom}</Label>
  </g>;
}

function Arrow({ from, to, stroke = line, dash }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const direction = Math.atan2(y2 - y1, x2 - x1);
  const tail = side => [x2 - 9 * Math.cos(direction + side * 0.48), y2 - 9 * Math.sin(direction + side * 0.48)].join(',');
  return <g fill="none" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
    <line {...{ x1, y1, x2, y2 }} strokeDasharray={dash} />
    <polyline points={tail(-1) + ' ' + x2 + ',' + y2 + ' ' + tail(1)} />
  </g>;
}

function Discrepancy() {
  return <>
    <Box x={16} y={16} width={182} top="Accepted B sample" bottom="31 µg/L" />
    <Box x={16} y={99} width={182} top="Published B row" bottom="23 µg/L" />
    <Box x={287} y={55} width={174} top="Expected vs observed" bottom="Difference · 8 µg/L" />
    <Arrow from={[198, 45]} to={[287, 78]} stroke={observed} />
    <Arrow from={[198, 127]} to={[287, 92]} stroke={observed} />
  </>;
}

function Fishbone() {
  return <>
    <Arrow from={[30, 112]} to={[359, 112]} />
    <Box x={359} y={83} width={112} top="Wrong B row" bottom="23 µg/L" />
    <Arrow from={[50, 51]} to={[120, 112]} />
    <Arrow from={[195, 51]} to={[266, 112]} />
    <Arrow from={[49, 177]} to={[120, 112]} />
    <Arrow from={[195, 177]} to={[266, 112]} />
    <Label x={25} y={25} align="start">Source</Label>
    <Label x={25} y={46} align="start">Missing sample?</Label>
    <Label x={174} y={25} align="start">Transform</Label>
    <Label x={174} y={46} align="start">Parser change?</Label>
    <Label x={25} y={200} align="start">State</Label>
    <Label x={25} y={223} align="start">Shared key?</Label>
    <Label x={174} y={200} align="start">Publication</Label>
    <Label x={174} y={223} align="start">Value replaced?</Label>
  </>;
}

function CausalLinks() {
  return <>
    <Box x={13} y={91} width={125} top="Combined" bottom="release" />
    <Box x={183} y={20} width={131} top="Changed" bottom="parser" />
    <Box x={183} y={161} width={131} top="Day-only" bottom="cache key" />
    <Box x={359} y={91} width={108} top="Wrong" bottom="B value" />
    <Arrow from={[138, 113]} to={[183, 49]} stroke={observed} />
    <Arrow from={[138, 128]} to={[183, 191]} stroke={observed} />
    <Arrow from={[314, 50]} to={[375, 91]} stroke={candidate} dash="5 4" />
    <Arrow from={[314, 190]} to={[375, 148]} stroke={candidate} dash="5 4" />
    <Label x={79} y={53}>In manifest</Label>
    <Label x={403} y={200}>Test separately</Label>
  </>;
}

function Actions() {
  return <>
    <Box x={14} y={28} width={128} top="Cause" bottom="Shared key" />
    <Box x={176} y={28} width={128} top="Prevent" bottom="Separate keys" />
    <Box x={338} y={28} width={128} top="Test" bottom="Two orders" />
    <Box x={14} y={113} width={128} top="Escape" bottom="Count gate" />
    <Box x={176} y={113} width={128} top="Detect" bottom="Compare values" />
    <Box x={338} y={113} width={128} top="Test" bottom="Wrong output" />
    {[56, 141].map(y => <g key={y}><Arrow from={[142, y]} to={[176, y]} /><Arrow from={[304, y]} to={[338, y]} /></g>)}
  </>;
}

const figures = {
  'define-the-discrepancy': ['A difference with a reference', 'Both observations refer to the same station, unit and fixture. Station B’s accepted value is 31 µg/L and the report displays 23 µg/L. The absolute discrepancy is 8 µg/L.', '0 0 480 169', Discrepancy],
  'build-a-fishbone': ['Candidate branches for the Cedar report', 'Four branches ask about source completeness, parsing, shared state and publication. Every branch leads to the same observed effect. The question marks mark hypotheses.', '0 0 480 239', Fishbone],
  'draw-a-causal-graph': ['Separate two changes in one release', 'The release manifest confirms the changed parser and cache key. Dashed arrows show candidate links to the wrong value. Changing one mechanism at a time can distinguish those links.', '0 0 480 229', CausalLinks],
  'choose-a-corrective-action': ['Tie a prevention and a detection to distinct weaknesses', 'Separate cache keys address cross-station reuse. A two-order replay tests the correction. An independent value comparison strengthens the count gate. A wrong report value tests whether that stronger detector catches the escape.', '0 0 480 184', Actions],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, viewBox, Drawing] = figure;
  return <StaticFigure {...{ title, caption, viewBox }}><Drawing /></StaticFigure>;
}
