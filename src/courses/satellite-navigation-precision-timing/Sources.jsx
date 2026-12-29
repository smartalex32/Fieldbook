import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { sources as s } from './content/sources.js';

const links = (...entries) => entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');

const documents = [
  ['Curriculum and cases', [
    '## Coverage map',
    '| Stage | Curriculum coverage |\n| --- | --- |\n| Receiving and fitting | Colorado ASEN 5090 topics 1–4 and UN modules I, II and V |\n| Errors and correction methods | UN module III and the relevant parts of modules VIII and IX |\n| Clocks and station decisions | Colorado topic 5 and UN modules I, VI, VII and IX, with NIST timing and resilience guidance |',
    'The course covers survey and environmental instrumentation, then moves to a synthetic capstone. Orbit propagation, filter design, embedded hardware and field data standards are further study. The course diagrams are original and the measurements and alerts are invented teaching examples.',
    links(s.colorado, s.un, s.constellations),
  ].join('\n\n')],
  ['Public navigation references and editions', [
    'The Galileo Open Service registry lists Signal-in-Space Interface Control Document (OS SIS ICD) issue 2.3, dated December 2026. Archived issues include 2.2 (November 2025) and 2.1 (November 2023). The 2012 UN curricular document and 2011 Navipedia articles explain enduring concepts from their own periods. They predate these editions. Later updates to educational pages can cite an earlier interface edition. For example, the Navipedia NeQuick article cites the 2025 Galileo document, corresponding to archived issue 2.2. The course uses public service concepts and synthetic measurements.',
    'The GPS registry lists the August 2022 IS-GPS-200N base document and separate revision notices, including the June 2026 civil integrity support message revision. Use the programme’s versioned documents when comparing actual interface requirements.',
    links(s.gps, s.gpsSpec, s.gpsInterface, s.galileo, s.galileoInterface, s.galileoArchive,
      s.glonassFrame, s.glonassTime, s.beidou, s.providerTime),
  ].join('\n\n')],
  ['Range, position and propagation', links(s.constants, s.frames, s.rotation, s.observables, s.measurements, s.position, s.geometry, s.propagation, s.historicalIonosphere)],
  ['Corrections and precise positioning', links(s.dgnss, s.sbas, s.ambiguity, s.rtk, s.ppp)],
  ['Timing and passive resilience', links(s.time, s.relativity, s.oneWay, s.sync, s.pnt)],
];

export default function Sources() {
  return <SourceDocuments heading="Satellite navigation and timing sources"
    description="Curriculum anchors, public reference editions and sources for measurements, corrections and timing decisions."
    documents={documents} />;
}
