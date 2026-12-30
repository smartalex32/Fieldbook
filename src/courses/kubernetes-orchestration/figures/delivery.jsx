import React from 'react';
import { c, label, line, arrow, command, check, page, zone, pod, disc, dot, stamps } from './parts.jsx';
import { writes, backup, sync } from '../labs/cases.js';

export function Owners({ counts = writes(true, 3, 4), delivery = true }) {
  return (
    <>
      {label(11, 21, 'Target copies', c.ink, 'start')}
      {[2, 3, 4, 5].map((n) => (
        <g key={n}>
          {label(19, 198 - 30 * n, n)}
          {line('M39 ' + (193 - 30 * n) + 'H373', c.grid)}
        </g>
      ))}
      {counts.map((n, i) => {
        const x = 61 + 94 * i,
          y = 193 - 30 * n;
        return (
          <g key={i}>
            {i > 0 && line('M' + (x - 94) + ' ' + (193 - 30 * counts[i - 1]) + 'H' + x + 'V' + y, c.primary)}
            {dot(x, y, i % 2 ? c.violet : c.primary, 7)}
            {label(
              x,
              174,
              ['Start', 'Autoscaler', delivery ? 'Delivery' : 'No write', 'Autoscaler'][i],
              c.ink,
              'middle',
              14,
            )}
            {label(x, 198, 'Step ' + i, c.muted)}
          </g>
        );
      })}
    </>
  );
}

export function Replay({ data = backup('After copy', true) }) {
  const { retained, created, recorded, verified } = data;
  return (
    <>
      {label(19, 23, 'Request 42', c.primary, 'start')}
      {label(212, 23, 'Copy 42')}
      {label(340, 23, 'Status')}
      {['At stop', 'On retry'].map((s, i) => (
        <g key={s} transform={'translate(0 ' + i * 105 + ')'}>
          {label(12, 73, s, c.ink, 'start')}
          {page(121, 68)}
          {i || retained ? (
            command(141, 68, 181, 68)
          ) : (
            <>
              {command(139, 68, 151, 68)}
              {check(162, 68, false)}
              {line('M174 68H187', c.axis, '4 3')}
            </>
          )}
          {disc(212, 68, i || retained ? c.violet : c.axis)}
          {label(212, 113, i ? (created ? 'Created' : 'Found') : retained ? 'Saved' : 'Absent')}
          {i || recorded ? (
            <>
              {command(241, 68, 309, 68)}
              {check(341, 68, verified)}
            </>
          ) : (
            dot(341, 68, c.axis)
          )}
          {label(341, 113, i || recorded ? (verified ? 'Verified' : 'Failed') : 'None')}
        </g>
      ))}
    </>
  );
}

export function Sync({ data = sync('b', true, false) }) {
  const { target, live, candidate } = data;
  return (
    <>
      {['Reviewed', 'Applied', 'Candidate'].map((s, i) => (
        <g key={s}>{label(62 + 138 * i, 26, s)}</g>
      ))}
      {page(62, 70)}
      {command(87, 70, candidate === null ? 120 : 171, 70)}
      {candidate === null && line('M144 70H182', c.axis, '4 3')}
      {page(200, 70, c.violet)}
      {candidate === null ? check(132, 70, false) : command(225, 70, 309, 70)}
      {pod(
        338,
        70,
        candidate === null ? '–' : live === 'b' ? 'v2' : 'v1',
        candidate === null ? 'missing' : candidate ? 'ready' : 'failed',
      )}
      {label(62, 118, target + ' · ' + (target === 'b' ? 'v2' : 'v1'))}
      {label(200, 118, live + ' · ' + (live === 'b' ? 'v2' : 'v1'))}
      {label(338, 118, candidate === null ? 'No test' : candidate ? 'Ready' : 'Unready')}
    </>
  );
}

export const delivery = {
  'render-only': [
    'A file cannot add a reader',
    'Rendering fills the template with a target of three. The two live Pods stay in place. The count remains one short until someone applies the change and another reader starts.',
    175,
    () => (
      <>
        {page(40, 46)}
        {label(82, 51, 'Template + 3', c.ink, 'start')}
        {command(194, 46, 243, 46)}
        {page(269, 46)}
        {label(341, 51, '3 copies')}
        {line('M14 86H386', c.axis, '4 4')}
        {label(51, 137, 'Live')}
        {pod(155, 130, 'A', 'ready')}
        {pod(246, 130, 'B', 'ready')}
        {pod(337, 130, '–', 'missing')}
      </>
    ),
  ],
  'competing-writers': [
    'Two writers keep changing the same field',
    'The autoscaler asks for four copies. Delivery writes three again. Three changes in four observations expose the conflict. These are requested counts, not counts of ready Pods.',
    215,
    Owners,
  ],
  'chart-fan': [
    'How the values change each render',
    'Both sites combine chart 1.4.0 with a values file. Each render gives a proposed Service for that release. West would send traffic to 8081, but the reader listens on 8080.',
    313,
    () =>
      ['East', 'West'].map((site, i) => (
        <g key={site} transform={`translate(0 ${i * 156})`}>
          {page(29, 37)}
          {label(57, 42, 'Chart 1.4.0', c.ink, 'start')}
          {page(29, 110, c.violet)}
          {label(57, 105, site + ' values', c.ink, 'start')}
          {label(57, 126, 8080 + i, c.violet, 'start')}
          {command(159, 37, 208, 59)}
          {command(159, 110, 208, 88)}
          {zone(194, 60, 77, 27)}
          {label(232, 79, 'Render')}
          {command(273, 74, 326, 74)}
          {page(350, 74)}
          {label(326, 30, site + ' release')}
          {label(320, 122, 'targetPort ' + (8080 + i), i ? c.danger : c.secondary)}
          {line('M8 151H392', c.grid)}
        </g>
      )),
  ],
  'wrong-socket': [
    'Only one target reaches the listener',
    'Both Services accept port 80. East forwards to 8080. West sends to 8081, where nothing is listening. Both numbers are valid port numbers.',
    194,
    () => (
      <>
        {['East', 'West'].map((s, i) => (
          <g key={s} transform={'translate(0 ' + i * 94 + ')'}>
            {label(10, 50, s + ' · 80', c.ink, 'start')}
            {arrow(92, 45, 264, 45)}
            {label(174, 33, 'Target ' + (8080 + i))}
            {zone(266, 12, 116, 69)}
            {check(272, 45, !i)}
            {label(332, 51, '8080')}
          </g>
        ))}
      </>
    ),
  ],
  'overlay-diff': [
    'One West annotation, same target port',
    'The shared Service accepts traffic on port 80 and sends it to targetPort 8080 on the Pod. A Kustomize patch adds a site annotation to the West copy. The annotation identifies the site without changing the port.',
    220,
    () => (
      <>
        {zone(8, 8, 182, 93)}
        {page(42, 53)}
        {label(123, 43, 'Base Service')}
        {label(123, 70, 'targetPort 8080', c.ink, 'middle', 14)}
        {zone(211, 8, 181, 93, c.violet)}
        {page(239, 53, c.violet)}
        {label(323, 43, 'West patch')}
        {label(323, 70, 'site: west')}
        {command(100, 103, 167, 146)}
        {command(300, 103, 233, 146)}
        {page(75, 179)}
        {label(222, 168, 'West Service · targetPort 8080')}
        {label(222, 195, 'Annotation · site: west', c.violet)}
      </>
    ),
  ],
  'stored-request': [
    'A stored request and an empty shelf',
    'The new type describes what a backup request can contain. Saving one request for dataset 42 leaves zero verified copies until a controller carries out the work.',
    161,
    () => (
      <>
        {zone(12, 10, 177, 138, c.violet, true)}
        {label(100, 36, 'Backup type')}
        {page(100, 77)}
        {label(100, 128, 'Dataset 42')}
        {label(299, 36, 'Backup store')}
        {line('M222 67V105H376V67', c.axis)}
        {label(300, 90, 'Empty')}
        {label(300, 130, '0 verified')}
      </>
    ),
  ],
  'restart-lookup': [
    'Look up the same key after a restart',
    'The first pass saves the copy and stops before recording success. On retry the operator finds key 42, verifies the copy and writes the result. Two passes leave one copy.',
    237,
    Replay,
  ],
  'request-deletion': [
    'Why deletion can wait',
    'Deleting the type starts deletion of both requests. A disappears. B waits for its controller to finish cleanup and remove its finalizer. Then B and the definition can disappear. Check the backup store separately.',
    274,
    () => (
      <>
        {['Before', 'Deleting', 'After cleanup'].map((s, i) => (
          <g key={s}>
            {label(115 + 106 * i, 23, s)}
            {['CRD', 'A', 'B'].map((row, j) => {
              const x = 115 + 106 * i,
                y = 66 + 70 * j;
              const gone = i === 2 || (i === 1 && j === 1);
              return (
                <g key={row}>
                  {!i && label(14, y + 5, row, c.ink, 'start')}
                  {i > 0 && command(x - 80, y, x - 27, y)}
                  {gone ? zone(x - 17, y - 21, 34, 42, c.axis, true) : page(x, y, i ? c.warning : c.primary)}
                  {gone && check(x, y, false)}
                </g>
              );
            })}
          </g>
        ))}
        {label(221, 253, 'B waits for cleanup', c.warning)}
      </>
    ),
  ],
  'reconcile-from-git': [
    'Two comparisons keep Cedar running',
    'The agent pulls revision b and compares v2 with the live template. There are no differences in that field. The Deployment controller separately checks the Pods.',
    222,
    () => (
      <>
        {page(46, 50)}
        {label(46, 94, 'Git b · v2')}
        {command(68, 50, 169, 50)}
        {label(119, 34, 'Pull')}
        {label(200, 56, 'Agent')}
        {command(233, 40, 323, 40)}
        {command(323, 65, 233, 65)}
        {page(348, 51, c.violet)}
        {label(337, 94, 'Live · v2')}
        {line('M15 113H385', c.grid)}
        {label(92, 159, 'Deployment')}
        {label(92, 182, 'controller')}
        {command(158, 149, 280, 149)}
        {command(280, 180, 158, 180)}
        {pod(321, 163, 'v2')}
      </>
    ),
  ],
  'sync-versus-health': [
    'Matching fields, failing reader',
    'One of one compared fields matches. The v2 reader is unready, so zero of one new copies can serve. Three v1 readers still answer.',
    232,
    () => (
      <>
        <Sync />
        {label(72, 180, 'Still serving')}
        {[174, 253, 332].map((x) => (
          <g key={x}>{pod(x, 175, 'v1', 'ready')}</g>
        ))}
      </>
    ),
  ],
  'source-revert': [
    'A new revision can reuse an old image',
    'Revision a is the baseline. Revision b changes the image. Revision c restores v1 through a new entry. In a separate database example a column renamed by v2 stays renamed after the program reverts. The old program expects name and finds title.',
    268,
    () => (
      <>
        {stamps([
          ['a · Baseline', 'v1', c.secondary],
          ['b · Change', 'v2', c.violet],
          ['c · Revert', 'v1', c.secondary],
        ])}
        {line('M73 97V116H327V97', c.secondary)}
        {label(200, 136, 'Same image digest')}
        {label(200, 168, 'Separate example · column name')}
        {['name', 'title', 'title'].map((s, i) => (
          <g key={i}>
            {disc(73 + 127 * i, 203, i ? c.violet : c.secondary)}
            {label(73 + 127 * i, 251, s)}
          </g>
        ))}
        {arrow(102, 203, 171, 203)}
        {arrow(229, 203, 298, 203)}
        {check(359, 244, false)}
      </>
    ),
  ],
};
