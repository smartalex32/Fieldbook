import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { deliveryEvents, deliveryStep, initialDelivery } from './models.js';

export default function DeliveryLab() {
  const [delivery, setDelivery] = useState({ model: initialDelivery, message: 'No events delivered' });
  const { model, message } = delivery;

  function deliver(event, label) {
    setDelivery(previous => {
      const next = deliveryStep(previous.model, event);
      return {
        model: next,
        message: label + (next === previous.model ? ' · ignored in this state' : ' · transition taken'),
      };
    });
  }

  return (
    <div className="extra-lab">
      <div aria-label="Delivery events" role="group" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {deliveryEvents.map(([event, label]) => (
          <button key={event} type="button" className="button" onClick={() => deliver(event, label)}>{label}</button>
        ))}
      </div>
      <div aria-live="polite">
        <Metrics items={[
          ['State', model.state],
          ['Pending record', model.pending ?? 'None'],
          ['Transmissions', model.transmissions],
          ['Confirmations', model.confirmations],
          ['Latest event', message],
        ]} />
      </div>
      <p className="lab-caption">This scenario starts connected and idle. It models one stored record, serial events and
        only the delivery transitions shown in the lesson. It has no queue, timer or network process. Start a fresh
        M-1 scenario with Reset.</p>
    </div>
  );
}
