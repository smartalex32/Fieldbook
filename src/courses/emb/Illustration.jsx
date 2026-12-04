import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--accent)';
const textColor = 'var(--text)';
const quiet = 'var(--muted)';
const surface = 'var(--panel)';

const flows = {
  'emb-architecture-mcu-mpu': {
    title: 'Node and gateway move data across different boundaries',
    caption: 'An MCU handles a sensor, timer and sample buffer on the node. Its local interface delivers records to an application processor with external memory and storage on the gateway. Acquisition continues while the gateway reconnects.',
    rows: [
      { label: 'River node', boxes: [['Pressure', 'sensor'], ['MCU timer', '+ converter'], ['MCU SRAM', 'sample ring']] },
      { label: 'Gateway', boxes: [['Link', 'receiver'], ['Application', 'processor'], ['External RAM', '+ storage']] },
    ],
  },
  'emb-cpu-registers-mmio': {
    title: 'Address decoding selects which hardware sees the access',
    caption: 'A store to SRAM changes an ordinary memory word. A store to the virtual FLAGS address writes a peripheral operation: a one in bit 2 clears only the overrun flag.',
    rows: [
      { label: 'Memory store', boxes: [['CPU', 'store'], ['Address', 'decoder'], ['SRAM', 'word']] },
      { label: 'Device store', boxes: [['CPU writes', '0x00000004'], ['Device address', '+ write strobe'], ['FLAGS bit 2', 'clears']] },
    ],
  },
  'emb-memory-flash-ram-nvm': {
    title: 'Flash and SRAM at reset',
    caption: 'Executable code stays in flash. The reset handler copies initialised .data from its flash load address to its SRAM run address and zeroes .bss before running application code.',
    rows: [
      { label: 'Copy initial values', boxes: [['Flash', '.data bytes'], ['Reset handler', 'copies'], ['SRAM', '.data']] },
      { label: 'Clear static storage', boxes: [['Reset handler', 'writes zero'], ['SRAM', '.bss'], ['Application', 'can start']] },
    ],
  },
  'emb-dma-zero-copy': {
    title: 'Each owner has one half per transfer window',
    caption: 'While DMA writes half A, the CPU can process the previously completed B. On half-transfer they swap. The CPU must finish or release ownership before DMA returns to its half.',
    rows: [
      { label: 'Half-transfer event', boxes: [['DMA finishes', 'half A'], ['Publish A; DMA', 'moves to B'], ['CPU may read', 'half A']] },
      { label: 'Full-transfer event', boxes: [['DMA finishes', 'half B'], ['Publish B; DMA', 'returns to A'], ['CPU may read', 'half B']] },
    ],
  },
  'emb-bare-metal-firmware-arch': {
    title: 'Separate interrupt capture from the state step',
    caption: 'The interrupt acknowledges the source before it publishes a bounded event. Each loop pass uses queued events, the current clock and state to decide the next output. Timeout checks have their own bounded turn.',
    rows: [
      { label: 'Interrupt context', boxes: [['Peripheral', 'event'], ['Acknowledge', 'and capture'], ['Publish to', 'bounded ring']] },
      { label: 'Foreground context', boxes: [['Read events', '+ clock'], ['Bounded', 'state step'], ['Apply output', 'through HAL']] },
    ],
  },
  'emb-hil-sil-debugging': {
    title: 'The test boundary determines what the timing result covers',
    caption: 'SIL injects a simulated pin or timer event into host firmware logic. HIL puts a real stimulus on the board and records its response, including pin, clock, driver and scheduling effects.',
    rows: [
      { label: 'Software-in-the-loop', boxes: [['Modelled', 'signal and time'], ['Host firmware', '+ fake HAL'], ['Assert state', 'and deadlines']] },
      { label: 'Hardware-in-the-loop', boxes: [['Physical input', 'edge'], ['Target board', '+ firmware'], ['Capture output', 'on analyser']] },
    ],
  },
  'emb-embedded-linux': {
    title: 'Keep the acquisition path local during a gateway restart',
    caption: 'The MCU owns the acquisition timestamp and stores the record before offering it to the link. Linux can restart and later drain the local backlog. Sequence and archive acknowledgement cross the boundary independently of the acquisition trigger.',
    rows: [
      { label: 'MCU ownership', boxes: [['Timer trigger', '+ ADC'], ['Stamp and', 'store locally'], ['Queue with', 'sequence']] },
      { label: 'Gateway ownership', boxes: [['Receive', 'CAN frame'], ['Store durably', 'in Linux'], ['Acknowledge', 'archive']] },
    ],
  },
};

function FlowFigure({ title, caption, rows }) {
  return (
    <StaticFigure title={title} caption={caption} viewBox="0 0 560 210">
      {rows.map(({ label, boxes }, row) => {
        const y = 36 + row * 96;
        return (
          <g key={label}>
            <text x="18" y={y - 10} fill={quiet} fontSize="15">{label}</text>
            {boxes.map((lines, column) => {
              const x = 17 + column * 184;
              return (
                <g key={lines[0]}>
                  {column > 0 && <path d={'M' + (x - 29) + ' ' + (y + 30) + 'h21m-6 -5l6 5-6 5'}
                    fill="none" stroke={textColor} strokeWidth="2" />}
                  <rect x={x} y={y} width="155" height="60" rx="5" fill={surface} stroke={primary} strokeWidth="2" />
                  <text x={x + 77.5} y={y + 24} fill={textColor} textAnchor="middle" fontSize="15">
                    {lines[0]}<tspan x={x + 77.5} dy="20">{lines[1]}</tspan>
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </StaticFigure>
  );
}

function Arbitration() {
  const rows = [
    ['ID 0x120', ['0', '0', '1', '0', '0', '1', '0']],
    ['ID 0x160', ['0', '0', '1', '0', '1', '—', '—']],
    ['Bus', ['0', '0', '1', '0', '0', '1', '0']],
  ];
  return (
    <StaticFigure title="The first different CAN identifier bit decides arbitration"
      caption="For two standard data frames sent together, both agree through bit 7. At bit 6 the bus is dominant zero. The node sending 0x160 sees zero while sending one and withdraws. The 0x120 frame continues. The drawing shows the identifier prefix only.">
      <rect x="347" y="30" width="54" height="136" fill="none" stroke={primary} strokeWidth="2.5" />
      {rows.map(([label, values], row) => (
        <g key={label} fill={textColor} fontSize="17">
          <text x="20" y={65 + row * 41}>{label}</text>
          {values.map((value, column) => (
            <text key={column} x={154 + column * 55} y={65 + row * 41} textAnchor="middle">{value}</text>
          ))}
        </g>
      ))}
      <text x="374" y="187" textAnchor="middle" fill={quiet} fontSize="15">Bit 6</text>
    </StaticFigure>
  );
}

function DeadlineUtility() {
  return (
    <StaticFigure title="Deadline consequences shape the timing requirement"
      caption="A hard deadline is a requirement boundary. Crossing it invalidates the guarantee. A firm job’s output becomes useless after the deadline. A soft job can still provide some service as lateness grows. The shapes are schematic and the vertical scale has no universal units."
      viewBox="0 0 560 225">
      <path d="M126 22V187H526 M318 22V187" stroke={quiet} fill="none" strokeDasharray="4 4" />
      <text x="318" y="209" fill={textColor} fontSize="15" textAnchor="middle">Deadline</text>
      <text x="524" y="209" fill={textColor} fontSize="15" textAnchor="end">Completion time →</text>
      <g fill={textColor} fontSize="16">
        <text x="21" y="53">Hard</text><text x="339" y="53">Out of contract</text>
        <text x="21" y="101">Firm</text><text x="350" y="109">No value</text>
        <text x="21" y="152">Soft</text>
      </g>
      <path d="M126 48H318 M126 96H318V118H520 M126 147H318Q360 159 520 177"
        fill="none" stroke={primary} strokeWidth="3" />
      <path d="M312 41L324 55M312 55L324 41" stroke={textColor} strokeWidth="2" />
    </StaticFigure>
  );
}

function InversionTimeline() {
  const x = ms => 130 + ms * 47;
  const rows = [
    ['Without boost', [['Filter', 1, 5], ['Logger', 5, 8], ['Sample', 8, 9]]],
    ['With inheritance', [['Logger', 1, 4], ['Sample', 4, 5], ['Filter', 5, 9]]],
  ];
  return (
    <StaticFigure title="Inheritance runs the resource owner sooner"
      caption="The sampler blocks at 1 ms in both traces. Without inheritance, the filter runs for 4 ms before the logger’s remaining 3 ms, so the sampler starts at 8 ms. With inheritance, the logger runs immediately and the sampler starts at 4 ms.">
      {rows.map(([label, segments], row) => (
        <g key={label}>
          <text x="12" y={59 + row * 66} fill={textColor} fontSize="14">{label}</text>
          {segments.map(([name, start, end]) => (
            <g key={name}>
              <rect x={x(start)} width={x(end) - x(start)} y={40 + row * 66} height="30"
                fill={surface} stroke={primary} strokeWidth="2" />
              <text x={(x(start) + x(end)) / 2} y={59 + row * 66} fontSize="12" textAnchor="middle" fill={textColor}>{name}</text>
            </g>
          ))}
        </g>
      ))}
      {[1, 4, 5, 8, 9].map(ms => <text key={ms} x={x(ms)} y="160" textAnchor="middle" fill={quiet} fontSize="13">{ms}</text>)}
      <text x="547" y="181" textAnchor="end" fill={quiet} fontSize="13">Time (ms)</text>
    </StaticFigure>
  );
}

function WatchdogWindow() {
  const zones = [['Too early', 32, 249], ['Refresh allowed', 249, 404], ['Timeout', 404, 528]];
  return (
    <StaticFigure title="Watchdog refresh requires both time and progress"
      caption="In this example the allowable service interval starts 70 ms after the previous refresh and ends before timeout at 120 ms. The supervisor targets 90 ms and refreshes only with fresh progress evidence. Early service or reaching timeout triggers the configured recovery.">
      {zones.map(([label, left, right], index) => (
        <g key={label}>
          <rect x={left} y="58" width={right - left} height="50" fill={surface}
            stroke={index === 1 ? primary : quiet} strokeWidth={index === 1 ? 3 : 1.5} />
          <text x={(left + right) / 2} y="88" textAnchor="middle" fontSize="15" fill={textColor}>{label}</text>
        </g>
      ))}
      <path d="M311 112v20" stroke={primary} strokeWidth="3" />
      <g textAnchor="middle" fontSize="14" fill={textColor}>
        <text x="32" y="158">0 ms</text><text x="249" y="158">70 ms</text>
        <text x="311" y="151">90 ms</text><text x="404" y="158">120 ms</text>
      </g>
    </StaticFigure>
  );
}

function CurrentProfile() {
  return (
    <StaticFigure title="Short high-current events contribute much of the charge"
      caption="The synthetic battery trace has 60 mA for 0.20 s transmit, 12 mA for 0.10 s acquire, then 0.010 mA for 59.70 s sleep. The timeline has a break so both short active intervals can be labelled. Multiply each true duration by current before summing.">
      <path d="M50 21V146H527" fill="none" stroke={quiet} />
      <path d="M50 32H166V109H263V142H349M382 142H520" fill="none" stroke={primary} strokeWidth="3" />
      <path d="M355 134l10 16m0-16 10 16" fill="none" stroke={textColor} strokeWidth="2" />
      <g textAnchor="middle" fontSize="14" fill={textColor}>
        <text x="110" y="25">60 mA transmit</text>
        <text x="215" y="100">12 mA acquire</text>
        <text x="451" y="128">0.010 mA sleep</text>
        <text x="110" y="166">0.20 s</text><text x="215" y="166">0.10 s</text><text x="450" y="166">59.70 s</text>
      </g>
    </StaticFigure>
  );
}

const special = {
  'emb-can-bus-sensors-actuators': Arbitration,
  'emb-rtos-real-time-taxonomy': DeadlineUtility,
  'emb-priority-inversion-jitter': InversionTimeline,
  'emb-watchdogs-fault-safety': WatchdogWindow,
  'emb-power-low-power-modes': CurrentProfile,
};

export default function Illustration({ lesson }) {
  const Figure = special[lesson.id];
  if (Figure) return <Figure />;
  if (flows[lesson.id]) return <FlowFigure {...flows[lesson.id]} />;
  return null;
}
