import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { sources } from './content/sources.js';
import notes from './content/source-notes.md?raw';

export default function Sources() {
  const bibliography = Object.values(sources).map(([label, url]) => '- [' + label + '](' + url + ')').join('\n');
  return (
    <SourceDocuments heading="Embedded & Real-Time Systems sources"
      description="Reading and verification notes for the device models, C and C++ examples, and scheduling results."
      documents={[
        ['Reading and verification guide', notes],
        ['Bibliography', bibliography],
      ]} />
  );
}
