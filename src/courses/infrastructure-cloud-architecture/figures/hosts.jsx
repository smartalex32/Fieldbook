import React from 'react';
import { c, text, path, arrow, device, disc, dot, mark, bar, frame, tile, axes, trace } from './parts.jsx';
import { ServerBoard, DataCentre, Virtualisation, StorageInterfaces } from './equipment.jsx';
import { tileRate, guestFit, estimateStorage } from '../labs/models.js';

export function TileRate({ data = tileRate(100, 8), fixed = false }) {
  const { x, y, grid } = axes([0, 100, 160, 200, 240], [0, 4, 8, 12], 'Input (MB/s)', 'Completed tiles/s', 240, 12);
  const { inputMB, processor, knee, rate } = data;
  return (
    <>
      {grid}
      {path('M66 ' + y(processor) + 'H366', c.violet, '4 4')}
      {trace(
        [
          [0, 0],
          [knee, processor],
          [240, processor],
        ],
        x,
        y,
      )}
      {dot(x(knee), y(processor), c.violet, 7)}
      {fixed && dot(x(200), y(8), c.primary)}
      {dot(x(inputMB), y(rate), c.accent, 7)}
      {text(388, 22, 'Processor limit ' + processor, c.violet, 'end', 14)}
      {fixed && (
        <>
          {text(238, 173, '5 tiles/s')}
          {text(294, 76, '8 tiles/s')}
        </>
      )}
    </>
  );
}
export function Guests({ data = guestFit(5, 8), compare = false }) {
  const { guests, platform } = data;
  return (
    <>
      {[guestFit(compare ? 4 : guests - 1, platform), data].map(({ guests: n, spare }, i) => (
        <g key={i} transform={'translate(0 ' + i * 89 + ')'}>
          {text(12, 27, n + (n === 1 ? ' guest' : ' guests'), c.ink, 'start')}
          {text(
            387,
            27,
            Math.abs(spare) + ' GB ' + (spare < 0 ? 'short' : 'free'),
            spare < 0 ? c.danger : c.secondary,
            'end',
          )}
          {platform > 0 && bar(18, 43, platform * 4, 30, c.violet)}
          {Array.from({ length: n }, (_, j) => (
            <g key={j}>
              {bar(18 + 4 * platform + 48 * j, 43, 48, 30)}
              {text(42 + 4 * platform + 48 * j, 64, 12)}
            </g>
          ))}
          {spare < 0 && bar(274, 73, -spare * 4, 5, c.danger, 0.65)}
          {path('M274 31V47M274 70V82', c.ink, '3 3')}
        </g>
      ))}
      {text(14, 199, 'Platform ' + platform + ' GB', c.violet, 'start')}
      {text(274, 199, '64 GB limit')}
    </>
  );
}

function Flight() {
  const { x, y, grid } = axes(
    [0, 2, 4, 6, 7, 8, 10],
    [0, 2000, 4000, 6250, 8000],
    'Operations in flight',
    'Completed operations/s',
    10,
    8000,
  );
  const values = Array.from({ length: 11 }, (_, n) => [n, estimateStorage('block', 64, n).opsPerSecond]);
  return (
    <>
      {grid}
      {path('M66 ' + y(6250) + 'H365', c.violet, '4 4')}
      {trace(values, x, y)}
      {values.map(([n, v]) => (
        <g key={n}>{dot(x(n), y(v), n === 7 ? c.accent : c.primary)}</g>
      ))}
      {text(236, 62, '400 MB/s at 64 kB', c.violet)}
    </>
  );
}
function Protection() {
  const x = (t) => 101 + t * 8.6;
  return (
    <>
      {['Live', 'Replica', 'Protected'].map((s, i) => (
        <g key={s}>
          {text(8, 48 + 49 * i, s, c.ink, 'start')}
          {path('M101 ' + (43 + i * 49) + 'H359', c.axis, i === 2 ? '4 3' : undefined)}
          {i < 2 && path('M316 ' + (43 + i * 49) + 'H359', c.danger, undefined, 5)}
        </g>
      ))}
      {path('M316 28V100', c.danger, '4 4')}
      {text(316, 20, 'Bad write', c.danger)}
      {[0, 10, 20, 30].map((t) => (
        <g key={t}>
          {dot(x(t), 141, t === 30 ? c.danger : c.secondary, 9)}
          {text(x(t), 174, t)}
        </g>
      ))}
      {text(8, 174, 'Minutes', c.ink, 'start')}
      {arrow(x(20), 187, x(20), 211, c.secondary)}
      {disc(x(20), 237)}
      {text(232, 244, 'Restore minute 20', c.ink, 'end')}
      {text(316, 121, '25', c.danger)}
    </>
  );
}
export const hosts = {
  'tile-journey': [
    'Follow one tile for a second',
    'In this serial example reading takes 0.6 of one second, or 60%. Calculation takes 0.3 seconds. Writing the tile takes the last 0.1 seconds.',
    206,
    () => (
      <>
        {disc(44, 46)}
        {arrow(68, 46, 113, 46)}
        {device(142, 46, 'chip', c.secondary)}
        {arrow(171, 46, 220, 46)}
        {device(248, 46, 'chip')}
        {path('M268 46H280', c.accent)}
        {disc(354, 46)}
        {tile(299, 46)}
        {arrow(319, 46, 334, 46)}
        {['Drive', 'Memory', 'Processor', 'Drive'].map((s, i) => (
          <g key={i}>{text([44, 142, 248, 354][i], 91, s)}</g>
        ))}
        {bar(20, 113, 216, 31, c.violet)}
        {bar(236, 113, 108, 31)}
        {bar(344, 113, 36, 31, c.secondary)}
        {text(126, 134, 'Read')}
        {text(289, 134, 'Calculate')}
        {text(362, 133, 'Write', c.ink, 'middle', 13)}
        {[0, 0.6, 0.9, 1].map((n) => (
          <g key={n}>{text(20 + 360 * n, 168, n)}</g>
        ))}
        {text(200, 197, 'Elapsed seconds')}
      </>
    ),
  ],
  'shared-plug': [
    'One plug supplies both guests',
    'Two virtual machines share one physical host. Losing its only power supply stops both.',
    179,
    () => (
      <>
        {frame(12, 13, 246, 154)}
        {text(135, 37, 'Physical server')}
        {[78, 192].map((x, i) => (
          <g key={x}>
            {frame(x - 51, 50, 102, 97, c.primary)}
            {device(x, 81, 'server', c.axis)}
            {text(x, 128, 'Guest ' + (i + 1))}
            {mark(x, 81, false)}
          </g>
        ))}
        {path('M258 90H298V76H322V104H298V90M322 82H334M322 98H334M367 69V111M367 90H392', c.ink)}
        {mark(350, 90, false)}
        {text(325, 137, 'Unplugged', c.danger)}
      </>
    ),
  ],
  'servers-and-bottlenecks': [
    'How data reaches a core',
    'First the I/O controller transfers a 20 MB tile from the drive into RAM through the edge of the CPU package. Then one of the eight cores reads the tile over the same memory bus. At 100 MB/s the input can feed 100 ÷ 20 = 5 tiles each second.',
    311,
    ServerBoard,
  ],
  'tile-ceiling': [
    'Where the processor takes over',
    'Each 20 MB tile needs input. At 100 MB/s the server finishes five tiles per second. At 160 MB/s it reaches eight. Even 200 MB/s leaves the processor limit unchanged.',
    265,
    () => <TileRate fixed />,
  ],
  'memory-fit': [
    'What fits in 64 GB?',
    'Set aside 8 GB for the system. After 48 GB of active data, the last 8 GB are free. This measures space alone.',
    140,
    () => (
      <>
        {bar(16, 55, 46, 35, c.violet)}
        {bar(62, 55, 276, 35)}
        {bar(338, 55, 46, 35, c.secondary)}
        {text(43, 35, 'System')}
        {text(200, 35, 'Active data')}
        {text(359, 35, 'Free')}
        {[39, 200, 361].map((x, i) => (
          <g key={x}>{text(x, 78, i === 1 ? 48 : 8)}</g>
        ))}
        {text(200, 124, 'Memory (GB)')}
      </>
    ),
  ],
  'battery-gap': [
    'Who supplies the racks during a power cut?',
    'In this invented example the utility supply stops at 5 seconds. The battery carries the entire load for 15 seconds while the generator starts. The generator takes over at 20 seconds.',
    224,
    () => (
      <>
        {text(223, 21, '15 s on battery', c.violet)}
        {path('M151 44V33H295V44', c.violet)}
        {[151, 295].map((x) => (
          <g key={x}>{path('M' + x + ' 46V177', c.axis, '4 4')}</g>
        ))}
        {['Utility', 'UPS', 'Generator'].map((label, i) => (
          <g key={label}>
            {text(10, 70 + i * 44, label, c.ink, 'start')}
            {path('M103 ' + (65 + i * 44) + (i === 2 ? 'H151' : 'H391'), c.grid)}
          </g>
        ))}
        {bar(103, 52, 48, 26)}
        {bar(151, 96, 144, 26, c.violet)}
        {bar(151, 140, 144, 26, c.muted, 0.03, '5 3')}
        {text(223, 158, 'Starting', c.muted)}
        {bar(295, 140, 96, 26, c.secondary)}
        {text(343, 158, 'Supplying')}
        {path('M103 177H391')}
        {[0, 5, 10, 15, 20, 25, 30].map((t) => (
          <g key={t}>{text(103 + 9.6 * t, 196, t)}</g>
        ))}
        {text(247, 218, 'Seconds')}
      </>
    ),
  ],
  'data-centre-dependencies': [
    'Trace both cables back',
    'The failed panel cuts both feeds. All eight servers and both rack switches lose power. The upstream switch still has power. Both racks also share that switch, so losing it would cut the network to both even with the power on.',
    310,
    DataCentre,
  ],
  'feed-margin': [
    'Can one feed carry the load?',
    'The remaining feed supplies 12 kW. The first load leaves 2 kW spare. Adding 3 kW makes the load 13 kW, one beyond the limit.',
    157,
    () => (
      <>
        {text(320, 24, '12 kW limit')}
        {path('M320 35V146', c.ink, '3 4')}
        {[10, 13].map((v, i) => (
          <g key={v}>
            {bar(20, 45 + i * 59, 250, 30)}
            {i === 1 && bar(270, 104, 75, 30, c.warning)}
            {text(133, 65 + i * 59, i ? '10 + 3 kW' : '10 kW')}
            {mark(367, 60 + i * 59, !i)}
          </g>
        ))}
      </>
    ),
  ],
  'host-stacks': [
    'Which layer runs on the hardware?',
    'Read upwards from each physical machine. Bare metal runs an operating system directly. Type 1 puts a hypervisor there instead. Type 2 needs a host operating system underneath the hypervisor.',
    211,
    () => (
      <>
        {['Bare metal', 'Type 1', 'Type 2'].map((name, i) => {
          const x = 70 + i * 130;
          return (
            <g key={name}>
              {text(x, 21, name)}
              {bar(x - 59, 163, 118, 40, c.muted)}
              {device(x - 37, 183, 'server', c.ink)}
              {text(x + 19, 188, 'Hardware', c.ink, 'middle', 14)}
              {i !== 1 && (
                <>
                  {bar(x - 59, 121, 118, 37, c.secondary)}
                  {text(x, 145, i ? 'Host OS' : 'OS')}
                </>
              )}
              {i > 0 && (
                <g transform={'translate(' + x + ' ' + (i === 1 ? 121 : 79) + ')'}>
                  {bar(-59, 0, 118, 37, c.violet)}
                  {text(0, 24, 'Hypervisor')}
                  {[-30, 30].map((dx) => (
                    <g key={dx}>
                      {bar(dx - 28, -42, 56, 37)}
                      {text(dx, -18, 'Guest')}
                    </g>
                  ))}
                </g>
              )}
            </g>
          );
        })}
      </>
    ),
  ],
  'virtualisation-and-placement': [
    'Separate guests, one outside path',
    'Each guest has a kernel and a virtual network adapter. Both adapters reach the same virtual switch. Cutting the physical uplink disconnects both guests from the outside. The dashed outline marks the shared host. Losing the host stops both guests.',
    339,
    Virtualisation,
  ],
  'core-turns': [
    'Sixteen virtual processors share eight cores',
    'Each letter represents one vCPU of that guest. With just A and B busy, all eight run. When C and D join, eight wait while the others run. Swapping groups each turn gives equal shares here.',
    240,
    () => (
      <>
        {text(112, 23, '8 physical cores')}
        {text(304, 23, 'Waiting')}
        {[
          ['Only A and B busy', 'AAAABBBB', ''],
          ['All busy · first turn', 'AAAABBBB', 'CCCCDDDD'],
          ['All busy · next turn', 'CCCCDDDD', 'AAAABBBB'],
        ].map(([label, run, wait], i) => (
          <g key={label} transform={'translate(0 ' + (i * 68 + 47) + ')'}>
            {text(14, 0, label, c.ink, 'start')}
            {[run, wait].map((jobs, j) => (
              <g key={j}>
                {Array.from(jobs, (name, k) => (
                  <g key={k}>
                    {bar(
                      14 + 192 * j + k * 23,
                      9,
                      20,
                      29,
                      j ? c.muted : c.primary,
                      j ? 0 : 0.23,
                      j ? '4 3' : undefined,
                    )}
                    {text(24 + 192 * j + k * 23, 29, name)}
                  </g>
                ))}
              </g>
            ))}
            {!wait && text(298, 30, 'None', c.muted)}
          </g>
        ))}
      </>
    ),
  ],
  'guest-reserve': [
    'How a fifth guest crosses the limit',
    'The platform takes 8 GB. Four guests use 48 GB and leave 8 GB. Five need 60 GB, four more than the 56 GB available.',
    219,
    () => <Guests compare />,
  ],
  'reading-address': [
    'Three ways to ask for a reading',
    'These are alternative instructions for finding the same data. A block number, a file path and an object key have different meanings to the storage system.',
    192,
    () => (
      <>
        {['Block 2048', 'Path /obs/a.nc', 'Key v3/tile-17'].map((s, i) => (
          <g key={s}>
            {text(14, 41 + 58 * i, s, c.ink, 'start')}
            {path('M160 ' + (36 + 58 * i) + 'L297 94', c.axis)}
            <circle cx={170} cy={36 + 58 * i} r="13" stroke={c.primary} strokeWidth="3" fill={c.plot} />
            {path('M180 ' + (46 + i * 58) + 'l10 10', c.primary)}
          </g>
        ))}
        {tile(316, 94)}
        {text(316, 143, 'Reading')}
      </>
    ),
  ],
  'delete-ripple': [
    'The deletion travels too',
    'The deletion reaches both live discs at minute five. Their copies disappear together. The protected version from minute zero survives.',
    179,
    () => (
      <>
        {text(201, 22, 'Minute 5 · delete')}
        {arrow(147, 34, 76, 73)}
        {arrow(214, 34, 204, 73)}
        {[64, 200, 336].map((x, i) => (
          <g key={i}>
            {disc(x, 99)}
            {mark(x, 99, i === 2)}
            {text(x, 148, ['Live', 'Mirror', 'Copy at 0'][i])}
          </g>
        ))}
        {path('M269 10V165', c.axis, '5 4')}
      </>
    ),
  ],
  'storage-interfaces': [
    'Which address does the program use?',
    'Locate block 2048, then follow /obs/a.nc through the directory tree. In the object bucket v3/tile-17 is one key. Its slash need not create a directory.',
    295,
    StorageInterfaces,
  ],
  'block-distance': [
    'The same block over two paths',
    'One local drive needs no external switch. The remote drive uses one storage switch in this example. Both accept a request for block 2048.',
    175,
    () => (
      <>
        {device(51, 78)}
        {text(54, 127, 'Block 2048')}
        {arrow(81, 69, 297, 39)}
        {arrow(81, 87, 168, 124)}
        {device(196, 126, 'switch')}
        {arrow(224, 126, 297, 126)}
        {disc(328, 37)}
        {disc(328, 126)}
        {text(328, 78, 'Local')}
        {text(328, 167, 'Remote')}
        {text(196, 164, 'Switch')}
      </>
    ),
  ],
  'byte-parcels': [
    'Twice the bytes in one second',
    'Each strip has ten groups of 100 operations. The same 1,000 operations transfer 4 MB at 4 kB each or 8 MB at 8 kB each.',
    144,
    () => (
      <>
        {[4, 8].map((n, i) => (
          <g key={n}>
            {text(13, 44 + 65 * i, n + ' kB', c.ink, 'start')}
            {Array.from({ length: 10 }, (_, j) => (
              <g key={j}>{bar(68 + j * n * 3, 21 + 65 * i, n * 3 - 1, 33, i ? c.secondary : c.primary)}</g>
            ))}
            {text(388, 44 + i * 65, n + ' MB', c.ink, 'end')}
          </g>
        ))}
      </>
    ),
  ],
  'flight-knee': [
    'Seven requests fill the byte path',
    'With one millisecond per operation, each extra slot adds up to 1,000 operations/s. At 64 kB the 400 MB/s path limits the seventh slot to a total of 6,250 operations/s.',
    265,
    Flight,
  ],
  'mirror-stripe': [
    'Remove the second drive',
    'Drive 2 fails in all three cases. The mirror still has both pages. The stripe loses B. The third drive holds a check value so B can be rebuilt. This simple sum illustrates recovery. Real bitwise parity takes one block of space per group.',
    337,
    () => (
      <>
        {['Mirror', 'Stripe'].map((s, i) => (
          <g key={s}>
            {text(105 + 190 * i, 27, s)}
            {[0, 1].map((j) => (
              <g key={j}>
                {frame(27 + i * 190 + 85 * j, 45, 71, 93, j ? c.danger : c.axis)}
                {text(63 + i * 190 + 85 * j, 82, i ? 'AB'[j] : 'A B')}
                {text(63 + i * 190 + 85 * j, 121, 'Disk ' + (j + 1))}
                {j === 1 && mark(178 + 190 * i, 49, false)}
              </g>
            ))}
            {text(105 + 190 * i, 170, i ? '1 of 2 pages' : '2 of 2 pages')}
          </g>
        ))}
        {path('M20 185H380', c.grid)}
        {text(200, 209, 'Parity · simple sum for illustration')}
        {['A = 5', 'B lost', 'Check = 8'].map((v, i) => (
          <g key={v}>
            {disc(63 + 137 * i, 242, i === 1 ? c.muted : c.violet)}
            {i === 1 && mark(200, 242, false)}
            {text(63 + 137 * i, 279, v)}
          </g>
        ))}
        {arrow(83, 242, 177, 242, c.secondary)}
        {arrow(317, 242, 223, 242, c.secondary)}
        {text(200, 312, 'Rebuild B · 8 − 5 = 3', c.secondary)}
      </>
    ),
  ],
  'durable-data-lifecycle': [
    'The last clean copy',
    'The bad write reaches both live stores at minute 25. Minute 30 is too late. Restoring minute 20 to a separate disk puts five minutes of work at risk.',
    270,
    Protection,
  ],
  'archive-age': [
    'Moving and deleting happen on different days',
    'A move on day 30 leaves 60 days in the cheaper tier before expiry on day 90, assuming no hold.',
    128,
    () => (
      <>
        {bar(36, 48, 110, 30)}
        {bar(146, 48, 220, 30, c.secondary)}
        {text(91, 69, 'Active')}
        {text(256, 69, 'Cheaper tier')}
        {['Create', 'Move', 'Expire'].map((s, i) => (
          <g key={s}>
            {text([36, 146, 366][i], 30, s)}
            {text([36, 146, 366][i], 107, 'Day ' + [0, 30, 90][i])}
          </g>
        ))}
      </>
    ),
  ],
};
