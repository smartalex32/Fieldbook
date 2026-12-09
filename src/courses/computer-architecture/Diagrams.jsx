import React from 'react';

const tones = {
  signal: 'var(--chart-primary)',
  control: 'var(--chart-blue)',
  critical: 'var(--chart-warning)',
  return: 'var(--chart-secondary)',
  fault: 'var(--chart-rose)',
  idle: 'var(--chart-axis)',
};

export function Wire({ points, tone = 'signal', dashed = false }) {
  const end = points.at(-1);
  const previous = points.at(-2);
  const angle = Math.atan2(end[1] - previous[1], end[0] - previous[0]) * 180 / Math.PI;
  return <g stroke={tones[tone]} strokeWidth="2" fill="none" strokeLinejoin="round">
    <polyline points={points.map(point => point.join(',')).join(' ')} strokeDasharray={dashed ? '5 4' : undefined} />
    <path d="M-7 -4L0 0L-7 4" transform={`translate(${end.join(' ')}) rotate(${angle})`} />
  </g>;
}

export function Box({ x, y, width = 82, height = 40, lines, tone = 'idle', active = false }) {
  return <g>
    <rect {...{ x, y, width, height }} rx="4" fill={active ? 'var(--accent-soft)' : 'var(--surface)'} stroke={tones[tone]} strokeWidth={active ? 2 : 1.5} />
    <text x={x + width / 2} y={y + height / 2 - (lines.length - 1) * 9} dominantBaseline="central"
      textAnchor="middle" fontSize="14" fontWeight="650" fill="var(--text)">
      {lines.map((line, index) => <tspan key={line} x={x + width / 2} dy={index === 0 ? 0 : 18}>{line}</tspan>)}
    </text>
  </g>;
}

export function Datapath({ instruction }) {
  const signal = instruction?.signals;
  const reads = signal?.memRead;
  const writes = signal?.memWrite;
  const returns = signal?.regWrite;
  const redirect = signal?.jump || instruction?.branchTaken;
  const immediate = signal?.aluSrc === 'immediate';
  const hasData = !signal || reads || writes;
  return <g>
    <Wire points={[[67, 110], [83, 110]]} tone="signal" />
    <Wire points={[[165, 110], [183, 110]]} tone="signal" />
    <Wire points={[[264, 110], [283, 110]]} tone="signal" />
    <Wire points={[[345, 110], [363, 110]]} tone={signal && !hasData ? 'idle' : 'critical'} />
    <Wire points={[[445, 110], [461, 110]]} tone={signal && !reads ? 'idle' : 'critical'} />
    <Wire points={[[314, 132], [314, 157], [500, 157], [500, 132]]} tone={!signal || (returns && !reads) ? 'return' : 'idle'} dashed={Boolean(reads || writes)} />
    <Wire points={[[500, 157], [500, 192], [224, 192], [224, 132]]} tone={!signal || returns ? 'return' : 'idle'} />
    <Wire points={[[124, 88], [124, 49], [184, 49]]} tone="control" dashed />
    <Wire points={[[266, 49], [404, 49], [404, 88]]} tone="control" dashed />
    <Wire points={[[314, 88], [314, 19], [38, 19], [38, 88]]} tone={!signal || redirect ? 'control' : 'idle'} dashed />
    <Box x={9} y={88} width={58} height={44} lines={['PC']} active />
    <Box x={83} y={88} height={44} lines={['Instruction', 'memory']} active />
    <Box x={183} y={88} width={81} height={44} lines={['Register', 'file']} active />
    <Box x={283} y={88} width={62} height={44} lines={['ALU']} active />
    <Box x={363} y={88} height={44} lines={['Data', 'memory']} tone={hasData ? 'critical' : 'idle'} active={hasData} />
    <Box x={461} y={88} width={78} height={44} lines={['Write-back', 'select']} tone={returns ? 'return' : 'idle'} active={!signal || returns} />
    <Box x={184} y={32} height={34} lines={['Decode']} tone="control" />
    <g fill="var(--text)" fontSize="13" textAnchor="middle">
      <text x="120" y="15">{!signal ? 'Next PC' : redirect ? 'Next PC · target' : 'Next PC · PC + 4'}</text>
      <text x="419" y="40">Control</text>
      <text x="362" y="152">{signal?.jump ? 'PC + 4 (link)' : 'ALU result'}</text>
      <text x="360" y="209">Register write-back</text>
      {immediate && <text x="232" y="78">Immediate selected</text>}
    </g>
  </g>;
}
