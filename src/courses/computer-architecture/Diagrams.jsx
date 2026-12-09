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

export function Box({ x, y, width = 82, height = 40, lines, tone = 'idle', active = false, fontSize = 14 }) {
  return <g>
    <rect {...{ x, y, width, height }} rx="4" fill={active ? 'var(--accent-soft)' : 'var(--surface)'} stroke={tones[tone]} strokeWidth={active ? 2 : 1.5} />
    <text x={x + width / 2} y={y + height / 2 - (lines.length - 1) * 9} dominantBaseline="central"
      textAnchor="middle" fontSize={fontSize} fontWeight="650" fill="var(--text)">
      {lines.map((line, index) => <tspan key={line} x={x + width / 2} dy={index === 0 ? 0 : 18}>{line}</tspan>)}
    </text>
  </g>;
}

export const datapathViewBox = '0 0 568 298';

function DatapathWire({ name, active, points, tone, dashed }) {
  return <g data-path={name} data-active={active}>
    <Wire points={points} tone={active ? tone : 'idle'} dashed={dashed} />
  </g>;
}

export function Datapath({ instruction }) {
  const { signals, decoded, nextPcSource, written } = instruction;
  const usesRegisters = ['R', 'I', 'S', 'B'].includes(decoded.format);
  const usesAlu = decoded.op !== 'jal';
  const accessesMemory = signals.memRead || signals.memWrite;
  const writeBack = signals.writeBackSource;
  const computesTarget = signals.branch || signals.jump;
  return <g>
    <Wire points={[[55, 174], [74, 174]]} />
    <DatapathWire name="register-read" active={usesRegisters} points={[[158, 174], [181, 174]]} />
    <DatapathWire name="alu-operands" active={usesRegisters} points={[[268, 163], [294, 163]]} />

    <DatapathWire name="address" active={accessesMemory} points={[[349, 174], [371, 174]]} tone="critical" />
    <DatapathWire name="store-data" active={signals.memWrite} points={[[268, 187], [280, 187], [280, 227], [407, 227], [407, 200]]} tone="critical" />
    <DatapathWire name="memory-write-back" active={writeBack === 'memory'} points={[[452, 174], [477, 174]]} tone="critical" />
    <DatapathWire name="alu-write-back" active={writeBack === 'alu'} points={[[349, 154], [358, 154], [358, 132], [497, 132], [497, 144]]} tone="return" />
    <DatapathWire name="link" active={writeBack === 'link'} points={[[121, 34], [121, 18], [538, 18], [538, 144]]} tone="return" />
    <DatapathWire name="write-back-output" active={Boolean(writeBack)} points={[[522, 200], [522, 271], [231, 271], [231, 200]]} tone="return" />

    <Wire points={[[20, 144], [20, 51], [80, 51]]} />
    <DatapathWire name="sequential-pc" active={nextPcSource === 'sequential'} points={[[167, 51], [185, 51], [185, 100], [201, 100]]} tone="control" />
    <DatapathWire name="indirect-target" active={decoded.op === 'jalr'} points={[[337, 144], [337, 68]]} tone="control" />
    <DatapathWire name="target-pc" active={nextPcSource === 'target'} points={[[277, 51], [266, 51], [266, 100], [255, 100]]} tone="control" />
    <DatapathWire name="branch-select" active={signals.branch} points={[[309, 144], [309, 115], [255, 115]]} tone="control" dashed />
    <DatapathWire name="next-pc-output" active points={[[228, 126], [228, 136], [38, 136], [38, 144]]} tone="control" />

    <Wire points={[[116, 200], [116, 222]]} tone="control" dashed />
    <Wire points={[[158, 240], [174, 240], [174, 187], [181, 187]]} tone="control" dashed />
    <Box x={8} y={144} width={47} height={56} lines={['PC']} active />
    <Box x={74} y={144} width={84} height={56} lines={['Instruction', 'memory']} active />
    <Box x={181} y={144} width={87} height={56} lines={['Register', 'file']} active={usesRegisters || Boolean(written)} />
    <Box x={294} y={144} width={55} height={56} lines={['ALU']} active={usesAlu} />
    <Box x={371} y={144} width={81} height={56} lines={['Data', 'memory']} tone={accessesMemory ? 'critical' : 'idle'} active={accessesMemory} />
    <Box x={477} y={144} width={80} height={56} lines={['Write-back', 'select']} tone={writeBack ? 'return' : 'idle'} active={Boolean(writeBack)} />

    <Box x={80} y={34} width={87} height={34} lines={['PC + 4']} tone="control" active />
    <Box x={277} y={34} width={111} height={34} lines={['Target', decoded.op === 'jalr' ? 'Clear bit 0' : 'PC + immediate']}
      tone={computesTarget ? 'control' : 'idle'} active={computesTarget} fontSize={12} />
    <Box x={201} y={87} width={54} height={39} lines={['Next PC', 'select']} tone="control" active fontSize={12} />
    <Box x={74} y={222} width={84} height={36} lines={['Decode']} tone="control" />
    <g fill="var(--text)" fontSize="13" textAnchor="middle">
      <text x="438" y="14">PC + 4 link</text>
      <text x="128" y="87">Sequential</text>
      <text x="345" y="86" textAnchor="start">Indirect jump</text>
      <text x="345" y="109" textAnchor="start">Branch decision</text>
      <text x="428" y="126">ALU result</text>
      <text x="360" y="215">Byte address</text>
      <text x="468" y="215">Load data</text>
      <text x="342" y="246">Store data (rs2)</text>
      <text x="375" y="289">Write-back output to rd</text>
    </g>
  </g>;
}
