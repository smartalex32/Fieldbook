import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/data-visualization-analysis-course-plan.md?raw';
import { sources } from './content/sources.js';
import { forecasts, grid, observations, shadeGroups, studyVersion } from './study/cedar-basin.js';

function csv(name, rows) {
  const fields = Object.keys(rows[0]);
  const header = fields.map(field => field.replace(/[A-Z]/g, letter => '_' + letter.toLowerCase()));
  const records = rows.map(row => fields.map(field => row[field]).join(','));
  return '### ' + name + '\n\n```text\n' + [header.join(','), ...records].join('\n') + '\n```';
}

const bibliography = Object.values(sources).map(([label, url]) => `- [${label}](${url})`).join('\n');
const fixture = [
  'Revision **' + studyVersion + '**. Copy each block into a file with the indicated name. All data are synthetic. Times are elapsed hours from each study’s origin. Match rows only within their stated table grain.',
  'Scheduled observation grain is station and hour. Blank temperatures are unavailable. One suspect reading is retained in the raw input. Positive wind speed is in metres per second. The strict quality policy retains only valid records.',
  csv('observations.csv', observations),
  'Shade groups are summaries of a separate historical extract. Weight means by their station-hour counts. Repeated hours should not be treated as independent assignment units.',
  csv('shade-groups.csv', shadeGroups),
  'Forecasts share the same verified cases and forecast lead. This separate study uses forecast valid hours 100–107. It has no overlap with scheduled observation hours 1–6. Match the two forecasts and their observed targets by the forecast case ID. Calm and Windy are fixture categories.',
  csv('forecasts.csv', forecasts),
  'Grid values are synthetic model cell means on a local east–north grid with 100 m spacing and common height. Station coordinates are not included. Describe map limitations and avoid treating grid values as measured station values.',
  csv('grid.csv', grid),
].join('\n\n');

const documents = [['Cedar Basin fixture', fixture], ['References by topic', bibliography], ['Curriculum and verification map', coursePlan]];

export default function Sources() {
  return <SourceDocuments
    heading="Sources and study data"
    description="Find the Cedar Basin capstone inputs and the references behind the analytical methods."
    documents={documents}
    richMarkdown
  />;
}
