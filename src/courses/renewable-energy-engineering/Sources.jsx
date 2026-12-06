import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import technologyNotes from '../../../docs/renewable-storage-source-notes.md?raw';
import plan from '../../../docs/renewable-energy-engineering-course-plan.md?raw';

const sections = new Map(plan.split(/(?=^## )/m).slice(1).map(section => [section.split('\n')[0].slice(3), section]));

export default function Sources() {
  return <SourceDocuments
    heading="Renewable Energy & Energy Storage sources"
    description="Find the curriculum scope, primary references and independent numeric checks behind the lessons."
    documents={[
      ['Coverage map', sections.get('Coverage map')],
      ['Source inventory', sections.get('Sources and retrieval')],
      ['Storage and alternative-generation source notes', technologyNotes],
      ['Media and model verification', sections.get('Media, model limits and oracles')],
    ]}
  />;
}
