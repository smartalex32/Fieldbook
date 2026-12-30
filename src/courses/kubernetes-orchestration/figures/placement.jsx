import React from 'react';
import { c, label, line, bar, dot, pod, zone, check, command, arrow, gates } from './parts.jsx';
import { bookedRoom, recommend } from '../labs/cases.js';
import { placePod } from '../labs/topology.js';

export function Quiet({ data = bookedRoom(1400, 200) }) {
  const { booked, measured, remaining } = data;
  const x = (v) => 20 + v * 0.13;
  return (
    <>
      {label(20, 26, booked + ' booked', c.primary, 'start')}
      {label(380, 26, 'Cedar +750 mCPU', c.violet, 'end')}
      {bar(20, 48, booked * 0.13, 27)}
      {bar(x(booked), 48, 750 * 0.13, 27, c.violet)}
      {remaining < 0 && bar(280, 48, -remaining * 0.13, 27, c.danger, 0.6)}
      {line('M280 35V91', c.ink, '3 3')}
      {label(280, 110, '2,000 allocatable')}
      {line('M20 133H280')}
      {dot(x(measured), 133, c.accent, 7)}
      {label(20, 162, 'Measured ' + measured + ' mCPU', c.accent, 'start')}
      {label(
        380,
        162,
        Math.abs(remaining) + (remaining < 0 ? ' short' : ' left'),
        remaining < 0 ? c.danger : c.secondary,
        'end',
      )}
    </>
  );
}

export function LedgerRails({ nodes = placePod({ cpu: 0, memory: 0, location: 'any' }).nodes, cpu = 0, memory = 0 }) {
  return nodes.map((n, i) => (
    <g key={n.name} transform={'translate(0 ' + i * 122 + ')'}>
      {label(14, 23, n.name, c.ink, 'start')}
      {label(
        386,
        23,
        n.exclusions[0] || (cpu ? 'Fits' : 'Free after bookings'),
        n.exclusions.length ? c.danger : c.secondary,
        'end',
        14,
      )}
      {['cpu', 'memory'].map((field, j) => {
        const scale = 246 / (j ? 2048 : 2000),
          y = 38 + 40 * j,
          spare = j ? n.spareMemory : n.spareCpu,
          ask = j ? memory : cpu;
        const end = 12 + n[field] * scale;
        return (
          <g key={field}>
            {bar(12, y, n[field] * scale, 22, c.axis, 0.06)}
            {n.residents.map((r, k) => {
              const start = 12 + scale * n.residents.slice(0, k).reduce((s, a) => s + a[field], 0);
              return (
                <g key={r.name}>
                  {bar(start, y, r[field] * scale, 22, [c.primary, c.violet, c.warning][k])}
                  {label(
                    start + (scale * r[field]) / 2,
                    y + 16,
                    r.name.startsWith('Catalogue') ? r.name.at(-1) : r.name[0],
                  )}
                </g>
              );
            })}
            {ask > 0 && bar(end - spare * scale, y, ask * scale, 22, c.secondary)}
            {ask > spare && bar(end, y, (ask - spare) * scale, 22, c.danger, 0.7)}
            {ask > 0 &&
              label(end - spare * scale + (Math.min(ask, spare) * scale) / 2, y + 16, 'New', c.ink, 'middle', 14)}
            {line('M' + end + ' ' + (y - 4) + 'v30', c.ink, '3 2')}
            {label(390, y + 16, spare + (j ? ' MiB' : ' mCPU'), c.ink, 'end')}
          </g>
        );
      })}
    </g>
  ));
}

export function Stair({ data = recommend(400, 60, 3), fixed = false }) {
  const { target, maximum, percent, raw, capped } = data;
  const x = (v) => 40 + v * 2.74,
    y = (v) => 204 - v * 16;
  const steps = Array.from({ length: 121 }, (_, u) => Math.ceil((3 * u) / target));
  return (
    <>
      {label(12, 21, 'Copies', c.ink, 'start')}
      {label(387, 21, 'Maximum ' + maximum, c.violet, 'end')}
      {[0, 3, 6, 9].map((n) => (
        <g key={n}>
          {label(24, y(n) + 5, n)}
          {line('M40 ' + y(n) + 'H371', c.grid)}
        </g>
      ))}
      {fixed && bar(x(54), 44, x(66) - x(54), 160, c.secondary, 0.12)}
      {line('M40 42V204H372')}
      {line('M40 204L' + x(120) + ' ' + y(360 / target), c.warning, '4 3')}
      {!fixed &&
        label(
          199,
          46,
          'Before rounding: ' + (data.exact === +data.exact.toFixed(2) ? '' : '≈ ') + +data.exact.toFixed(2),
          c.warning,
        )}
      {line('M40 ' + y(maximum) + 'H375', c.violet, '5 4')}
      {line(
        'M40 204' +
          steps
            .slice(1)
            .map((n, i) => 'H' + x(i + 1) + 'V' + y(n))
            .join(''),
        c.primary,
        undefined,
        2.5,
      )}
      {[0, 40, 80, 120].map((n) => (
        <g key={n}>{label(x(n), 225, n)}</g>
      ))}
      {label(204, 250, 'Use as % of requests')}
      {!fixed && line('M' + x(percent) + ' ' + y(data.exact) + 'V' + y(raw), c.accent, undefined, 3)}
      {dot(x(percent), y(raw), c.accent, 7)}
      {fixed ? (
        <>
          {label(204, 40, '54–66% · hold by default', c.secondary)}
          {dot(x(85), y(5), c.accent, 7)}
          {label(126, 83, '80% → 4')}
          {label(309, 83, '85% → 5')}
          {line('M155 91L250 134M301 91L278 115', c.muted)}
        </>
      ) : (
        capped < raw && dot(x(percent), y(capped), c.violet, 7)
      )}
    </>
  );
}

function Slots({ waiting = false, failed = false }) {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {(!waiting || i < 3) && zone(12 + 96 * i, 34, 84, 74, c.axis, i === 3 && !failed)}
          {pod(54 + i * 96, 71, i === 3 ? 'v2' : 'v1', i < 3 ? 'ready' : failed ? 'failed' : 'waiting')}
        </g>
      ))}
    </>
  );
}

export const placement = {
  'indivisible-work': [
    'Five spaces, no room for a tray',
    'The tray needs four adjacent places. The largest bench has three free. The other two spaces are on a different bench.',
    175,
    () => (
      <>
        {label(14, 40, 'Rigid tray', c.ink, 'start')}
        {bar(140, 15, 200, 40, c.violet)}
        {[1, 2, 3].map((n) => (
          <g key={n}>{line('M' + (140 + 50 * n) + ' 15v40', c.violet, '4 3')}</g>
        ))}
        {[3, 2].map((n, i) => (
          <g key={n}>
            {label(14, 101 + 49 * i, n + ' free', c.ink, 'start')}
            {Array.from({ length: n }, (_, j) => (
              <g key={j}>{zone(140 + 50 * j, 76 + i * 49, 47, 32, c.primary, true)}</g>
            ))}
          </g>
        ))}
      </>
    ),
  ],
  'temporary-place': [
    'Room for the overlap',
    'If the three current readers stay in place while a new version starts, the new reader needs a fourth slot.',
    139,
    () => (
      <>
        {label(155, 22, 'Three current readers')}
        {label(342, 22, 'New')}
        {<Slots />}
        {label(200, 130, 'Four places during the change')}
      </>
    ),
  ],
  'unit-ladders': [
    'Half a processor and half a gibibyte',
    'The halfway marks read 500m and 512Mi in a manifest. The rulers measure different resources.',
    179,
    () => (
      <>
        {['Processor · mCPU', 'Memory · MiB'].map((name, i) => (
          <g key={name} transform={'translate(0 ' + i * 86 + ')'}>
            {label(200, 20, name)}
            {bar(21, 34, 358, 18, c.axis, 0.05)}
            {bar(21, 34, 179, 18, i ? c.violet : c.primary)}
            {[0, 1, 2].map((j) => (
              <g key={j}>
                {line('M' + (21 + j * 179) + ' 30v26', c.ink)}
                {label(21 + j * 179, 76, j * (i ? 512 : 500))}
              </g>
            ))}
          </g>
        ))}
      </>
    ),
  ],
  'exact-fit': [
    'Two exact fits on one worker',
    'The existing bookings leave 1,500 − 900 = 600 mCPU and 1,024 − 512 = 512 MiB. Both requests fit exactly.',
    163,
    () => (
      <>
        {[
          [900, 600, 'mCPU'],
          [512, 512, 'MiB'],
        ].map(([a, b, u], i) => (
          <g key={u} transform={'translate(0 ' + i * 78 + ')'}>
            {label(15, 25, u + ' · ' + (a + b), c.ink, 'start')}
            {bar(15, 36, (370 * a) / (a + b), 31)}
            {bar(15 + (370 * a) / (a + b), 36, (370 * b) / (a + b), 31, c.secondary)}
            {label(100, 57, a + ' booked')}
            {label(310, 57, b + ' new')}
            {check(372, 19)}
          </g>
        ))}
      </>
    ),
  ],
  'quiet-node': [
    'An idle processor can still be booked',
    'The dot shows use. Only 600 mCPU remain after bookings. The new reader needs 750 mCPU, leaving a shortfall of 150 mCPU.',
    180,
    Quiet,
  ],
  'throttle-wait': [
    'A time allowance and a memory cap',
    'One thread starts at the beginning of a 100 ms period. A 500 mCPU limit gives it 50 ms per period. It waits until the next period for its last 30 ms. The 80 ms job finishes at 130 ms instead of 80 ms. Separately, a container that runs out of memory can be killed.',
    237,
    () => (
      <>
        {label(20, 22, 'Time (ms)', c.ink, 'start')}
        {label(200, 22, 'New period', c.violet)}
        {bar(20, 47, 360, 37, c.axis, 0.04)}
        {bar(20, 47, 90, 37, c.secondary)}
        {bar(110, 47, 90, 37, c.warning)}
        {bar(200, 47, 54, 37, c.secondary)}
        {line('M200 28V92', c.violet, '4 3')}
        {label(65, 71, 'Run')}
        {label(155, 71, 'Wait')}
        {label(227, 71, 'Run')}
        {label(268, 71, 'Done', c.secondary, 'start')}
        {[0, 50, 100, 130, 200].map((n) => (
          <g key={n}>{label(20 + n * 1.8, 110, n)}</g>
        ))}
        {line('M10 131H390', c.axis)}
        {label(18, 162, 'Memory', c.ink, 'start')}
        {label(203, 162, 'Limit')}
        {bar(20, 178, 183, 33, c.danger)}
        {line('M203 168V222', c.ink)}
        {check(239, 195, false)}
        {label(264, 200, 'OOM killed', c.danger, 'start')}
      </>
    ),
  ],
  'sum-request': [
    'One Pod brings two bookings',
    'Add the reader and helper in each row. The pair needs 750 mCPU and 512 MiB together on one worker.',
    172,
    () => (
      <>
        {zone(8, 10, 384, 153, c.primary)}
        {label(60, 35, 'Helper', c.primary)}
        {label(185, 35, 'Reader', c.violet)}
        {[
          [250, 500, 'mCPU'],
          [128, 384, 'MiB'],
        ].map(([a, b, u], i) => (
          <g key={u}>
            {bar(21, 54 + 54 * i, (252 * a) / (a + b), 32)}
            {bar(21 + (252 * a) / (a + b), 54 + 54 * i, (252 * b) / (a + b), 32, c.violet)}
            {label(54, 76 + i * 54, a)}
            {label(185, 76 + i * 54, b)}
            {label(379, 76 + i * 54, a + b + ' ' + u, c.ink, 'end')}
          </g>
        ))}
      </>
    ),
  ],
  'east-west-ledger': [
    'Free room on the two workers',
    'A, B and C each book 500 mCPU and 512 MiB. The index worker I books 750 mCPU and 768 MiB. East has more processor room. West has more free memory.',
    245,
    LedgerRails,
  ],
  'filter-score': [
    'Which node can take this Pod?',
    'The Pod needs West and 500 mCPU. It tolerates the archive taint on A, but A is in East. B has a different NoSchedule taint. C has only 250 mCPU free. Only D and E get scores. E wins under this example policy.',
    331,
    () => (
      <>
        {pod(35, 38, 'P')}
        {label(76, 31, 'West · 500 mCPU', c.ink, 'start')}
        {label(76, 54, 'Tolerates archive', c.violet, 'start')}
        {label(41, 94, 'Node')}
        {label(154, 94, 'Filter')}
        {label(298, 94, 'Score')}
        {['East', 'Other taint', '250 mCPU', 'Fits', 'Fits'].map((s, i) => {
          const y = 124 + 44 * i;
          return (
            <g key={i}>
              {zone(12, y - 16, 54, 32)}
              {label(39, y + 5, 'ABCDE'[i])}
              {label(140, y + 5, s)}
              {gates(210, y, i > 2)}
              {i > 2 && bar(241, y - 12, i === 3 ? 52 : 104, 24, i === 3 ? c.axis : c.secondary)}
              {i > 2 && label(264, y + 5, i === 3 ? 40 : 80)}
              {i === 4 && check(371, y)}
            </g>
          );
        })}
      </>
    ),
  ],
  'west-only': [
    'Two reasons to wait',
    'The green block is the new Pod. It needs 750 mCPU and 512 MiB. The red part is what does not fit. East fits but fails the location test. West is short by 250 mCPU. The numbers show room before placement.',
    245,
    () => <LedgerRails nodes={placePod({ cpu: 750, memory: 512, location: 'West' }).nodes} cpu={750} memory={512} />,
  ],
  'revision-buds': [
    'A new digest starts a revision',
    'Three readers belong to the old ReplicaSet. The changed template creates a second set with one new reader. Changing only the count would keep the same version.',
    164,
    () => (
      <>
        {label(133, 24, 'Old digest')}
        {label(327, 24, 'New digest')}
        {command(197, 19, 259, 19)}
        {zone(10, 50, 240, 100)}
        {zone(266, 50, 124, 100, c.violet)}
        {[48, 126, 204, 325].map((x, i) => (
          <g key={x}>{pod(x, 91, i < 3 ? 'v1' : 'v2', i < 3 ? 'ready' : 'waiting')}</g>
        ))}
        {label(130, 138, 'ReplicaSet 1')}
        {label(327, 138, 'ReplicaSet 2')}
      </>
    ),
  ],
  'quarter-rounding': [
    'Two directions for rounding',
    'A quarter of three is 0.75. Round down for unavailability and up for surge. Keep three available and target at most four during this update.',
    216,
    () => (
      <>
        {label(12, 23, 'Unavailable rounds down', c.primary, 'start', 14)}
        {label(390, 23, 'Surge rounds up', c.violet, 'end', 14)}
        {line('M40 86H360M40 81V94M360 81V94')}
        {dot(280, 86, c.ink, 6)}
        {label(280, 54, '0.75')}
        {arrow(271, 70, 40, 70, c.primary)}
        {arrow(289, 70, 360, 70, c.violet)}
        {label(40, 113, '0', c.primary)}
        {label(360, 113, '1', c.violet)}
        {[53, 132, 211, 344].map((x, i) => (
          <g key={x}>{pod(x, 152, i === 3 ? 'v2' : 'v1', i === 3 ? 'waiting' : 'ready')}</g>
        ))}
        {label(132, 201, 'Keep 3')}
        {label(344, 201, '+1 surge')}
      </>
    ),
  ],
  'stall-pair': [
    'Four objects, only three available',
    'The waiting copy has no place on the first rack. The second rack has room but its new reader fails readiness. Both keep three old readers available.',
    237,
    () => (
      <>
        {label(200, 22, 'Pending · 3 of 3 slots occupied')}
        <Slots waiting />
        <g transform="translate(0 118)">
          {label(200, 22, 'Unready · 4 of 4 slots occupied')}
          <Slots failed />
        </g>
      </>
    ),
  ],
  'weighted-area': [
    'Each request sets its share of the width',
    'The first Pod uses all 100 mCPU. The second uses 450 of 900. Together they use 550 of 1,000, or 55%. Giving both equal weight would give 75%.',
    153,
    () => (
      <>
        {label(17, 27, '100', c.ink, 'start')}
        {label(219, 27, '900 mCPU requested')}
        {bar(20, 44, 36, 45, c.secondary, 0.65)}
        {bar(56, 44, 324, 45, c.axis, 0.08)}
        {bar(56, 44, 162, 45, c.secondary, 0.45)}
        {line('M56 35V99', c.ink)}
        {label(119, 125, '550 used', c.secondary)}
        {label(298, 125, '450 unused')}
      </>
    ),
  ],
  'replica-stair': [
    'Rounding before the cap',
    'With three readers and a 60% target, the steps show the uncapped count at each whole percentage. The slope shows the result before rounding. The dashed maximum of three would stop both increases. The shaded 54% to 66% band marks where default tolerance would hold at three. The steps show the formula alone.',
    263,
    () => <Stair fixed />,
  ],
  'node-gap': [
    'More copies, bigger requests or another machine?',
    'Compare three changes. Horizontal scaling adds a fourth Pod that must wait. Vertical scaling raises the request for one copy from 250 to 500 mCPU. A node autoscaler can add a suitable machine for the waiting Pod.',
    325,
    () => (
      <>
        {label(91, 22, 'Before')}
        {label(300, 22, 'After')}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${i * 98})`}>
            {label(200, 50, ['More copies', 'More mCPU per copy', 'Another node'][i])}
            {arrow(i === 2 ? 187 : 178, 89, 213, 89)}
            {[0, 1].map((j) => (
              <g key={j} transform={`translate(${j * 208} 0)`}>
                {i === 1 ? (
                  <>
                    {bar(14, 71, j ? 146 : 73, 34, c.violet)}
                    {label(49, 94, j ? 500 : 250)}
                  </>
                ) : (
                  <>
                    {zone(7, 62, 127, 54)}
                    {[0, 1, 2].map((n) => (
                      <g key={n}>{pod(28 + 42 * n, 89, n + 1)}</g>
                    ))}
                    {i === 2 && j === 1 && zone(139, 62, 48, 54, c.secondary)}
                    {(i === 2 || j === 1) && pod(163, 89, 4, i === 2 && j === 1 ? 'placed' : 'waiting')}
                  </>
                )}
              </g>
            ))}
          </g>
        ))}
      </>
    ),
  ],
};
