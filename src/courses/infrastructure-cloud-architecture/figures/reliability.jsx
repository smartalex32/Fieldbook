import React from 'react';
import { c, text, path, arrow, device, dot, mark, bar, frame, axes, trace } from './parts.jsx';
import { poolMargin, estimateRecovery, backlogAt } from '../labs/models.js';

export function Pools({ data = poolMargin(2, true, 90) }) {
  const { demand, pools, survivors } = data;
  const x = (n) => 18 + n * 1.5;
  return (
    <>
      {text(x(demand), 23, demand + ' needed')}
      {[pools, survivors].map((n, i) => (
        <g key={i}>
          {text(14, 54 + 90 * i, i ? 'After' : 'Before', c.ink, 'start')}
          {text(388, 54 + 90 * i, n * 60 + ' requests/s', c.ink, 'end')}
          {Array.from({ length: pools }, (_, j) => (
            <g key={j}>
              {bar(x(60 * j), 68 + i * 90, 88, 33, j < n ? c.primary : c.axis, j < n ? 0.3 : 0.07)}
              {j < n ? text(x(j * 60) + 44, 90 + i * 90, '60') : mark(x(j * 60) + 44, 85 + i * 90, false)}
            </g>
          ))}
        </g>
      ))}
      {path(
        [31, 101, 191].map((top, i) => 'M' + x(demand) + ' ' + top + 'V' + [34, 122, 207][i]).join(''),
        c.ink,
        '4 4',
      )}
    </>
  );
}

function Clocks({ limits = false }) {
  const x = (v) => 107 + 2.95 * v;
  return (
    <>
      {limits && (
        <>
          {bar(x(-30), 90, 30 * 2.95, 24, c.violet, 0.13)}
          {bar(x(0), 90, 90 * 2.95, 24, c.secondary, 0.13)}
          {[-30, 90].map((n) => (
            <g key={n}>
              {path('M' + x(n) + ' 75V146', c.ink, '4 3')}
              {text(x(n), 169, n + ' min', c.ink, n < 0 ? 'start' : 'end')}
            </g>
          ))}
        </>
      )}
      {path('M14 102H385')}
      {arrow(103, 63, x(-25), 63, c.violet)}
      {arrow(111, 63, x(58 + 1 / 3), 63, c.secondary)}
      {text(65, 45, '25 min', c.violet)}
      {text(195, 45, '58⅓ min', c.secondary)}
      {[-25, 0, 58 + 1 / 3].map((n, i) => (
        <g key={i}>
          {dot(x(n), 102, [c.violet, c.danger, c.secondary][i])}
          {limits && i === 0
            ? text(25, 137, 'Copy', c.ink, 'start')
            : text(x(n), 137, ['Copy', 'Outage', 'Verified'][i])}
        </g>
      ))}
    </>
  );
}
function Restore() {
  const { x, y, grid } = axes(
    [0, 0.2, 0.6, 1.2, 1.6, 2],
    [0, 45, 90, 125, 150],
    'Sustained rate (Gbit/s)',
    'Recovery (min)',
    2,
    150,
  );
  const rates = [16 / 105, ...Array.from({ length: 185 }, (_, i) => (16 + i) / 100)];
  return (
    <>
      {grid}
      {path('M66 ' + y(90) + 'H365', c.violet, '5 4')}
      {trace(
        rates.map((r) => [r, estimateRecovery('site-loss', 2, 20, r).restoreMinutes]),
        x,
        y,
      )}
      {[
        [0.2, 125],
        [16 / 45, 90],
        [1.2, 58 + 1 / 3],
      ].map(([r, t]) => (
        <g key={r}>{dot(x(r), y(t), c.accent)}</g>
      ))}
      {text(176, 61, '0.2 → 125')}
      {text(264, 93, '90 min at 0.356', c.violet)}
      {text(272, 176, '1.2 → 58⅓')}
    </>
  );
}

export const reliability = {
  'common-feed': [
    'One fault can stop both racks',
    'The two servers use the same supply. A cut upstream stops both even though they occupy separate cabinets.',
    185,
    () => (
      <>
        {path('M200 10V36', c.warning, undefined, 3)}
        {path('M200 56V73M86 98V73H314V98', c.muted, '4 4')}
        {text(180, 33, 'Power', c.ink, 'end')}
        {mark(200, 46, false)}
        {[86, 314].map((x, i) => (
          <g key={x}>
            {frame(x - 64, 98, 128, 72)}
            {device(x - 30, 134, 'server', c.axis)}
            {mark(x - 30, 134, false)}
            {text(x + 23, 139, 'Rack ' + 'AB'[i])}
          </g>
        ))}
      </>
    ),
  ],
  'two-clocks': [
    'Start both clocks at the outage',
    'Look back 25 minutes for the saved data. Look forward 58 minutes and 20 seconds for the first verified service. Restoring quickly cannot make the saved data newer.',
    159,
    Clocks,
  ],
  'pool-loss': [
    'What remains after a failure?',
    'Two groups at 60 requests/s leave 30 requests/s spare against 90. Losing either group leaves a shortfall of 30 requests/s.',
    219,
    Pools,
  ],
  'common-queue': [
    'Both groups need the same queue',
    'Each group could handle 60 requests/s. Neither can obtain a job while the queue is closed. Useful output is zero.',
    173,
    () => (
      <>
        {[44, 125].map((y, i) => (
          <g key={i}>
            {device(45, y)}
            {text(85, y + 5, 'Pool ' + 'AB'[i], c.ink, 'start')}
            {arrow(141, y, 218, 82)}
          </g>
        ))}
        {[227, 244, 261].map((x) => (
          <g key={x}>{bar(x, 61, 16, 43, c.axis)}</g>
        ))}
        {mark(252, 82, false)}
        {text(251, 134, 'Closed')}
        {path('M282 82H372', c.axis, '4 3')}
        {text(338, 64, '0 jobs/s')}
      </>
    ),
  ],
  'recovery-ruler': [
    'Both estimates fit their limits',
    'The copy is 25 minutes old against a 30-minute limit, leaving five minutes. Verification takes 58⅓ minutes against 90, leaving 31⅔ minutes.',
    190,
    () => <Clocks limits />,
  ],
  'restore-slope': [
    'Faster transfer cannot remove the fixed work',
    'The 120 GB transfer adds 16 divided by the rate in Gbit/s to 45 minutes. The curve starts where time enters the scale. Zero rate gives no restore path.',
    263,
    Restore,
  ],
  'queue-slope': [
    'A growing queue without errors',
    'At 160 arrivals and 120 completions per second, 40 jobs accumulate each second. That makes 400 jobs after ten seconds and 1,200 after thirty.',
    260,
    () => (
      <>
        {text(8, 26, 'Jobs/s', c.ink, 'start')}
        {[160, 120].map((n, i) => (
          <g key={n}>
            {path('M95 ' + (28 + 44 * i) + 'H365', i ? c.secondary : c.accent, i ? '6 4' : undefined, 3)}
            {text(218, 22 + i * 44, (i ? 'Completed ' : 'Offered ') + n)}
          </g>
        ))}
        {text(8, 116, 'Waiting', c.ink, 'start')}
        {path('M95 124V212H365')}
        {path('M95 212L365 120', c.primary, undefined, 3)}
        {[0, 10, 30].map((t) => {
          const n = backlogAt(t, 160, 0, { capacity: 120, backlog: 0 });
          return (
            <g key={t}>
              {dot(95 + t * 9, 212 - (92 * n) / 1200)}
              {text(t === 0 ? 76 : 95 + t * 9, t === 0 ? 217 : 192 - (92 * n) / 1200, n)}
              {text(95 + t * 9, 241, t + ' s')}
            </g>
          );
        })}
      </>
    ),
  ],
  'slow-tail': [
    'How long did the slowest requests take?',
    'These 20 example times are sorted from shortest to longest. Eighteen are 0.1 seconds each. The last two are 2 seconds each. The dashed line shows the mean of 0.29 seconds.',
    255,
    () => (
      <>
        {text(12, 23, 'Seconds', c.ink, 'start')}
        {text(372, 23, 'Slowest two', c.warning, 'end')}
        {path('M43 39V186H389')}
        {[0, 1, 2].map((n) => (
          <g key={n}>
            {text(31, 191 - n * 70, n, c.ink, 'end')}
            {path('M43 ' + (186 - n * 70) + 'H390', c.grid)}
          </g>
        ))}
        {Array.from({ length: 20 }, (_, i) => {
          const h = i < 18 ? 7 : 140;
          return <g key={i}>{bar(48 + 17 * i, 186 - h, 12, h, i < 18 ? c.primary : c.warning)}</g>;
        })}
        {path('M43 165.7H389', c.violet, '4 4')}
        {text(176, 149, 'Average · 0.29 s', c.violet)}
        {text(185, 97, '18 at 0.1 s', c.primary)}
        {[1, 5, 10, 15, 18, 20].map((n) => (
          <g key={n}>{text(54 + (n - 1) * 17, 211, n)}</g>
        ))}
        {text(216, 241, 'Request in sorted order')}
      </>
    ),
  ],
  'missing-minute': [
    'An unknown second and an idle one',
    'Two of the three seconds have readings. The third records zero completions. The missing second could have any count, so its place is left open with a question mark.',
    185,
    () => (
      <>
        {text(14, 23, 'Completed jobs/s', c.ink, 'start')}
        {path('M34 44V127H377')}
        {bar(60, 49, 66, 78)}
        {text(93, 89, 120)}
        {frame(171, 48, 67, 79, c.axis, '5 4')}
        {text(205, 94, '?')}
        {dot(319, 127, c.secondary)}
        {text(319, 99, '0')}
        {[93, 205, 319].map((x, i) => (
          <g key={i}>{text(x, 161, 'Second ' + (i + 1))}</g>
        ))}
      </>
    ),
  ],
};
