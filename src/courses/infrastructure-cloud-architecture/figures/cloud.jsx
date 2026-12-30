import React from 'react';
import { c, text, path, arrow, device, disc, dot, mark, bar, frame, tile, phone } from './parts.jsx';
import { zoneWork, reviewPlan, estimateCapacity, backlogAt } from '../labs/models.js';

function Responsibility({ full = false }) {
  const columns = full ? ['IaaS', 'PaaS', 'SaaS'] : ['Machine', 'Platform'];
  const rows = full ? ['Data choices', 'Code', 'System', 'Hardware'] : ['Application', 'System', 'Hardware'];
  return (
    <>
      {columns.map((s, i) => {
        const x = 119 + 90 * i;
        return (
          <g key={s}>
            {text(x + 43, 22, s)}
            {rows.map((_, j) => {
              const team = j < rows.length - 1 - i;
              return (
                <g key={j}>
                  {bar(x, 36 + j * 39, 86, 34, team ? c.primary : c.axis, 0.14)}
                  {text(x + 43, 59 + j * 39, team ? 'Team' : 'Provider', team ? c.primary : c.ink)}
                </g>
              );
            })}
            {path('M' + (x - 1) + ' ' + (33 + (rows.length - 1 - i) * 39) + 'h88', c.violet, '4 3', 3)}
          </g>
        );
      })}
      {rows.map((s, i) => (
        <g key={s}>{text(10, 59 + i * 39, s, c.ink, 'start')}</g>
      ))}
    </>
  );
}

export function Zones({ data = zoneWork('None', false) }) {
  const { lost, resilient, reachable } = data;
  return (
    <>
      {frame(6, 8, 388, 232)}
      {text(200, 31, 'Region')}
      {['A', 'B'].map((name, i) => {
        const x = 104 + 192 * i,
          failed = name === lost,
          queue = !i || resilient;
        return (
          <g key={name}>
            {frame(x - 88, 42, 176, 184, failed ? c.danger : c.axis)}
            {text(x, 65, 'Zone ' + name + (failed ? ' · lost' : ''), failed ? c.danger : c.ink)}
            {[0, 1, 2].map((j) => {
              const px = x + 52 * (j - 1);
              return (
                <g key={j}>
                  {path(
                    'M' + px + ' 162L' + (queue ? x : 104) + ' 110',
                    !failed && reachable ? c.secondary : c.axis,
                    !failed && reachable ? undefined : '4 4',
                  )}
                  {device(px, 183, 'server', failed ? c.axis : c.primary)}
                  {failed && mark(px, 183, false)}
                </g>
              );
            })}
            {queue ? (
              <>
                {bar(x - 42, 83, 84, 28, failed ? c.axis : c.violet)}
                {text(x, 103, 'Queue')}
                {failed && mark(x + 42, 85, false)}
              </>
            ) : (
              !reachable && (
                <>
                  {frame(x - 56, 83, 112, 28, c.axis, '4 3')}
                  {text(x, 103, 'Proposed')}
                </>
              )
            )}
          </g>
        );
      })}
    </>
  );
}

export function Plan({ data = reviewPlan('New', true, false) }) {
  const { route, replace, tiles, copied } = data;
  return (
    <>
      {device(47, 108, 'laptop')}
      {text(47, 154, 'Client')}
      {['Old', 'New'].map((s, i) => (
        <g key={s}>
          {path(
            'M73 108L147 ' + (45 + 126 * i) + 'L224 108',
            route === s ? c.accent : c.axis,
            route === s ? undefined : '5 4',
            route === s ? 3 : 1.6,
          )}
          {device(147, 45 + i * 126, 'router', route === s ? c.accent : c.axis)}
          {text(147, i ? 214 : 18, s + ' route')}
        </g>
      ))}
      {device(224, 108)}
      {text(224, 154, 'App')}
      {arrow(250, 108, 310, replace ? 167 : 53)}
      {disc(335, 46, replace ? c.axis : c.violet)}
      {text(335, 91, 'Original · 12')}
      {replace && mark(335, 46, false)}
      {disc(335, 171, replace ? c.violet : c.axis)}
      {text(335, 216, replace ? 'New · ' + tiles : copied ? 'Copy · 12' : 'No copy')}
    </>
  );
}

function Drain() {
  const state = estimateCapacity(140, 30, 4),
    x = (t) => 99 + 4.5 * t;
  return (
    <>
      {text(13, 24, 'Jobs/s', c.ink, 'start')}
      {path('M99 40V113H370')}
      {path('M99 95H234V48H369', c.primary, undefined, 3)}
      {path('M99 76H369', c.accent, '6 3', 2.5)}
      {text(89, 100, 100, c.ink, 'end')}
      {text(89, 81, 140, c.accent, 'end')}
      {text(89, 53, 200, c.ink, 'end')}
      {text(165, 54, 'Capacity', c.primary)}
      {text(301, 102, 'Arrivals', c.accent)}
      {text(12, 144, 'Waiting', c.ink, 'start')}
      {path('M99 154V235H369')}
      {path('M234 113V128M234 158V235', c.axis, '4 4')}
      {path('M99 235L234 161L324 235H369', c.secondary, undefined, 3)}
      {[0, 30, 50, 60].map((t) => (
        <g key={t}>
          {dot(x(t), 235 - (backlogAt(t, 140, 30, state) * 74) / 1200, c.secondary)}
          {text(x(t), 259, t)}
        </g>
      ))}
      {text(234, 148, '1,200 jobs')}
      {text(89, 240, 0, c.ink, 'end')}
      {text(212, 285, 'Elapsed seconds')}
    </>
  );
}

function Cluster({ lost = false }) {
  return (
    <>
      {text(91, 26, lost ? 'Zone A lost' : 'Scheduler')}
      {device(235, 26, 'laptop')}
      {text(293, 31, 'Client')}
      {arrow(235, 52, 235, 69)}
      {text(235, 88, 'Service · tiles')}
      {!lost && (
        <>
          {arrow(91, 35, 91, 72, c.violet, '5 4')}
          {text(91, 93, 'Assign node')}
          {arrow(60, 103, 60, 165, c.violet, '5 4')}
        </>
      )}
      {[100, 300].map((x, i) => (
        <g key={i}>
          {frame(x - 88, 134, 176, 136, !i && lost ? c.danger : c.axis)}
          {text(x + 20, 156, i ? 'Zone B' : 'Zone A')}
          {frame(x - 81, 165, 162, 97, !i && lost ? c.muted : c.primary)}
          {text(x + (i ? 30 : -41), 187, 'Node', !i && lost ? c.muted : c.primary)}
          {!i && !lost && device(113, 184, 'server', c.violet)}
          {[0, 1].map((j) => (
            <g key={j}>
              {frame(
                x - 75 + 80 * j,
                210,
                68,
                44,
                (i && j) || (!i && lost) ? c.axis : c.primary,
                (i && j) || (!i && lost) ? '4 4' : undefined,
              )}
              {text(
                x - 41 + 80 * j,
                238,
                i && j ? 'Free' : !i && lost ? 'Lost' : 'Pod ' + (2 * i + j + 1),
                !i && lost ? c.muted : c.ink,
              )}
              {!i && lost && mark(x - 14 + 80 * j, 212, false)}
            </g>
          ))}
          {!i && lost && mark(170, 152, false)}
        </g>
      ))}
      {!lost && (
        <>
          {arrow(125, 197, 139, 209, c.violet, '5 3')}
          {text(161, 195, 'Start', c.violet, 'middle', 13)}
        </>
      )}
      {path('M235 95V111H259', c.accent)}
      {arrow(259, 111, 259, 209)}
    </>
  );
}

export const cloud = {
  'patch-seam': [
    'Who patches each layer?',
    'The team maintains the application and operating system on this rented machine. On the managed platform the provider patches the system. Check the actual service agreement.',
    167,
    Responsibility,
  ],
  'failed-journey': [
    'A known address and a closed gate',
    'The name lookup and route succeed. A filter stops the request before the server. Its health remains unknown from this attempt.',
    154,
    () => (
      <>
        {phone(34, 69)}
        {arrow(55, 69, 117, 69)}
        {device(144, 69, 'router')}
        {arrow(171, 69, 226, 69)}
        {device(249, 69, 'firewall', c.danger)}
        {mark(249, 69, false)}
        {path('M276 69H335', c.axis, '4 4')}
        {device(360, 69, 'server', c.axis)}
        {['Name', 'Route', 'Filter', 'Unseen'].map((s, i) => (
          <g key={s}>{text(37 + 107 * i, 125, s)}</g>
        ))}
        {mark(34, 25, true)}
        {mark(144, 25, true)}
      </>
    ),
  ],
  'pooled-hours': [
    'How much capacity was rented?',
    'The team uses two, five and two workers for one hour each. The meter records nine worker-hours. The other places return to the shared pool.',
    198,
    () => (
      <>
        {[2, 5, 2].map((n, i) => (
          <g key={i}>
            {text(9, 42 + 60 * i, 'Hour ' + (i + 1), c.ink, 'start')}
            {Array.from({ length: 6 }, (_, j) => (
              <g key={j}>{device(98 + j * 52, 37 + i * 60, 'server', j < n ? c.primary : c.axis)}</g>
            ))}
            {text(383, 42 + i * 60, n)}
          </g>
        ))}
      </>
    ),
  ],
  'service-seam': [
    'What stays with the team?',
    'In these examples the team owns three, two and one of the decisions shown. It still chooses which data to supply when the provider operates the whole application.',
    205,
    () => <Responsibility full />,
  ],
  'hybrid-crossing': [
    'One approved crossing',
    'Only a checked map tile moves from the private cloud to public workers. Zero raw files cross. The permission to move data is separate from software maintenance.',
    183,
    () => (
      <>
        {frame(10, 12, 167, 157)}
        {frame(223, 12, 167, 157, c.violet, '5 4')}
        {text(93, 38, 'Private cloud')}
        {text(307, 38, 'Public cloud')}
        {disc(56, 79)}
        {text(122, 85, 'Raw')}
        {mark(169, 79, false)}
        {tile(56, 137)}
        {arrow(81, 137, 278, 137)}
        {mark(203, 137, true)}
        {device(310, 137)}
        {text(311, 96, 'Worker')}
      </>
    ),
  ],
  'queue-map': [
    'Six workers depend on one queue',
    'Three workers in each zone fetch jobs from the queue in A. All six paths lead to the same place.',
    253,
    Zones,
  ],
  'orphan-workers': [
    'Running without work',
    'Zone B keeps three machines. None can get fresh jobs. The dashed proposal would need a tested way to keep the queue available after losing A.',
    253,
    () => <Zones data={zoneWork('A', false)} />,
  ],
  'edge-return': [
    'One cache hit saves one trip',
    'Two requests reach the nearby cache. The hit returns a stored tile. Only the miss travels to the origin. The lower arrows carry replies.',
    199,
    () => (
      <>
        {['Hit', 'Miss'].map((s, i) => (
          <g key={s} transform={'translate(0 ' + i * 99 + ')'}>
            {phone(36, 51)}
            {arrow(58, 41, 174, 41)}
            {arrow(174, 64, 58, 64, c.secondary)}
            {text(113, 28, s)}
            {tile(200, 51)}
            {text(200, 93, 'Cache')}
            {i === 1 && (
              <>
                {arrow(224, 41, 326, 41)}
                {arrow(326, 64, 224, 64, c.secondary)}
              </>
            )}
            {device(355, 50, 'server', i ? c.primary : c.axis)}
            {text(355, 93, 'Origin')}
          </g>
        ))}
      </>
    ),
  ],
  'return-gate': [
    'Check the way back',
    'The subnet list allows the incoming packet. With no matching return rule, the default denial blocks the reply. This list remembers no connection state.',
    180,
    () => (
      <>
        {frame(194, 12, 196, 154, c.violet, '5 4')}
        {text(295, 34, 'Subnet')}
        {phone(40, 91)}
        {device(342, 91)}
        {arrow(64, 71, 313, 71)}
        {mark(194, 71, true)}
        {text(120, 56, 'Inbound')}
        {arrow(313, 115, 205, 115, c.secondary)}
        {mark(194, 115, false)}
        {text(257, 144, 'Return')}
        {path('M181 115H64', c.axis, '4 4')}
      </>
    ),
  ],
  'subnet-scope': [
    'Two zones inside each region',
    'This Amazon Web Services subnet belongs to one zone. A Google Cloud regional subnet can serve resources in either pictured zone.',
    191,
    () => (
      <>
        {['AWS', 'Google Cloud'].map((name, i) => (
          <g key={name} transform={'translate(' + i * 196 + ' 0)'}>
            {frame(8, 9, 188, 171)}
            {text(102, 33, name + ' region')}
            {[54, 148].map((x, j) => (
              <g key={x}>
                {frame(x - 37, 46, 74, 112, c.axis, '4 3')}
                {text(x, 69, 'Zone ' + 'AB'[j])}
                {device(x, 106)}
              </g>
            ))}
            {bar(19, 82, i ? 166 : 70, 60, c.secondary, 0.13)}
            {text(i ? 101 : 54, 174, 'Subnet', c.secondary)}
          </g>
        ))}
      </>
    ),
  ],
  'worker-evidence': [
    'Three results to check',
    'The worker reads approved inputs and writes results. Its attempt to read raw files is denied as intended. All three outcomes match the policy.',
    191,
    () => (
      <>
        {device(42, 92)}
        {text(42, 138, 'Worker')}
        {['Read input', 'Read raw', 'Write result'].map((s, i) => (
          <g key={s}>
            {i === 1 ? (
              <>
                {arrow(68, 92, 186, 94, c.danger)}
                {path('M210 94H230', c.axis, '4 4')}
              </>
            ) : (
              arrow(68, 92, 219, 33 + i * 61)
            )}
            {mark(198, i === 1 ? 94 : 21 + 72 * i, i !== 1)}
            {disc(247, 33 + i * 61)}
            {text(282, 38 + i * 61, s, c.ink, 'start')}
          </g>
        ))}
      </>
    ),
  ],
  'late-workers': [
    'Sixty worker-seconds of delay',
    'The target rises from two to four at zero seconds. Two workers are missing for 30 seconds. The shaded area is 2 × 30 = 60 worker-seconds.',
    200,
    () => (
      <>
        {bar(113, 52, 180, 70, c.warning, 0.14)}
        {path('M49 122H113V52H376', c.violet, '5 4', 3)}
        {path('M49 122H293V52H376', c.primary, undefined, 3)}
        {text(46, 28, 'Workers')}
        {text(25, 57, 4)}
        {text(25, 127, 2)}
        {text(199, 34, 'Desired', c.violet)}
        {text(200, 95, '60 worker-s')}
        {text(326, 122, 'Ready', c.primary)}
        {text(113, 151, '0')}
        {text(293, 151, '30')}
        {text(200, 182, 'Elapsed seconds')}
      </>
    ),
  ],
  'requested-version': [
    'Which worker still has the old version?',
    'Two running copies match v2. The third still runs v1. The recorded version alone cannot prove completion.',
    146,
    () => (
      <>
        {text(70, 69, 'Target v2')}
        {[160, 246, 332].map((x, i) => (
          <g key={x}>
            {device(x, 62)}
            {text(x, 111, i === 2 ? 'v1' : 'v2')}
            {mark(x + 29, 39, i !== 2)}
          </g>
        ))}
        <circle cx={332} cy={72} r={50} fill="none" stroke={c.danger} strokeWidth="2" />
      </>
    ),
  ],
  'target-load': [
    'Plan below full speed',
    'At 70% of 50 jobs/s, each worker takes 35 jobs/s of planned load and leaves 15 jobs/s spare. Four workers cover 140 jobs/s.',
    161,
    () => (
      <>
        {[56, 152, 248, 344].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy="60" r="35" fill="none" stroke={c.grid} strokeWidth="10" />
            <circle
              cx={x}
              cy="60"
              r="35"
              fill="none"
              stroke={c.primary}
              strokeWidth="10"
              pathLength="100"
              strokeDasharray="70 30"
              transform={'rotate(-90 ' + x + ' 60)'}
            />
            {text(x, 65, '35/50')}
            {text(x, 129, 'Worker ' + (i + 1))}
          </g>
        ))}
      </>
    ),
  ],
  'storm-drain': [
    'The queue peaks when the workers arrive',
    'At 140 arrivals/s and 100 completions/s, 40 jobs join the queue each second. At 30 seconds capacity reaches 200 jobs/s. The spare 60 jobs/s clear 1,200 jobs in 20 seconds.',
    299,
    Drain,
  ],
  'provision-config': [
    'One drive, two operations',
    'Drive A is attached in both cases. Mounting gives its filesystem a folder path that programs can open. Only the second app reaches drive A through /tiles.',
    215,
    () => (
      <>
        {['Attached', 'Mounted'].map((s, i) => (
          <g key={s} transform={'translate(' + i * 199 + ' 0)'}>
            {frame(10, 12, 181, 191)}
            {text(100, 36, s)}
            {device(47, 71, 'chip')}
            {text(47, 110, 'App')}
            {arrow(70, 71, 112, 71)}
            {text(148, 77, '/tiles')}
            {i ? (
              arrow(148, 87, 148, 135, c.secondary)
            ) : (
              <>
                {path('M148 87V101', c.danger)}
                {mark(148, 111, false)}
                {path('M148 122V136', c.axis, '4 4')}
              </>
            )}
            {device(47, 153)}
            {path('M65 153H130', c.primary)}
            {disc(148, 153)}
            {text(47, 189, 'Host')}
            {text(148, 189, 'Drive A')}
          </g>
        ))}
      </>
    ),
  ],
  'plan-surprise': [
    'A second change hides in the plan',
    'The proposed route reaches the same app. Replacing the original volume with an empty one also changes the visible tile count from twelve to zero.',
    234,
    Plan,
  ],
  'kernel-pair': [
    'Count the operating system kernels',
    'The two ordinary containers share one host kernel. Each virtual machine runs a separate guest kernel. The diagram counts guest kernels on the right.',
    164,
    () => (
      <>
        {['Containers', 'Virtual machines'].map((s, i) => (
          <g key={s} transform={'translate(' + i * 199 + ' 0)'}>
            {text(101, 26, s)}
            {[57, 145].map((x, j) => (
              <g key={x}>
                {frame(x - 40, 44, 80, 44, c.primary)}
                {text(x, 72, 'App ' + (j + 1))}
                {!!i && (
                  <>
                    {bar(x - 40, 98, 80, 39, c.violet)}
                    {text(x, 123, 'Kernel')}
                  </>
                )}
              </g>
            ))}
            {!i && (
              <>
                {bar(17, 98, 168, 39, c.secondary)}
                {text(101, 123, 'Shared kernel')}
              </>
            )}
          </g>
        ))}
      </>
    ),
  ],
  'containers-and-orchestration': [
    'Three Pods across four places',
    'The scheduler assigns the second Pod to the node in zone A and the node starts it. Dashed arrows show those actions. A client’s request follows the Service to a ready Pod in B.',
    277,
    Cluster,
  ],
  'surviving-endpoint': [
    'The name stays, two endpoints disappear',
    'Only Pod 3 in zone B survives. Its node has one free spot. That leaves room to replace one of the two lost Pods.',
    277,
    () => <Cluster lost />,
  ],
  'single-build': [
    'One build with two sets of settings',
    'Both environments use the image identified by digest D. Test settings T and live settings L arrive separately.',
    179,
    () => (
      <>
        {bar(14, 50, 76, 60, c.violet)}
        {text(52, 87, 'D')}
        {text(52, 140, 'Image')}
        {text(350, 21, 'Settings', c.violet)}
        {['Test', 'Live'].map((s, i) => (
          <g key={s}>
            {arrow(94, 82, 206, 42 + 87 * i, c.primary)}
            {device(235, 42 + 87 * i)}
            {text(235, 82 + 87 * i, s + ' · D')}
            {arrow(333, 42 + 87 * i, 263, 42 + 87 * i, c.violet, '4 4')}
            {text(356, 48 + 87 * i, i ? 'L' : 'T')}
          </g>
        ))}
      </>
    ),
  ],
  'mixed-readers': [
    'One table during a staged release',
    'The solid paths show what each worker in the mixed group tries to read. Both v1 workers need the deleted column. Only v2 can read everything it needs. Rolling back the programs cannot bring back that column.',
    245,
    () => (
      <>
        {['Start', 'Mixed', 'Updated'].map((s, i) => (
          <g key={s}>
            {text(70 + 131 * i, 25, s)}
            {[0, 1, 2].map((j) => (
              <g key={j}>
                {bar(12 + 131 * i + 40 * j, 45, 36, 39, (i === 1 ? j > 0 : i === 0) ? c.primary : c.secondary)}
                {text(30 + i * 131 + 40 * j, 69, (i === 1 ? j > 0 : i === 0) ? 'v1' : 'v2')}
              </g>
            ))}
          </g>
        ))}
        {arrow(161, 86, 101, 172, c.secondary)}
        {[201, 241].map((x, i) => (
          <g key={x}>
            {arrow(x, 86, x + 58, 147, c.primary)}
            {mark(x + 65, 155, false)}
            {path('M' + (x + 73) + ' 163l9 10', c.axis, '3 3')}
          </g>
        ))}
        {text(56, 123, 'Reads', c.secondary)}
        {text(343, 123, 'Blocked', c.danger)}
        {bar(14, 175, 190, 48, c.secondary, 0.12)}
        {text(109, 204, 'Kept columns')}
        {bar(204, 175, 182, 48, c.danger, 0.12)}
        {text(281, 204, 'Old column')}
        {mark(363, 198, false)}
      </>
    ),
  ],
};
