import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './diagrams.js';
import { W } from './figures/parts.jsx';
import { BuildImage, ComposeStack, Container, ImageLayers, KernelIsolation, NetworkTraffic, PersistentData, RuntimeStack } from './figures/local.jsx';
import { ControlLoop, IngressGateway, ServiceDiscovery, StatefulWorkloads } from './figures/cluster.jsx';
import { ArtifactTrust, DeliveryPipeline, IsolationOptions, OperatorsGitOps, ServiceMesh } from './figures/platform.jsx';

// Drawing and viewBox height for each lesson figure.
const figures = {
  'what-is-a-container': [Container, 318],
  'kernel-isolation': [KernelIsolation, 326],
  'runtime-stack': [RuntimeStack, 364],
  'image-layers': [ImageLayers, 264],
  'build-an-image': [BuildImage, 306],
  'network-traffic': [NetworkTraffic, 300],
  'persistent-data': [PersistentData, 268],
  'compose-a-stack': [ComposeStack, 318],
  'cluster-control-loop': [ControlLoop, 370],
  'stateful-workloads': [StatefulWorkloads, 370],
  'service-discovery': [ServiceDiscovery, 350],
  'ingress-and-gateway': [IngressGateway, 358],
  'delivery-pipeline': [DeliveryPipeline, 350],
  'artifact-trust': [ArtifactTrust, 352],
  'operators-and-gitops': [OperatorsGitOps, 392],
  'service-mesh': [ServiceMesh, 326],
  'isolation-options': [IsolationOptions, 352],
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  const figure = figures[lesson.id];
  if (!diagram || !figure) return null;
  const [Drawing, height] = figure;
  return <StaticFigure fitPhone title={diagram.title} caption={diagram.caption} viewBox={`0 0 ${W} ${height}`}>
    <Drawing />
  </StaticFigure>;
}
