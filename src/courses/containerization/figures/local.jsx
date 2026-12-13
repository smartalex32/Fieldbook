import React, { useId } from 'react';
import { Box, c, data, Drum, Frame, Hatch, image, kernel, Label, Mark, neutral, Route, run, Tag, fault } from './parts.jsx';

export function Container() {
  const hatch = useId();
  return <>
    <defs><Hatch id={hatch} /></defs>
    <Tag y={18} tone={image}>IMAGE · read-only, shared</Tag>
    {['Pages app files', 'Runtime libraries', 'Base OS files'].map((name, index) =>
      <Box key={name} x={110} y={26 + index * 26} w={180} h={24} lines={[name]} strong={index === 0} />)}
    <Label x={298} y={96} anchor="start" tone={c.muted} size={13.5} mono>run × 2</Label>
    <Route points={[[170, 104], [170, 118], [102, 118], [102, 134]]} />
    <Route points={[[230, 104], [230, 118], [298, 118], [298, 134]]} />
    {[['A', 12], ['B', 208]].map(([name, x]) => <g key={name}>
      <Frame x={x} y={136} w={180} h={110} tone={run} label={'CONTAINER ' + name} />
      <rect x={x + 12} y={162} width={156} height={26} rx="4" fill={`url(#${hatch})`} stroke={data} strokeWidth="1.4" />
      <Label x={x + 90} y={180} size={13.5}>Writable layer</Label>
      <rect x={x + 12} y={198} width={156} height={34} rx="17" fill={run} fillOpacity="0.2" stroke={run} strokeWidth="2" />
      <Label x={x + 90} y={220} size={14} mono>pages · PID 1</Label>
      <Route points={[[x + 90, 246], [x + 90, 270]]} tone={kernel} />
    </g>)}
    <Label x={200} y={262} tone={c.muted} size={13.5}>system calls</Label>
    <Box x={12} y={272} w={376} h={36} lines={['One shared host Linux kernel']} tone={kernel} strong />
  </>;
}

export function KernelIsolation() {
  const views = ['PID', 'NET', 'MNT', 'UTS', 'IPC', 'USER'];
  const gauge = (y, name, used, limitNote) => <g>
    <Label x={220} y={y} anchor="start" size={13.5} weight={650}>{name}</Label>
    <Label x={220 + 156 * 0.78} y={y} size={12.5} tone={c.muted} mono>limit</Label>
    <rect x={220} y={y + 6} width={156} height={14} rx="3" fill={c.grid} />
    <rect x={220} y={y + 6} width={156 * Math.min(used, 0.78)} height={14} rx="3" fill={data} fillOpacity="0.55" />
    {used > 0.78 && <rect x={220 + 156 * 0.78} y={y + 6} width={156 * (used - 0.78)} height={14} fill="none" stroke={fault} strokeWidth="1.4" strokeDasharray="3 2" />}
    <line x1={220 + 156 * 0.78} x2={220 + 156 * 0.78} y1={y + 2} y2={y + 24} stroke={c.ink} strokeWidth="2" />
    <Label x={220} y={y + 38} anchor="start" size={12.5} tone={c.muted}>{limitNote}</Label>
  </g>;
  return <>
    <rect x={120} y={12} width={160} height={34} rx="17" fill={run} fillOpacity="0.2" stroke={run} strokeWidth="2" />
    <Label x={200} y={34}>Pages process</Label>
    <Route points={[[170, 46], [170, 62], [102, 62], [102, 80]]} tone={kernel} />
    <Route points={[[230, 46], [230, 62], [298, 62], [298, 80]]} tone={data} />
    <Frame x={12} y={82} w={180} h={170} tone={kernel} label="NAMESPACES" dash="0" />
    <Label x={22} y={118} anchor="start" size={13.5} tone={c.muted}>what it can see</Label>
    {views.map((view, index) => {
      const x = 24 + (index % 2) * 80;
      const y = 132 + Math.floor(index / 2) * 38;
      return <g key={view}>
        <rect x={x} y={y} width={72} height={26} rx="4" fill={kernel} fillOpacity="0.12" stroke={kernel} strokeWidth="1.4" />
        <Label x={x + 36} y={y + 18} size={13.5} mono>{view}</Label>
      </g>;
    })}
    <Frame x={208} y={82} w={180} h={170} tone={data} label="CGROUP" dash="0" />
    <Label x={218} y={118} anchor="start" size={13.5} tone={c.muted}>what it can use</Label>
    {gauge(142, 'CPU', 0.95, 'over limit: throttled')}
    {gauge(206, 'Memory', 0.78, 'over limit: OOM kill')}
    <Route points={[[102, 252], [102, 276]]} tone={kernel} />
    <Route points={[[298, 252], [298, 276]]} tone={data} />
    <Box x={12} y={278} w={376} h={38} lines={['Linux kernel enforces both']} tone={kernel} strong />
  </>;
}

export function RuntimeStack() {
  const note = (y, lines) => lines.map((line, index) =>
    <Label key={line} x={200} y={y + index * 17} anchor="start" size={13.5} tone={c.muted} weight={550}>{line}</Label>);
  return <>
    <Box x={12} y={12} w={176} h={46} lines={['Docker client', 'docker run']} mono />
    <Route points={[[100, 58], [100, 84]]} />
    {note(75, ['REST API on docker.sock'])}
    <Box x={12} y={86} w={176} h={46} lines={['Docker Engine', 'dockerd']} mono />
    <Route points={[[100, 132], [100, 158]]} />
    {note(149, ['gRPC containerd API'])}
    <Box x={12} y={160} w={176} h={46} lines={['containerd', 'images, lifecycle']} />
    <Route points={[[50, 206], [50, 232]]} />
    {note(223, ['one shim per container'])}
    <Box x={12} y={234} w={76} h={46} lines={['shim', 'stays']} tone={run} />
    <Route points={[[88, 257], [110, 257]]} tone={run} />
    <Box x={112} y={234} w={76} h={46} lines={['runc', 'exits']} tone={run} dash="5 3" />
    <Route points={[[50, 280], [50, 306]]} tone={run} />
    <Route points={[[150, 280], [150, 306]]} tone={run} dash="4 3" />
    {note(290, ['runc sets namespaces and', 'cgroups, then exits'])}
    <Box x={12} y={308} w={176} h={46} lines={['Pages process', 'parent: shim']} tone={run} strong />
    {note(336, ['PID 1 in its namespace'])}
  </>;
}

export function ImageLayers() {
  const hatch = useId();
  const writable = (x, title, detail) => <g>
    <rect x={x} y={26} width={180} height={50} rx="6" fill={`url(#${hatch})`} stroke={data} strokeWidth="1.6" />
    <Label x={x + 90} y={46}>{title}</Label>
    <Label x={x + 90} y={66} size={13.5} tone={c.muted} weight={550}>{detail}</Label>
  </g>;
  return <>
    <defs><Hatch id={hatch} /></defs>
    <Tag y={18} tone={data}>PER CONTAINER · read-write</Tag>
    {writable(12, 'Writable layer A', 'edited app.conf copy')}
    {writable(208, 'Writable layer B', 'no changes yet')}
    <rect x={12} y={122} width={376} height={40} rx="6" fill={image} fillOpacity="0.14" stroke={image} strokeWidth="1.8" />
    <Label x={24} y={147} anchor="start">Pages code layer</Label>
    <rect x={286} y={130} width={92} height={24} rx="4" fill={c.plot} stroke={image} strokeWidth="1.4" />
    <Label x={332} y={147} size={13} mono>app.conf</Label>
    <rect x={12} y={168} width={376} height={40} rx="6" fill={image} fillOpacity="0.08" stroke={image} strokeWidth="1.6" />
    <Label x={24} y={193} anchor="start">System library layer</Label>
    <Label x={376} y={193} anchor="end" size={13} mono tone={c.muted}>libc · TLS</Label>
    <Route points={[[300, 130], [300, 98], [120, 98], [120, 78]]} tone={data} />
    <Label x={210} y={92} size={13.5} tone={data} weight={650}>copy-up on first write</Label>
    <Route points={[[356, 78], [356, 128]]} tone={image} dash="4 3" />
    <Label x={348} y={117} anchor="end" size={13.5} tone={image} weight={600}>B reads the original</Label>
    <Tag y={230} tone={image}>SHARED · read-only image layers</Tag>
    <Label x={200} y={252} size={13.5} tone={c.muted} weight={550}>Stored once on disk and used by both</Label>
  </>;
}

const buildSteps = [['FROM node:22', 'ok'], ['COPY package*.json', 'ok'], ['RUN npm ci', 'ok'], ['COPY src/ .', 'wait'], ['RUN npm run build', 'wait']];

export function BuildImage() {
  const row = (x, y, w, text, mark, tone) => <g key={text}>
    <rect x={x} y={y} width={w} height={28} rx="5" fill={tone} fillOpacity="0.1" stroke={tone} strokeWidth="1.5" />
    <Label x={x + 10} y={y + 19} anchor="start" size={13} mono>{text}</Label>
    {mark && <Mark x={x + w - 16} y={y + 14} kind={mark} size={6} />}
  </g>;
  return <>
    <Tag y={18} tone={image}>STAGE 1 · build</Tag>
    {buildSteps.map(([text, mark], index) => row(12, 26 + index * 36, 200, text, mark, image))}
    <Tag x={228} y={18} tone={run}>STAGE 2 · runtime</Tag>
    {row(228, 26, 160, 'FROM nginx', null, run)}
    {row(228, 62, 160, 'COPY --from=build', null, run)}
    <Route points={[[212, 184], [220, 184], [220, 76], [226, 76]]} tone={run} size={7} />
    <Route points={[[308, 90], [308, 140]]} tone={run} />
    <Label x={316} y={120} anchor="start" size={13.5} tone={run} weight={600}>dist/ only</Label>
    <Box x={228} y={142} w={160} h={56} lines={['Final Pages image', 'nginx + dist/']} tone={run} strong />
    <Label x={12} y={228} anchor="start" size={13.5} tone={c.muted} weight={550}>Node, npm and sources stay in stage 1.</Label>
    <Mark x={22} y={258} kind="ok" size={6} />
    <Label x={38} y={263} anchor="start" size={13.5}>reused from the build cache</Label>
    <Mark x={22} y={288} kind="wait" size={6} />
    <Label x={38} y={293} anchor="start" size={13.5}>runs again after a source edit</Label>
  </>;
}

export function NetworkTraffic() {
  return <>
    <Frame x={6} y={6} w={388} h={288} label="HOST MACHINE" />
    <Box x={24} y={32} w={130} h={46} lines={['Browser', 'on the host']} />
    <Route points={[[154, 55], [194, 55]]} />
    <Box x={196} y={32} w={180} h={46} lines={['Published port', '127.0.0.1:8080']} mono strong />
    <Route points={[[286, 78], [286, 96], [110, 96], [110, 140]]} />
    <Label x={198} y={90} size={13.5} tone={image} weight={600}>maps 8080 → 80</Label>
    <Frame x={24} y={104} w={352} h={176} tone={run} label="PROJECT BRIDGE NETWORK" />
    <Box x={40} y={142} w={140} h={50} lines={['Pages', 'listens :80']} mono strong />
    <Box x={220} y={142} w={140} h={50} lines={['Database', 'listens :5432']} tone={data} mono />
    <Route points={[[180, 167], [218, 167]]} tone={run} />
    <Label x={200} y={136} size={13} mono tone={run} weight={650}>db:5432</Label>
    <Route points={[[110, 192], [110, 218]]} tone={run} dash="4 3" start />
    <Label x={290} y={210} size={12.5} tone={fault} weight={650}>not published to host</Label>
    <Box x={40} y={220} w={320} h={48} lines={['Internal DNS resolves names', 'db → 172.18.0.3']} tone={run} mono />
  </>;
}

export function PersistentData() {
  const hatch = useId();
  return <>
    <defs><Hatch id={hatch} /></defs>
    <Tag y={20} tone={data}>CONTAINER WRITABLE LAYER</Tag>
    <rect x={12} y={28} width={210} height={30} rx="5" fill={`url(#${hatch})`} stroke={data} strokeWidth="1.6" />
    <Label x={22} y={48} anchor="start">Old database container</Label>
    <Mark x={232} y={43} kind="no" />
    <rect x={250} y={28} width={138} height={30} rx="5" fill="none" stroke={data} strokeWidth="1.6" strokeDasharray="5 3" />
    <Label x={260} y={48} anchor="start">Replacement</Label>
    <Label x={222} y={76} anchor="end" size={13.5} tone={fault} weight={650}>private writes lost</Label>
    <Label x={260} y={76} anchor="start" size={13.5} tone={c.muted} weight={550}>starts empty</Label>
    <Route points={[[40, 58], [40, 108]]} tone={run} dash="4 3" size={7} />
    <Route points={[[372, 58], [372, 108]]} tone={run} dash="4 3" size={7} />
    <Tag x={48} y={98} tone={run}>NAMED VOLUME · pgdata</Tag>
    <rect x={12} y={110} width={376} height={30} rx="5" fill={run} fillOpacity="0.16" stroke={run} strokeWidth="1.8" />
    <Label x={22} y={130} anchor="start">Kept after removal, mounted again</Label>
    <Route points={[[130, 140], [130, 190]]} tone={image} />
    <Label x={138} y={170} anchor="start" size={13.5} tone={image} weight={650}>backup</Label>
    <Tag y={184} tone={image}>BACKUP</Tag>
    <rect x={130} y={192} width={258} height={30} rx="5" fill={image} fillOpacity="0.14" stroke={image} strokeWidth="1.8" />
    <Label x={140} y={212} anchor="start">Recovery copy, stored apart</Label>
    <line x1={241} x2={241} y1={24} y2={236} stroke={neutral} strokeWidth="1.4" strokeDasharray="3 3" />
    <Route points={[[12, 240], [388, 240]]} tone={c.muted} width={1.4} size={7} />
    <Label x={241} y={258} size={13} mono tone={c.muted}>docker rm</Label>
    <Label x={388} y={258} anchor="end" size={13} tone={c.muted}>time</Label>
  </>;
}

const composeLines = [
  ['services:', 0], ['  pages:', 1], ['    ports: 8080:80', 2], ['  renderer:', 3], ['    volumes: [cache]', 4], ['volumes:', 0], ['  cache: {}', 5], ['# default network', 0],
];

export function ComposeStack() {
  const leaders = { 1: [212, 118], 2: [212, 134], 3: [212, 206], 5: [220, 288] };
  return <>
    <rect x={12} y={12} width={170} height={236} rx="6" fill={c.surfaceMuted} stroke={neutral} strokeWidth="1.5" />
    <Tag x={22} y={32} tone={c.ink}>compose.yaml</Tag>
    {composeLines.map(([line, key], index) => {
      const y = 58 + index * 22;
      const target = leaders[key];
      return <g key={line}>
        <Label x={22 + (line.length - line.trimStart().length) * 7.5} y={y} anchor="start" size={12.5} mono
          weight={index === 7 ? 500 : 600} tone={index === 7 ? c.muted : c.ink}>{line.trim()}</Label>
        {target && <path d={`M182 ${y - 4}L${target[0]} ${target[1]}`} stroke={c.muted} strokeWidth="1.1" strokeDasharray="2 3" fill="none" />}
        {target && <circle cx={182} cy={y - 4} r="2.5" fill={c.muted} />}
      </g>;
    })}
    <Box x={204} y={12} w={184} h={44} lines={['Browser', 'localhost:8080']} mono />
    <Frame x={196} y={70} w={196} h={176} tone={run} label="PROJECT NETWORK" />
    <Route points={[[296, 56], [296, 100]]} />
    <Box x={212} y={102} w={164} h={46} lines={['pages', 'publishes 8080 → 80']} strong />
    <Route points={[[296, 148], [296, 182]]} tone={run} />
    <Label x={304} y={170} anchor="start" size={13.5} tone={run} weight={600}>by name</Label>
    <Box x={212} y={184} w={164} h={46} lines={['renderer', 'no host port']} tone={run} />
    <Route points={[[296, 230], [296, 262]]} tone={data} dash="4 3" />
    <Drum x={222} y={262} w={148} h={48} lines={['cache volume']} />
  </>;
}
