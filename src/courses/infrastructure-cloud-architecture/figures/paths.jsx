import React from 'react';
import { c, text, path, arrow, device, disc, mark, bar, frame, tile } from './parts.jsx';

function ZoneScope() {
  return (
    <>
      {text(55, 22, 'A lost', c.danger)}
      {text(158, 22, 'B live', c.secondary)}
      {text(299, 22, 'Who switches?')}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={'translate(0 ' + (i * 94 + 27) + ')'}>
          {text(
            10,
            20,
            ['One zonal resource', 'Zone-redundant service', 'Separate zonal resources'][i],
            c.ink,
            'start',
          )}
          {frame(9, 29, 92, 58, c.danger, '4 4')}
          {frame(112, 29, 92, 58)}
          {i === 1 && bar(26, 36, 161, 44, c.violet, 0.12)}
          {device(55, 58, 'server', c.muted)}
          {mark(55, 58, false)}
          {i > 0 && (
            <>
              {device(158, 58)}
              {mark(187, 58, true)}
            </>
          )}
          {i === 0 && text(158, 63, 'Empty', c.muted)}
          {text(222, 53, ['No second copy', 'Usually Microsoft', 'Your team'][i], c.ink, 'start')}
          {text(
            222,
            77,
            ['Unavailable', 'Switches to B', 'Must redirect'][i],
            i === 0 ? c.danger : i === 1 ? c.secondary : c.violet,
            'start',
          )}
        </g>
      ))}
    </>
  );
}

function Prefix() {
  return (
    <>
      {text(135, 23, '24 fixed bits')}
      {text(321, 23, '8 variable bits')}
      {['10', '1', '2', '0 to 255'].map((n, i) => (
        <g key={n}>
          {bar(14 + 82 * i, 37, i === 3 ? 127 : 78, 39, i === 3 ? c.secondary : c.primary)}
          {text(i === 3 ? 324 : 53 + 82 * i, 62, n)}
        </g>
      ))}
      {text(200, 103, '10.1.2.0 through 10.1.2.255')}
      {frame(10, 120, 380, 68)}
      {text(106, 143, 'Destination')}
      {text(106, 173, '10.1.2.0/24', c.primary)}
      {path('M192 121V187')}
      {text(287, 143, 'Send via')}
      {text(287, 173, 'Peering link')}
      {['10.1.2.17', '10.1.3.17'].map((addr, i) => (
        <g key={addr} transform={'translate(0 ' + (219 + 42 * i) + ')'}>
          {text(77, 5, addr, i ? c.danger : c.primary)}
          {arrow(135, 0, 184, 0, i ? c.danger : c.secondary)}
          {mark(198, 0, !i)}
          {text(224, 5, i ? 'No match here' : 'Matches this row', c.ink, 'start')}
        </g>
      ))}
    </>
  );
}

function IdentityCheck() {
  return (
    <>
      {device(47, 70)}
      {text(47, 109, 'Worker')}
      {device(336, 70, 'server', c.violet)}
      {text(336, 109, 'Issuer')}
      {text(191, 22, '1 · Prove identity')}
      {arrow(68, 38, 313, 38, c.violet)}
      {arrow(313, 75, 68, 75, c.violet)}
      {text(191, 99, '2 · Temporary pass')}
      {path('M18 129H382', c.grid)}
      {text(200, 156, '3 · Storage checks each read')}
      {['Tile 17', 'Raw file'].map((item, i) => (
        <g key={item} transform={'translate(0 ' + (214 + 97 * i) + ')'}>
          {device(30, 0)}
          {path('M51 0H63', c.violet)}
          {frame(63, -15, 49, 30, c.violet)}
          {text(87, 5, 'Pass', c.violet)}
          {arrow(112, 0, 139, 0, c.violet)}
          {frame(141, -34, 117, 68, c.violet)}
          {text(153, -9, 'Identity', c.ink, 'start')}
          {mark(237, -14, true)}
          {text(153, 19, 'Role', c.ink, 'start')}
          {mark(237, 14, i === 0)}
          {i ? path('M261 0H315', c.axis, '4 4') : arrow(261, 0, 315, 0, c.secondary)}
          {text(340, -26, item)}
          {i ? disc(340, 0, c.muted) : tile(340, 0)}
          {text(340, 37, i ? 'Denied' : 'Allowed', i ? c.danger : c.secondary)}
        </g>
      ))}
    </>
  );
}

function Authority() {
  return (
    <>
      {['Deploy identity', 'Worker identity'].map((identity, i) => (
        <g key={identity} transform={'translate(0 ' + (i * 149 + 3) + ')'}>
          {frame(9, 11, 136, 125, c.violet)}
          {path('M65 19H89', c.violet, undefined, 4)}
          {device(77, 60, i ? 'server' : 'laptop')}
          {text(77, 103, identity)}
          {['Change version', 'Read input'].map((action, j) => {
            const pass = i === j;
            const y = 42 + 65 * j;
            return (
              <g key={action}>
                {arrow(145, y, 180, y, pass ? c.secondary : c.danger)}
                {mark(194, y, pass)}
                {path('M207 ' + y + 'H221', pass ? c.secondary : c.axis, pass ? undefined : '4 4')}
                {j ? disc(242, y) : device(242, y)}
                {text(268, y - 15, action, c.ink, 'start')}
                {text(268, y + 5, j ? 'Data plane' : 'Control plane', c.violet, 'start', 14)}
                {text(268, y + 25, pass ? 'Allowed' : 'Denied', pass ? c.secondary : c.danger, 'start', 14)}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

function Drift() {
  return (
    <>
      {['Target · 3', 'Recorded · 3', 'Live · 2'].map((name, i) => (
        <g key={name} transform={'translate(' + (i * 131 + 6) + ' 0)'}>
          {text(62, 24, name)}
          {[0, 1, 2].map((j) => (
            <g key={j}>
              {device(24 + j * 38, 57, 'server', i === 2 && j === 2 ? c.axis : c.primary)}
              {i === 2 && j === 2 && mark(100, 57, false)}
            </g>
          ))}
        </g>
      ))}
      {path('M68 80V89H330V80', c.danger)}
      {text(199, 112, 'Drift · one server missing', c.danger)}
      {['Compare with target', 'Always create 3'].map((label, i) => (
        <g key={label} transform={'translate(0 ' + (153 + 84 * i) + ')'}>
          {text(10, 0, label, c.ink, 'start')}
          {text(10, 26, i ? 'Add three' : 'Add one', c.violet, 'start')}
          {arrow(127, 21, 182, 21, c.violet)}
          {Array.from({ length: i ? 5 : 3 }, (_, j) => (
            <g key={j}>{device(208 + j * 41, 21, 'server', j < 2 ? c.primary : c.violet)}</g>
          ))}
          {text(288, 61, i ? '2 + 3 = 5' : '2 + 1 = 3')}
        </g>
      ))}
    </>
  );
}

export const paths = {
  'zone-scope': [
    'Three Azure designs after zone A fails',
    'In this two-zone sketch a single zonal resource goes down. Microsoft usually handles failover within a zone-redundant service. With separate zonal resources your team must arrange the switch to B.',
    317,
    ZoneScope,
  ],
  'route-prefix': [
    'Which destination matches this route?',
    'The first three numbers must be 10, 1 and 2. The range contains 256 addresses, some reserved by the provider. Only 10.1.2.17 matches this row. Another row could carry 10.1.3.17.',
    286,
    Prefix,
  ],
  'identity-check': [
    'One worker makes two requests',
    'The issuer gives the worker a temporary pass. Storage accepts the worker’s identity on both requests. It then checks the role. The role allows the worker to read tile 17 and denies access to the raw file.',
    365,
    IdentityCheck,
  ],
  'two-identities': [
    'Which identity can change the version?',
    'Changing the version is a control plane action. Only the deployment identity can do it here. Reading the input is a data plane action. Only the worker has permission to read it.',
    305,
    Authority,
  ],
  'drift-count': [
    'What happens when one server disappears?',
    'The target is three servers. The previous record still shows three, but only two are running. Comparing the live count with the target adds one. A script that always creates three leaves five. A script can also check first.',
    313,
    Drift,
  ],
};
