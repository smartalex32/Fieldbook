import React from 'react';
import { Box, c, data, Drum, fault, Frame, image, kernel, Label, Lock, Mark, neutral, Route, run, Tag } from './parts.jsx';

export function DeliveryPipeline() {
  const environment = (x, name, tone, settings) => <g>
    <Frame x={x} y={190} w={180} h={124} tone={tone} label={name} dash="0" />
    <rect x={x + 12} y={214} width={156} height={30} rx="5" fill={image} fillOpacity="0.14" stroke={image} strokeWidth="1.6" />
    <Label x={x + 90} y={234} size={13} mono>@sha256:4f9a…</Label>
    {settings.map((setting, index) => <Label key={setting} x={x + 14} y={270 + index * 22} anchor="start" size={12.5} mono tone={c.ink} weight={550}>{setting}</Label>)}
  </g>;
  return <>
    <Box x={12} y={12} w={112} h={52} lines={['Commit', 'a1b2c3d']} mono />
    <Route points={[[124, 38], [142, 38]]} size={6} />
    <Box x={144} y={12} w={112} h={52} lines={['Test, build', 'CI runner']} />
    <Route points={[[256, 38], [274, 38]]} size={6} />
    <Drum x={276} y={6} w={112} h={62} lines={['Registry', 'push']} tone={image} />
    <Route points={[[332, 68], [332, 92]]} />
    <Box x={12} y={94} w={376} h={48} lines={['Image digest: exact content', 'pages@sha256:4f9a…c21']} mono strong />
    <Route points={[[100, 142], [100, 188]]} />
    <Route points={[[300, 142], [300, 188]]} />
    <Label x={200} y={172} size={14} tone={image} weight={700}>same digest</Label>
    {environment(12, 'STAGING', run, ['replicas: 1', 'DB_URL: staging-db'])}
    {environment(208, 'PRODUCTION', data, ['replicas: 3', 'DB_URL: prod-db'])}
    <Label x={200} y={340} size={13.5} tone={c.muted} weight={550}>A tag such as :latest can move. A digest cannot.</Label>
  </>;
}

export function ArtifactTrust() {
  const evidence = [
    [12, ['Inventory', 'SBOM', 'what is inside']],
    [142, ['Signature', 'signer identity', 'over the digest']],
    [272, ['Provenance', 'builder', 'source commit']],
  ];
  return <>
    <Box x={100} y={10} w={200} h={50} lines={['Published image', 'sha256:4f9a…c21']} mono strong />
    <Route points={[[150, 60], [150, 76], [70, 76], [70, 94]]} size={7} />
    <Route points={[[200, 60], [200, 94]]} size={7} />
    <Route points={[[250, 60], [250, 76], [330, 76], [330, 94]]} size={7} />
    {evidence.map(([x, lines], index) => <g key={lines[0]}>
      <Box x={x} y={96} w={116} h={74} lines={lines} tone={index === 1 ? run : image} />
      <Route points={[[x + 58, 170], [x + 58, 214]]} tone={data} size={7} />
      <Mark x={x + 58} y={192} kind="ok" size={5.5} />
    </g>)}
    <Lock x={247} y={106} size={0.8} />
    <Box x={12} y={216} w={376} h={50} lines={['Release policy at admission', 'all three must match this digest']} tone={data} strong />
    <Route points={[[140, 266], [140, 296]]} tone={run} />
    <Box x={40} y={298} w={200} h={46} lines={['Deploy to cluster']} tone={run} strong />
    <Route points={[[326, 266], [326, 296]]} tone={fault} dash="4 3" />
    <Box x={264} y={298} w={124} h={46} lines={['Reject', 'missing or wrong']} tone={fault} dash="5 3" />
  </>;
}

export function OperatorsGitOps() {
  return <>
    <Drum x={12} y={8} w={130} h={60} lines={['Git repo', 'reviewed']} tone={image} />
    <Route points={[[142, 38], [158, 38]]} size={6} />
    <Box x={160} y={14} w={228} h={48} lines={['Render', 'Helm chart or Kustomize']} />
    <Route points={[[274, 62], [274, 96]]} />
    <Box x={100} y={98} w={200} h={50} lines={['GitOps agent', 'pull · diff · apply']} strong />
    <Route points={[[170, 148], [170, 186]]} />
    <Label x={162} y={172} anchor="end" size={13.5} tone={image} weight={600}>apply</Label>
    <Route points={[[230, 186], [230, 150]]} tone={c.muted} dash="4 3" />
    <Label x={238} y={172} anchor="start" size={13.5} tone={c.muted} weight={600}>observe drift</Label>
    <Box x={100} y={188} w={200} h={48} lines={['Cluster API', 'live objects']} tone={neutral} />
    <Frame x={6} y={256} w={388} h={128} tone={run} label="OPERATOR LOOP" />
    <Route points={[[140, 236], [140, 282]]} tone={run} />
    <Box x={20} y={284} w={160} h={50} lines={['Database CR', 'spec: 3 replicas']} tone={run} mono />
    <Route points={[[180, 309], [218, 309]]} tone={run} dash="4 3" size={7} />
    <Box x={220} y={284} w={160} h={50} lines={['Operator', 'domain logic']} tone={run} strong />
    <Route points={[[280, 284], [280, 238]]} tone={run} />
    <Label x={288} y={251} anchor="start" size={13.5} tone={run} weight={600}>act via API</Label>
    <Label x={200} y={364} size={13.5} tone={c.muted} weight={550}>StatefulSet, failover order, backups</Label>
  </>;
}

export function ServiceMesh() {
  return <>
    <Box x={80} y={10} w={240} h={48} lines={['Mesh control plane', 'certificates · routing rules']} tone={kernel} strong />
    <Route points={[[150, 58], [150, 80], [96, 80], [96, 124]]} tone={kernel} dash="4 3" size={7} />
    <Route points={[[250, 58], [250, 80], [304, 80], [304, 124]]} tone={kernel} dash="4 3" size={7} />
    <Label x={200} y={94} size={13} tone={c.muted} weight={550}>config + certs</Label>
    <Frame x={6} y={100} w={180} h={174} tone={image} label="PAGES POD" />
    <Frame x={214} y={100} w={180} h={174} tone={run} label="RENDERER POD" />
    <Box x={18} y={126} w={156} h={50} lines={['Sidecar proxy', 'identity, policy']} tone={kernel} />
    <Box x={226} y={126} w={156} h={50} lines={['Sidecar proxy', 'identity, policy']} tone={kernel} />
    <Box x={18} y={216} w={156} h={44} lines={['pages app', 'calls renderer']} strong />
    <Box x={226} y={216} w={156} h={44} lines={['renderer app']} tone={run} strong />
    <Route points={[[96, 216], [96, 178]]} />
    <Label x={90} y={200} anchor="end" size={13} tone={c.muted}>outbound</Label>
    <Route points={[[174, 151], [226, 151]]} tone={run} width={3} size={8} />
    <Lock x={200} y={134} />
    <Label x={200} y={174} size={13} mono tone={run} weight={700}>mTLS</Label>
    <Route points={[[304, 176], [304, 214]]} tone={run} />
    <Label x={312} y={200} anchor="start" size={13} tone={c.muted}>inbound</Label>
    <Label x={200} y={298} size={13.5} tone={c.muted} weight={550}>Sidecar mode. Ambient mode uses a</Label>
    <Label x={200} y={316} size={13.5} tone={c.muted} weight={550}>node-level tunnel instead.</Label>
  </>;
}

export function IsolationOptions() {
  return <>
    <Tag y={18} tone={image}>CONTAINER</Tag>
    <Tag x={208} y={18} tone={kernel}>VM-BACKED</Tag>
    <Box x={12} y={26} w={180} h={44} lines={['Container app']} strong />
    <Route points={[[36, 70], [36, 236]]} width={2.4} />
    <Label x={48} y={110} anchor="start" size={13.5} tone={c.muted} weight={550}>system calls go</Label>
    <Label x={48} y={127} anchor="start" size={13.5} tone={c.muted} weight={550}>straight to the</Label>
    <Label x={48} y={144} anchor="start" size={13.5} tone={c.muted} weight={550}>host kernel</Label>
    <line x1={12} x2={192} y1={176} y2={176} stroke={fault} strokeWidth="1.8" strokeDasharray="6 4" />
    <Label x={48} y={196} anchor="start" size={13} tone={fault} weight={650}>namespaces + cgroups</Label>
    <Box x={208} y={26} w={180} h={44} lines={['VM-backed app']} tone={kernel} strong />
    <Route points={[[240, 70], [240, 92]]} tone={kernel} size={7} />
    <Box x={208} y={94} w={180} h={42} lines={['Guest kernel']} tone={kernel} />
    <line x1={208} x2={388} y1={150} y2={150} stroke={fault} strokeWidth="1.8" strokeDasharray="6 4" />
    <Label x={252} y={169} anchor="start" size={13} tone={fault} weight={650}>hardware</Label>
    <Label x={252} y={186} anchor="start" size={13} tone={fault} weight={650}>virtualisation</Label>
    <Route points={[[240, 136], [240, 188]]} tone={kernel} size={7} />
    <Box x={208} y={190} w={180} h={32} lines={['Virtual hardware']} tone={kernel} />
    <Route points={[[240, 222], [240, 237]]} tone={kernel} size={6} />
    <Box x={12} y={238} w={376} h={46} lines={['Host kernel', 'runs containers and the hypervisor']} tone={kernel} strong />
    <Route points={[[200, 284], [200, 302]]} tone={neutral} size={7} />
    <Box x={12} y={304} w={376} h={40} lines={['Physical hardware']} tone={neutral} />
  </>;
}
