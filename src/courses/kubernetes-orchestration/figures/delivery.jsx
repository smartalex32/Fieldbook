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
          {command(141, 68, 181, 68)}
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
      {command(87, 70, 171, 70)}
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
    'One package, two installations',
    'Both sites start from chart 1.4.0. Each supplies its own target port. A reviewer must inspect both results.',
    168,
    () => (
      <>
        {page(56, 72)}
        {label(56, 119, 'Chart 1.4.0')}
        {['East', 'West'].map((s, i) => (
          <g key={s}>
            {command(79, 72, 155, 40 + i * 81)}
            {page(179, 40 + i * 81, c.violet)}
            {label(214, 45 + i * 81, s + ' values · ' + (8080 + i), c.ink, 'start')}
          </g>
        ))}
      </>
    ),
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
    'Patch just the target port',
    'The west overlay changes targetPort from 8081 to 8080. The client still connects to port 80.',
    159,
    () => (
      <>
        {zone(19, 12, 287, 131, c.axis)}
        {label(40, 43, 'Base Service · port 80', c.ink, 'start')}
        {label(40, 91, 'targetPort', c.ink, 'start')}
        {label(178, 91, '8081')}
        {line('M152 92L204 78', c.danger)}
        {zone(236, 65, 145, 67, c.violet)}
        {label(308, 90, 'West patch')}
        {label(308, 117, '8080', c.violet)}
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
    'Revision a is the baseline. Revision b changes the image. Revision c restores v1 through a new entry. Three revisions refer to two images.',
    146,
    () => (
      <>
        {stamps([
          ['a · Baseline', 'v1', c.secondary],
          ['b · Change', 'v2', c.violet],
          ['c · Revert', 'v1', c.secondary],
        ])}
        {line('M73 97V116H327V97', c.secondary)}
        {label(200, 136, 'Same image digest')}
      </>
    ),
  ],
};
