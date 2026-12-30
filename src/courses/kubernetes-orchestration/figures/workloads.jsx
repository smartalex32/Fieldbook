import React from 'react';
import { c, label, line, command, arrow, check, page, zone, pod, device, dot, disc, bar } from './parts.jsx';
import { matchSet, readerHistory } from '../labs/cases.js';

export function Sieve({ pods = matchSet('cedar', 'web') }) {
  return (
    <>
      {pods.map(({ name, role, matches }, i) => {
        const x = 72 + 128 * i;
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={76}
              r={55}
              fill={matches ? c.secondary : c.axis}
              fillOpacity=".09"
              stroke={matches ? c.secondary : c.axis}
              strokeWidth={matches ? 3 : 1.5}
            />
            {label(x, 69, 'app=' + name)}
            {label(x, 91, 'tier=' + role)}
            {matches && check(x + 41, 33)}
          </g>
        );
      })}
      {line('M72 132V162H142', c.violet, '4 4')}
      {page(162, 162, c.violet)}
      {label(191, 168, 'Owner of Pod 1', c.violet, 'start')}
    </>
  );
}

export function ReaderTracks({ history = readerHistory(), cursor }) {
  return (
    <>
      {['Exist', 'Assigned', 'Running', 'Available'].map((name, j) => {
        const y = 56 + j * 39;
        return (
          <g key={name}>
            {label(9, y + 5, name, c.ink, 'start')}
            {history.map((counts, i) => (
              <g key={i} opacity={i > cursor ? 0.58 : 1}>
                {bar(107 + i * 61, y - 12, 42, 24, counts[j] === 3 ? c.secondary : c.axis, 0.15)}
                {label(128 + i * 61, y + 5, counts[j])}
              </g>
            ))}
          </g>
        );
      })}
      {['Start', 'Create', 'Bind', 'Run', 'Ready'].slice(0, history.length).map((s, i) => (
        <g key={s}>{label(128 + i * 61, 23, s, c.ink, 'middle', 14)}</g>
      ))}
      {cursor != null && zone(101 + cursor * 61, 32, 54, 166, c.primary)}
    </>
  );
}

function Nested() {
  return ['East', 'West'].map((name, i) => (
    <g key={name} transform={'translate(' + i * 198 + ' 0)'}>
      {zone(9, 12, 184, 174)}
      {label(101, 36, name + ' worker')}
      <path
        d="M101 46L179 78V139L101 174L23 139V78Z"
        stroke={c.primary}
        strokeWidth="2"
        fill={c.primary}
        fillOpacity=".06"
      />
      {label(101, 78, 'Pod ' + (i ? 'B' : 'A'), c.primary)}
      {bar(31, 90, 66, 40, c.secondary, 0.18)}
      {bar(105, 90, 66, 40, c.violet, 0.18)}
      {label(64, 115, 'Reader')}
      {label(138, 115, 'Helper')}
    </g>
  ));
}

function Control() {
  return (
    <>
      {label(75, 22, 'Controller')}
      {label(314, 22, 'Scheduler')}
      {command(34, 98, 34, 33)}
      {label(44, 70, 'Watch', c.primary, 'start')}
      {command(140, 33, 140, 98)}
      {label(153, 70, '1 Create', c.primary, 'start')}
      {command(250, 98, 250, 33)}
      {label(262, 52, '3 Watch', c.primary, 'start')}
      {command(365, 33, 365, 98)}
      {label(352, 87, '4 Bind', c.primary, 'end')}
      {zone(18, 100, 364, 40, c.violet)}
      {label(200, 125, 'API server · Pod record')}
      {command(65, 140, 65, 200)}
      {label(78, 179, '2 Save', c.primary, 'start')}
      {disc(65, 226)}
      {label(65, 270, 'etcd')}
      {command(175, 140, 175, 204)}
      {label(188, 166, '5 Watch', c.primary, 'start')}
      {command(357, 204, 357, 140)}
      {label(344, 190, '7 Status', c.primary, 'end')}
      {zone(149, 206, 240, 150)}
      {label(269, 232, 'worker-east · kubelet')}
      {command(271, 240, 271, 291)}
      {label(283, 271, '6 Start', c.primary, 'start')}
      {pod(271, 319, 'A', 'ready')}
      {device(57, 319, 'laptop')}
      {arrow(85, 319, 247, 319)}
      {label(111, 305, 'Search', c.accent)}
    </>
  );
}

export const workloads = {
  'nested-copy': [
    'Two Pods hold four containers',
    'Each worker takes one whole Pod. Kubernetes makes two placement decisions. Each puts a reader and its helper together.',
    199,
    Nested,
  ],
  'missing-reader': [
    'The target survives a worker failure',
    'Two copies are still wanted. Reader A is running. The dashed outline shows where reader B was lost. One replacement needs a working machine.',
    181,
    () => (
      <>
        {page(34, 47)}
        {label(74, 52, 'Saved target', c.ink, 'start')}
        {pod(244, 47, '1', 'waiting')}
        {pod(340, 47, '2', 'waiting')}
        {line('M10 85H390', c.grid)}
        {label(20, 137, 'Live readers', c.ink, 'start')}
        {zone(203, 99, 82, 69)}
        {pod(244, 134, 'A', 'ready')}
        {zone(299, 99, 82, 69)}
        {pod(340, 134, 'B', 'missing')}
        {check(364, 117, false)}
      </>
    ),
  ],
  'context-scope': [
    'Which cedar-demo will you see?',
    'The context chooses lab-east and the user. The -n cedar flag picks a namespace inside that cluster. The same Pod name also exists in lab-west. Nodes belong to the whole cluster.',
    299,
    () => (
      <>
        {label(101, 21, 'Current context', c.primary)}
        {command(101, 29, 101, 59)}
        {['lab-east', 'lab-west'].map((name, i) => (
          <g key={name} transform={`translate(${i * 197} 0)`}>
            {zone(8, 62, 187, 226, i ? c.axis : c.primary)}
            {label(101, 86, name)}
            {zone(20, 126, 163, 110, i ? c.axis : c.secondary)}
            {label(101, 147, 'cedar')}
            {pod(101, 180, 'A')}
            {label(101, 222, 'cedar-demo')}
            {device(56, 261, 'server')}
            {label(127, 266, 'Node')}
          </g>
        ))}
        {label(91, 113, '-n cedar', c.secondary, 'end')}
        {arrow(104, 93, 104, 124, c.secondary)}
      </>
    ),
  ],
  'manifest-indent': [
    'How to read the indents',
    'The name and namespace belong to metadata. The dash under containers starts one list item in the specification. This is a reading guide to the example below.',
    218,
    () => (
      <>
        {line('M35 38V94H62M35 64H62M35 138V155H62M79 166V190H102', c.primary)}
        {['metadata', 'name: cedar-demo', 'namespace: cedar', 'spec', 'containers', '- name: catalogue'].map((s, i) => (
          <g key={s}>
            {label(
              [18, 75, 75, 18, 75, 115][i],
              [28, 69, 99, 130, 160, 195][i],
              s,
              [0, 3].includes(i) ? c.primary : c.ink,
              'start',
              16,
            )}
          </g>
        ))}
      </>
    ),
  ],
  'label-sieve': [
    'Two tests, one matching Pod',
    'Only the first Pod has both app=cedar and tier=web. Its owner is recorded separately. Changing the filter leaves that record alone.',
    197,
    Sieve,
  ],
  'dry-difference': [
    'One proposed addition',
    'Two copies exist. The proposal would raise the count to three. A dry run stores zero changes.',
    160,
    () => (
      <>
        {['Current', 'Proposed'].map((s, i) => (
          <g key={s}>
            {label(14, 46 + i * 72, s, c.ink, 'start')}
            {pod(158, 41 + i * 72, 'A')}
            {pod(241, 41 + i * 72, 'B')}
          </g>
        ))}
        {pod(324, 113, '+1', 'waiting')}
        {line('M158 65V87M241 65V87', c.axis, '4 3')}
      </>
    ),
  ],
  'trace-control-plane': [
    'Who records the next step?',
    'The controller, scheduler and kubelet all watch the API. 1. The controller requests a Pod. 2. The server saves it in etcd. 3–4. The scheduler sees the Pod and records its assignment. 5–7. The kubelet sees the assignment, starts the container and reports status. A search takes a separate path.',
    366,
    Control,
  ],
  'pull-interruption': [
    'An assignment without an image',
    'The registry holds images for download. One Pod is recorded and assigned to East. No container starts because this image has yet to reach the worker.',
    165,
    () => (
      <>
        {disc(58, 73)}
        {label(58, 120, 'Registry')}
        {command(86, 73, 244, 73)}
        {check(165, 73, false)}
        {label(165, 53, 'Download')}
        {zone(248, 12, 140, 140)}
        {label(318, 36, 'worker-east')}
        {pod(318, 77, 'A')}
        {label(318, 127, '0 started')}
      </>
    ),
  ],
  'object-gap': [
    'Three records, two available',
    'The template supplies the third record. Three minus three leaves no missing objects. Three minus two still leaves one reader short.',
    180,
    () => (
      <>
        {page(53, 44)}
        {label(92, 50, 'ReplicaSet · target 3', c.primary, 'start')}
        {line('M70 25V10H311V49', c.primary, '5 4')}
        {command(311, 49, 311, 85)}
        {['Ready', 'Ready', 'Created'].map((s, i) => (
          <g key={i}>
            {pod(89 + i * 111, 110, 'ABC'[i], i === 2 ? 'waiting' : 'ready')}
            {label(89 + i * 111, 156, s)}
          </g>
        ))}
      </>
    ),
  ],
  'reader-stages': [
    'When the third copy counts',
    'Read down each column for the Pod counts after one event. Creating the record changes only the first row. Availability reaches three after the readiness check.',
    210,
    ReaderTracks,
  ],
  'workload-clock': [
    'Three ways to count work',
    'In 25 hours a continuous service stays up and two nightly Jobs start. Collector coverage is measured separately, one per eligible node.',
    208,
    () => (
      <>
        {label(12, 39, 'Reader', c.ink, 'start')}
        {bar(99, 21, 280, 24, c.secondary)}
        {label(12, 84, 'Job starts', c.ink, 'start')}
        {line('M99 79H379')}
        {dot(99, 79, c.accent, 7)}
        {dot(368, 79, c.accent, 7)}
        {label(99, 109, '0 h')}
        {label(368, 109, '24 h')}
        {label(229, 109, 'Elapsed hours')}
        {label(12, 164, 'Collectors', c.ink, 'start')}
        {[150, 244, 338].map((x, i) => (
          <g key={x}>
            {zone(x - 38, 127, 76, 67)}
            {pod(x, 160, i + 1)}
          </g>
        ))}
      </>
    ),
  ],
  'probe-decisions': [
    'Alive but out of rotation',
    'Only after startup succeeds do the other checks act. Failed readiness leaves zero destinations here. Liveness passes, so there are zero restarts.',
    178,
    () => (
      <>
        {label(153, 22, 'First')}
        {label(292, 22, 'After startup')}
        {['Startup', 'Readiness', 'Liveness'].map((s, i) => (
          <g key={s}>
            {label(10, 59 + i * 49, s, c.ink, 'start')}
            {line((i ? 'M153 ' : 'M110 ') + (54 + i * 49) + (i ? 'H222' : 'H138'), c.grid)}
            {check(i ? 242 : 153, 54 + i * 49, i !== 1)}
            {label(i ? 265 : 177, 59 + i * 49, ['Pass', 'Withhold', 'Keep running'][i], c.ink, 'start')}
          </g>
        ))}
        {line('M153 72V160', c.axis, '3 4')}
      </>
    ),
  ],
  'repeated-index': [
    'One publication for dataset 42',
    'Both attempts use the same key. Recognising the second as a repeat leaves one published index.',
    170,
    () => (
      <>
        {['First write', 'Retry'].map((s, i) => (
          <g key={s}>
            {page(32, 45 + i * 79)}
            {label(68, 50 + i * 79, s + ' · 42', c.ink, 'start')}
            {arrow(189, 45 + i * 79, 302, 79 + i * 14)}
          </g>
        ))}
        {check(249, 108, false)}
        {disc(335, 85)}
        {label(335, 136, 'Index 42')}
      </>
    ),
  ],
};
