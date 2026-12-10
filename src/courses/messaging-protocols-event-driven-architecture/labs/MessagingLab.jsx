import React from 'react';
import { Schema, Selection } from './contract-labs.jsx';
import { Backpressure, Recovery } from './flow-labs.jsx';
import { Delivery, Partitions, Routing } from './routing-labs.jsx';
import '../messaging.css';

const labs = {
  routing: Routing,
  delivery: Delivery,
  partitions: Partitions,
  backpressure: Backpressure,
  recovery: Recovery,
  schema: Schema,
  selection: Selection,
};

export default function MessagingLab({ kind }) {
  const Lab = labs[kind];
  return <div className="messaging-lab"><Lab /></div>;
}
