import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import messages from './figures/messages.jsx';
import routing from './figures/routing.jsx';
import delivery from './figures/delivery.jsx';
import ordering from './figures/ordering.jsx';
import flow from './figures/flow.jsx';
import devices from './figures/devices.jsx';
import brokers from './figures/brokers.jsx';
import web from './figures/web.jsx';
import contracts from './figures/contracts.jsx';
import patterns from './figures/patterns.jsx';
import operations from './figures/operations.jsx';

const drawings = { ...messages, ...routing, ...delivery, ...ordering, ...flow, ...devices, ...brokers, ...web, ...contracts, ...patterns, ...operations };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
      <Drawing />
    </StaticFigure>
  );
}
