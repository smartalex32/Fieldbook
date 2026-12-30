import React from 'react';
import { c, label, line, arrow, command, check, page, zone, pod, device, disc, bar, gates } from './parts.jsx';
import { connections, rotate } from '../labs/cases.js';

export function Rotation({ data = rotate(2, true) }) {
  return (
    <>
      {label(13, 26, 'New', c.ink, 'start')}
      {bar(172, 11, 208, 20, c.secondary)}
      {label(13, 61, 'Old', c.ink, 'start')}
      {bar(75, 46, data.valid ? 228 : 97, 20, c.violet)}
      {line('M246 4V86', c.ink, '4 4')}
      {label(246, 101, 'Check now')}
      {[73, 200, 327].map((x, i) => {
        const fresh = i < data.switched,
          pass = fresh || data.valid;
        return (
          <g key={i}>
            {pod(x, 141, 'ABC'[i])}
            {label(x, 184, fresh ? 'New' : 'Old', fresh ? c.secondary : c.violet)}
            {arrow(x, 194, x, 224)}
            {check(x, 235, pass)}
            {label(x, 266, pass ? 'Read passes' : 'Denied')}
          </g>
        );
      })}
    </>
  );
}
export function Paths({ rows = connections(true, 'Backup only'), single = false }) {
  return (
    <>
      {label(154, 27, 'Exit')}
      {label(248, 27, rows[0].enters ? 'Entry · both' : rows[1].enters ? 'Backup only' : 'No entry', c.ink)}
      {label(346, 27, 'Indexer')}
      {rows.slice(0, single ? 1 : 2).map(({ name, leaves, enters, stop }, i) => {
        const y = 77 + 103 * i;
        return (
          <g key={name}>
            {pod(58, y, name[0])}
            {label(58, y + 43, name)}
            {line('M80 ' + y + 'H322', c.axis, '5 4')}
            {arrow(81, y, leaves ? (enters ? 320 : 233) : 139, y)}
            {gates(154, y, leaves)}
            {gates(248, y, leaves ? enters : null)}
            {pod(346, y, 'I')}
            {label(346, y + 43, ':9090')}
            {label(
              201,
              y + 43,
              stop === 'Passed' ? 'Connected' : stop + ' blocked',
              stop === 'Passed' ? c.secondary : c.danger,
            )}
          </g>
        );
      })}
    </>
  );
}
function Privileges({ scope = false }) {
  const names = scope ? ['cedar', 'oak'] : ['Get Deployment', 'Update Deployment', 'Get Secret'];
  return (
    <>
      {pod(54, 104, 'M')}
      {label(54, 149, 'Monitor')}
      {!scope && (
        <>
          {zone(187, 11, 202, 191, c.violet, true)}
          {label(288, 35, 'cedar')}
        </>
      )}
      {names.map((s, i) => {
        const y = scope ? 50 + i * 102 : 66 + i * 53;
        return (
          <g key={s}>
            {command(77, 103, 188, y)}
            {check(166, y + (i === 0 ? 7 : i === 1 && !scope ? 0 : -8), !i)}
            {scope && zone(193, y - 35, 196, 73, c.violet, true)}
            {label(290, y + 5, scope ? s + ' · Get Deployment' : s)}
          </g>
        );
      })}
    </>
  );
}
export const defence = {
  'separate-inputs': [
    'Two inputs with different exposure',
    'The language setting en means English. The sealed credential proves access. Only the language value belongs in this display.',
    165,
    () => (
      <>
        {page(43, 44)}
        {label(81, 49, 'Language · en', c.ink, 'start')}
        {line('M28 116V107a15 15 0 0 1 30 0v9', c.violet)}
        {bar(20, 116, 46, 32, c.violet)}
        {label(81, 138, 'Credential', c.ink, 'start')}
        {command(203, 44, 297, 75)}
        {command(203, 130, 297, 92)}
        {pod(324, 84, 'R')}
        {label(324, 135, 'Reader')}
      </>
    ),
  ],
  'different-gates': [
    'Where each decision belongs',
    'The cluster evaluates a proposed change. The index store checks a read by the running reader. Approval at one gate leaves the other undecided.',
    192,
    () => (
      <>
        {page(49, 41)}
        {command(78, 41, 317, 41)}
        {gates(201, 41, null)}
        {device(346, 41, 'server')}
        {pod(49, 134, 'R')}
        {arrow(78, 134, 317, 134)}
        {gates(201, 134, null)}
        {disc(346, 134)}
        {['Proposal', 'Change check', 'Cluster', 'Reader', 'Read check', 'Index'].map((s, i) => (
          <g key={s}>{label([49, 201, 346][i % 3], 83 + (i > 2 ? 93 : 0), s)}</g>
        ))}
      </>
    ),
  ],
  'reload-tracks': [
    'When the new setting takes effect',
    'The file arrives one minute after the change. The program reads it at minute two. A process that took its setting at startup waits one more minute for replacement. The tick marks the replacement taking the new value. These times are examples.',
    203,
    () => (
      <>
        {['Change', 'Delivery', 'Reread', 'Restart'].map((s, i) => (
          <g key={s}>
            {label(117 + i * 80, 23, s)}
            {line('M' + (117 + i * 80) + ' 34V160', c.axis, '3 4')}
            {label(117 + i * 80, 184, i + ' min')}
          </g>
        ))}
        {['File', 'Process', 'Startup'].map((s, i) => (
          <g key={s}>
            {label(10, 65 + 41 * i, s, c.ink, 'start')}
            {bar(117, 49 + 41 * i, (i + 1) * 80, 22, c.violet)}
            {bar(197 + 80 * i, 49 + 41 * i, 180 - 80 * i, 22, c.secondary)}
            {label(150, 65 + 41 * i, 'Old')}
            {label(i === 2 ? 367 : 228 + 80 * i, 65 + 41 * i, i === 2 ? '✓' : 'New')}
          </g>
        ))}
      </>
    ),
  ],
  'rotation-overlap': [
    'Check all three before withdrawal',
    'The old and new grants overlap at the check. Two readers have switched. The third can still read only while the old grant remains valid.',
    282,
    Rotation,
  ],
  'authorise-identities': [
    'Two passes and a rejected write',
    'Identity and permission pass. Admission rejects the proposed settings. Nothing reaches storage. The dotted section shows the remaining path for an accepted write.',
    149,
    () => (
      <>
        {page(27, 66)}
        {command(50, 66, 247, 66)}
        {line('M268 66H331', c.axis, '3 5')}
        {disc(358, 66, c.axis)}
        {[90, 173, 259].map((x, i) => (
          <g key={x}>
            {gates(x, 66, i < 2)}
            {label(x, 27, ['Identity', 'Permission', 'Admission'][i])}
          </g>
        ))}
        {label(32, 119, 'Write')}
        {label(260, 119, 'Rejected', c.danger)}
        {label(355, 119, '0 stored')}
      </>
    ),
  ],
  'monitor-scope': [
    'One action within the grant',
    'The binding links the monitor to a role in cedar. Only reading a Deployment passes. Updating it and reading a Secret are denied if there are no other grants.',
    215,
    Privileges,
  ],
  'outside-namespace': [
    'The same action in two namespaces',
    'Both requests ask to read a Deployment. Only the cedar binding grants it. The reusable ClusterRole supplies the rule and the binding sets its scope.',
    208,
    () => <Privileges scope />,
  ],
  'incoming-gate': [
    'The receiving end can stop the connection',
    'The frontend can leave, but the indexer accepts only backup traffic on port 9090. One passing gate gives zero connections.',
    142,
    () => <Paths single />,
  ],
  'controlled-pair': [
    'One listener, two clients',
    'The backup connects while the frontend is denied. Both clients can look up the same healthy listener. A timeout on its own would leave the cause open.',
    243,
    Paths,
  ],
  'owner-read': [
    'Test a read as the running user',
    'In this owner-only example, user 10001 needs permission to traverse and read the directory. After an authorised change of owner, the same read succeeds.',
    193,
    () => (
      <>
        {[10000, 10001].map((owner, i) => (
          <g key={owner} transform={'translate(0 ' + i * 92 + ')'}>
            {pod(59, 39, 'R')}
            {label(59, 82, 'User 10001')}
            {arrow(84, 39, 270, 39)}
            {check(189, 39, i === 1)}
            {line('M276 25h20l9 8h30v26h-59Z', c.violet)}
            {label(302, 82, 'Owner ' + owner)}
          </g>
        ))}
      </>
    ),
  ],
  'warn-enforce': [
    'Same rule, different response',
    'Under this single admission check the first request creates a Pod with a warning. Enforcing the same rule rejects the second request.',
    172,
    () => (
      <>
        {['Warn', 'Enforce'].map((s, i) => (
          <g key={s} transform={'translate(0 ' + i * 80 + ')'}>
            {page(34, 45)}
            {command(57, 45, i ? 160 : 305, 45)}
            {label(172, 23, s)}
            {gates(172, 45, !i)}
            {pod(333, 45, i ? '–' : 'A', i ? 'missing' : 'waiting')}
            {label(246, 74, i ? 'Rejected' : 'Warning')}
          </g>
        ))}
      </>
    ),
  ],
  'identity-planes': [
    'One user number, two host views',
    'The first process keeps user identifier 10001. In the second example the host adds 100000 to get 110001. This mapping leaves the kubelet’s own privileges unchanged.',
    189,
    () => (
      <>
        {zone(10, 10, 153, 164)}
        {label(86, 36, 'In the Pod')}
        {label(326, 36, 'On the host')}
        {[10001, 110001].map((n, i) => (
          <g key={n}>
            {label(84, 79 + i * 64, '10001')}
            {arrow(123, 74 + i * 64, 274, 74 + i * 64, c.primary)}
            {label(201, 65 + i * 64, i ? '+100000' : 'Unchanged')}
            {label(322, 79 + i * 64, n)}
          </g>
        ))}
        {label(300, 176, 'Kubelet · separate')}
      </>
    ),
  ],
};
