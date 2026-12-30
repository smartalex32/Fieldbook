import React from 'react';
import { c, label, line, arrow, command, check, page, zone, pod, device, disc, dot, bar } from './parts.jsx';
import { voters, rehearsal, decision } from '../labs/cases.js';
import { cedarResponses } from '../cedar.js';
import { startRecovery } from '../labs/recovery.js';
import { LedgerRails } from './placement.jsx';
import { Restore } from './access.jsx';

function Samples() {
  return (
    <>
      {label(200, 25, 'Same search · expected index-042')}
      {[cedarResponses.stale, cedarResponses.approved].map(({ record, status, index }, i) => (
        <g key={index} transform={'translate(0 ' + i * 77 + ')'}>
          {label(53, 74, record)}
          {arrow(91, 69, 188, 69)}
          {label(140, 58, 'Search', c.accent)}
          {arrow(188, 90, 91, 90, c.secondary)}
          {label(236, 84, 'HTTP ' + status)}
          {label(328, 84, index)}
          {check(383, 79, !!i)}
        </g>
      ))}
    </>
  );
}
export function Racks({ data = voters(false, 1) }) {
  const { racks, lost, live } = data;
  const xs = racks.map((n, i) => 70 + 130 * (n - 1) + (racks[1] === 1 && i < 2 ? (i ? 25 : -25) : 0));
  return (
    <>
      {[1, 2, 3].map((n, i) => (
        <g key={n}>
          {zone(12 + i * 130, 12, 116, 102, n === lost ? c.danger : c.axis)}
          {label(70 + 130 * i, 36, 'Rack ' + n)}
          {n === lost && check(111 + 130 * i, 30, false)}
        </g>
      ))}
      {xs.flatMap((x, i) =>
        xs.map((other, j) =>
          i < j && racks[i] !== lost && racks[j] !== lost ? (
            <g key={i + '-' + j}>
              {line(
                'M' + x + ' 77Q' + (x + other) / 2 + ' ' + (j - i === 2 ? 204 : 97) + ' ' + other + ' 77',
                c.secondary,
              )}
            </g>
          ) : null,
        ),
      )}
      {xs.map((x, i) => (
        <g key={i}>
          {device(x, 75, 'server', lost === racks[i] ? c.axis : c.primary)}
          {lost === racks[i] && check(x, 75, false)}
        </g>
      ))}
      {bar(20, 164, 360, 20, c.axis, 0.06)}
      {bar(20, 164, live * 120, 20, c.primary)}
      {line('M260 149V196', c.ink, '3 3')}
      {label(260, 218, '2 needed')}
      {label(18, 218, live + ' live', c.ink, 'start')}
    </>
  );
}

export function Evidence({ data }) {
  return (
    <>
      <LedgerRails nodes={data.nodes} cpu={500} memory={512} />
      {line('M15 244H385', c.grid)}
      {label(15, 270, 'Step 12', c.ink, 'start')}
      {[145, 225, 305].map((x) => (
        <g key={x}>{pod(x, 275, 'v2', 'ready')}</g>
      ))}
      {label(15, 333, 'CED-42', c.ink, 'start')}
      {label(145, 333, data.response?.index || 'Unknown')}
      {data.response ? check(202, 327, data.response.index === cedarResponses.approved.index) : dot(202, 327, c.axis)}
      {label(290, 333, 'Age ' + data.age + ' min')}
      {check(362, 327, data.age <= 10)}
    </>
  );
}

export const recovery = {
  'adjacent-events': [
    'Two minutes apart',
    'The change precedes the first failed search by two minutes. To test whether it caused the failure, compare the same search on both versions.',
    158,
    () => (
      <>
        {['Release', 'Search'].map((s, i) => (
          <g key={s}>
            {label(10, 42 + 56 * i, s, c.ink, 'start')}
            {line('M105 ' + (37 + i * 56) + 'H370')}
            {dot(121 + 230 * i, 37 + i * 56, i ? c.danger : c.primary, 7)}
          </g>
        ))}
        {line('M121 50V119M351 30V82M351 104V119', c.axis, '4 4')}
        {label(121, 141, '12:00')}
        {label(351, 141, '12:02')}
      </>
    ),
  ],
  'same-search': [
    'Check the record and its version',
    'Both searches return status 200 for CED-42. Only the second uses the approved index-042. The earlier reply used stale data.',
    197,
    Samples,
  ],
  'node-or-pull': [
    'Two Pending Pods stop at different steps',
    'Both are in the Pending phase. Only cedar-b has a machine. Its status line shows ImagePullBackOff. Check the placement of cedar-a and the image download for cedar-b.',
    209,
    () => (
      <>
        {label(161, 24, 'Placement')}
        {label(313, 24, 'Image pull')}
        {['cedar-a', 'cedar-b'].map((s, i) => (
          <g key={s} transform={'translate(0 ' + i * 90 + ')'}>
            {pod(39, 58, i ? 'B' : 'A', i ? 'placed' : 'waiting')}
            {label(40, 101, s)}
            {line('M68 58H313', c.axis, '4 4')}
            {command(68, 58, i ? 296 : 144, 58)}
            {check(161, 58, !!i)}
            {i ? check(313, 58, false) : dot(313, 58, c.axis)}
            {label(i ? 313 : 161, 101, i ? 'ImagePullBackOff' : 'FailedScheduling', c.danger)}
          </g>
        ))}
      </>
    ),
  ],
  'evidence-span': [
    'Which minutes can you still see?',
    'Memory runs short at minute two and the container restarts at minute three. Its previous log is no longer kept. Current logs start at minute four. A sample at minute five cannot tell us how high memory use rose at minute two.',
    254,
    () => (
      <>
        {['Memory spike', 'Restart', 'Previous log', 'Current log', 'Sample'].map((s, i) => {
          const y = 27 + 42 * i;
          return (
            <g key={s}>
              {label(8, y + 5, s, c.ink, 'start')}
              {line(`M${i === 2 ? 283 : 142} ${y}H377`, c.grid)}
              {i === 2 ? (
                <>
                  {zone(142, y - 14, 141, 28, c.axis, true)}
                  {label(212, y + 5, 'No longer kept', c.muted, 'middle', 14)}
                </>
              ) : i === 3 ? (
                bar(330, y - 9, 47, 18, c.secondary)
              ) : (
                dot(142 + 47 * [2, 3, 0, 0, 5][i], y, i ? c.primary : c.danger, 6)
              )}
            </g>
          );
        })}
        {label(10, 239, 'Minutes', c.ink, 'start')}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>{label(142 + 47 * i, 239, i)}</g>
        ))}
      </>
    ),
  ],
  'endpoint-check': [
    'What a successful lookup leaves open',
    'Both clients resolve the name. Only the first finds a ready address and reaches port 8080. The other stops before the listener.',
    167,
    () => (
      <>
        {['Lookup', 'Ready address', 'Listener :8080'].map((s, i) => (
          <g key={s}>{label(57 + i * 142, 23, s)}</g>
        ))}
        {[60, 124].map((y, i) => (
          <g key={y}>
            {check(57, y)}
            {arrow(74, y, 181, y)}
            {check(199, y, !i)}
            {!i ? arrow(217, y, 307, y) : line('M217 124H307', c.axis, '4 4')}
            {pod(341, y, i ? '–' : 'A', i ? 'missing' : 'ready')}
          </g>
        ))}
      </>
    ),
  ],
  'twin-shortfall': [
    'One short, for two different reasons',
    'After a restart on cedar-r18 the third copy has a machine but fails readiness. On cedar-r17 East already took B. Just 250 mCPU and 256 MiB remain, too little for C.',
    205,
    () => (
      <>
        {['release', 'worker'].map((fault, i) => {
          const state = startRecovery(fault);
          return (
            <g key={fault} transform={'translate(0 ' + i * 99 + ')'}>
              {label(13, 40, state.release.revision, c.ink, 'start')}
              {label(13, 66, state.available + ' of 3', c.ink, 'start')}
              {[154, 239, 324].map((x, j) => (
                <g key={x}>{pod(x, 40, 'ABC'[j], state.endpoints[j]?.ready ? 'ready' : i ? 'waiting' : 'failed')}</g>
              ))}
              {label(320, 87, i ? 'No slot' : 'Unready')}
            </g>
          );
        })}
      </>
    ),
  ],
  'verify-index': [
    'Repeat the normal edge search',
    'Follow CED-42 from port 443 to port 80 and on to 8080. Both replies report success. Only index-042 passes the content check.',
    267,
    () =>
      [cedarResponses.stale, cedarResponses.approved].map(({ index }, i) => (
        <g key={index} transform={`translate(0 ${133 * i})`}>
          {label(14, 23, 'CED-42 · HTTP 200', c.ink, 'start')}
          {label(349, 23, index, i ? c.secondary : c.danger)}
          {device(35, 66, 'laptop')}
          {device(119, 66, 'gateway')}
          {device(202, 66, 'router')}
          {pod(282, 66, 'R', 'ready')}
          {disc(366, 66)}
          {arrow(60, 66, 91, 66)}
          {arrow(147, 66, 175, 66)}
          {arrow(228, 66, 259, 66)}
          {arrow(305, 66, 338, 66)}
          {label(35, 113, 'Client')}
          {label(119, 106, 'Edge')}
          {label(119, 125, '443')}
          {label(202, 106, 'Service')}
          {label(202, 125, '80')}
          {label(282, 106, 'Pod')}
          {label(282, 125, '8080')}
          {check(366, 112, !!i)}
        </g>
      )),
  ],
  'cold-supply': [
    'Start with an empty image cache',
    'Both required Cedar images are in the local registry. Check the registry certificate and login before the pull. Two required minus two available leaves zero outside downloads. Starting cold exposes missing content.',
    163,
    () => (
      <>
        {device(46, 69, 'cloud', c.axis)}
        {line('M75 69H155', c.axis, '5 4')}
        {check(112, 69, false)}
        {label(48, 124, 'Outside')}
        {disc(183, 69)}
        {label(183, 25, 'v1 + v2')}
        {label(183, 124, 'Registry')}
        {command(211, 69, 299, 69)}
        {check(254, 69)}
        {label(260, 35, 'Trust', c.secondary)}
        {label(260, 99, 'Login', c.secondary)}
        {device(330, 69, 'server')}
        {label(330, 124, 'Empty cache')}
      </>
    ),
  ],
  'operate-a-restricted-site': [
    'A local release and a local search',
    'The delivery agent fetches the release from the Git mirror. The worker gets the image from the registry after checking trust and login. The reader searches the mounted index. The local name service and clock must keep working.',
    321,
    () => (
      <>
        {zone(8, 10, 384, 300, c.axis, true)}
        {label(200, 34, 'Local names and clock')}
        {disc(71, 78)}
        {label(71, 120, 'Git mirror')}
        {command(99, 78, 274, 78)}
        {label(186, 66, 'Release')}
        {device(305, 78, 'server')}
        {label(305, 120, 'Delivery agent')}
        {disc(79, 166)}
        {label(79, 208, 'Image registry')}
        {command(106, 166, 275, 166)}
        {check(185, 166)}
        {label(185, 149, 'Trust + login')}
        {device(305, 166, 'server')}
        {label(305, 205, 'Worker')}
        {device(64, 253, 'laptop')}
        {arrow(91, 253, 177, 253)}
        {label(111, 288, 'Search', c.accent)}
        {pod(201, 253, 'R')}
        {label(201, 294, 'Reader')}
        {arrow(226, 253, 302, 253)}
        {disc(332, 253)}
        {label(332, 294, 'Index')}
      </>
    ),
  ],
  'rack-votes': [
    'Lose the first rack',
    'With three voters a majority needs two. Separate racks leave two connected voters. Pairing two in rack one leaves a lone survivor.',
    496,
    () => (
      <>
        {[false, true].map((paired, i) => (
          <g key={i} transform={'translate(0 ' + i * 248 + ')'}>
            {label(200, 20, paired ? 'Paired · one survivor' : 'Separate · two survivors')}
            <g transform="translate(0 23)">
              <Racks data={voters(paired, 1)} />
            </g>
          </g>
        ))}
      </>
    ),
  ],
  'separate-backups': [
    'One backup cannot restore both',
    'The etcd snapshot contains Kubernetes records, including Secrets and volume claims. Protect it. The index files need their own copy and a separate recovery test.',
    197,
    () =>
      ['etcd', 'Index volume'].map((name, i) => (
        <g key={name} transform={`translate(0 ${i * 97})`}>
          {disc(65, 38, i ? c.violet : c.primary)}
          {label(65, 82, name)}
          {arrow(94, 38, 293, 38)}
          {label(192, 25, i ? 'Copy files' : 'Save records')}
          {disc(324, 38, i ? c.violet : c.primary)}
          {label(324, 82, i ? 'Index backup' : 'Protected copy')}
        </g>
      )),
  ],
  'repair-comparison': [
    'Two paths back to three',
    'Start each row separately. A v2 setting fails on restart, so the first repair restores compatible v1. In the second case a new worker gives C a slot without a revision change. Verify the served index after each repair.',
    294,
    () =>
      ['Revert template', 'Add West-R'].map((action, i) => (
        <g key={action} transform={`translate(0 ${i * 146})`}>
          {label(200, 23, action)}
          {arrow(176, 76, 218, 76)}
          {[0, 1].map((j) => (
            <g key={j} transform={`translate(${j * 225} 0)`}>
              {zone(6, 40, 163, 72)}
              {[0, 1, 2].map((n) => (
                <g key={n}>
                  {pod(33 + 51 * n, 76, i || j ? 'v1' : 'v2', n === 2 && !j ? (i ? 'waiting' : 'failed') : 'ready')}
                </g>
              ))}
              {label(87, 136, j ? '3 ready' : i ? 'C waiting' : 'C unready')}
            </g>
          ))}
        </g>
      )),
  ],
  'maintenance-slot': [
    'Which worker can take the first new copy?',
    'M on West costs 250 mCPU and 256 MiB. The numbers show room before adding the 500 mCPU and 512 MiB reader. Only East fits. A, B and C are readers and I builds the index.',
    245,
    () => <LedgerRails nodes={decision(true, 'stale', '10:05').nodes} cpu={500} memory={512} />,
  ],
  'rehearsal-plot': [
    'Same floor, different outcomes',
    'With passing checks the available count rises to four at steps 3, 7 and 11. A failed check stops the other run at step 3 with all three old readers still available.',
    222,
    () => (
      <>
        {label(12, 23, 'Available copies', c.ink, 'start')}
        {[true, false].map((passes, i) => (
          <g key={i} transform={'translate(0 ' + i * 80 + ')'}>
            {label(387, 23, passes ? 'Success' : 'Readiness fails', passes ? c.secondary : c.danger, 'end')}
            {[3, 4].map((n) => (
              <g key={n}>
                {label(20, 81 - (n - 3) * 35, n)}
                {line('M41 ' + (76 - (n - 3) * 35) + 'H377', c.grid)}
              </g>
            ))}
            {rehearsal(passes).map((s, j, history) => {
              const x = 41 + j * 28,
                y = 76 - (s.available - 3) * 35,
                color = passes ? c.secondary : c.danger;
              return (
                <g key={j}>
                  {j > 0 &&
                    line('M' + (x - 28) + ' ' + (76 - (history[j - 1].available - 3) * 35) + 'H' + x + 'V' + y, color)}
                  {dot(x, y, color)}
                </g>
              );
            })}
          </g>
        ))}
        {[0, 3, 7, 11, 12].map((n) => (
          <g key={n}>{label(41 + n * 28, 185, n)}</g>
        ))}
        {label(200, 210, 'Event step')}
      </>
    ),
  ],
  'restore-witness': [
    'Time to recover and age at loss',
    'Using Coordinated Universal Time, the 10:05 copy is seven minutes old at 10:12. That meets the ten-minute limit. Verification of CED-42 takes eleven minutes. No time limit was set for that step.',
    195,
    () => <Restore later />,
  ],
};
