import React from 'react';
import ArchitectureDiagram from './ArchitectureDiagram.jsx';

const diagrams = {
  'modules-and-dependencies': {
    title: 'Two callers use one bookability rule',
    caption: 'Arrows are source dependencies. Both callers use the Availability interface. Availability owns the closure rule and hides how hours and exceptions are stored.',
    height: 170,
    nodes: [
      { x: 85, y: 32, title: 'Kiosk' },
      { x: 255, y: 32, title: 'Web form' },
      { x: 170, y: 133, width: 174, title: 'Availability', detail: 'Owns closure policy', secondary: true },
    ],
    edges: [
      { path: 'M85 53V79H145V112', arrow: 'M140 105L145 112L150 105' },
      { path: 'M255 53V79H195V112', arrow: 'M190 105L195 112L200 105' },
    ],
  },
  'application-architectures': {
    title: 'Source dependencies point towards the application',
    caption: 'The web adapter calls Reserve. The database adapter implements Reserve’s outgoing Store port. At runtime Reserve calls the database through that port.',
    nodes: [
      { x: 170, y: 30, title: 'Web adapter' },
      { x: 170, y: 110, width: 174, title: 'Application', detail: 'Reserve and Store port', secondary: true },
      { x: 170, y: 192, title: 'Database adapter' },
    ],
    edges: [
      { path: 'M170 51V89', arrow: 'M165 82L170 89L175 82', label: 'calls use case', x: 226, y: 74 },
      { path: 'M170 171V131', arrow: 'M165 138L170 131L175 138', label: 'implements port', x: 233, y: 156 },
    ],
  },
  'communicating-views': {
    title: 'Code ownership and runtime placement',
    caption: 'On the left, Bookings defines and owns the contract that Reporting uses. On the right, two separate runtime processes share a host. Process isolation alone does not protect against host loss.',
    height: 181,
    nodes: [
      { x: 85, y: 63, title: 'Reporting', detail: 'Module' },
      { x: 85, y: 136, title: 'Bookings', detail: 'Module', secondary: true },
      { x: 255, y: 63, title: 'Reminder Worker', detail: 'Host A process' },
      { x: 255, y: 136, title: 'Booking App', detail: 'Host A process', secondary: true },
    ],
    edges: [
      { path: 'M85 84V115', arrow: 'M80 108L85 115L90 108', label: 'Module view', x: 85, y: 24 },
      { path: 'M170 13V166', deferred: true, label: 'Deployment view', x: 255, y: 24 },
    ],
  },
  'defensive-architecture': {
    title: 'Enforce cancellation where the write happens',
    caption: 'The staff client crosses a trust boundary. The Bookings authority uses an authenticated identity and the stored branch to decide permission before any change. Only permitted writes reach the store.',
    nodes: [
      { x: 170, y: 30, title: 'Staff client' },
      { x: 170, y: 119, width: 161, title: 'Bookings', detail: 'Enforces permission' },
      { x: 170, y: 201, width: 161, title: 'Booking store', detail: 'Authoritative branch', secondary: true },
    ],
    edges: [
      { path: 'M170 51V98', arrow: 'M165 91L170 98L175 91' },
      { path: 'M18 72H322', deferred: true, label: 'Trust boundary', x: 251, y: 67 },
      { path: 'M170 140V180', arrow: 'M165 173L170 180L175 173', label: 'Permitted write', x: 235, y: 162 },
    ],
  },
  'incremental-modernisation': {
    title: 'Compare reads under one write authority',
    caption: 'The legacy store accepts the importer’s writes during the pilot. A new reader uses copied data. Compare its answer against the current read and check freshness before enabling it for a canary audience.',
    height: 304,
    nodes: [
      { x: 170, y: 33, title: 'Legacy importer' },
      { x: 170, y: 111, width: 172, title: 'Legacy authority' },
      { x: 85, y: 198, title: 'Current reader' },
      { x: 255, y: 198, title: 'New reader', detail: 'Copied data', secondary: true },
      { x: 170, y: 275, width: 178, title: 'Shadow comparison', detail: 'Responses and freshness' },
    ],
    edges: [
      { path: 'M170 54V90', arrow: 'M165 83L170 90L175 83', label: 'Writes', x: 202, y: 76 },
      { path: 'M135 132V153H85V177', arrow: 'M80 170L85 177L90 170', label: 'Reads', x: 57, y: 168 },
      { path: 'M205 132V153H255V177', arrow: 'M250 170L255 177L260 170', label: 'Copies', x: 286, y: 168, secondary: true, deferred: true },
      { path: 'M85 219V237H140V254', arrow: 'M135 247L140 254L145 247' },
      { path: 'M255 219V237H200V254', arrow: 'M195 247L200 254L205 247', secondary: true },
    ],
  },
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  return diagram ? <ArchitectureDiagram {...diagram} /> : null;
}
