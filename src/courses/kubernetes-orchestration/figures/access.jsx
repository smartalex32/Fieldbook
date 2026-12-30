import React from 'react';
import { c, label, line, arrow, command, check, page, zone, pod, device, disc, dot, bar } from './parts.jsx';
import { storage } from '../labs/cases.js';

function Candidates({ edge }) {
  return (
    <>
      {edge && (
        <>
          {label(200, 21, 'catalogue.example.test')}
          {device(38, 65, 'laptop')}
          {arrow(65, 65, 171, 65)}
          {label(115, 51, '443')}
          {device(200, 65, 'gateway')}
          {label(290, 70, '/catalogue')}
          {arrow(200, 90, 200, 116)}
        </>
      )}
      <g transform={'translate(0 ' + (edge ? 110 : 0) + ')'}>
        {label(200, 29, 'cedar · port 80')}
        {arrow(188, 37, 111, 85)}
        {line('M212 37L295 85', c.axis, '5 4')}
        {check(261, 66, false)}
        {[97, 303].map((x, i) => (
          <g key={x}>
            {pod(x, 108, i ? 'B' : 'A', i ? 'failed' : 'ready')}
            {label(x, 153, 'app=cedar')}
            {label(x, 177, i ? 'Unready' : 'Ready · 8080')}
          </g>
        ))}
      </g>
    </>
  );
}

export function Location({ data = storage('West', false, 20) }) {
  const { reader, fits, oldSize, empty } = data;
  const together = empty && reader === 'East';
  const oldX = together ? 57 : 102;
  const readerX = reader === 'West' ? 297 : together ? 149 : 102;
  return (
    <>
      {['East', 'West'].map((name, i) => (
        <g key={name}>
          {zone(10 + 195 * i, 10, 185, 236)}
          {label(102 + 195 * i, 34, name)}
        </g>
      ))}
      {pod(readerX, 72, 'R', fits ? 'placed' : 'waiting')}
      {fits ? (
        <>
          {arrow(readerX, 98, readerX, 135)}
          {check(readerX + 30, 117)}
        </>
      ) : (
        <>
          {arrow(readerX, 98, 212, 117)}
          {line('M189 121L102 136', c.axis, '4 4')}
          {check(200, 119, false)}
        </>
      )}
      {disc(oldX, 161)}
      {label(oldX, 206, 'Old · index', c.ink, 'middle', 14)}
      {label(oldX, 230, oldSize + ' GiB')}
      {empty && (
        <>
          {disc(readerX, 161, c.secondary)}
          {label(readerX, 206, 'New · empty', c.ink, 'middle', 14)}
          {label(readerX, 230, '10 GiB')}
        </>
      )}
    </>
  );
}

export function Restore({ later = false }) {
  // Use the same 10:00–10:23 scale for both drills, including the whole ten-minute age window.
  const at = (minute) => 45 + (310 * minute) / 23;
  const copy = later ? 5 : 0;
  const end = later ? 23 : 20;
  const x = at(12);
  return (
    <>
      {line('M45 84H355')}
      {arrow(x - 4, 57, at(copy), 57, c.violet)}
      {arrow(x + 4, 57, at(end), 57, c.secondary)}
      {label((x + at(copy)) / 2, 37, 12 - copy + ' min old', c.violet)}
      {label((x + at(end)) / 2, 37, end - 12 + ' min', c.secondary)}
      {['Copy', 'Loss', later ? 'Verified' : 'Reopen'].map((s, i) => {
        const position = [at(copy), x, at(end)][i];
        return (
          <g key={s}>
            {dot(position, 84, [c.violet, c.danger, c.secondary][i], 7)}
            {label(position, 116, ['10:0' + (later ? 5 : 0), '10:12', later ? '10:23' : '10:20'][i])}
            {label(position, 141, s)}
          </g>
        );
      })}
      {bar(at(2), 74, x - at(2), 20, c.primary, 0.08)}
      {label(200, 178, 'Age limit · 10 min before loss')}
    </>
  );
}

export const access = {
  'retained-name': [
    'One name across a replacement',
    'The client still calls Service cedar at the same address. Before replacement it reaches Pod A at 192.0.2.11. Afterwards Pod B answers at 192.0.2.14. These addresses are examples.',
    199,
    () => (
      <>
        {device(36, 96, 'laptop')}
        {label(36, 141, 'Client')}
        {arrow(63, 96, 123, 96)}
        {device(151, 96, 'router')}
        {label(151, 57, 'Service cedar')}
        {label(151, 141, 'Fixed address')}
        {['Before', 'After'].map((name, i) => (
          <g key={name} opacity={i ? 1 : 0.65}>
            {arrow(180, 96, 296, 40 + 96 * i)}
            {label(229, 32 + 113 * i, name)}
            {pod(323, 40 + 96 * i, i ? 'B' : 'A', 'ready')}
            {label(323, 82 + 96 * i, '192.0.2.' + (i ? 14 : 11))}
          </g>
        ))}
      </>
    ),
  ],
  'retained-index': [
    'What comes back after replacement?',
    'The scratch file belonged to the old Pod. The new Pod mounts the same lasting index. One of the two files returns.',
    204,
    () => (
      <>
        {zone(10, 12, 182, 98)}
        {zone(210, 12, 180, 98)}
        {label(101, 36, 'Old Pod')}
        {label(300, 36, 'Replacement')}
        {page(48, 73)}
        {check(61, 59, false)}
        {label(86, 80, 'Scratch', c.ink, 'start')}
        {pod(300, 72, 'B')}
        {line('M158 111L183 139', c.axis, '4 4')}
        {arrow(300, 112, 217, 143)}
        {disc(196, 163)}
        {label(239, 169, 'Index', c.violet, 'start')}
      </>
    ),
  ],
  'named-target': [
    'One connection, two port numbers',
    'The name lookup returns the Service address. The client uses port 80. The target name http refers to port 8080 on the selected Pod.',
    194,
    () => (
      <>
        {device(47, 112, 'laptop')}
        {command(38, 83, 38, 33)}
        {label(44, 26, 'Name lookup · cedar', c.primary, 'start')}
        {command(60, 34, 60, 83)}
        {arrow(74, 112, 193, 112)}
        {label(134, 99, 'cedar:80')}
        {device(220, 112, 'router')}
        {arrow(246, 112, 333, 112)}
        {label(289, 99, 'http')}
        {pod(356, 112, 'B')}
        {label(47, 159, 'Client')}
        {label(220, 159, 'Service')}
        {label(356, 159, ':8080')}
      </>
    ),
  ],
  'two-candidates': [
    'Two matches, one ready',
    'Both labels match. Only A is ready for normal forwarding. The lab starts with both ready so you can compare two different faults.',
    193,
    Candidates,
  ],
  'headless-lookup': [
    'What the name lookup returns',
    'The ordinary Service has one virtual address. For a headless Service the two ready Pod addresses come back directly. The client can choose a peer.',
    173,
    () => (
      <>
        {['Ordinary', 'Headless'].map((s, i) => (
          <g key={s}>
            {label(15, 47 + i * 81, s, c.ink, 'start')}
            {device(134, 42 + i * 81, 'laptop')}
            {arrow(231, 42 + i * 81, 162, 42 + i * 81, c.secondary)}
          </g>
        ))}
        {label(306, 47, '1 virtual address')}
        {[0, 1].map((i) => (
          <g key={i}>
            {label(306, 110 + i * 34, '192.0.2.' + (11 + i))}
            {line('M234 123l12 ' + (i ? 16 : -16), c.secondary)}
          </g>
        ))}
      </>
    ),
  ],
  'route-external-requests': [
    'Follow the path through the entrance',
    'The listener takes the request on 443. The host and path select cedar on port 80. Only one of two matching readers can answer on 8080.',
    305,
    () => <Candidates edge />,
  ],
  'gateway-split': [
    'One listener, two route owners',
    'The infrastructure team supplies a GatewayClass. The site team sets up a Gateway listening on port 443. Each application team attaches an HTTPRoute that points to its Service on port 80.',
    334,
    () => (
      <>
        {zone(9, 8, 382, 65, c.violet)}
        {label(104, 44, 'Infrastructure team')}
        {page(225, 40, c.violet)}
        {label(319, 45, 'GatewayClass')}
        {command(225, 74, 225, 99)}
        {zone(9, 101, 382, 66, c.primary)}
        {label(105, 139, 'Site team')}
        {device(225, 134, 'gateway')}
        {label(320, 139, 'Gateway · 443')}
        {zone(9, 192, 382, 132, c.secondary)}
        {label(200, 315, 'Application teams')}
        {['/catalogue', '/status'].map((path, i) => (
          <g key={path}>
            {arrow(225, 164, 105 + 190 * i, 205)}
            {page(105 + 190 * i, 230)}
            {label(105 + 190 * i, 272, 'HTTPRoute ' + path)}
            {arrow(126 + 190 * i, 230, 146 + 190 * i, 230)}
            {device(171 + 190 * i, 230, 'router')}
            {label(105 + 190 * i, 293, i ? 'status:80' : 'cedar:80')}
          </g>
        ))}
      </>
    ),
  ],
  'missing-turn': [
    'Only the outside request fails',
    'The listener still has /status. The /catalogue rule is missing. An internal client can still reach the Cedar Service.',
    198,
    () => (
      <>
        {device(45, 54, 'gateway')}
        {label(45, 96, 'Edge')}
        {arrow(72, 54, 321, 54)}
        {label(185, 40, '/status')}
        {label(353, 59, 'status')}
        {arrow(71, 69, 155, 109)}
        {check(165, 114, false)}
        {label(189, 99, '/catalogue')}
        {device(45, 147, 'laptop')}
        {label(45, 186, 'Inside')}
        {arrow(73, 147, 297, 147)}
        {label(348, 152, 'cedar:80')}
      </>
    ),
  ],
  'bind-persistent-data': [
    'The claim and the storage behind it',
    'A 10 GiB claim binds to one 20 GiB volume, 10 GiB above the minimum. The claim is inside cedar. The volume belongs to the cluster. The reader mounts the backing store.',
    223,
    () => (
      <>
        {zone(9, 10, 180, 201, c.primary, true)}
        {label(99, 34, 'cedar namespace')}
        {page(98, 79)}
        {label(98, 123, 'Claim · 10 GiB')}
        {line('M118 79H278', c.violet, '5 4')}
        {label(232, 67, 'Bound')}
        {page(300, 79, c.violet)}
        {label(300, 38, 'Volume · 20 GiB')}
        {command(300, 104, 300, 142)}
        {pod(98, 170, 'R')}
        {arrow(121, 170, 271, 170)}
        {label(232, 158, 'Mount')}
        {disc(300, 170)}
        {label(300, 213, 'Backing store')}
      </>
    ),
  ],
  'east-volume': [
    'Plenty of space in the wrong place',
    'Reader R must run in West. The existing disc attaches only in East. No node meets both rules. A fresh West disc could fit, but would start empty.',
    257,
    Location,
  ],
  'readers-share': [
    'Two mounts, one export',
    'Both readers mount the same 10 GiB index. The mounts and the storage server both restrict writes. Two readers do not double the stored data.',
    175,
    () => (
      <>
        {disc(200, 99)}
        {label(200, 146, 'Read-only export · 10 GiB')}
        {[53, 347].map((x, i) => (
          <g key={x}>
            {label(x, 23, i ? 'West' : 'East')}
            {pod(x, 66, i ? 'B' : 'A')}
            {arrow(x + (i ? -24 : 24), 70, i ? 229 : 171, 94)}
            {label(x, 117, 'Read only')}
          </g>
        ))}
      </>
    ),
  ],
  'reclaim-disc': [
    'What survives claim deletion?',
    'With Retain the volume is Released and still holds the index. An administrator must prepare it before a new claim can use it. With Delete the volume and disc are removed if the driver supports it.',
    255,
    () =>
      ['Retain', 'Delete'].map((name, i) => (
        <g key={name} transform={`translate(0 ${126 * i})`}>
          {label(200, 21, i ? 'Delete · if supported by the driver' : 'Retain · manual recovery')}
          {page(52, 63)}
          {check(66, 49, false)}
          {label(52, 111, 'Claim gone')}
          {command(81, 63, 171, 63)}
          {page(197, 63, c.violet)}
          {label(197, 111, i ? 'Volume gone' : 'Released')}
          {line('M216 63H308', c.axis, '4 3')}
          {disc(337, 63)}
          {i === 1 && (
            <>
              {check(211, 49, false)}
              {check(356, 49, false)}
            </>
          )}
          {label(337, 111, i ? 'Disc gone' : 'Index kept')}
        </g>
      )),
  ],
  'numbered-return': [
    'A replacement keeps its own claim',
    'Only db-1 is replaced. With the three claims retained, it returns to its own data. Keeping a name says nothing about recent writes.',
    195,
    () => (
      <>
        {[70, 200, 330].map((x, i) => (
          <g key={x}>
            {label(x, 24, i === 1 ? 'Recreated' : 'Unchanged')}
            {pod(x, 62, 'db-' + i)}
            {arrow(x, 88, x, 113)}
            {disc(x, 139)}
            {label(x, 184, 'Claim ' + i)}
          </g>
        ))}
      </>
    ),
  ],
  'earlier-restore': [
    'An eight-minute restore misses the data target',
    'This separate drill uses a 10:00 copy. It is 12 minutes old at failure, two minutes beyond the limit. Reopening takes eight minutes. The later site drill uses 10:05.',
    195,
    Restore,
  ],
};
