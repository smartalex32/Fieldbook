import React, { useState } from 'react';
import { Choice, IntegerInput } from './Controls.jsx';
import {
  acknowledge, ackOperators, actions, alerts, decideAccess, pendingAlert, principals, sensors, validateBatch,
} from './models.js';

export function ValidationLab() {
  const [sensor, setSensor] = useState(sensors[0]);
  const [samples, setSamples] = useState('8');
  const [bytes, setBytes] = useState('32');
  const decision = validateBatch(sensor, samples === '' ? NaN : Number(samples), bytes === '' ? NaN : Number(bytes));

  return (
    <div className="cedar-lab">
      <div className="cedar-controls">
        <Choice label="Sensor" value={sensor} onChange={setSensor} options={
          [...sensors, 'Unregistered sensor'].map(name => ({ id: name, label: name }))
        } />
        <IntegerInput label="Number of samples" value={samples} onChange={setSamples} />
        <IntegerInput label="Measured size (bytes)" value={bytes} onChange={setBytes} />
      </div>
      <p role="status">
        <strong>{decision.accepted ? 'Accept' : 'Reject'}.</strong> {decision.reason}.
        {decision.expectedBytes !== null && <> Expected size is {decision.expectedBytes} bytes.</>}
      </p>
      <p className="cedar-note">The fixture accepts known sensors, 1–32 whole samples and exactly 4 measured bytes per sample. Authorisation and parsing follow separate checks.</p>
    </div>
  );
}

const snapshotOptions = [
  { id: 'captured', label: 'Original snapshot (version 4)' },
  { id: 'current', label: 'Refreshed snapshot (version 5)' },
];

export function AcknowledgementLab() {
  const [firstActor, setFirstActor] = useState(ackOperators[0]);
  const [snapshot, setSnapshot] = useState('captured');
  const secondActor = ackOperators.find(actor => actor !== firstActor);
  const first = acknowledge(pendingAlert, firstActor, pendingAlert.version);
  const secondVersion = snapshot === 'captured' ? pendingAlert.version : first.state.version;
  const second = acknowledge(first.state, secondActor, secondVersion);

  return (
    <div className="cedar-lab">
      <div className="cedar-controls">
        <Choice label="First operator to submit" value={firstActor} onChange={setFirstActor} options={
          ackOperators.map(actor => ({ id: actor, label: actor }))
        } />
        <Choice label="Second operator’s snapshot" value={snapshot} onChange={setSnapshot} options={snapshotOptions} />
      </div>
      <ol className="cedar-steps">
        <li>{firstActor} proposes acknowledgement at version {pendingAlert.version}. <strong>{first.result}.</strong></li>
        <li>{secondActor} proposes acknowledgement at version {secondVersion}. <strong>{second.result}.</strong></li>
      </ol>
      <p role="status">Final version {second.state.version}. Acknowledged by <strong>{second.state.acknowledgedBy}</strong>. Second decision is {second.result.toLowerCase()}.</p>
      <p className="cedar-note">Both actors are pre-authorised. Each step is atomic in this serial model. Verify actual database transactions under concurrent requests.</p>
    </div>
  );
}

const membershipOptions = [
  { id: 'active', label: 'Active' },
  { id: 'suspended', label: 'Suspended' },
  { id: 'expired', label: 'Expired' },
  { id: 'missing', label: 'Unavailable' },
];

export function AccessLab() {
  const [principalId, setPrincipalId] = useState('morgan');
  const [alertId, setAlertId] = useState(alerts[0].id);
  const [action, setAction] = useState('approve');
  const [membership, setMembership] = useState('active');
  const detail = decideAccess(principalId, action, alertId, membership);
  return (
    <div className="cedar-lab">
      <div className="cedar-controls">
        <Choice label="Verified principal" value={principalId} onChange={setPrincipalId} options={
          principals.map(({ id, name }) => ({ id, label: name }))
        } />
        <Choice label="Membership state" value={membership} onChange={setMembership} options={membershipOptions} />
        <Choice label="Alert to inspect" value={alertId} onChange={setAlertId} options={
          alerts.map(({ id, name }) => ({ id, label: name }))
        } />
        <Choice label="Action to inspect" value={action} onChange={setAction} options={actions} />
      </div>
      <table className="cedar-matrix">
        <caption>Permissions by action and alert</caption>
        <thead>
          <tr><th scope="col">Action</th>{alerts.map(alert => <th scope="col" key={alert.id}>{alert.name}</th>)}</tr>
        </thead>
        <tbody>
          {actions.map(item => (
            <tr key={item.id}>
              <th scope="row">{item.label}</th>
              {alerts.map(alert => (
                <td key={alert.id} data-selected={item.id === action && alert.id === alertId}>
                  {decideAccess(principalId, item.id, alert.id, membership).allowed ? 'Allow' : 'Deny'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status"><strong>{detail.allowed ? 'Allow' : 'Deny'}.</strong> {detail.reason}.</p>
      <p className="cedar-note">The fixture represents one membership per principal. It assumes the server already resolved the alert and established the requester of its associated export.</p>
    </div>
  );
}
