import React from 'react';
import { Box, c, data, Drum, fault, Frame, image, Label, Mark, Route, run, Step, Tag } from './parts.jsx';

export function ControlLoop() {
  return <>
    <Box x={12} y={10} w={150} h={46} lines={['kubectl apply', 'Pages Deployment']} />
    <Step x={12} y={10} n={1} />
    <Route points={[[150, 56], [150, 102]]} />
    <Frame x={6} y={70} w={388} h={150} tone={image} label="CONTROL PLANE" />
    <Box x={140} y={104} w={120} h={52} lines={['API server', 'the only hub']} strong />
    <Route points={[[260, 130], [294, 130]]} tone={data} start />
    <Drum x={296} y={98} w={86} h={64} lines={['etcd', 'stored']} />
    <Box x={20} y={100} w={104} h={42} lines={['Controllers']} tone={run} />
    <Step x={20} y={100} n={2} tone={run} />
    <Route points={[[124, 121], [138, 121]]} tone={run} start size={6} />
    <Box x={20} y={162} w={104} h={42} lines={['Scheduler']} tone={run} />
    <Step x={20} y={162} n={3} tone={run} />
    <Route points={[[124, 183], [158, 183], [158, 158]]} tone={run} start size={6} />
    <Label x={322} y={194} size={13.5} tone={c.muted} weight={550}>watch and write</Label>
    <Label x={322} y={211} size={13.5} tone={c.muted} weight={550}>through the API</Label>
    <Frame x={6} y={240} w={388} h={124} tone={run} label="WORKER NODE" />
    <Route points={[[72, 270], [72, 230], [220, 230], [220, 158]]} tone={run} start />
    <Box x={20} y={270} w={104} h={46} lines={['kubelet']} tone={run} strong />
    <Step x={20} y={270} n={4} tone={run} />
    <Route points={[[124, 293], [146, 293]]} tone={run} size={6} />
    <Box x={148} y={270} w={104} h={46} lines={['Runtime', 'containerd']} tone={run} />
    <Route points={[[252, 293], [274, 293]]} tone={run} size={6} />
    <Box x={276} y={264} w={106} h={58} lines={['Pages Pod', 'Ready']} tone={run} strong />
    <Step x={276} y={264} n={5} tone={run} />
    <Route points={[[329, 322], [329, 338], [72, 338], [72, 318]]} tone={run} dash="4 3" size={7} />
    <Label x={200} y={356} size={13.5} tone={run} weight={600}>readiness probe result</Label>
  </>;
}

export function StatefulWorkloads() {
  const column = (x, index, zone, volume) => <g key={index}>
    <Box x={x} y={82} w={168} h={52} lines={[`Pod db-${index}`, `db-${index}.db.app.svc`]} tone={run} strong mono />
    <Route points={[[x + 84, 134], [x + 84, 170]]} tone={data} />
    <Box x={x} y={172} w={168} h={46} lines={[`Claim data-db-${index}`, '10 GiB · RWO']} tone={data} mono />
    <Route points={[[x + 84, 218], [x + 84, 242]]} tone={data} />
    <Box x={x} y={244} w={168} h={46} lines={[`Volume ${volume}`, 'bound to the claim']} tone={data} />
    <Route points={[[x + 84, 290], [x + 84, 310]]} tone={data} />
    <Drum x={x + 14} y={310} w={140} h={52} lines={['Disk', zone]} strong />
  </g>;
  return <>
    <Box x={100} y={10} w={200} h={46} lines={['StatefulSet db', 'headless Service db']} strong />
    <Route points={[[160, 56], [160, 68], [96, 68], [96, 80]]} />
    <Route points={[[240, 56], [240, 68], [304, 68], [304, 80]]} />
    {column(12, 0, 'zone a', 'pv-7f2')}
    {column(220, 1, 'zone b', 'pv-91c')}
    <Route points={[[182, 108], [218, 108]]} tone={run} dash="4 3" start size={7} />
    <Label x={200} y={157} size={13.5} tone={run} weight={600}>app-managed replication</Label>
  </>;
}

const endpoints = [['10.244.1.7:80', true], ['10.244.2.4:80', true], ['10.244.2.9:80', false]];

export function ServiceDiscovery() {
  return <>
    <Box x={12} y={12} w={140} h={46} lines={['Client Pod', 'calls pages:8080']} />
    <Step x={12} y={12} n={1} />
    <Route points={[[152, 35], [174, 35]]} dash="4 3" start size={6} />
    <Box x={176} y={12} w={212} h={46} lines={['Cluster DNS', 'pages → 10.96.0.15']} mono />
    <Route points={[[82, 58], [82, 84]]} />
    <Box x={12} y={86} w={376} h={46} dash="6 4" lines={['Service pages · 10.96.0.15:8080', 'virtual address: no process listens']} strong />
    <Step x={12} y={86} n={2} />
    <Route points={[[200, 132], [200, 150]]} tone={run} />
    <Label x={208} y={146} anchor="start" size={13} tone={c.muted} weight={550}>forwarding rules</Label>
    <Frame x={12} y={152} w={376} h={112} tone={run} label="ENDPOINTSLICE · app=pages" dash="0" />
    <Step x={12} y={152} n={3} tone={run} />
    {endpoints.map(([address, ready], index) => {
      const y = 186 + index * 26;
      return <g key={address}>
        <Label x={28} y={y} anchor="start" size={13.5} mono>{address}</Label>
        <Label x={340} y={y} anchor="end" size={13.5} tone={ready ? run : fault} weight={650}>{ready ? 'ready' : 'not ready'}</Label>
        <Mark x={362} y={y - 5} kind={ready ? 'ok' : 'no'} size={5.5} />
      </g>;
    })}
    {[['Pod A', 'Ready', true], ['Pod B', 'Ready', true], ['Pod C', 'probe failing', false]].map(([name, detail, ready], index) => {
      const x = 12 + index * 130;
      return <g key={name}>
        {ready
          ? <Route points={[[x + 58, 264], [x + 58, 290]]} tone={run} />
          : <line x1={x + 58} x2={x + 58} y1={264} y2={290} stroke={fault} strokeWidth="1.6" strokeDasharray="4 3" />}
        <Box x={x} y={292} w={116} h={50} lines={[name, detail]} tone={ready ? run : fault} dash={ready ? undefined : '5 3'} strong={ready} />
      </g>;
    })}
  </>;
}

export function IngressGateway() {
  return <>
    <Box x={12} y={12} w={180} h={46} lines={['Client', 'pages.example.com']} mono />
    <Box x={208} y={12} w={180} h={46} lines={['Public DNS', '→ 203.0.113.10']} mono />
    <Route points={[[192, 35], [206, 35]]} dash="4 3" start size={6} />
    <Route points={[[102, 58], [102, 102]]} />
    <Frame x={6} y={76} w={388} h={96} tone={data} label="GATEWAY · platform team" labelAnchor="middle" />
    <Box x={20} y={104} w={170} h={54} lines={['Listener :443', 'HTTPS, TLS cert']} tone={data} strong />
    <Label x={206} y={136} anchor="start" size={13.5} tone={c.muted} weight={550}>matches host + path</Label>
    <Route points={[[105, 158], [105, 214]]} />
    <Route points={[[190, 148], [295, 148], [295, 214]]} />
    <Frame x={6} y={188} w={388} h={92} tone={image} label="HTTPROUTES · app teams" labelAnchor="middle" />
    <Box x={20} y={216} w={170} h={50} lines={['path /', '→ pages']} mono />
    <Box x={210} y={216} w={170} h={50} lines={['path /render', '→ render']} mono />
    <Route points={[[105, 266], [105, 302]]} tone={run} />
    <Route points={[[295, 266], [295, 302]]} tone={run} />
    <Box x={20} y={304} w={170} h={46} lines={['pages Service', 'ready endpoints']} tone={run} />
    <Box x={210} y={304} w={170} h={46} lines={['render Service', 'ready endpoints']} tone={run} />
  </>;
}
