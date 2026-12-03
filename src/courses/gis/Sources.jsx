import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { sources } from './content/sources.js';
import methods from './content/source-notes.md?raw';

const bibliography = Object.values(sources).map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');

export default function Sources() {
  return <SourceDocuments
    heading="GIS sources and model notes"
    description="Trace the course’s examples to public specifications, manuals and scientific guidance."
    documents={[
      ['Lab assumptions and tool versions', methods],
      ['Bibliography', bibliography],
    ]}
  />;
}
