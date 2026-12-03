import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import ArchitectureDiagram from '../ArchitectureDiagram.jsx';
import { runtimeDependency } from './models.js';

export default function RuntimeDependencyLab({ initialMode = 'shared' }) {
  const [mode, setMode] = useState(initialMode);
  const [failed, setFailed] = useState(false);
  const [handoff, setHandoff] = useState('blocking');
  const result = runtimeDependency({ mode, failed, handoff });
  const shared = mode === 'shared';
  const nodes = [
    { title: 'Kiosk', x: 90, y: 36 },
    { title: 'Bookings', x: 90, y: 115, detail: result.bookingUp ? 'Process available' : 'Process stopped', failed: !result.bookingUp },
    { title: 'Reminders', x: 255, y: 115, detail: result.reminderUp ? 'Process available' : 'Process stopped', failed: !result.reminderUp, secondary: true },
    { title: 'Booking store', x: 90, y: 200, detail: 'Healthy', secondary: true },
  ];
  const reminderEdge = result.blocking
    ? { path: 'M159 115H186', arrow: 'M179 110L186 115L179 120' }
    : { path: 'M159 200H255V136', arrow: 'M250 143L255 136L260 143', deferred: true, secondary: true, label: 'Deferred', x: 215, y: 192 };
  const boundaries = shared
    ? [{ x: 12, y: 85, width: 321, height: 60 }]
    : [{ x: 12, y: 85, width: 156, height: 60 }, { x: 177, y: 85, width: 156, height: 60 }];
  const writeEdge = result.confirms
    ? { path: 'M90 136V179', arrow: 'M85 172L90 179L95 172' }
    : { path: 'M90 145V168', deferred: true, label: 'Write skipped', x: 143, y: 168 };

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control extra-control">
          <span>Process layout</span>
          <select value={mode} onChange={event => setMode(event.target.value)}>
            <option value="shared">Shared process</option>
            <option value="separate">Separate processes</option>
          </select>
        </label>
        <label className="lab-control extra-control">
          <span>Reminder process</span>
          <select value={failed ? 'failed' : 'healthy'} onChange={event => setFailed(event.target.value === 'failed')}>
            <option value="healthy">Healthy</option>
            <option value="failed">Failed</option>
          </select>
        </label>
        <label className="lab-control extra-control">
          <span>Reminder handoff</span>
          <select value={handoff} onChange={event => setHandoff(event.target.value)}>
            <option value="blocking">Blocking</option>
            <option value="deferred">Deferred</option>
          </select>
        </label>
      </div>
      <ArchitectureDiagram title={shared ? 'Shared booking and reminder process' : 'Separate booking and reminder processes'}
        caption={result.blocking
          ? 'Dashed boxes mark process boundaries. A blocking call requires a reminder reply before Bookings can write to the store.'
          : 'Dashed boxes mark process boundaries. The dashed arrow from the store shows later delivery work from stored intent.'}
        boundaries={boundaries}
        nodes={nodes}
        edges={[
          { path: 'M90 57V94', arrow: 'M85 87L90 94L95 87' },
          writeEdge,
          reminderEdge,
        ]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Booking outcome', result.confirms ? 'Durably confirmed' : 'Confirmation unavailable'],
          ['Reminder outcome', result.intentPending ? 'Stored intent waiting'
            : result.confirms ? 'Delivery path available' : 'No new intent'],
        ]} />
      </div>
      <p className="lab-caption">Only the reminder process can fail here. A fatal crash stops both modules in shared deployment. In blocking mode failure prevents a write in this model. The booking store is always healthy. The model gives no latency, backlog or recovery estimate.</p>
    </div>
  );
}
