import React from 'react';
import { c, text, path, arrow, device, disc, dot, mark, bar, frame, tile, axes, trace } from './parts.jsx';
import { race, buffer, storm, estimateMonthlyCost, estimateRecovery } from '../labs/models.js';

export function Race({ data = race(0.4, 0), fixed = false }) {
  const { transfer, queue, finish } = data;
  const scale = 340 / (fixed ? 50 : 75);
  const x = (t) => 21 + t * scale;
  return (
    <>
      {text(20, 25, 'Local · 35 min', c.ink, 'start')}
      {bar(21, 37, 35 * scale, 25, c.secondary)}
      {text(20, 94, 'Remote · ' + Number(finish.toFixed(2)) + ' min', c.ink, 'start', 14)}
      {bar(21, 108, transfer * scale, 25)}
      {queue > 0 && bar(x(transfer), 108, queue * scale, 25, c.warning)}
      {bar(x(transfer + queue), 108, 10 * scale, 25, c.violet)}
      {data.margin > 0 && (
        <>
          {bar(x(finish), 108, data.margin * scale, 25, c.secondary, 0.58)}
          {path('M' + x(finish + data.margin / 2) + ' 106V78H208', c.secondary)}
          {text(222, 83, Number(data.margin.toFixed(2)) + ' min left', c.secondary, 'start')}
        </>
      )}
      {path('M' + x(35) + ' 30V67M' + x(35) + ' 103V155', c.ink, '3 4')}
      {text(20, 181, 'Send ' + Number(transfer.toFixed(2)) + ' min', c.primary, 'start')}
      {text(200, 181, 'Wait ' + queue, c.warning)}
      {text(382, 181, 'Run 10', c.violet, 'end')}
      {path('M21 203H361')}
      {(fixed ? [0, 25, 35, 50] : [0, 35, 75]).map((n) => (
        <g key={n}>
          {path('M' + x(n) + ' 199v9')}
          {text(x(n), 228, n)}
        </g>
      ))}
      {text(200, 253, 'Elapsed minutes')}
    </>
  );
}

function Area() {
  return (
    <>
      {text(13, 22, 'Slots', c.ink, 'start')}
      {text(227, 22, 'One 720-hour month')}
      {bar(59, 49, 312, 136, c.axis, 0.06)}
      {bar(59, 140, 312, 45, c.secondary)}
      {bar(59, 49, 26, 91)}
      {bar(85, 49, 286, 91, c.warning, 0.19, '5 3')}
      {text(231, 94, '5,280 idle slot-hours')}
      {text(204, 169, '2,880 baseline slot-hours')}
      {text(39, 54, '12')}
      {text(39, 145, '4')}
      {text(39, 190, '0')}
      {text(59, 210, '0')}
      {text(88, 210, '60')}
      {text(370, 210, '720')}
      {text(208, 231, 'Hours since start')}
      {path('M72 50V35H135', c.primary)}
      {text(141, 41, '480 extra slot-hours', c.primary, 'start', 14)}
    </>
  );
}

function Crossing() {
  const { x, y, grid } = axes(
    [0, 6300, 12000, 16000],
    [0, 1000, 2000, 2500, 3500],
    'Billed transfer (GB)',
    'Monthly credits',
    16000,
    3500,
  );
  return (
    <>
      {grid}
      {['cloud', 'hybrid', 'owned'].map((key, i) => {
        const color = [c.primary, c.violet, c.muted][i];
        return (
          <g key={key}>
            {trace(
              [0, 16000].map((g) => [g, estimateMonthlyCost(60, g)[key]]),
              x,
              y,
              color,
              [undefined, '7 4', '3 3'][i],
            )}
            {text([132, 300, 121][i], [159, 38, 77][i], ['Cloud', 'Hybrid', 'Owned'][i], color)}
          </g>
        );
      })}
      {dot(x(6300), y(2500), c.violet, 7)}
      {path('M' + x(6300) + ' ' + y(2500) + 'V197', c.violet, '3 4')}
    </>
  );
}
export function BufferPlot({ data = buffer(180, 720), fixed = false }) {
  const { x, y, grid } = axes(
    [0, 90, 180, 240, 300],
    [0, 360, 720, 1200],
    'Disconnection (min)',
    'Raw data (MB)',
    300,
    1200,
  );
  return (
    <>
      {grid}
      {trace(
        [
          [0, 0],
          [300, 1200],
        ],
        x,
        y,
      )}
      {path('M66 ' + y(data.free) + 'H365', c.violet, '5 4')}
      {text(388, 22, 'Space ' + data.free + ' MB', c.violet, 'end')}
      {data.unmet > 0 &&
        path('M' + x(data.minutes) + ' ' + y(data.free) + 'V' + y(data.needed), c.danger, undefined, 4)}
      {fixed && dot(x(90), y(360))}
      {dot(x(data.minutes), y(data.needed), c.accent, 7)}
    </>
  );
}
export const economics = {
  'local-race': [
    'The slower machine finishes first',
    'The remote job spends 30 minutes in transfer and 10 running. It finishes in 40 minutes, five minutes behind local processing.',
    267,
    () => <Race fixed />,
  ],
  'peak-area': [
    'How much capacity sits idle?',
    'The baseline takes four slots for 720 hours. Eight extra slots run for 60 hours. Owning all twelve leaves 8 × 660 = 5,280 unused slot-hours.',
    248,
    Area,
  ],
  'slot-area': [
    'What fraction of capacity is busy?',
    'If allocated slots are busy throughout, they use 2,880 + 480 = 3,360 slot-hours out of 12 × 720 = 8,640. That is 38.9% utilisation.',
    153,
    () => (
      <>
        {text(200, 25, '8,640 slot-hours available')}
        {bar(20, 45, 140, 49, c.primary)}
        {bar(160, 45, 220, 49, c.warning, 0.12, '4 3')}
        {text(90, 75, '3,360 busy')}
        {text(270, 75, '5,280 idle')}
        {text(90, 125, '38.9%', c.primary)}
        {text(270, 125, '61.1%', c.warning)}
      </>
    ),
  ],
  'cost-crossing': [
    'When the hybrid quote meets owned',
    'At 60 burst hours hybrid starts at 1,996 credits. The gap to 2,500 buys 504 ÷ 0.08 = 6,300 GB. Cloud starts at 1,584 and crosses later, at 11,450 GB.',
    267,
    Crossing,
  ],
  'synchronised-work': [
    'One late message holds all four workers',
    'All four must finish each phase before the next begins. Three reach the second meeting at 4 s but wait until 5 s for the last worker. The final two seconds end at 7 s.',
    230,
    () => (
      <>
        {text(16, 23, 'Worker', c.ink, 'start')}
        {text(230, 23, 'Wait for the fourth', c.warning)}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            {text(36, 61 + 34 * i, i + 1)}
            {bar(70, 42 + 34 * i, 86, 24)}
            {bar(156, 42 + 34 * i, i === 3 ? 129 : 86, 24, c.violet)}
            {i < 3 && bar(242, 42 + 34 * i, 43, 24, c.warning, 0.18, '4 3')}
            {bar(285, 42 + 34 * i, 86, 24, c.secondary)}
          </g>
        ))}
        {[0, 2, 4, 5, 6, 7].map((n) => (
          <g key={n}>
            {path('M' + (70 + 43 * n) + ' 34V174', c.axis, '3 4')}
            {text(70 + n * 43, 194, n)}
          </g>
        ))}
        {text(205, 220, 'Elapsed seconds')}
      </>
    ),
  ],
  'gpu-space': [
    'How many sessions fit in a 16 GB GPU?',
    'These sizes are invented. After 11 GB for the model weights and 1 GB for the software, sessions A and B use 1.5 GB each and leave 1 GB free. Adding session C would exceed the limit by 0.5 GB.',
    245,
    () => (
      <>
        {text(15, 24, 'Device memory (GB)', c.ink, 'start')}
        {text(345, 24, '16 GB limit', c.ink, 'end')}
        {path('M345 31V200', c.ink, '4 4')}
        {[2, 3].map((n, i) => (
          <g key={n} transform={'translate(0 ' + (i * 82 + 56) + ')'}>
            {text(25, 0, n + ' sessions', c.ink, 'start')}
            {text(325, 0, i ? '0.5 GB over' : '1 GB free', i ? c.danger : c.secondary, 'end')}
            {bar(25, 13, 220, 32, c.primary)}
            {text(135, 35, 'Weights · 11')}
            {bar(245, 13, 20, 32, c.violet)}
            {text(255, 35, 1)}
            {Array.from({ length: n }, (_, j) => (
              <g key={j}>
                {bar(265 + j * 30, 13, 30, 32, c.secondary)}
                {text((j === 2 ? 275 : 280) + j * 30, 35, 'ABC'[j], c.ink, 'middle', 13)}
              </g>
            ))}
            {i ? (
              <>
                {bar(345, 13, 10, 32, c.danger, 0.7)}
                {mark(373, 28, false)}
              </>
            ) : (
              frame(325, 13, 20, 32, c.axis, '4 3')
            )}
          </g>
        ))}
        {text(112, 224, 'Software · 1 GB', c.violet)}
        {text(285, 224, 'A, B, C · 1.5 GB each', c.secondary)}
      </>
    ),
  ],
  'staging-deadline': [
    'How long can the transfer take?',
    'A 35-minute deadline leaves 25 minutes after allowing ten to run. Sending 90 GB at 0.4 Gbit/s takes 1,800 seconds, or 30 minutes. That alone uses five minutes too many.',
    240,
    () => (
      <>
        {text(20, 25, 'Latest start · 25 min', c.violet, 'start')}
        {text(300, 25, 'Deadline · 35 min')}
        {path('M220 32V168', c.violet, '4 4')}
        {path('M300 32V119M300 154V168', c.ink, '4 4')}
        {bar(20, 47, 200, 34, c.primary, 0.04, '5 4')}
        {text(120, 69, 'Send allowance · 25')}
        {bar(220, 47, 80, 34, c.violet)}
        {text(260, 69, 'Run 10')}
        {bar(20, 119, 200, 34, c.primary)}
        {bar(220, 119, 40, 34, c.danger)}
        {bar(260, 119, 80, 34, c.violet)}
        {text(120, 141, 'Actual send · 30')}
        {text(240, 141, '+5', c.danger)}
        {text(300, 141, '10')}
        {path('M20 170H340')}
        {[0, 25, 30, 35, 40].map((n) => (
          <g key={n}>{text(20 + 8 * n, 193, n)}</g>
        ))}
        {text(180, 224, 'Elapsed minutes')}
      </>
    ),
  ],
  'restricted-and-hybrid': [
    'Two approved sites, one checked export',
    'Raw data can stay at the station or its approved second site. Only the checked tile crosses to public workers. Logs stop for a separate review.',
    247,
    () => (
      <>
        {frame(9, 10, 222, 226, c.secondary)}
        {frame(250, 10, 143, 226, c.primary, '4 4')}
        {text(111, 34, 'Approved sites')}
        {text(321, 34, 'Public cloud')}
        {disc(55, 78)}
        {text(83, 84, 'Station', c.ink, 'start')}
        {arrow(55, 104, 55, 171, c.secondary)}
        {disc(55, 198)}
        {text(84, 204, 'Second site', c.ink, 'start')}
        {path('M148 78H211', c.axis)}
        {mark(216, 78, false)}
        {tile(146, 129)}
        {arrow(168, 129, 300, 129)}
        {mark(231, 129, true)}
        {device(332, 129)}
        {text(327, 175, 'Worker')}
        {text(91, 171, 'Logs', c.ink, 'start')}
        {path('M132 166H202', c.primary, '4 3')}
        {mark(208, 166, false)}
        {text(144, 104, 'Tile')}
      </>
    ),
  ],
  'offline-space': [
    'Three hours fill the whole store',
    'At 4 MB per minute, 90 minutes need 360 MB. At 180 minutes the demand reaches 720 MB. Later readings need space beyond this store.',
    263,
    () => <BufferPlot fixed />,
  ],
};
const quotes = estimateMonthlyCost(60, 2000);
function Quotes({ compare = false }) {
  const x = (n) => 107 + n * 0.095;
  return (
    <>
      {['cloud', 'hybrid', 'owned'].map((key, i) => {
        const value = quotes[key];
        return (
          <g key={key}>
            {text(11, 45 + i * 53, ['Cloud', 'Hybrid', 'Owned'][i], c.ink, 'start')}
            {bar(107, 25 + i * 53, x(value) - x(0), 27, i ? c.secondary : c.axis)}
            {text(162, 45 + i * 53, value + ' cr')}
            {mark(x(value) + 13, 39 + i * 53, i > 0)}
            {!i && text(306, 44, '4 raw outside', c.danger, 'start', 13)}
          </g>
        );
      })}
      {compare && (
        <>
          {path('M' + x(quotes.hybrid) + ' 113V183H' + x(quotes.owned) + 'V162', c.violet)}
          {text(310, 205, '344 cr gap', c.violet)}
        </>
      )}
    </>
  );
}
export function Storm({ data = storm('Hybrid', false, true) }) {
  const { local, remote, connected, passes, delayed } = data;
  return (
    <>
      {text(103, 26, 'Local · ' + local)}
      {text(302, 26, 'Remote · ' + remote)}
      {frame(9, 41, 185, 160, c.secondary)}
      {frame(207, 41, 184, 160, c.violet, '5 4')}
      {[local, remote].map((n, i) =>
        Array.from({ length: n }, (_, j) => {
          const x = 35 + i * 198 + (j % 4) * 44,
            y = 69 + 45 * Math.floor(j / 4);
          const raw = local === 0 ? i && j < 4 : !i && j < 4;
          return (
            <g key={i + '-' + j} opacity={i && !connected ? 0.55 : 1}>
              {raw ? (
                <>
                  {disc(x, y, c.violet)}
                  {i === 1 && mark(x, y, false)}
                </>
              ) : (
                tile(x, y)
              )}
            </g>
          );
        }),
      )}
      {remote > 0 && (
        <>
          {path('M100 205V219H300V205', c.axis)}
          {!connected && mark(200, 219, false)}
        </>
      )}
      {text(
        201,
        252,
        local === 0
          ? connected
            ? 'Raw placement forbidden'
            : 'Raw outside · all 12 unreachable'
          : delayed
            ? passes
              ? '4 tiles can wait'
              : '4 tiles miss the deadline'
            : '4 raw slots · 8 tile jobs',
        local === 0 || (delayed && !passes) ? c.danger : c.ink,
      )}
    </>
  );
}

function Margins() {
  const result = estimateRecovery('site-loss', 2, 20, 1.2);
  return [
    ['Recovery', 90 - result.restoreMinutes, 90, 'min'],
    ['Data age', 30 - result.dataAgeMinutes, 30, 'min'],
    ['Cost', quotes.owned - quotes.hybrid, 2500, 'cr'],
  ].map(([s, n, max, u], i) => (
    <g key={s} transform={'translate(0 ' + i * 82 + ')'}>
      {text(15, 24, s, c.ink, 'start')}
      {text(384, 24, '+' + Number(n.toFixed(2)) + ' ' + u, c.secondary, 'end')}
      {text(196, 24, Number((max - n).toFixed(2)) + ' ' + u, c.ink)}
      {bar(19, 35, (358 * (max - n)) / max, 14, c.muted, 0.28)}
      {bar(19 + (358 * (max - n)) / max, 35, (358 * n) / max, 14, c.secondary, 0.55)}
      {text(19, 70, 0)}
      {text(382, 70, max + ' ' + u, c.ink, 'end')}
    </g>
  ));
}
export const study = {
  'eligible-price': [
    'Which quotes qualify?',
    'The cloud-only quote places four raw slots outside the allowed sites. Only the hybrid and owned designs pass the location check.',
    175,
    Quotes,
  ],
  'revisit-cost': [
    'What would change the choice?',
    'The eligible designs differ by 2,500 − 2,156 = 344 credits. At 0.08 credits per extra GB, another 4,300 GB erases that saving.',
    222,
    () => <Quotes compare />,
  ],
  'storm-slots': [
    'Four raw slots must stay local',
    'Discs mark four shares of raw processing. Map squares mark eight tile jobs. This owned option keeps all twelve slots local.',
    269,
    () => <Storm data={storm('Owned', false, true)} />,
  ],
  'severed-link': [
    'What waits when the link breaks?',
    'The hybrid site can still process four raw shares and four tiles. The four remote tiles wait. Offline operation depends on permission to delay that work.',
    269,
    Storm,
  ],
  'decision-evidence': [
    'How much room remains in each estimate?',
    'The first part of each bar shows the estimate. The final segment is the gap to the time limit, data age limit or owned price. The data age assumes copies still reach the recovery site. The time margin is about 31.67 minutes, the data margin five minutes and the saving 344 credits. A drill must still verify recovery.',
    254,
    Margins,
  ],
};
