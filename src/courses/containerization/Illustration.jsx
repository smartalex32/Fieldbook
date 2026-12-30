import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './diagrams.js';
import { Container, Guest, Pids, KernelIsolation, UserMap, RuntimeStack, Bundle, Echo, Drain, Layers, Buried, Cache, Sieve, PlatformFork, Transfer, Detection, Location, Network, Tunnel, HeaderSpace, Return, Persistence, Compose, Marker } from './figures/local.jsx';
import { DeliveryPipeline, ArtifactTrust, OperatorsGitOps, ServiceMesh, IsolationOptions } from './figures/platform.jsx';
import { ControlLoop, StatefulWorkloads, ServiceDiscovery, IngressGateway } from './figures/cluster.jsx';

const figures = {
  'what-is-a-container': [Container, 196],
  'guest-cutaway': [Guest, 242],
  'pid-window': [Pids, 202],
  'kernel-isolation': [KernelIsolation, 200],
  'user-map': [UserMap, 128],
  'runtime-stack': [RuntimeStack, 342],
  'bundle-edge': [Bundle, 236],
  'echo-life': [Echo, 164],
  'shutdown-window': [Drain, 169],
  'image-layers': [Layers, 202],
  'buried-directory': [Buried, 183],
  'build-an-image': [Cache, 230],
  'stage-sieve': [Sieve, 212],
  'platform-fork': [PlatformFork, 170],
  'cached-transfer': [Transfer, 165],
  'detection-fork': [Detection, 202],
  'build-location': [Location, 186],
  'network-traffic': [Network, 258],
  'tunnel-cutaway': [Tunnel, 195],
  'header-space': [HeaderSpace, 196],
  'volume-return': [Return, 199],
  'persistent-data': [Persistence, 211],
  'compose-a-stack': [Compose, 340],
  'renderer-marker': [Marker, 166],
  'delivery-pipeline': [DeliveryPipeline, 350],
  'artifact-trust': [ArtifactTrust, 352],
  'operators-and-gitops': [OperatorsGitOps, 392],
  'service-mesh': [ServiceMesh, 326],
  'isolation-options': [IsolationOptions, 352],
  'cluster-control-loop': [ControlLoop, 370],
  'stateful-workloads': [StatefulWorkloads, 370],
  'service-discovery': [ServiceDiscovery, 350],
  'ingress-and-gateway': [IngressGateway, 358],
};

export default function Illustration({ lesson, figure = lesson.primaryFigure ?? lesson.id }) {
  const [Drawing, height] = figures[figure];
  const { title, caption } = diagrams[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={`0 0 400 ${height}`}>
    <Drawing />
  </StaticFigure>;
}
