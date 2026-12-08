import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/environmental-modeling-course-plan.md?raw';
import {
  climate, dc, energy, evaluation, groundwater, kth, lca, mit, modflow, nwp,
  populations, storm, swmm, volterra, wasp,
} from './content/sources.js';

const publishedNotes = plan.slice(plan.indexOf('## Verified sources'), plan.indexOf('## Review record'));
const bibliography = sources => sources.map(({ label, url }) => `- [${label}](${url})`).join('\n');

export default function Sources() {
  return <SourceDocuments
    heading="Environmental Modeling & Engineering sources"
    description="Curriculum inventories, technical references and provenance for the Alder Creek and Willow Bend exercises."
    documents={[
      ['Curriculum inventories', bibliography([dc, mit, kth, populations, volterra])],
      ['Technical and agency references', bibliography([groundwater, modflow, storm, swmm, energy, nwp, climate, wasp, evaluation, lca])],
      ['Data and model scope',
        'The basin, conservation area, measurements, maps, parameters and thresholds are synthetic. Schematics are original. The labs illustrate specific assumptions, with no local calibration. Review the [equation sheet](#course/environmental-modeling/reference) and use the [Willow Bend planning review](#course/environmental-modeling/assessment/willow-bend-planning-review) to document a reproducible comparison.'],
      ['Curriculum map and quantitative register', publishedNotes],
    ]}
  />;
}
